#!/usr/bin/env python3
"""Icône + splash Net Ascent : marches de filet ascendantes + ballon doré
au sommet, sur graphite plein cadre. Dessiné en code Pillow (aucun binaire
dans le dépôt texte) ; régénère resources/, les mipmaps Android et les
assets iOS aux tailles existantes.

Rendu : le logo est dessiné en supersampling x4 (plafonné à 4096 px de
côté pour les grands splash) puis réduit en LANCZOS pour l'anticrénelage.
Le niveau de détail s'adapte à la taille finale : en petit format la
maille du filet s'espace et les traits s'épaississent pour rester lisible
dès 48 px. Le nom sur le splash n'est dessiné que si une police système
connue est présente (CI comprise) ; sinon splash = logo seul."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
BG = (13, 18, 32, 255)            # graphite #0d1220, plein cadre
GOLD = (212, 175, 55, 255)
GOLD_LIGHT = (236, 205, 105, 255)
GOLD_DARK = (146, 112, 30, 255)
WHITE = (245, 247, 250, 255)

# Géométrie du logo en coordonnées unité (tuile carrée, y vers le bas).
# 4 marches dont le coin intérieur suit la diagonale du filet, triangle de
# maille à droite, ballon posé au-dessus de la marche du haut.
BASE_Y = 0.82
RIGHT_X = 0.82
APEX = (RIGHT_X, 0.32)            # sommet du filet, à droite du ballon
DIAG_BASE_X = 0.32                # pied de la diagonale (45°) sur la base
STEP_TOPS = [0.72, 0.62, 0.52, 0.42]          # du bas vers le haut
STEP_LEFTS = [0.18, 0.28, 0.38, 0.48]
BALL = (0.60, 0.29, 0.115)        # cx, cy, rayon


def diag_x(y):
    """Abscisse de la diagonale du filet à l'ordonnée y."""
    return DIAG_BASE_X + (BASE_Y - y)


def draw_ball(draw, cx, cy, r, seam_w):
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=GOLD)
    # Coutures de ballon de volley : trois arcs en panneaux tournants,
    # prolongés jusqu'au bord (découpés ensuite par le masque du ballon).
    seams = [
        ((-1.6, -0.9, 0.4, 1.1), -95, 80),
        ((-0.4, -1.6, 1.6, 0.4), 65, 230),
        ((-0.9, -0.4, 1.1, 1.6), -185, -20),
    ]
    for (x0, y0, x1, y1), start, end in seams:
        draw.arc([cx + x0 * r, cy + y0 * r, cx + x1 * r, cy + y1 * r],
                 start, end, fill=GOLD_DARK, width=seam_w)
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=GOLD_DARK,
                 width=max(1, seam_w // 2))


def render_logo(px):
    """Tuile RGBA transparente px×px portant le logo Net Ascent."""
    ss = 4
    while px * ss > 4096 and ss > 1:
        ss -= 1
    s = px * ss
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    def X(u):
        return u * s

    # Épaisseurs en px finaux (plancher pour les petites tailles), puis ×ss.
    outline_w = max(2, round(max(0.017 * px, 1.9) * ss))
    diag_w = max(2, round(max(0.021 * px, 2.1) * ss))
    mesh_w = max(1, round(max(0.006 * px, 0.9) * ss))
    mesh_step = max(0.055, 5.5 / px) * s      # pas de maille, en px supersamplés
    seam_w = max(1, round(max(0.009 * px, 1.0) * ss))

    # --- Maille du filet : diagonales croisées découpées dans le triangle.
    mesh = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    md = ImageDraw.Draw(mesh)
    x0, x1 = X(DIAG_BASE_X), X(RIGHT_X)
    y0, y1 = X(APEX[1]), X(BASE_Y)
    k = 0
    t = -s
    while t < 2 * s:
        color = GOLD if k % 2 == 0 else WHITE
        md.line([(x0 + t, y1), (x0 + t + (y1 - y0), y0)], fill=color, width=mesh_w)
        md.line([(x0 + t, y0), (x0 + t + (y1 - y0), y1)], fill=color, width=mesh_w)
        t += mesh_step
        k += 1
    mask = Image.new('L', (s, s), 0)
    ImageDraw.Draw(mask).polygon(
        [(x0, y1), (x1, y1), (x1, y0)], fill=255)
    img.paste(mesh, (0, 0), Image.composite(
        mesh.split()[3], Image.new('L', (s, s), 0), mask))
    d = ImageDraw.Draw(img)

    # --- Lignes horizontales dans chaque marche (filet), si la place le permet.
    inner = 2 if px >= 110 else (1 if px >= 72 else 0)
    if inner:
        line_w = max(1, round(max(0.005 * px, 0.8) * ss))
        for i, (top, left) in enumerate(zip(STEP_TOPS, STEP_LEFTS)):
            bottom = STEP_TOPS[i - 1] if i else BASE_Y
            for j in range(inner):
                y = top + (bottom - top) * (j + 1) / (inner + 1)
                d.line([(X(left + 0.014), X(y)),
                        (X(diag_x(y) - 0.014), X(y))],
                       fill=WHITE if j % 2 == 0 else GOLD, width=line_w)

    # --- Profil en marches (or clair), diagonale blanche, cadre or.
    profile = [(STEP_LEFTS[0], BASE_Y)]
    for top, left in zip(STEP_TOPS, STEP_LEFTS):
        profile += [(left, top)]
        nxt = STEP_LEFTS[STEP_LEFTS.index(left) + 1] \
            if left != STEP_LEFTS[-1] else diag_x(top)
        profile += [(nxt, top)]
    d.line([(X(x), X(y)) for x, y in profile], fill=GOLD_LIGHT,
           width=outline_w, joint='curve')
    # Diagonale blanche sur toute la longueur, comme le logo source :
    # elle sépare les marches (à gauche) de la maille (à droite).
    d.line([(X(DIAG_BASE_X), X(BASE_Y)), (X(APEX[0]), X(APEX[1]))],
           fill=WHITE, width=diag_w)
    d.line([(X(RIGHT_X), X(APEX[1])), (X(RIGHT_X), X(BASE_Y)),
            (X(STEP_LEFTS[0]), X(BASE_Y))], fill=GOLD, width=outline_w,
           joint='curve')

    # --- Ballon doré au sommet, coutures découpées au cercle.
    cx, cy, r = X(BALL[0]), X(BALL[1]), X(BALL[2])
    ball = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    draw_ball(ImageDraw.Draw(ball), cx, cy, r, seam_w)
    bmask = Image.new('L', (s, s), 0)
    ImageDraw.Draw(bmask).ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    img.paste(ball, (0, 0), Image.composite(
        ball.split()[3], Image.new('L', (s, s), 0), bmask))

    return img.resize((px, px), Image.LANCZOS)


def icon(size, transparent=False, scale=0.92):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0) if transparent else BG)
    logo_px = max(8, round(size * scale))
    logo = render_logo(logo_px)
    off = (size - logo_px) // 2
    img.paste(logo, (off, off), logo)
    return img


