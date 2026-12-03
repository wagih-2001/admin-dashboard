import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Star,
  Settings,
  Store,
  LogOut,
  X,
  Tag,
  Boxes
} from 'lucide-react';

import { NavLink, useNavigate } from 'react-router';

import { useAuthStore } from '@/store/auth-store';

type DashboardSidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

const navigation = [
  {
    title: 'Overview',
    path: '/dashboard',
    icon: LayoutDashboard
  },
  {
    title: 'Products',
    path: '/products',
    icon: Package
  },
  {
    title: 'Inventory',
    path: '/inventory',
    icon: Boxes
  },
  {
    title: 'Categories',
    path: '/categories',
    icon: Tags
  },
  {
    title: 'Brands',
    path: '/brands',
    icon: Tags
  },
  {
    title: 'Orders',
    path: '/orders',
    icon: ShoppingBag
  },
  {
    title: 'Coupons',
    path: '/coupons',
    icon: Tag
  },
  {
    title: 'Reviews',
    path: '/reviews',
    icon: Star
  }
];

export default function DashboardSidebar({
  isOpen,
  onClose
}: DashboardSidebarProps) {
  const navigate = useNavigate();
  const logout = useAuthStore(state => state.logout);

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/login', { replace: true });
  };

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50 flex h-screen w-72 flex-col
        bg-[#171C2C] text-white
        transition-transform duration-300 ease-in-out
        md:static md:z-auto md:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}
    >
      <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#C49A5A]">
            <Store className="size-5 text-[#171C2C]" />
          </div>

          <div>
            <h1 className="text-base font-bold tracking-wide">STORE ADMIN</h1>
            <p className="text-xs text-slate-400">Management System</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
          className="cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white md:hidden"
        >
          <X className="size-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
          Main Menu
        </p>

        <div className="space-y-1">
          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                end={item.path === '/dashboard'}
                className={({ isActive }) => `
                  flex cursor-pointer items-center gap-3 rounded-lg px-3.5 py-3
                  text-sm font-medium transition-all duration-200
                  ${
                    isActive
                      ? 'bg-[#C49A5A] text-[#171C2C] shadow-sm'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }
                `}
              >
                <Icon className="size-[18px] shrink-0" />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </div>

        <p className="mb-4 mt-7 px-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
          Preferences
        </p>

        <NavLink
          to="/settings"
          onClick={onClose}
          className={({ isActive }) => `
            flex cursor-pointer items-center gap-3 rounded-lg px-3.5 py-3
            text-sm font-medium transition-all duration-200
            ${
              isActive
                ? 'bg-[#C49A5A] text-[#171C2C]'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }
          `}
        >
          <Settings className="size-[18px]" />
          <span>Settings</span>
        </NavLink>
      </nav>

      {/* Sidebar Footer */}
      <div className="shrink-0 border-t border-white/10 p-2">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
        >
          <LogOut className="size-[18px]" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
