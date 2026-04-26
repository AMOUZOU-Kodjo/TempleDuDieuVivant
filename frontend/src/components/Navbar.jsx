import { Menu, X, Shield } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Accueil' },
  { to: '/a-propos', label: 'À propos' },
  { to: '/evenements', label: 'Événements' },
  { to: '/programmes', label: 'Programmes' },
  { to: '/galerie', label: 'Galerie' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b   backdrop-blur-xl">
      <div className="container-shell flex items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-3">
          <img src="https://www.hebergeur-image.com/upload/196.169.31.13-69eab080b344a.jpg" alt="Logo Eglise ETDV" className="h-10 w-10 rounded-full  border border-green-500" />
          {/* <div>
            <p className="text-xs font-semibold   text-brand-700">Eglise ETDV</p>
            <p className="text-sm font-semibold text-slate-700">Site officiel</p>
          </div> */}
          <div className="leading-tight">
              <p className="text-sm font-semibold ">
                Eglise <span className="text-accent">ETDV</span>
              </p>
              <p className="text-sm font-semibold text-slate-700">Site officiel</p>
            </div>
        </Link>

        <nav className="hidden items-center gap-2 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-2xl px-4 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:block">
          <Link to="/admin/login" className="btn-secondary">
            <Shield className="h-4 w-4" />
            Admin
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="rounded-2xl border border-slate-200 p-3 text-slate-700 lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white lg:hidden">
          <div className="container-shell flex flex-col gap-2 py-4">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-2xl px-4 py-3 text-sm font-medium transition ${
                    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Link to="/admin/login" onClick={() => setOpen(false)} className="btn-secondary mt-2">
              <Shield className="h-4 w-4" />
              Connexion administrateur
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
