import { useState } from 'react';
import { Outlet } from 'react-router';

import DashboardSidebar from '@/components/shared/dashboard-sidebar';
import DashboardNavbar from '@/components/shared/dashboard-navbar';

export default function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const closeSidebar = () => setIsSidebarOpen(false);
  const openSidebar = () => setIsSidebarOpen(true);

  return (
    <div className="flex h-screen overflow-hidden bg-[#F7F8FA] text-[#171C2C] transition-colors dark:bg-[#111827] dark:text-slate-100">
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 cursor-pointer bg-black/50 md:hidden"
        />
      )}

      <DashboardSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <DashboardNavbar onMenuClick={openSidebar} />

        <main className="min-h-0 flex-1 overflow-y-auto bg-[#F7F8FA] p-4 transition-colors sm:p-6 lg:p-8 dark:bg-[#111827]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
