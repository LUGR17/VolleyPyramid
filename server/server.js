'use strict';
/* =====================================================================
   Volley Pyramid — serveur du monde en ligne permanent.
   Node >= 22.5, zéro dépendance (http natif + node:sqlite intégré).
   - Comptes pseudo + mot de passe (scrypt), sessions cookie httpOnly
     (web) + jeton Bearer (app mobile), expiration 90 jours, jetons
     stockés hachés (sha256) en base.
   - Monde partagé autoritaire : voir world.js. Le client n'envoie que
     des intentions ; toute entrée est validée strictement ici et dans
     le moteur (quota étrangers, budgets, crédits, enchères…).
   - SQLite sur volume (DB_PATH), migrations versionnées, /health,
     en-têtes de sécurité/CSP, CORS pour l'app Capacitor (Bearer).
   - Aucun secret dans le code. Variables : PORT, DB_PATH, NODE_ENV,
     VP_SEASON_START (jour 1 forcé, création du monde uniquement),
     VP_TEST_CLOCK=1 (horloge injectée pour les tests, jamais en prod).
   ===================================================================== */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const game = require('./engine/game');
const worldMod = require('./world');

const PORT = parseInt(process.env.PORT || '8080', 10);
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'volley.db');
const PRODUCTION = process.env.NODE_ENV === 'production';
const TEST_CLOCK = process.env.VP_TEST_CLOCK === '1';
if (TEST_CLOCK && PRODUCTION) {
  console.error('VP_TEST_CLOCK interdit en production');
  process.exit(1);
}
let testNowMs = null;
function nowMs() { return TEST_CLOCK && testNowMs != null ? testNowMs : Date.now(); }

/* ---------- base de données + migrations ---------- */
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
const MIGRATIONS = [
  `CREATE TABLE IF NOT EXISTS users (
     id INTEGER PRIMARY KEY, username TEXT NOT NULL, username_lower TEXT UNIQUE NOT NULL,
     passhash TEXT NOT NULL, created_at TEXT NOT NULL);
   CREATE TABLE IF NOT EXISTS sessions (
     token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     expires INTEGER NOT NULL, created_at TEXT NOT NULL);
   CREATE TABLE IF NOT EXISTS world (
     id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL, updated_at TEXT NOT NULL);
   CREATE TABLE IF NOT EXISTS audit (
     id INTEGER PRIMARY KEY, at TEXT NOT NULL, user_id INTEGER,
     action TEXT NOT NULL, detail TEXT NOT NULL);`,
];
db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)');
const applied = new Set(db.prepare('SELECT version FROM schema_migrations').all().map(r => r.version));
MIGRATIONS.forEach((sql, i) => {
  const version = i + 1;
  if (applied.has(version)) return;
  db.exec('BEGIN');
  try {
    db.exec(sql);
    db.prepare('INSERT INTO schema_migrations (version, applied_at) VALUES (?,?)')
      .run(version, new Date().toISOString());
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
});

/* ---------- monde : chargement / sauvegarde ---------- */
let world;
{
  const row = db.prepare('SELECT data FROM world WHERE id = 1').get();
  if (row) {
    world = JSON.parse(row.data);
    if (!world.auditBuffer) world.auditBuffer = [];
  } else {
    world = worldMod.createWorld(nowMs(), process.env.VP_SEASON_START || null);
    saveWorld();
    console.log(`Monde créé : saison 1, jour 1 le ${world.seasonStartDay} (ligue 19h00 UTC)`);
  }
}
function saveWorld() {
  worldMod.stripDerived(world);
  const auditRows = world.auditBuffer.splice(0, world.auditBuffer.length);
  const data = JSON.stringify(world);
  db.exec('BEGIN');
  try {
    db.prepare(`INSERT INTO world (id, data, updated_at) VALUES (1, ?, ?)
      ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`)
      .run(data, new Date().toISOString());
    const insertAudit = db.prepare('INSERT INTO audit (at, user_id, action, detail) VALUES (?,?,?,?)');
    for (const row of auditRows) {
      insertAudit.run(row.at, row.userId, row.action, JSON.stringify(row.detail || {}).slice(0, 2000));
    }
    /* Journal d'audit borné : 20 000 dernières entrées. */
    db.exec('DELETE FROM audit WHERE id <= (SELECT MAX(id) FROM audit) - 20000');
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}
function tickAndSave() {
  const changed = worldMod.tick(world, nowMs());
  saveWorld();
  return changed;
}
/* Simulation à l'heure dite même sans visiteur (si la machine tourne),
   + rattrapage complet à chaque requête si elle était arrêtée. */
tickAndSave();
const scheduler = setInterval(() => {
  try { tickAndSave(); } catch (e) { console.error('tick scheduler:', e); }
}, 20000);
scheduler.unref();

/* ---------- comptes et sessions ---------- */
const SESSION_MS = 90 * 24 * 3600 * 1000;
function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
}
const DUMMY_SALT = '0'.repeat(32);
const DUMMY_HASH = hashPassword('mot-de-passe-factice', DUMMY_SALT);
function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  const candidate = Buffer.from(hashPassword(password, salt));
  const expected = Buffer.from(hash);
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}
function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires, created_at) VALUES (?,?,?,?)')
    .run(tokenHash, userId, nowMs() + SESSION_MS, new Date(nowMs()).toISOString());
  return token;
}
function sessionToken(req) {
  const auth = req.headers.authorization || '';
  const bearer = auth.match(/^Bearer ([a-f0-9]{64})$/);
  if (bearer) return bearer[1];
  const cookie = req.headers.cookie || '';
  const m = cookie.match(/(?:^|;\s*)vp_session=([a-f0-9]{64})/);
  return m ? m[1] : null;
}
function sessionUser(req) {
  const token = sessionToken(req);
  if (!token) return null;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const row = db.prepare('SELECT user_id, expires FROM sessions WHERE token_hash = ?').get(tokenHash);
  if (!row) return null;
  if (row.expires < nowMs()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    return null;
  }
  return db.prepare('SELECT id, username FROM users WHERE id = ?').get(row.user_id) || null;
}
function setSessionCookie(res, token) {
  res.setHeader('Set-Cookie',
    `vp_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MS / 1000}${PRODUCTION ? '; Secure' : ''}`);
}
function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', `vp_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${PRODUCTION ? '; Secure' : ''}`);
}

