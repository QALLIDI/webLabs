// Web Lab — serveur de production.
// v1.0 : sert le build React (dist/) et renvoie index.html pour les routes du front.
// v1.1 ajoutera /api (connexion OAuth 2.0, progression) dans ce même serveur.
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');

// En-têtes de sécurité de base (sans dépendance supplémentaire).
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});

// Utilisé par Railway pour vérifier que le service répond.
app.get('/health', (req, res) => res.json({ ok: true }));

// Fichiers du build : les assets ont un hash dans leur nom, on peut les garder longtemps en cache.
app.use('/assets', express.static(path.join(distDir, 'assets'), { immutable: true, maxAge: '1y' }));
app.use(express.static(distDir, { index: false, maxAge: '1h' }));

// Toutes les autres routes renvoient l'app React (React Router gère /lecon/:id, etc.).
app.get('*', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Web Lab en ligne sur le port ${PORT}`);
});
