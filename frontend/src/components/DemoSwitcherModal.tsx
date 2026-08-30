'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { UserRole } from '@/types';
import { Shield, BookOpen, GraduationCap, Users, Sparkles, Check, ArrowRight } from 'lucide-react';
import { RoleBadge } from './RoleBadge';

interface DemoSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoSwitcherModal: React.FC<DemoSwitcherModalProps> = ({ isOpen, onClose }) => {
  const { role, switchDemoRole } = useAuth();
  const [loadingRole, setLoadingRole] = useState<UserRole | null>(null);

  if (!isOpen) return null;

  const rolesConfig: Array<{
    role: UserRole;
    icon: React.ReactNode;
    email: string;
    description: string;
    capabilities: string[];
    bgGradient: string;
  }> = [
    {
      role: 'Admin',
      icon: <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
      email: 'admin@lms.com',
      description: 'Superuser with full control over user roles, platform analytics, and all content.',
      capabilities: ['Promote / Change user roles', 'Platform analytics dashboard', 'Full control over courses & blogs'],
      bgGradient: 'hover:border-purple-500 hover:bg-purple-50/50 dark:hover:bg-purple-950/20',
    },
    {
      role: 'Content Manager',
      icon: <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />,
      email: 'manager@lms.com',
      description: 'Creates and manages the entire course library and writes/publishes blog articles.',
      capabilities: ['Create & edit all courses & lessons', 'Write, draft & publish blog posts', 'No user role management'],
      bgGradient: 'hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/20',
    },
    {
      role: 'Instructor',
      icon: <GraduationCap className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
      email: 'instructor@lms.com',
      description: 'Manages own courses, adds sequenced lessons & quizzes, and tracks enrolled students.',
      capabilities: ['Manage own courses & lessons', 'Create MCQ quizzes with auto-grading', 'View student progress in own courses'],
      bgGradient: 'hover:border-amber-500 hover:bg-amber-50/50 dark:hover:bg-amber-950/20',
    },
    {
      role: 'Student',
      icon: <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
      email: 'student@lms.com',
      description: 'Learner who enrolls in courses, watches lessons, completes progress, and takes quizzes.',
      capabilities: ['Enroll in courses & sequence player', 'Persistent % progress tracking', 'Instant auto-graded quizzes'],
      bgGradient: 'hover:border-emerald-500 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20',
    },
  ];

  const handleSelectRole = async (targetRole: UserRole) => {
    setLoadingRole(targetRole);
    try {
      await switchDemoRole(targetRole);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-zinc-900 to-zinc-800 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-600/30 border border-indigo-500/40 rounded-lg">
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold">1-Click Role Switcher (Live Demo)</h2>
              <p className="text-xs text-zinc-300">
                Instantly switch accounts to evaluate all 4 user role workflows
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-1 rounded-md text-sm font-medium transition"
          >
            ✕
          </button>
        </div>

        {/* Roles Grid */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[75vh] overflow-y-auto">
          {rolesConfig.map((item) => {
            const isCurrent = role === item.role;
            const isLoading = loadingRole === item.role;

            return (
              <div
                key={item.role}
                onClick={() => !isLoading && handleSelectRole(item.role)}
                className={`group relative p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                  isCurrent
                    ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20 dark:border-indigo-500'
                    : `border-zinc-200 dark:border-zinc-800 ${item.bgGradient}`
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 rounded-md bg-zinc-100 dark:bg-zinc-800">
                        {item.icon}
                      </div>
                      <span className="font-bold text-sm text-zinc-900 dark:text-white">
                        {item.role}
                      </span>
                    </div>
                    {isCurrent ? (
                      <span className="inline-flex items-center text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        <Check className="w-3.5 h-3.5 mr-1" /> Active
                      </span>
                    ) : (
                      <RoleBadge role={item.role} size="sm" />
                    )}
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-3 line-clamp-2">
                    {item.description}
                  </p>

                  <div className="space-y-1 mb-3">
                    {item.capabilities.map((cap, idx) => (
                      <div key={idx} className="flex items-center text-[11px] text-zinc-500 dark:text-zinc-400">
                        <span className="w-1 h-1 rounded-full bg-zinc-400 mr-1.5"></span>
                        {cap}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-zinc-400 font-mono">{item.email}</span>
                  <span className="font-medium text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform flex items-center">
                    {isLoading ? 'Switching...' : isCurrent ? 'Current' : 'Switch'}
                    {!isLoading && !isCurrent && <ArrowRight className="w-3 h-3 ml-1" />}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
          <span>Password for all demo accounts: <code className="text-zinc-700 dark:text-zinc-300 font-mono bg-zinc-200 dark:bg-zinc-700 px-1 py-0.5 rounded">...Password123!</code></span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg font-medium hover:opacity-90 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