/* Limitation de débit : connexions (par IP + pseudo) et inscriptions (par IP). */
const loginAttempts = new Map();
const registerAttempts = new Map();
function clientIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || req.socket.remoteAddress || 'inconnue';
}
function rateLimited(map, key, max, windowMs) {
  const now = nowMs();
  const entry = map.get(key) || { n: 0, until: 0, resetAt: now + windowMs };
  if (entry.resetAt < now) { entry.n = 0; entry.resetAt = now + windowMs; }
  map.set(key, entry);
  return entry.until > now || entry.n >= max;
}
function rateHit(map, key, max, lockMs, windowMs) {
  const now = nowMs();
  const entry = map.get(key) || { n: 0, until: 0, resetAt: now + windowMs };
  if (entry.resetAt < now) { entry.n = 0; entry.resetAt = now + windowMs; }
  entry.n++;
  if (entry.n >= max) { entry.until = now + lockMs; entry.n = 0; }
  map.set(key, entry);
}

/* ---------- réponses HTTP ---------- */
function send(res, code, body, type) {
  const data = type ? body : JSON.stringify(body);
  res.writeHead(code, {
    'Content-Type': type || 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': type
      ? "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'none'"
      : "default-src 'none'; frame-ancestors 'none'",
    'Cache-Control': 'no-store',
    /* App Capacitor (origine capacitor://localhost ou https://localhost) :
       authentification par jeton Bearer, pas de cookie cross-site. */
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  });
  res.end(data);
}
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const bad = msg => new HttpError(400, msg);
function readBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    let data = '';
    let tooBig = false;
    req.on('data', chunk => {
      data += chunk;
      if (data.length > (maxBytes || 262144)) { tooBig = true; req.destroy(); }
    });
    req.on('end', () => {
      if (tooBig) return reject(bad('Corps de requête trop grand'));
      if (!data) return resolve({});
      try {
        const parsed = JSON.parse(data);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return reject(bad('JSON invalide'));
        resolve(parsed);
      } catch (e) { reject(bad('JSON invalide')); }
    });
    req.on('error', () => reject(bad('Lecture de la requête impossible')));
  });
}

