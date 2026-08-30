'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getCourseById, enrollInCourse, getCourseProgress } from '@/lib/api';
import { Course } from '@/types';
import { useAuth } from '@/lib/auth-context';
import {
  BookOpen,
  PlayCircle,
  FileText,
  Clock,
  User,
  CheckCircle,
  ArrowRight,
  ShieldCheck,
  Award,
  Layers,
} from 'lucide-react';

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = Number(params.id);
  const { user } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    async function load() {
      if (!courseId) return;
      setLoading(true);
      try {
        const [courseData, progressData] = await Promise.all([
          getCourseById(courseId),
          user ? getCourseProgress(courseId) : Promise.resolve({ enrolled: false, progressPercentage: 0, completedLessons: [] }),
        ]);
        setCourse(courseData);
        setIsEnrolled(progressData.enrolled);
        setProgressPct(progressData.progressPercentage);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [courseId, user]);

  const handleEnroll = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setEnrolling(true);
    try {
      await enrollInCourse(courseId);
      router.push(`/learn/${courseId}`);
    } catch (e) {
      router.push(`/learn/${courseId}`);
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <h2 className="text-xl font-bold mb-2">Course not found</h2>
        <Link href="/courses" className="text-indigo-600 text-sm font-semibold hover:underline">
          Back to Courses
        </Link>
      </div>
    );
  }

  const lessons = course.lessons || [];
  const quizzes = course.quizzes || [];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Course Info & Curriculum */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
              <div className="flex gap-2 mb-4">
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-600 text-white">
                  {course.category}
                </span>
                <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                  {course.level}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight mb-4">
                {course.title}
              </h1>

              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed mb-6">
                {course.description}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <span className="flex items-center">
                  <User className="w-4 h-4 mr-1 text-indigo-600" />
                  Instructor:{' '}
                  <strong className="ml-1 text-zinc-800 dark:text-zinc-200">
                    {typeof course.instructor === 'object'
                      ? course.instructor.username
                      : 'Lead Instructor'}
                  </strong>
                </span>
                <span className="flex items-center">
                  <Layers className="w-4 h-4 mr-1 text-indigo-600" />
                  {lessons.length} Sequenced Modules
                </span>
                <span className="flex items-center">
                  <Award className="w-4 h-4 mr-1 text-indigo-600" />
                  {quizzes.length > 0 ? 'Auto-Graded Quiz Included' : 'Certificate of Completion'}
                </span>
              </div>
            </div>

            {/* Curriculum Modules */}
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-6 flex items-center justify-between">
                <span>Course Curriculum</span>
                <span className="text-xs font-normal text-zinc-500">{lessons.length} Lessons</span>
              </h2>

              <div className="space-y-3">
                {lessons.map((lesson, idx) => (
                  <div
                    key={lesson.id || idx}
                    className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-800/30 flex items-center justify-between transition"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                        {idx + 1}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {lesson.title}
                        </h4>
                        <div className="flex items-center space-x-3 text-xs text-zinc-400 mt-0.5">
                          <span className="flex items-center">
                            {lesson.contentType === 'video' ? (
                              <PlayCircle className="w-3.5 h-3.5 mr-1 text-red-500" />
                            ) : (
                              <FileText className="w-3.5 h-3.5 mr-1 text-blue-500" />
                            )}
                            {lesson.contentType === 'video' ? 'Video Lesson' : 'Article / Notes'}
                          </span>
                          <span>•</span>
                          <span className="flex items-center">
                            <Clock className="w-3.5 h-3.5 mr-1" />
                            {lesson.duration || '10 mins'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {quizzes.length > 0 && (
                  <div className="p-4 rounded-xl border border-purple-200 dark:border-purple-900/40 bg-purple-50/30 dark:bg-purple-950/20 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-xs">
                        ✓
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          Final Assessment: {quizzes[0].title}
                        </h4>
                        <span className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                          Passing score: {quizzes[0].passingScore}%
                        </span>
                      </div>
                    </div>
                    <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar CTA Card */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs sticky top-24">
              <div className="relative h-48 w-full bg-zinc-100 dark:bg-zinc-800">
                <img
                  src={
                    course.thumbnail ||
                    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80'
                  }
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 space-y-6">
                {isEnrolled ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-emerald-600 dark:text-emerald-400 flex items-center">
                        <CheckCircle className="w-4 h-4 mr-1" /> You are enrolled
                      </span>
                      <span className="text-zinc-500">{progressPct}% complete</span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-2.5 rounded-full transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      ></div>
                    </div>
                    <Link
                      href={`/learn/${course.id}`}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-xs transition flex items-center justify-center space-x-2"
                    >
                      <span>Continue Learning</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center justify-center space-x-2"
                  >
                    <span>{enrolling ? 'Enrolling...' : 'Enroll in this Course'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500">
                  <div className="flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Free lifetime access to course updates</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Award className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>Auto-graded quiz assessment</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>Persistent progress tracking engine</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