# Polices système candidates pour le nom sur le splash. Aucune n'est
# garantie en CI : si aucune n'existe, le splash garde le logo seul.
FONT_CANDIDATES = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
    '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf',
    '/System/Library/Fonts/Helvetica.ttc',
]


def splash(w, h):
    img = Image.new('RGBA', (w, h), BG)
    logo_px = round(min(w, h) * 0.52)
    logo = render_logo(logo_px)
    img.paste(logo, ((w - logo_px) // 2, (h - logo_px) // 2), logo)
    font_path = next((p for p in FONT_CANDIDATES if Path(p).exists()), None)
    if font_path and min(w, h) >= 320:
        try:
            size = round(min(w, h) * 0.055)
            font = ImageFont.truetype(font_path, size)
            d = ImageDraw.Draw(img)
            text = 'N E T   A S C E N T'
            bbox = d.textbbox((0, 0), text, font=font)
            tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
            x = (w - tw) // 2 - bbox[0]
            y = (h + logo_px) // 2 + round(min(w, h) * 0.045) - bbox[1]
            if y + th < h:      # ne jamais déborder du splash
                d.text((x, y), text, font=font, fill=GOLD_LIGHT)
        except Exception:
            pass                # police illisible : logo seul
    return img


def write(path, img):
    # Crée les dossiers absents : le dépôt est 100 % texte, donc sur un
    # checkout vierge (CI) aucun PNG ni certains dossiers n'existent encore.
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path)
    print('généré', path.relative_to(ROOT), f'{img.width}x{img.height}')


write(ROOT / 'resources' / 'icon.png', icon(1024))
write(ROOT / 'resources' / 'splash.png', splash(2732, 2732))

res = ROOT / 'android' / 'app' / 'src' / 'main' / 'res'
# Tailles Capacitor par densité : icône, icône ronde, avant-plan adaptatif.
# L'avant-plan adaptatif garde le logo dans la zone de sécurité centrale
# (66 % du canevas) pour survivre aux masques rond/carré d'Android.
MIPMAPS = {'mdpi': (48, 108), 'hdpi': (72, 162), 'xhdpi': (96, 216),
           'xxhdpi': (144, 324), 'xxxhdpi': (192, 432)}
for density, (launcher, foreground) in MIPMAPS.items():
    d = res / f'mipmap-{density}'
    write(d / 'ic_launcher.png', icon(launcher))
    write(d / 'ic_launcher_round.png', icon(launcher))
    write(d / 'ic_launcher_foreground.png',
          icon(foreground, transparent=True, scale=0.62))
# Splash Android par orientation et densité.
SPLASHES = {
    'drawable': (480, 320),
    'drawable-land-mdpi': (480, 320), 'drawable-land-hdpi': (800, 480),
    'drawable-land-xhdpi': (1280, 720), 'drawable-land-xxhdpi': (1600, 960),
    'drawable-land-xxxhdpi': (1920, 1280),
    'drawable-port-mdpi': (320, 480), 'drawable-port-hdpi': (480, 800),
    'drawable-port-xhdpi': (720, 1280), 'drawable-port-xxhdpi': (960, 1600),
    'drawable-port-xxxhdpi': (1280, 1920),
}
for folder, (w, h) in SPLASHES.items():
    write(res / folder / 'splash.png', splash(w, h))

ios = ROOT / 'ios' / 'App' / 'App' / 'Assets.xcassets'
write(ios / 'AppIcon.appiconset' / 'AppIcon-512@2x.png', icon(1024))
for name in ('splash-2732x2732.png', 'splash-2732x2732-1.png',
             'splash-2732x2732-2.png'):
    write(ios / 'Splash.imageset' / name, splash(2732, 2732))
print('OK')