/* ---------- validation stricte des entrées ---------- */
function requireString(body, field, min, max) {
  const v = body[field];
  if (typeof v !== 'string' || v.trim().length < min || v.trim().length > max) {
    throw bad(`${field} invalide (${min} à ${max} caractères)`);
  }
  return v.trim();
}
function requireInt(body, field, min, max) {
  const v = body[field];
  if (!Number.isInteger(v) || v < min || v > max) throw bad(`${field} invalide (entier de ${min} à ${max})`);
  return v;
}
function validateClubInput(body) {
  const name = requireString(body, 'name', 3, 32);
  if (/[\u0000-\u001f<>]/.test(name)) throw bad('Nom du club invalide');
  const country = requireString(body, 'country', 2, 2).toUpperCase();
  if (!worldMod.countryOf(country)) throw bad('Pays invalide');
  const color1 = requireString(body, 'color1', 7, 7);
  const color2 = requireString(body, 'color2', 7, 7);
  if (!/^#[0-9a-fA-F]{6}$/.test(color1) || !/^#[0-9a-fA-F]{6}$/.test(color2)) throw bad('Choisis 2 couleurs au format #rrggbb');
  const jersey = body.jersey == null ? 0 : requireInt(body, 'jersey', 0, 5);
  return { name, country, color1, color2, jersey };
}
function validateCredentials(body) {
  const username = requireString(body, 'username', 3, 24);
  if (!/^[\p{L}\p{N}_ .-]+$/u.test(username)) throw bad('Pseudo : lettres, chiffres, espace, _ . - uniquement');
  const password = body.password;
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    throw bad('Mot de passe : 8 à 128 caractères');
  }
  return { username, password };
}

