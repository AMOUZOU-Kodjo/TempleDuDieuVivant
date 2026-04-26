import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../lib/api';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [credentials, setCredentials] = useState({ email: '', password: '' });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await login(credentials);
      toast.success('Connexion réussie.');
      navigate('/admin');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Identifiants invalides.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-brand-900 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[32px] bg-white shadow-2xl lg:grid-cols-[1fr_0.95fr]">
        <div className="hidden bg-gradient-to-br from-brand-700 via-brand-800 to-slate-900 p-10 text-white lg:block">
          <img src="/logo-etdv.svg" alt="Logo ETDV" className="h-20 w-20 rounded-3xl bg-white/10 p-2" />
          <h1 className="mt-8 text-4xl font-black">Administration Eglise ETDV</h1>
          <p className="mt-5 text-sm leading-8 text-brand-100">
            Connectez-vous pour gérer les informations générales, les événements, les programmes, la galerie, les abonnés et les messages du site.
          </p>
        </div>

        <div className="p-8 md:p-10">
          <Link to="/" className="text-sm font-semibold text-brand-700">← Retour au site</Link>
          <h2 className="mt-6 text-3xl font-black text-slate-900">Connexion administrateur</h2>
          <p className="mt-2 text-sm text-slate-500">Veuillez vous identifier pour accéder au dashboard sécurisé.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <input
              className="form-input"
              type="email"
              placeholder="Email"
              value={credentials.email}
              onChange={(e) => setCredentials((prev) => ({ ...prev, email: e.target.value }))}
              required
            />
            <input
              className="form-input"
              type="password"
              placeholder="Mot de passe"
              value={credentials.password}
              onChange={(e) => setCredentials((prev) => ({ ...prev, password: e.target.value }))}
              required
            />
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-900">Première installation</p>
            <p className="mt-1">Le backend crée automatiquement un administrateur par défaut à partir des variables d’environnement.</p>
          </div>
        </div>
      </div>
    </main>
  );
}