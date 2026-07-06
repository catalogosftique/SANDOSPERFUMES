import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';

const navItems = [
  { to: '/admin/branding', label: 'Marca de la tienda' },
  { to: '/admin/marketing', label: 'Meta Ads y redes sociales' },
  { to: '/admin/countries', label: 'Países' },
  { to: '/admin/banners', label: 'Cintillo (banners)' },
  { to: '/admin/products', label: 'Catálogo' },
  { to: '/admin/stock', label: 'Inventario y stock' },
];

export default function AdminLayout() {
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    navigate('/login');
  }

  return (
    <div className="min-h-screen flex bg-graphite">
      <aside className="w-64 border-r border-line flex flex-col shrink-0">
        <div className="p-6 border-b border-line">
          <div className="eyebrow mb-2">Maison Privé</div>
          <div className="font-serif text-xl">Panel admin</div>
        </div>

        <nav className="flex-1 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `block px-6 py-3 text-[13px] tracking-wide transition-colors border-l-2 ${
                  isActive
                    ? 'border-gold text-gold-soft bg-charcoal-2'
                    : 'border-transparent text-muted hover:text-champagne'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-6 border-t border-line">
          <p className="text-xs text-muted mb-3">
            {profile?.full_name || 'Administrador'}
          </p>
          <button
            onClick={handleLogout}
            className="text-[11px] tracking-luxury uppercase text-muted hover:text-gold"
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="flex-1 p-10 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