const PRIVACY = {
  title: 'Politique de confidentialité — Volley Pyramid',
  updated: '2026-12-28',
  sections: [
    ['Mode local (sans compte)', 'Aucune donnée ne quitte ton appareil : la partie est sauvegardée uniquement sur le téléphone.'],
    ['Mode en ligne (compte)', 'Le serveur stocke ton pseudo, un mot de passe haché (jamais en clair), ton club et les données de jeu nécessaires au monde partagé (effectif, tactique, résultats, enchères). Aucun e-mail n\'est demandé, aucun traceur, aucune publicité, aucune revente de données.'],
    ['Visibilité', 'Ton pseudo et le nom de ton club sont visibles par les autres managers du monde (classements, enchères, résultats).'],
    ['Suppression', 'Tu peux supprimer ton compte à tout moment dans l\'app (onglet Club > Compte) : le compte, les sessions et les données du manager sont effacés, le club repasse sous contrôle d\'un bot anonymisé.'],
    ['Contact', 'Via la fiche de l\'application sur le store.'],
  ],
};

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
};
const MATCH_TYPES = ['league', 'cup', 'continental1', 'continental2', 'playoff', 'friendly'];

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;
  try {
    if (req.method === 'OPTIONS') return send(res, 204, '');
    if (p === '/health') {
      return send(res, 200, {
        ok: true, service: 'volley-pyramid',
        world: {
          season: world.season, seasonStartDay: world.seasonStartDay,
          phase: world.phase, mdPlayed: world.mdPlayed,
          managers: Object.keys(world.managers).length,
          materializedGroups: Object.keys(world.groups).length,
          nextEvent: worldMod.nextEvent(world, nowMs()),
        },
      });
    }
    if (p === '/robots.txt') return send(res, 200, 'User-agent: *\nAllow: /\n', MIME['.txt']);
    if (p === '/api/privacy') return send(res, 200, PRIVACY);
    if (p === '/api/countries') return send(res, 200, { countries: game.COUNTRIES });

    /* Horloge de test : jamais en production (contrôlé au démarrage). */
    if (TEST_CLOCK && p === '/api/_test/clock' && req.method === 'POST') {
      const body = await readBody(req);
      const ms = Date.parse(body.now || '');
      if (!isFinite(ms)) throw bad('now invalide (ISO 8601)');
      testNowMs = ms;
      tickAndSave();
      return send(res, 200, { ok: true, now: new Date(testNowMs).toISOString() });
    }
    if (TEST_CLOCK && p === '/api/_test/tick' && req.method === 'POST') {
      tickAndSave();
      return send(res, 200, { ok: true });
    }

    /* Rattrapage du monde avant toute réponse de jeu (pas pour les statiques). */
    if (p.startsWith('/api/')) tickAndSave();

    if (p === '/api/register' && req.method === 'POST') {
      const body = await readBody(req);
      const ip = clientIp(req);
      if (rateLimited(registerAttempts, ip, 10, 3600 * 1000)) {
        throw new HttpError(429, 'Trop d\'inscriptions depuis cette adresse, réessaie plus tard');
      }
      const { username, password } = validateCredentials(body);
      const exists = db.prepare('SELECT id FROM users WHERE username_lower = ?').get(username.toLowerCase());
      if (exists) throw bad('Pseudo déjà pris');
      rateHit(registerAttempts, ip, 10, 3600 * 1000, 3600 * 1000);
      const salt = crypto.randomBytes(16).toString('hex');
      const info = db.prepare('INSERT INTO users (username, username_lower, passhash, created_at) VALUES (?,?,?,?)')
        .run(username, username.toLowerCase(), salt + ':' + hashPassword(password, salt), new Date(nowMs()).toISOString());
      const token = createSession(info.lastInsertRowid);
      setSessionCookie(res, token);
      worldMod.audit(world, info.lastInsertRowid, 'account.register', {});
      saveWorld();
      return send(res, 200, { user: { username, hasClub: false }, state: null, token });
    }
    if (p === '/api/login' && req.method === 'POST') {
      const body = await readBody(req);
      const username = typeof body.username === 'string' ? body.username.trim() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const key = clientIp(req) + ':' + username.toLowerCase();
      if (rateLimited(loginAttempts, key, 8, 15 * 60 * 1000)) {
        throw new HttpError(429, 'Trop de tentatives, réessaie dans quelques minutes');
      }
      const user = db.prepare('SELECT id, username, passhash FROM users WHERE username_lower = ?')
        .get(username.toLowerCase());
      let ok = false;
      if (user && password) ok = verifyPassword(password, user.passhash);
      else if (password) verifyPassword(password, DUMMY_SALT + ':' + DUMMY_HASH); /* temps constant */
      if (!ok) {
        rateHit(loginAttempts, key, 8, 5 * 60 * 1000, 15 * 60 * 1000);
        worldMod.audit(world, user ? user.id : null, 'account.loginFailed', {});
        saveWorld();
        throw new HttpError(401, 'Pseudo ou mot de passe incorrect');
      }
      loginAttempts.delete(key);
      const token = createSession(user.id);
      setSessionCookie(res, token);
      const manager = world.managers[user.id];
      if (manager) worldMod.ensureDailyShared(world, manager, nowMs());
      worldMod.audit(world, user.id, 'account.login', {});
      saveWorld();
      return send(res, 200, {
        user: { username: user.username, hasClub: !!manager },
        state: manager ? worldMod.publicStateFor(world, manager, nowMs()) : null,
        token,
      });
    }
    if (p === '/api/logout' && req.method === 'POST') {
      const token = sessionToken(req);
      if (token) {
        db.prepare('DELETE FROM sessions WHERE token_hash = ?')
          .run(crypto.createHash('sha256').update(token).digest('hex'));
      }
      clearSessionCookie(res);
      return send(res, 200, { ok: true });
    }

    if (p.startsWith('/api/')) {
      const user = sessionUser(req);
      if (!user) return send(res, 401, { error: 'Non connecté' });
      const manager = world.managers[user.id] || null;
      const body = req.method === 'POST' ? await readBody(req, p === '/api/migrate-local' ? 1048576 : 262144) : {};
      const pub = () => worldMod.publicStateFor(world, manager, nowMs());
      const needManager = () => {
        if (!manager) throw bad('Crée d\'abord ton club');
        return manager;
      };
      let result;
      let status = 200;

      if (p === '/api/me' || p === '/api/state') {
        if (manager) worldMod.ensureDailyShared(world, manager, nowMs());
        result = {
          user: { username: user.username, hasClub: !!manager },
          state: manager ? pub() : null, mode: 'online',
        };
      } else if (p === '/api/club' && req.method === 'POST') {
        if (manager) throw bad('Club déjà créé pour ce compte (une partie par compte)');
        const input = validateClubInput(body);
        const created = worldMod.joinWorld(world, user, input, nowMs());
        result = { state: worldMod.publicStateFor(world, created, nowMs()) };
      } else if (p === '/api/migrate-local' && req.method === 'POST') {
        if (manager) throw bad('Ce compte a déjà un club en ligne : migration impossible');
        if (!body.local || typeof body.local !== 'object') throw bad('Sauvegarde locale manquante');
        const { manager: created, adjustments } = worldMod.migrateLocal(world, user, body.local, nowMs());
        result = { state: worldMod.publicStateFor(world, created, nowMs()), adjustments };
      } else if (p === '/api/account/delete' && req.method === 'POST') {
        const password = typeof body.password === 'string' ? body.password : '';
        const row = db.prepare('SELECT passhash FROM users WHERE id = ?').get(user.id);
        if (!password || !verifyPassword(password, row.passhash)) {
          throw new HttpError(401, 'Mot de passe incorrect : suppression annulée');
        }
        worldMod.removeManager(world, user.id, nowMs());
        db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
        db.prepare('DELETE FROM users WHERE id = ?').run(user.id);
        clearSessionCookie(res);
        result = { ok: true };
      } else if (p === '/api/reset') {
        throw bad('En mode en ligne, la partie ne se réinitialise pas : déconnecte-toi ou supprime le compte (onglet Club > Compte).');
      } else if (p === '/api/coefficients') {
        const continent = typeof body.continent === 'string' ? body.continent
          : url.searchParams.get('continent')
          || (manager ? worldMod.countryOf(worldMod.managerClub(world, manager).country).continent : 'Europe');
        result = {
          coefficients: {
            continent,
            table: worldMod.coefficientTable(world, continent),
            champions: world.continentalChampions[continent] || [],
          },
        };
      } else if (p === '/api/league') {
        const country = String(body.country || url.searchParams.get('country')
          || (manager ? worldMod.managerClub(world, manager).country : 'FR')).toUpperCase();
        const divisionRaw = body.division != null ? body.division : url.searchParams.get('division');
        const groupRaw = body.group != null ? body.group : url.searchParams.get('group');
        const division = divisionRaw == null ? (worldMod.countryOf(country) || {}).divisions : Number(divisionRaw);
        const group = groupRaw == null ? 1 : Number(groupRaw);
        result = worldMod.browseLeague(world, manager, country, division, group, nowMs());
      } else {
        needManager();
        worldMod.ensureDailyShared(world, manager, nowMs());
        const state = worldMod.assemble(world, manager, nowMs());
        const withClock = fn => worldMod.withClock(nowMs(), fn);
        if (p === '/api/mark-seen' || p === '/api/markSeen') {
          withClock(() => game.markSeen(state));
          result = { ok: true, state: pub() };
        } else if (p === '/api/tactics') {
          withClock(() => game.applyTactics(state, body));
          worldMod.audit(world, user.id, 'tactics.update', {});
          result = { state: pub() };
        } else if (p === '/api/assistant') {
          if (body.system != null && !['5-1', '6-2'].includes(body.system)) throw bad('Système invalide (5-1 ou 6-2)');
          const t = state.teams[0].tactics;
          if (body.system) t.system = body.system;
          const a = game.assistantLineup(state.teams[0].squad, state.club.country, t.system);
          t.lineup = a.lineup; t.libero = a.libero;
          result = { state: pub() };
        } else if (p === '/api/train') {
          const axis = requireString(body, 'axis', 3, 12);
          const message = withClock(() => game.train(state, axis));
          result = { state: pub(), message };
        } else if (p === '/api/sponsor') {
          const id = requireString(body, 'id', 1, 64);
          const sponsor = withClock(() => game.acceptSponsor(state, id));
          worldMod.audit(world, user.id, 'sponsor.accept', { sponsor: sponsor.name, amount: sponsor.amount });
          result = { state: pub(), sponsor };
        } else if (p === '/api/contract/renew') {
          const playerId = requireString(body, 'playerId', 1, 64);
          const seasons = body.seasons == null ? 2 : requireInt(body, 'seasons', 1, 4);
          const r = withClock(() => game.renewContract(state, playerId, seasons));
          worldMod.audit(world, user.id, 'contract.renew', { player: r.name, seasons, cost: r.cost });
          result = { state: pub(), result: r };
        } else if (p === '/api/academy/promote') {
          const youthId = requireString(body, 'youthId', 1, 64);
          const player = withClock(() => game.promoteYouth(state, youthId));
          result = { state: pub(), player: { id: player.id, name: player.name, pos: player.pos } };
        } else if (p === '/api/academy/upgrade') {
          const r = withClock(() => game.upgradeAcademy(state));
          worldMod.audit(world, user.id, 'academy.upgrade', r);
          result = { state: pub(), result: r };
        } else if (p === '/api/stadium/upgrade') {
          const r = withClock(() => game.upgradeStadium(state));
          worldMod.audit(world, user.id, 'stadium.upgrade', r);
          result = { state: pub(), result: r };
        } else if (p === '/api/stat/buy') {
          const playerId = requireString(body, 'playerId', 1, 64);
          const attr = requireString(body, 'attr', 3, 16);
          if (!game.ATTRS.includes(attr)) throw bad('Attribut invalide');
          const points = body.points == null ? 1 : requireInt(body, 'points', 1, 10);
          const r = withClock(() => game.buyStatPoint(state, playerId, attr, points));
          worldMod.audit(world, user.id, 'stat.buy', { playerId, attr, points, cost: r.cost });
          result = { state: pub(), result: r };
        } else if (p === '/api/market/bid') {
          worldMod.placeBid(world, manager, body.auctionId, body.amount, nowMs());
          result = { state: pub() };
        } else if (p === '/api/market/list') {
          const auction = worldMod.listPlayer(world, manager, body.playerId, body.price, nowMs());
          result = { state: pub(), auctionId: auction.id };
        } else if (p === '/api/match/start') {
          const type = typeof body.type === 'string' ? body.type : 'friendly';
          if (!MATCH_TYPES.includes(type)) throw bad('Type de match inconnu : ' + type);
          if (type === 'friendly') {
            if (manager.priv.liveMatch && !manager.priv.liveMatch.done) {
              result = { match: withClock(() => game.matchView(state, manager.priv.liveMatch)) };
            } else {
              const match = withClock(() => game.startMatch(state, 'friendly'));
              result = { match: withClock(() => game.matchView(state, match)) };
            }
          } else {
            /* Officiel : déjà simulé par le serveur à l'heure dite, on rejoue. */
            result = { match: worldMod.startReplay(world, manager, type, nowMs()) };
          }
        } else if (p === '/api/match/advance' || p === '/api/match/skip' || p === '/api/match/tactics') {
          const matchId = requireString(body, 'matchId', 1, 64);
          const isReplay = (manager.replays || []).some(r => r.id === matchId);
          if (isReplay) {
            if (p === '/api/match/tactics') {
              throw bad('Match officiel déjà simulé par le serveur à l\'heure dite : la tactique se règle avant le coup d\'envoi (onglet Tactique).');
            }
            result = p === '/api/match/skip'
              ? worldMod.skipReplay(world, manager, matchId)
              : worldMod.advanceReplay(world, manager, matchId, body.mode === 'point' ? 'point' : 'action');
          } else {
            const match = manager.priv.liveMatch;
            if (!match || match.id !== matchId) throw bad('Match introuvable');
            if (p === '/api/match/advance') {
              const r = withClock(() => game.advanceMatch(state, match, body.mode === 'point' ? 'point' : 'action'));
              result = { actions: r.actions, match: withClock(() => game.matchView(state, match)), done: r.done, report: r.report };
              if (r.done) manager.priv.liveMatch = null;
            } else if (p === '/api/match/skip') {
              const r = withClock(() => game.skipMatch(state, match));
              result = { match: withClock(() => game.matchView(state, match)), done: true, report: r.report };
              manager.priv.liveMatch = null;
            } else {
              withClock(() => game.matchTactics(state, match, body));
              result = { match: withClock(() => game.matchView(state, match)) };
            }
          }
        } else {
          throw new HttpError(404, 'Route inconnue : ' + p);
        }
      }
      saveWorld();
      return send(res, status, result);
    }

    /* Fichiers statiques du client web (même API que l'app). */
    const file = p === '/' ? 'index.html' : p.slice(1);
    if (!/^[a-zA-Z0-9._-]+$/.test(file)) return send(res, 404, { error: 'Introuvable' });
    const full = path.join(__dirname, 'public', file);
    if (!fs.existsSync(full)) {
      const index = path.join(__dirname, 'public', 'index.html');
      return send(res, 200, fs.readFileSync(index, 'utf8'), MIME['.html']);
    }
    return send(res, 200, fs.readFileSync(full), MIME[path.extname(full)] || 'application/octet-stream');
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 400;
    if (status >= 500) console.error(e);
    /* Une intention rejetée ne doit pas laisser le monde à moitié muté :
       les validations précèdent les mutations dans world/moteur ; on
       persiste néanmoins le tick de rattrapage éventuel. */
    try { saveWorld(); } catch (saveErr) { console.error('saveWorld après erreur:', saveErr); }
    return send(res, status, { error: e.message || 'Erreur' });
  }
}

const server = http.createServer((req, res) => { handle(req, res); });
server.listen(PORT, () => {
  console.log(`Volley Pyramid (monde en ligne) sur le port ${PORT}, base ${DB_PATH}, saison ${world.season} depuis le ${world.seasonStartDay}`);
});
