import { Store, ShieldCheck } from 'lucide-react';

import LoginForm from '../components/login-form';

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-[#F7F8FA] transition-colors dark:bg-[#111827] lg:grid-cols-2">
      {/* Brand Section */}
      <section className="relative hidden overflow-hidden bg-[#171C2C] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-32 size-96 rounded-full border border-white/5" />
        <div className="absolute -bottom-48 -left-32 size-[500px] rounded-full border border-white/5" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-[#C49A5A]">
            <Store className="size-6 text-[#171C2C]" />
          </div>
          <div>
            <h1 className="font-bold tracking-wider">STORE ADMIN</h1>
            <p className="text-xs text-slate-400">Management System</p>
          </div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-lg">
          <div className="mb-6 flex size-14 items-center justify-center rounded-2xl bg-white/5">
            <ShieldCheck className="size-7 text-[#C49A5A]" />
          </div>
          <h2 className="text-4xl font-bold leading-tight xl:text-5xl">
            Manage your store.
            <span className="mt-2 block text-[#C49A5A]">
              Grow your business.
            </span>
          </h2>
          <p className="mt-6 max-w-md leading-7 text-slate-400">
            A centralized workspace to manage products, orders, customers, and
            everything that keeps your business moving.
          </p>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          © 2026 Store Admin. All rights reserved.
        </p>
      </section>

      {/* Login Section */}
      <section className="flex items-center justify-center bg-[#F7F8FA] px-5 py-12 transition-colors dark:bg-[#111827] sm:px-10">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="mb-12 flex items-center gap-3 lg:hidden">
            <div className="flex size-11 items-center justify-center rounded-xl bg-[#C49A5A]">
              <Store className="size-5 text-[#171C2C]" />
            </div>
            <div>
              <h1 className="font-bold text-[#171C2C] dark:text-slate-100">
                STORE ADMIN
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Management System
              </p>
            </div>
          </div>

          <div className="mb-9">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#A47C43]">
              Admin Portal
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#171C2C] dark:text-slate-100">
              Welcome Back
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Sign in to access your administration dashboard.
            </p>
          </div>

          <LoginForm />

          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400 dark:text-slate-500">
            <ShieldCheck className="size-4" />
            Authorized administrators only
          </div>
        </div>
      </section>
    </main>
  );
}
