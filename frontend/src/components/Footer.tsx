import React from 'react';
import Link from 'next/link';
import { GraduationCap, Shield, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg tracking-tight text-zinc-900 dark:text-white">
                SkillSphere LMS
              </span>
            </div>
            <p className="text-sm text-zinc-500 max-w-sm">
              An enterprise-grade Learning Management System featuring strict 4-Role RBAC, sequenced lesson players, persistent progress tracking, server-side auto-graded quizzes, and draft/published blog publishing.
            </p>
            <div className="flex items-center space-x-2 pt-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Shield className="w-3.5 h-3.5 mr-1" /> Next.js + Strapi + Vercel + Railway
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-200 mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/courses" className="hover:text-indigo-600 transition">
                  Course Catalog
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-indigo-600 transition">
                  Platform Blog & Insights
                </Link>
              </li>
              <li>
                <Link href="/student" className="hover:text-indigo-600 transition">
                  Student Learning Portal
                </Link>
              </li>
              <li>
                <Link href="/instructor" className="hover:text-indigo-600 transition">
                  Instructor Studio
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-200 mb-3">
              Administration & Roles
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/admin" className="hover:text-indigo-600 transition">
                  Admin Control Panel
                </Link>
              </li>
              <li>
                <Link href="/content" className="hover:text-indigo-600 transition">
                  Content Management
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-indigo-600 transition">
                  Authentication & RBAC
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500">
          <p>© 2026 SkillSphere LMS. All rights reserved.</p>
          <p className="flex items-center mt-2 sm:mt-0">
            Enterprise Headless Learning Management Platform
          </p>
        </div>
      </div>
    </footer>
  );
};
