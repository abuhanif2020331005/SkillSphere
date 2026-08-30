'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getMyEnrollments, getMyQuizSubmissions } from '@/lib/api';
import { Enrollment, QuizSubmission } from '@/types';
import { useAuth } from '@/lib/auth-context';
import { RoleBadge } from '@/components/RoleBadge';
import {
  BookOpen,
  GraduationCap,
  Award,
  TrendingUp,
  Clock,
  ArrowRight,
  CheckCircle,
  PlayCircle,
  Sparkles,
} from 'lucide-react';

export default function StudentDashboardPage() {
  const { user, role } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [submissions, setSubmissions] = useState<QuizSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [enrollmentData, quizData] = await Promise.all([
          getMyEnrollments(),
          getMyQuizSubmissions(),
        ]);
        setEnrollments(enrollmentData);
        setSubmissions(quizData);
      } catch (err) {
        console.error('Error loading student dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const totalEnrolled = enrollments.length;
  const completedCourses = enrollments.filter((e) => e.isCompleted || e.progressPercentage >= 100).length;
  const averageProgress =
    totalEnrolled > 0
      ? Math.round(enrollments.reduce((acc, curr) => acc + (curr.progressPercentage || 0), 0) / totalEnrolled)
      : 0;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-xs mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                Welcome back, {user?.username || 'Student'}!
              </h1>
              <RoleBadge role={role || 'Student'} size="md" />
            </div>
            <p className="text-xs text-zinc-500">
              Track your active enrollments, resume lessons, and check your assessment scores.
            </p>
          </div>

          <Link
            href="/courses"
            className="inline-flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
          >
            <BookOpen className="w-4 h-4" />
            <span>Browse More Courses</span>
          </Link>
        </div>

        {/* Stats Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          <div className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-black text-zinc-900 dark:text-white">{totalEnrolled}</span>
              <p className="text-xs text-zinc-500 font-medium">Enrolled Courses</p>
            </div>
          </div>

          <div className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-black text-zinc-900 dark:text-white">{averageProgress}%</span>
              <p className="text-xs text-zinc-500 font-medium">Average Progress</p>
            </div>
          </div>

          <div className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-black text-zinc-900 dark:text-white">{completedCourses}</span>
              <p className="text-xs text-zinc-500 font-medium">Completed Courses</p>
            </div>
          </div>
        </div>

        {/* My Enrolled Courses List */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
              <GraduationCap className="w-5 h-5 text-indigo-600" />
              <span>My Enrolled Courses</span>
            </h2>
            <span className="text-xs text-zinc-500">{enrollments.length} Active Courses</span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
              {[1, 2].map((i) => (
                <div key={i} className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-2xl"></div>
              ))}
            </div>
          ) : enrollments.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <BookOpen className="w-12 h-12 text-zinc-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">No enrollments yet</h3>
              <p className="text-xs text-zinc-500 mt-1 mb-4">You haven&apos;t enrolled in any courses yet.</p>
              <Link
                href="/courses"
                className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700"
              >
                Find a Course
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.map((enr) => {
                const course = enr.course;
                if (!course) return null;
                const pct = enr.progressPercentage || 0;
                const lessonsCount = course.lessons?.length || 0;
                const completedCount = enr.completedLessons?.length || 0;

                return (
                  <div
                    key={enr.id}
                    className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-40 w-full bg-zinc-100 dark:bg-zinc-800">
                        <img
                          src={
                            course.thumbnail ||
                            'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80'
                          }
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3">
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-600 text-white shadow-xs">
                            {course.category}
                          </span>
                        </div>
                      </div>

                      <div className="p-5">
                        <h3 className="text-sm font-bold text-zinc-900 dark:text-white line-clamp-2 mb-3">
                          {course.title}
                        </h3>

                        {/* Progress Bar */}
                        <div className="space-y-1.5 mb-4">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="text-zinc-600 dark:text-zinc-400">
                              {completedCount} of {lessonsCount} lessons done
                            </span>
                            <span className="text-indigo-600 dark:text-indigo-400">{pct}%</span>
                          </div>
                          <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      <Link
                        href={`/learn/${course.id}`}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center space-x-1.5"
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>Continue Learning</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quiz Submissions History */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
              <Award className="w-5 h-5 text-purple-600" />
              <span>My Assessment History</span>
            </h2>
            <span className="text-xs text-zinc-500">{submissions.length} Submissions</span>
          </div>

          {submissions.length === 0 ? (
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 text-center">
              No quiz attempts recorded yet. Quizzes can be taken at the end of each course.
            </div>
          ) : (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {submissions.map((sub) => (
                  <div key={sub.id} className="p-4 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        {sub.quiz?.title || 'Course Assessment'}
                      </h4>
                      <span className="text-[11px] text-zinc-400">
                        Submitted: {new Date(sub.submittedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        {sub.score}/{sub.totalQuestions} ({sub.percentage}%)
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          sub.passed
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                        }`}
                      >
                        {sub.passed ? 'PASSED' : 'RETAKE'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
