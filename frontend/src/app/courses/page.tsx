'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCourses, getMyEnrollments, enrollInCourse } from '@/lib/api';
import { Course, Enrollment } from '@/types';
import { useAuth } from '@/lib/auth-context';
import {
  BookOpen,
  Search,
  Filter,
  Layers,
  Clock,
  User,
  ArrowRight,
  CheckCircle,
  Sparkles,
} from 'lucide-react';

export default function CoursesPage() {
  const { user, role } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Record<number, Enrollment>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState<number | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [courseList, myEnrollments] = await Promise.all([
          getCourses(),
          user ? getMyEnrollments() : Promise.resolve([]),
        ]);

        setCourses(courseList);

        const enrollMap: Record<number, Enrollment> = {};
        myEnrollments.forEach((e) => {
          const cId = e.course?.id || (typeof e.course === 'number' ? e.course : 0);
          if (cId) enrollMap[cId] = e;
        });
        setEnrollments(enrollMap);
      } catch (err) {
        console.error('Error loading courses:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  const handleEnroll = async (courseId: number) => {
    if (!user) {
      window.location.href = '/login';
      return;
    }
    setEnrollingId(courseId);
    try {
      const enrollment = await enrollInCourse(courseId);
      setEnrollments((prev) => ({ ...prev, [courseId]: enrollment }));
      window.location.href = `/learn/${courseId}`;
    } catch (err) {
      console.error('Enrollment error:', err);
      // If mock/offline or direct jump
      window.location.href = `/learn/${courseId}`;
    } finally {
      setEnrollingId(null);
    }
  };

  const categories = ['All', 'Web Development', 'Mobile App', 'Data Science', 'UI/UX Design', 'Cloud & DevOps'];
  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  const filteredCourses = courses.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCat = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesLvl = selectedLevel === 'All' || c.level === selectedLevel;
    return matchesSearch && matchesCat && matchesLvl;
  });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-10 text-center sm:text-left sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Explore Courses
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Browse top-tier technical courses with interactive lessons and auto-graded assessments.
            </p>
          </div>
          {role === 'Instructor' || role === 'Admin' || role === 'Content Manager' ? (
            <Link
              href={role === 'Instructor' ? '/instructor' : role === 'Content Manager' ? '/content' : '/admin'}
              className="mt-4 sm:mt-0 inline-flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 shadow-xs transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>Manage Course Library</span>
            </Link>
          ) : null}
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xs mb-8 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between md:gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search courses by topic, title, keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400"
            />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="py-2 px-3 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-700 dark:text-zinc-300 font-medium focus:outline-hidden"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="py-2 px-3 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-700 dark:text-zinc-300 font-medium focus:outline-hidden"
            >
              {levels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl === 'All' ? 'All Levels' : lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 bg-zinc-200 dark:bg-zinc-800 rounded-2xl"></div>
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <BookOpen className="w-12 h-12 text-zinc-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">No courses found</h3>
            <p className="text-xs text-zinc-500 mt-1">Try adjusting your search criteria or category filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const enrollment = enrollments[course.id];
              const isEnrolled = !!enrollment;
              const progressPct = enrollment?.progressPercentage || 0;

              return (
                <div
                  key={course.id}
                  className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Thumbnail */}
                    <div className="relative h-44 w-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                      <img
                        src={
                          course.thumbnail ||
                          'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80'
                        }
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 left-3 flex gap-2">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-600 text-white shadow-xs">
                          {course.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-zinc-900/80 text-white backdrop-blur-xs">
                          {course.level}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      <h3 className="text-base font-bold text-zinc-900 dark:text-white line-clamp-2 mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 mb-4">
                        {course.description}
                      </p>

                      <div className="flex items-center justify-between text-xs text-zinc-500 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                        <span className="flex items-center">
                          <Layers className="w-3.5 h-3.5 mr-1" />
                          {course.lessons?.length || 0} Lessons
                        </span>
                        {course.instructor && (
                          <span className="flex items-center">
                            <User className="w-3.5 h-3.5 mr-1" />
                            {typeof course.instructor === 'object'
                              ? course.instructor.username
                              : 'Instructor'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Action */}
                  <div className="p-5 pt-0">
                    {isEnrolled ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-emerald-600 dark:text-emerald-400 flex items-center">
                            <CheckCircle className="w-3.5 h-3.5 mr-1" /> Enrolled
                          </span>
                          <span className="text-zinc-500">{progressPct}% Done</span>
                        </div>
                        <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progressPct}%` }}
                          ></div>
                        </div>
                        <Link
                          href={`/learn/${course.id}`}
                          className="w-full mt-2 inline-flex items-center justify-center py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition"
                        >
                          Continue Learning <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                        </Link>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/courses/${course.id}`}
                          className="flex-1 py-2.5 px-3 text-center border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-semibold text-xs rounded-xl text-zinc-700 dark:text-zinc-300 transition"
                        >
                          Details
                        </Link>
                        <button
                          onClick={() => handleEnroll(course.id)}
                          disabled={enrollingId === course.id}
                          className="flex-1 py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center justify-center space-x-1"
                        >
                          <span>{enrollingId === course.id ? 'Enrolling...' : 'Enroll Now'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
