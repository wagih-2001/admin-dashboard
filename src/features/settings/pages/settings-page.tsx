import { useEffect, useRef, useState } from 'react';

import {
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
  Camera,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Sun,
  Moon
} from 'lucide-react';

import { useAuthStore } from '@/store/auth-store';
import { useUploadProfilePic } from '../hooks/use-upload-profile-pic';
import { useTheme } from '@/providers/theme-provider';

function formatDate(date?: string) {
  if (!date) return 'Not available';

  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(date));
}

export default function SettingsPage() {
  const user = useAuthStore(state => state.user);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadProfilePic = useUploadProfilePic();
  const { theme, setTheme } = useTheme();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!selectedFile) {
      setPreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  if (!user) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          User information is unavailable.
        </p>
      </div>
    );
  }

  const profileImage = preview || user.profilePic?.secure_url || null;
  const fullName = `${user.firstName} ${user.lastName}`;

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setValidationError('');
    uploadProfilePic.reset();

    if (!file.type.startsWith('image/')) {
      setValidationError('Please select a valid image file.');
      event.target.value = '';
      return;
    }

    setSelectedFile(file);
  }

  async function handleUpload() {
    if (!selectedFile) return;

    try {
      await uploadProfilePic.mutateAsync(selectedFile);

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch {
      // Mutation error is displayed below.
    }
  }

  function handleCancelSelection() {
    setSelectedFile(null);
    setValidationError('');
    uploadProfilePic.reset();

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#171C2C] dark:text-white">
          Settings
        </h1>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your account information and profile settings.
        </p>
      </div>

      {/* Profile Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#202637]">
        <div className="border-b border-slate-100 px-6 py-5 dark:border-white/10">
          <h2 className="font-semibold text-[#171C2C] dark:text-white">
            Profile Information
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage your profile picture and account information.
          </p>
        </div>

        <div className="p-6">
          {/* Profile Picture */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative size-24 shrink-0">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={fullName}
                  className="size-24 rounded-full border-4 border-slate-100 object-cover dark:border-slate-700"
                />
              ) : (
                <div className="flex size-24 items-center justify-center rounded-full bg-[#171C2C] text-2xl font-bold text-white">
                  {user.firstName.charAt(0)}
                  {user.lastName.charAt(0)}
                </div>
              )}

              <div className="absolute bottom-0 right-0 flex size-8 items-center justify-center rounded-full border-2 border-white bg-[#C49A5A] text-[#171C2C] dark:border-[#202637]">
                <Camera className="size-4" />
              </div>
            </div>

            <div className="flex-1">
              <h3 className="font-semibold text-[#171C2C] dark:text-white">
                {fullName}
              </h3>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {user.email}
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="profile-picture"
                  disabled={uploadProfilePic.isPending}
                />

                <label
                  htmlFor="profile-picture"
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#171C2C] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#252d43] ${
                    uploadProfilePic.isPending
                      ? 'pointer-events-none opacity-60'
                      : ''
                  }`}
                >
                  <ImagePlus className="size-4" />
                  Choose Image
                </label>

                {selectedFile && (
                  <button
                    type="button"
                    onClick={handleUpload}
                    disabled={uploadProfilePic.isPending}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#C49A5A] px-4 py-2.5 text-sm font-semibold text-[#171C2C] transition hover:bg-[#b58b4f] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {uploadProfilePic.isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="size-4" />
                    )}

                    {uploadProfilePic.isPending
                      ? 'Uploading...'
                      : 'Save Picture'}
                  </button>
                )}

                {selectedFile && (
                  <button
                    type="button"
                    onClick={handleCancelSelection}
                    disabled={uploadProfilePic.isPending}
                    className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                Select an image file to preview before uploading.
              </p>
            </div>
          </div>

          {/* Upload Messages */}
          {validationError && (
            <div className="mt-5 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
              <AlertCircle className="size-4 shrink-0" />
              {validationError}
            </div>
          )}

          {uploadProfilePic.isError && (
            <div className="mt-5 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
              <AlertCircle className="size-4 shrink-0" />
              Failed to upload profile picture. Please try again.
            </div>
          )}

          {uploadProfilePic.isSuccess && !selectedFile && (
            <div className="mt-5 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <CheckCircle2 className="size-4 shrink-0" />
              Profile picture updated successfully.
            </div>
          )}
        </div>
      </div>

      {/* Account Information */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#202637]">
        <div className="border-b border-slate-100 px-6 py-5 dark:border-white/10">
          <h2 className="font-semibold text-[#171C2C] dark:text-white">
            Account Information
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Your registered account details.
          </p>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-2">
          {/* First Name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">
              First Name
            </label>

            <div className="flex h-11 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 dark:border-white/10 dark:bg-[#171C2C]">
              <UserRound className="size-4 text-slate-400" />

              <span className="text-sm text-[#171C2C] dark:text-slate-200">
                {user.firstName}
              </span>
            </div>
          </div>

          {/* Last Name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Last Name
            </label>

            <div className="flex h-11 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 dark:border-white/10 dark:bg-[#171C2C]">
              <UserRound className="size-4 text-slate-400" />

              <span className="text-sm text-[#171C2C] dark:text-slate-200">
                {user.lastName}
              </span>
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Email Address
            </label>

            <div className="flex h-11 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 dark:border-white/10 dark:bg-[#171C2C]">
              <Mail className="size-4 text-slate-400" />

              <span className="truncate text-sm text-[#171C2C] dark:text-slate-200">
                {user.email}
              </span>
            </div>
          </div>

          {/* Username */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Username
            </label>

            <div className="flex h-11 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 dark:border-white/10 dark:bg-[#171C2C]">
              <UserRound className="size-4 text-slate-400" />

              <span className="text-sm text-[#171C2C] dark:text-slate-200">
                {user.username || 'Not available'}
              </span>
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Account Role
            </label>

            <div className="flex h-11 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 dark:border-white/10 dark:bg-[#171C2C]">
              <ShieldCheck className="size-4 text-[#C49A5A]" />

              <span className="text-sm font-semibold text-[#171C2C] dark:text-slate-200">
                {user.role}
              </span>
            </div>
          </div>

          {/* Created At */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">
              Member Since
            </label>

            <div className="flex h-11 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 dark:border-white/10 dark:bg-[#171C2C]">
              <CalendarDays className="size-4 text-slate-400" />

              <span className="text-sm text-[#171C2C] dark:text-slate-200">
                {formatDate(user.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-white/10 dark:bg-[#171C2C]/50">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Account information is currently read-only.
          </p>
        </div>
      </div>

      {/* Appearance Settings */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#202637]">
        <div className="border-b border-slate-100 px-6 py-5 dark:border-white/10">
          <h2 className="font-semibold text-[#171C2C] dark:text-white">
            Appearance
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Customize how your dashboard looks.
          </p>
        </div>

        <div className="p-6">
          <p className="mb-4 text-sm font-medium text-slate-700 dark:text-slate-200">
            Theme Preference
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Light Mode */}
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
              className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 text-left transition ${
                theme === 'light'
                  ? 'border-[#C49A5A] bg-[#C49A5A]/5'
                  : 'border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/20'
              }`}
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <Sun className="size-5" />
              </div>

              <div className="flex-1">
                <p className="font-semibold text-[#171C2C] dark:text-white">
                  Light Mode
                </p>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Clean and bright appearance.
                </p>
              </div>

              {theme === 'light' && (
                <CheckCircle2 className="size-5 shrink-0 text-[#C49A5A]" />
              )}
            </button>

            {/* Dark Mode */}
            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 text-left transition ${
                theme === 'dark'
                  ? 'border-[#C49A5A] bg-[#C49A5A]/5'
                  : 'border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/20'
              }`}
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-100">
                <Moon className="size-5" />
              </div>

              <div className="flex-1">
                <p className="font-semibold text-[#171C2C] dark:text-white">
                  Dark Mode
                </p>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Comfortable appearance for low light.
                </p>
              </div>

              {theme === 'dark' && (
                <CheckCircle2 className="size-5 shrink-0 text-[#C49A5A]" />
              )}
            </button>
          </div>

          <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
            Your theme preference is saved automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
