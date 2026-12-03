import {
  Menu,
  UserRound,
  ChevronDown,
  LogOut,
  Settings,
  Sun,
  Moon
} from 'lucide-react';

import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

import { useAuthStore } from '@/store/auth-store';
import { useTheme } from '@/providers/theme-provider';

type DashboardNavbarProps = {
  onMenuClick: () => void;
};

export default function DashboardNavbar({ onMenuClick }: DashboardNavbarProps) {
  const navigate = useNavigate();

  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);

  const { theme, setTheme } = useTheme();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const fullName =
    user?.username ||
    `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim() ||
    'Admin User';

  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 z-30 flex h-20 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 transition-colors sm:px-6 lg:px-8 dark:border-slate-700 dark:bg-[#1B2435]">
      {/* Mobile Menu */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="cursor-pointer text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 md:hidden"
      >
        <Menu className="size-5" />
      </Button>

      {/* Profile Dropdown */}
      <div className="ml-auto">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className="flex cursor-pointer items-center gap-3 rounded-lg p-1.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/60"
              />
            }
          >
            {user?.profilePic?.secure_url ? (
              <img
                src={user.profilePic.secure_url}
                alt={fullName}
                className="size-10 rounded-full border border-slate-200 object-cover dark:border-slate-600"
              />
            ) : (
              <div className="flex size-10 items-center justify-center rounded-full bg-[#F3EBDD] text-[#9A7138]">
                <UserRound className="size-5" />
              </div>
            )}

            <div className="hidden text-left sm:block">
              <p className="max-w-36 truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                {fullName}
              </p>

              <p className="max-w-36 truncate text-xs text-slate-500 dark:text-slate-400">
                {user?.email ?? 'Administrator'}
              </p>
            </div>

            <ChevronDown className="hidden size-4 text-slate-400 sm:block" />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-60 border-slate-200 bg-white p-2 text-slate-800 dark:border-slate-700 dark:bg-[#202B3D] dark:text-slate-100"
          >
            {/* Account Information */}
            <div className="flex items-center gap-3 px-2 py-3">
              {user?.profilePic?.secure_url ? (
                <img
                  src={user.profilePic.secure_url}
                  alt={fullName}
                  className="size-10 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-10 items-center justify-center rounded-full bg-[#F3EBDD] text-[#9A7138]">
                  <UserRound className="size-5" />
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {fullName}
                </p>

                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {user?.email}
                </p>
              </div>
            </div>

            <DropdownMenuSeparator className="bg-slate-200 dark:bg-slate-700" />

            {/* Account Settings */}
            <DropdownMenuItem
              onClick={() => navigate('/settings')}
              className="cursor-pointer gap-2 py-2 text-slate-700 focus:bg-slate-100 dark:text-slate-200 dark:focus:bg-slate-700"
            >
              <Settings className="size-4 text-slate-500 dark:text-slate-400" />
              Account Settings
            </DropdownMenuItem>

            {/* Theme Toggle */}
            <DropdownMenuItem
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className="cursor-pointer gap-2 py-2 text-slate-700 focus:bg-slate-100 dark:text-slate-200 dark:focus:bg-slate-700"
            >
              {isDark ? (
                <>
                  <Sun className="size-4 text-amber-500" />
                  Light Mode
                </>
              ) : (
                <>
                  <Moon className="size-4 text-slate-500" />
                  Dark Mode
                </>
              )}
            </DropdownMenuItem>

            <DropdownMenuSeparator className="bg-slate-200 dark:bg-slate-700" />

            {/* Sign Out */}
            <DropdownMenuItem
              onClick={handleLogout}
              className="cursor-pointer gap-2 py-2 text-red-600 focus:bg-red-50 focus:text-red-600 dark:focus:bg-red-500/10"
            >
              <LogOut className="size-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
