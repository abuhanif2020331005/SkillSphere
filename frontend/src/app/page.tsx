'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { RoleBadge } from '@/components/RoleBadge';
import { DemoSwitcherModal } from '@/components/DemoSwitcherModal';
import {
  GraduationCap,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Shield,
  Layers,
  ArrowRight,
  TrendingUp,
  Award,
  Video,
  FileCheck,
  Users,
  Compass,
  PlayCircle,
} from 'lucide-react';

export default function HomePage() {
  const { user, role } = useAuth();
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-32 bg-gradient-to-b from-indigo-50/50 via-white to-white dark:from-zinc-950 dark:via-zinc-900/50 dark:to-zinc-950">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Tech Stack Badge */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-indigo-700 dark:text-indigo-300 shadow-xs">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>Next.js App Router & Strapi v5 Architecture</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Next-Gen Learning with{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 bg-clip-text text-transparent">
                4-Role Access Control
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed">
              A comprehensive LMS with sequenced lesson navigation, persistent progress tracking, server-side auto-graded quizzes, draft/published blogs, and full admin role governance.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="/courses"
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2 group"
              >
                <BookOpen className="w-5 h-5" />
                <span>Explore Courses</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <button
                onClick={() => setIsDemoModalOpen(true)}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 shadow-xs transition-all flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>Quick Role Demo Switcher</span>
              </button>
            </div>

            {/* Current Role status if logged in */}
            {user && (
              <div className="pt-2 flex items-center justify-center space-x-2 text-xs text-zinc-500">
                <span>Logged in as: <strong className="text-zinc-800 dark:text-zinc-200">{user.username}</strong></span>
                <RoleBadge role={role} size="sm" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4 Roles Permission Matrix Showcase */}
      <section className="py-20 bg-zinc-100/60 dark:bg-zinc-900/40 border-y border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
              Role-Based Access Control
            </h2>
            <h3 className="text-3xl font-extrabold text-zinc-900 dark:text-white">
              Strict 4-Role Architecture Matrix
            </h3>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Each user role is strictly enforced on the Strapi backend controllers and database level.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Admin Card */}
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-purple-200 dark:border-purple-900/40 shadow-xs flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-lg text-zinc-900 dark:text-white">Admin</h4>
                  <RoleBadge role="Admin" size="sm" />
                </div>
                <p className="text-xs text-zinc-500 mb-4">
                  Full platform governance, user role promotion, and cross-platform content control.
                </p>
                <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
                  <li className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 mr-2 shrink-0" />
                    <span>Manage all users & assign roles</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 mr-2 shrink-0" />
                    <span>Platform analytics dashboard</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 mr-2 shrink-0" />
                    <span>Full control over courses & blogs</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/admin"
                className="mt-6 inline-flex items-center justify-center w-full py-2 px-3 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 hover:bg-purple-100 transition"
              >
                Access Admin Panel <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            {/* Content Manager Card */}
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-blue-200 dark:border-blue-900/40 shadow-xs flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-lg text-zinc-900 dark:text-white">Content Manager</h4>
                  <RoleBadge role="Content Manager" size="sm" />
                </div>
                <p className="text-xs text-zinc-500 mb-4">
                  Manages global courses, structured lessons, and writes/publishes platform blogs.
                </p>
                <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
                  <li className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 mr-2 shrink-0" />
                    <span>Create & manage all courses</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 mr-2 shrink-0" />
                    <span>Write & publish blog posts</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 mr-2 shrink-0" />
                    <span>Draft vs Published control</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/content"
                className="mt-6 inline-flex items-center justify-center w-full py-2 px-3 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 hover:bg-blue-100 transition"
              >
                Access Content Studio <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            {/* Instructor Card */}
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-amber-200 dark:border-amber-900/40 shadow-xs flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-lg text-zinc-900 dark:text-white">Instructor</h4>
                  <RoleBadge role="Instructor" size="sm" />
                </div>
                <p className="text-xs text-zinc-500 mb-4">
                  Creates own courses, adds sequenced lessons, quizzes, and tracks enrolled students.
                </p>
                <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
                  <li className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 mr-2 shrink-0" />
                    <span>Manage own courses & lessons</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 mr-2 shrink-0" />
                    <span>Create quizzes with auto-grading</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 mr-2 shrink-0" />
                    <span>Track student progress in own courses</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/instructor"
                className="mt-6 inline-flex items-center justify-center w-full py-2 px-3 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 hover:bg-amber-100 transition"
              >
                Access Instructor Portal <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            {/* Student Card */}
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-emerald-200 dark:border-emerald-900/40 shadow-xs flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                  <Users className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-lg text-zinc-900 dark:text-white">Student</h4>
                  <RoleBadge role="Student" size="sm" />
                </div>
                <p className="text-xs text-zinc-500 mb-4">
                  Enrolls in courses, navigates sequenced lessons, completes progress, and takes quizzes.
                </p>
                <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
                  <li className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mr-2 shrink-0" />
                    <span>Course enrollment & sequence player</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mr-2 shrink-0" />
                    <span>Persistent progress tracking (%)</span>
                  </li>
                  <li className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mr-2 shrink-0" />
                    <span>Instant quiz score calculation</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/student"
                className="mt-6 inline-flex items-center justify-center w-full py-2 px-3 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 hover:bg-emerald-100 transition"
              >
                Access Student Workspace <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Differentiator Features Highlight */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
              Differentiator Highlights
            </h2>
            <h3 className="text-3xl font-extrabold text-zinc-900 dark:text-white">
              Built for Excellence & Deep Evaluation
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs flex space-x-5">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-lg text-zinc-900 dark:text-white">
                  1. Real-Time Progress Tracking Engine
                </h4>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Calculates progress percentage dynamically upon completing each lesson. Stored per student enrollment record in the database, retaining accuracy across device switches and page refreshes.
                </p>
              </div>
            </div>

            <div className="p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs flex space-x-5">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <FileCheck className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-lg text-zinc-900 dark:text-white">
                  2. Secure Server-Side Quiz Auto-Grading
                </h4>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Correct answers are stripped from API payloads sent to students to prevent client-side inspection. Submitted answers are evaluated securely on the Strapi backend with immediate score feedback.
                </p>
              </div>
            </div>

            <div className="p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs flex space-x-5">
              <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <Shield className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-lg text-zinc-900 dark:text-white">
                  3. Dedicated Admin Panel & Role Management
                </h4>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Centralized control panel for administrators to view platform-wide metrics (users, enrollments, courses, quizzes) and update user roles dynamically with immediate database synchronization.
                </p>
              </div>
            </div>

            <div className="p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs flex space-x-5">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-lg text-zinc-900 dark:text-white">
                  4. Blog System with Draft vs Published States
                </h4>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Content Managers and Admins can draft articles privately. Strapi policies ensure only published articles are accessible to the public and students.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Modal */}
      <DemoSwitcherModal isOpen={isDemoModalOpen} onClose={() => setIsDemoModalOpen(false)} />
    </div>
  );
}
