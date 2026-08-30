'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { UserRole } from '@/types';
import { GraduationCap, Sparkles, ArrowRight, Shield, BookOpen, Users } from 'lucide-react';
import { RoleBadge } from '@/components/RoleBadge';

export default function LoginPage() {
  const router = useRouter();
  const { login, switchDemoRole } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(identifier, password);
      router.push('/');
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.error?.message || 'Invalid credentials. You can use the quick demo presets below.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    setLoading(true);
    setError(null);
    try {
      await switchDemoRole(role);
      router.push(
        role === 'Admin'
          ? '/admin'
          : role === 'Content Manager'
          ? '/content'
          : role === 'Instructor'
          ? '/instructor'
          : '/student'
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-950">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white mx-auto mb-3 shadow-md shadow-indigo-600/30">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">Sign in to LMS</h1>
          <p className="text-xs text-zinc-500 mt-1">Access your courses, dashboard, and role permissions.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Email or Username
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. student@lms.com"
              className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/20 transition disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* 1-Click Role Presets */}
        <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center space-x-2 mb-3 text-xs font-bold text-zinc-500">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>Instant Demo Role Presets:</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleDemoLogin('Admin')}
              className="p-2.5 rounded-xl border border-purple-200 dark:border-purple-900/50 hover:bg-purple-50 dark:hover:bg-purple-950/20 text-left transition"
            >
              <span className="block text-xs font-bold text-purple-700 dark:text-purple-300">Admin</span>
              <span className="text-[10px] text-zinc-400">admin@lms.com</span>
            </button>

            <button
              onClick={() => handleDemoLogin('Content Manager')}
              className="p-2.5 rounded-xl border border-blue-200 dark:border-blue-900/50 hover:bg-blue-50 dark:hover:bg-blue-950/20 text-left transition"
            >
              <span className="block text-xs font-bold text-blue-700 dark:text-blue-300">Content Mgr</span>
              <span className="text-[10px] text-zinc-400">manager@lms.com</span>
            </button>

            <button
              onClick={() => handleDemoLogin('Instructor')}
              className="p-2.5 rounded-xl border border-amber-200 dark:border-amber-900/50 hover:bg-amber-50 dark:hover:bg-amber-950/20 text-left transition"
            >
              <span className="block text-xs font-bold text-amber-700 dark:text-amber-300">Instructor</span>
              <span className="text-[10px] text-zinc-400">instructor@lms.com</span>
            </button>

            <button
              onClick={() => handleDemoLogin('Student')}
              className="p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-900/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-left transition"
            >
              <span className="block text-xs font-bold text-emerald-700 dark:text-emerald-300">Student</span>
              <span className="text-[10px] text-zinc-400">student@lms.com</span>
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-zinc-500">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-indigo-600 font-bold hover:underline">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}
