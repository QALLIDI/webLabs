# Web Lab — v1.0

Site d'apprentissage du développement web et de React, avec des leçons animées pas à pas.
Chaque leçon suit le même format : **comprendre** (schéma animé), **pratiquer** (exercice dans le navigateur), **vérifier** (questions).

- Front : React 18 + Vite + React Router
- Serveur : Express (sert le build et l'app, une seule commande `npm start`)
- Contenu : un fichier JSON par leçon dans `content/lessons/`, lu par un moteur de leçon unique
- Progression : gardée dans le navigateur (localStorage). La connexion OAuth 2.0 et PostgreSQL arrivent en v1.1.

## Démarrer en local

Prérequis : Node.js 20 ou plus récent.

```bash
npm install
npm run dev        # http://localhost:5173
```

Tester la version de production :

```bash
npm run build
npm start          # http://localhost:3000
```

## Mettre le code sur GitHub

1. Crée un dépôt vide sur GitHub, par exemple `web-lab` (sans README, sans .gitignore).
2. Dans un terminal, depuis ce dossier :

```bash
git init
git add .
git commit -m "Web Lab v1.0"
git branch -M main
git remote add origin https://github.com/<ton-compte>/web-lab.git
git push -u origin main
```

GitHub Actions vérifie ensuite chaque push et chaque pull request (`.github/workflows/ci.yml`) : validation des leçons, puis build.

## Déployer sur Railway

1. Sur [railway.com](https://railway.com), clique sur **New Project → Deploy from GitHub repo** et choisis `web-lab`.
2. Railway lit `railway.json` : il lance `npm install`, puis `npm run build`, puis `npm start`. Le serveur écoute sur la variable `PORT` fournie par Railway.
3. Dans le service, onglet **Settings → Networking**, clique sur **Generate Domain** pour obtenir une adresse publique `*.up.railway.app`.
4. Chaque push sur `main` redéploie automatiquement. Railway vérifie que l'app répond sur `/health`.

La v1.0 n'a besoin d'aucune variable secrète ni de base de données.

## Ajouter ou générer une leçon

Le programme complet (6 modules, 23 leçons) est dans `content/syllabus.json`.
Une leçon apparaît sur le site dès que son fichier `content/lessons/<id>.json` existe ; les autres sont affichées « Bientôt disponible ».

**À la main :** copie une leçon existante, change son contenu, puis vérifie-la :

```bash
npm run validate
```

**Avec l'API Claude :** le script écrit un brouillon pour chaque leçon manquante, vérifié avec le schéma.

```bash
# PowerShell
$env:ANTHROPIC_API_KEY="ta-clé"; npm run generate -- 2-3-asynchrone
# macOS / Linux
ANTHROPIC_API_KEY=ta-clé npm run generate -- 2-3-asynchrone
```

Relis toujours un brouillon (étapes, code, bonnes réponses) avant de le publier, idéalement dans une pull request. Le script ne tourne jamais en production, et la clé ne doit jamais être écrite dans le code.

## Structure

```text
content/
  syllabus.json       programme : modules et leçons
  lessons/*.json      une leçon par fichier
  schema.js           format d'une leçon (Zod)
scripts/
  validate.js         vérifie toutes les leçons (CI)
  generate.js         brouillons de leçons avec l'API Claude
server/index.js       serveur Express de production
src/
  pages/              Home, LessonPage, NotFound
  engine/             StepDiagram, OrderPuzzle, DataLab, LiveEditor, ReactSandbox, CheckQuestions
  state/progress.jsx  progression (localStorage)
  styles.css          thème
```

## Format d'une leçon

- `diagram.nodes` : boîtes placées sur une grille (`col`, `row`). Sur téléphone, le schéma passe à la verticale.
- `diagram.edges` : liens entre deux boîtes.
- `diagram.steps` : pour chaque étape, les boîtes et liens actifs, le sens (`forward` ou `back`), la durée en ms (facultatif) et le code montré.
- `practice` : `OrderPuzzle`, `DataLab`, `LiveEditor` ou `ReactSandbox`. Les tests de `LiveEditor` et `ReactSandbox` cliquent sur des éléments (`#id`) puis vérifient le texte affiché.
- `check` : 2 à 4 questions à choix multiple avec une explication.

## Sécurité du code des élèves

Le code tapé par les élèves s'exécute dans une iframe `sandbox="allow-scripts"`, sans `allow-same-origin` : il ne peut lire ni le stockage, ni la page Web Lab. Si l'aperçu ne répond pas en 3 secondes (boucle infinie, erreur), la vérification s'arrête et l'élève est prévenu.
Les exercices React chargent React depuis unpkg.com dans l'iframe : il faut donc un accès Internet.
