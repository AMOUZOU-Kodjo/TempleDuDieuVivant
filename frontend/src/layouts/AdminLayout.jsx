import { GalleryHorizontal, LayoutDashboard, LogOut, Mail, Settings, Share2, Users2, Calendar, CalendarDays } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/evenements', label: 'Événements', icon: Calendar },
  { to: '/admin/programmes', label: 'Programmes', icon: CalendarDays },
  { to: '/admin/galerie', label: 'Galerie', icon: GalleryHorizontal },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/abonnes', label: 'Abonnés', icon: Users2 },
  { to: '/admin/reseaux-sociaux', label: 'Réseaux sociaux', icon: Share2 },
  { to: '/admin/communaute', label: 'Communauté', icon: Users2 },
  { to: '/admin/parametres', label: 'Paramètres', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Déconnexion effectuée.');
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar - fixe */}
      <div className="fixed inset-y-0 left-0 z-30 w-72 bg-white border-r border-slate-200">
        <div className="flex h-full flex-col p-6">
          <div className="flex items-center gap-3 pb-8 ">
            <img src="https://www.hebergeur-image.com/upload/196.169.31.13-69eab080b344a.jpg" alt="Logo Eglise ETDV" className="h-10 w-10 rounded-full  border border-green-500" />
          <div>
              <p className="text-xs font-bold uppercase  text-brand-700">Dashboard</p>
              <h1 className="text-lg font-black text-slate-900">Eglise ETDV</h1>
            </div>
          </div>

          {/* <div className="rounded-3xl bg-slate-50 p-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-900">Connecté en tant que</p>
            <p className="mt-1">{user?.full_name || 'Administrateur'}</p>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div> */}

          <nav className="mt-6 flex-1 flex flex-col gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) => 
                    `flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200
                    ${isActive 
                      ? 'bg-brand-50 text-brand-700' 
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </NavLink>
              );
            })}
          </nav>

          <button 
            type="button" 
            onClick={handleLogout} 
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 transition-all duration-200 hover:bg-red-100"
          >
            <LogOut className="h-4 w-4" />
            Déconnexion
          </button>
        </div>
      </div>

      {/* Contenu principal avec marge à gauche */}
      <div className="flex-1 ml-72">
        <main className="p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}