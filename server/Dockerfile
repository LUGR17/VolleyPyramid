FROM node:24-alpine
WORKDIR /app
# Zéro dépendance npm : seuls les fichiers du serveur sont copiés.
COPY package.json server.js world.js ./
COPY engine ./engine
COPY public ./public
ENV NODE_ENV=production PORT=8080 DB_PATH=/data/volley.db
# /data est le volume Fly.io (SQLite) ; créé ici pour les runs sans volume.
RUN mkdir -p /data && chown -R node:node /app /data
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -qO- http://127.0.0.1:8080/health || exit 1
CMD ["node", "server.js"]
