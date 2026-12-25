# Beleške
Veb-servis za čuvanje ličnih beleški (Node, Express, TypeScript, SQLite).

## Pokretanje
Potreban je Node.js 26. U korenu projekta napravite fajl `.env`:

```
PORT=3000
ORIGIN=http://127.0.0.1:3000
JWT_SECRET=neki_dugacak_nasumican_tekst
```

Zatim:

```
npm install
npm start
```

Aplikacija: http://127.0.0.1:3000/login