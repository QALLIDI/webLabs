import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="wrap page">
      <p className="eyebrow">Erreur 404</p>
      <h1>Cette page n'existe pas</h1>
      <p className="lead">Le lien est peut-être faux, ou la leçon n'est pas encore publiée.</p>
      <Link className="btn btn-primary" to="/">Retour au programme</Link>
    </main>
  );
}
