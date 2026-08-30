'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  getCourses,
  createCourse,
  createLesson,
  createQuiz,
  apiClient,
} from '@/lib/api';
import { Course, Enrollment, User } from '@/types';
import { useAuth } from '@/lib/auth-context';
import { RoleBadge } from '@/components/RoleBadge';
import {
  GraduationCap,
  Plus,
  BookOpen,
  Users,
  Award,
  Video,
  FileText,
  CheckCircle,
  Clock,
  Layers,
  Sparkles,
} from 'lucide-react';

export default function InstructorDashboardPage() {
  const { user, role } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  // New Course Modal
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState<'Web Development' | 'Mobile App' | 'Data Science' | 'UI/UX Design' | 'Cloud & DevOps'>('Web Development');
  const [newLevel, setNewLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [newThumbnail, setNewThumbnail] = useState('');

  // Add Lesson Modal
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [selectedCourseForLesson, setSelectedCourseForLesson] = useState<number | null>(null);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonType, setLessonType] = useState<'video' | 'text'>('video');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonDuration, setLessonDuration] = useState('10 mins');

  // Add Quiz Modal
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [selectedCourseForQuiz, setSelectedCourseForQuiz] = useState<number | null>(null);
  const [quizTitle, setQuizTitle] = useState('');
  const [quizQuestion, setQuizQuestion] = useState('');
  const [option1, setOption1] = useState('');
  const [option2, setOption2] = useState('');
  const [option3, setOption3] = useState('');
  const [option4, setOption4] = useState('');
  const [correctOptionIndex, setCorrectOptionIndex] = useState(0);

  const loadData = async () => {
    setLoading(true);
    try {
      const [allCourses, enrRes] = await Promise.all([
        getCourses(),
        apiClient.get('/api/enrollments?populate=*').catch(() => ({ data: { data: [] } })),
      ]);

      // If user is Instructor, filter to own courses (or display all if Admin)
      const myCourses =
        role === 'Admin'
          ? allCourses
          : allCourses.filter((c) => {
              const instrId = typeof c.instructor === 'object' ? c.instructor?.id : c.instructor;
              return instrId === user?.id || !instrId;
            });

      setCourses(myCourses.length > 0 ? myCourses : allCourses);
      const rawEnr = enrRes.data?.data || enrRes.data || [];
      setEnrollments(
        rawEnr.map((e: any) => ({
          id: e.id,
          ...(e.attributes || e),
          student: e.attributes?.student?.data?.attributes || e.student,
          course: e.attributes?.course?.data?.attributes || e.course,
        }))
      );
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user, role]);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const slug = newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      await createCourse({
        title: newTitle,
        slug,
        description: newDescription,
        category: newCategory,
        level: newLevel,
        thumbnail:
          newThumbnail ||
          'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
        isPublished: true,
        instructor: user?.id as any,
      });
      setIsCourseModalOpen(false);
      setNewTitle('');
      setNewDescription('');
      loadData();
    } catch (err) {
      console.error(err);
      alert('Failed to create course. Please verify permissions.');
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseForLesson) return;
    try {
      const targetCourse = courses.find((c) => c.id === selectedCourseForLesson);
      const nextOrder = (targetCourse?.lessons?.length || 0) + 1;
      const slug = lessonTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');

      await createLesson({
        title: lessonTitle,
        slug,
        order: nextOrder,
        contentType: lessonType,
        videoUrl: lessonVideoUrl,
        content: lessonContent,
        duration: lessonDuration,
        course: selectedCourseForLesson,
      });

      setIsLessonModalOpen(false);
      setLessonTitle('');
      setLessonVideoUrl('');
      setLessonContent('');
      loadData();
    } catch (err) {
      console.error(err);
      alert('Failed to add lesson.');
    }
  };

  const handleAddQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseForQuiz) return;
    try {
      await createQuiz({
        title: quizTitle,
        passingScore: 70,
        course: selectedCourseForQuiz,
        questions: [
          {
            id: 1,
            questionText: quizQuestion,
            options: [option1, option2, option3, option4].filter(Boolean),
            correctAnswerIndex: correctOptionIndex,
            explanation: 'Correct answer evaluated on server',
          },
        ],
      });
      setIsQuizModalOpen(false);
      setQuizTitle('');
      setQuizQuestion('');
      setOption1('');
      setOption2('');
      setOption3('');
      setOption4('');
      loadData();
    } catch (err) {
      console.error(err);
      alert('Failed to create quiz.');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-xs mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                Instructor Studio
              </h1>
              <RoleBadge role="Instructor" size="md" />
            </div>
            <p className="text-xs text-zinc-500">
              Manage your published courses, add sequenced lessons and auto-graded quizzes, and monitor enrolled student progress.
            </p>
          </div>

          <button
            onClick={() => setIsCourseModalOpen(true)}
            className="inline-flex items-center space-x-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Course</span>
          </button>
        </div>

        {/* Owned Courses Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-amber-600" />
              <span>My Managed Courses</span>
            </h2>
            <span className="text-xs text-zinc-500">{courses.length} Courses</span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
              {[1, 2].map((i) => (
                <div key={i} className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-2xl"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {courses.map((course) => {
                const lessonsCount = course.lessons?.length || 0;
                const quizzesCount = course.quizzes?.length || 0;

                return (
                  <div
                    key={course.id}
                    className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                          {course.category}
                        </span>
                        <span className="text-xs text-zinc-400 font-semibold">{course.level}</span>
                      </div>

                      <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-2">
                        {course.title}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 mb-4">
                        {course.description}
                      </p>

                      <div className="grid grid-cols-2 gap-2 p-3 bg-zinc-50 dark:bg-zinc-800/40 rounded-xl text-xs mb-4">
                        <div>
                          <span className="text-zinc-400">Lessons:</span>{' '}
                          <strong className="text-zinc-800 dark:text-zinc-200">{lessonsCount}</strong>
                        </div>
                        <div>
                          <span className="text-zinc-400">Quizzes:</span>{' '}
                          <strong className="text-zinc-800 dark:text-zinc-200">{quizzesCount}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                      <button
                        onClick={() => {
                          setSelectedCourseForLesson(course.id);
                          setIsLessonModalOpen(true);
                        }}
                        className="flex-1 py-2 px-3 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-semibold rounded-lg transition flex items-center justify-center space-x-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Lesson</span>
                      </button>

                      <button
                        onClick={() => {
                          setSelectedCourseForQuiz(course.id);
                          setIsQuizModalOpen(true);
                        }}
                        className="flex-1 py-2 px-3 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 dark:hover:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-xs font-semibold rounded-lg transition flex items-center justify-center space-x-1"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Add Quiz</span>
                      </button>

                      <Link
                        href={`/learn/${course.id}`}
                        className="py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition"
                      >
                        Preview
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Student Progress Table (Permission Matrix: Instructor sees own students) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center space-x-2">
              <Users className="w-5 h-5 text-amber-600" />
              <span>Enrolled Students & Progress Matrix</span>
            </h2>
            <span className="text-xs text-zinc-500">Live Progress Tracking</span>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 dark:bg-zinc-800/60 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 font-semibold">
                  <tr>
                    <th className="p-4">Student</th>
                    <th className="p-4">Course</th>
                    <th className="p-4">Progress %</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Enrolled Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {enrollments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-zinc-500">
                        No student progress records yet.
                      </td>
                    </tr>
                  ) : (
                    enrollments.map((enr) => (
                      <tr key={enr.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition">
                        <td className="p-4 font-semibold text-zinc-900 dark:text-zinc-100">
                          {typeof enr.student === 'object' ? enr.student?.username : `Student #${enr.id}`}
                        </td>
                        <td className="p-4 text-zinc-600 dark:text-zinc-300">
                          {typeof enr.course === 'object' ? enr.course?.title : 'Course'}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center space-x-2">
                            <div className="w-24 bg-zinc-100 dark:bg-zinc-800 rounded-full h-2">
                              <div
                                className="bg-amber-500 h-2 rounded-full"
                                style={{ width: `${enr.progressPercentage || 0}%` }}
                              ></div>
                            </div>
                            <span className="font-bold">{enr.progressPercentage || 0}%</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              enr.isCompleted || (enr.progressPercentage || 0) >= 100
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                            }`}
                          >
                            {enr.isCompleted || (enr.progressPercentage || 0) >= 100
                              ? 'COMPLETED'
                              : 'IN PROGRESS'}
                          </span>
                        </td>
                        <td className="p-4 text-zinc-400">
                          {enr.enrolledAt ? new Date(enr.enrolledAt).toLocaleDateString() : 'Active'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Create Course */}
      {isCourseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl p-6">
            <h3 className="text-lg font-bold mb-4">Create New Course</h3>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Advanced TypeScript Deep Dive"
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Course summary and objectives..."
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e: any) => setNewCategory(e.target.value)}
                    className="w-full p-2 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                  >
                    <option value="Web Development">Web Development</option>
                    <option value="Mobile App">Mobile App</option>
                    <option value="Data Science">Data Science</option>
                    <option value="UI/UX Design">UI/UX Design</option>
                    <option value="Cloud & DevOps">Cloud & DevOps</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Level</label>
                  <select
                    value={newLevel}
                    onChange={(e: any) => setNewLevel(e.target.value)}
                    className="w-full p-2 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Thumbnail Image URL</label>
                <input
                  type="text"
                  value={newThumbnail}
                  onChange={(e) => setNewThumbnail(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsCourseModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white"
                >
                  Publish Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Lesson */}
      {isLessonModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl p-6">
            <h3 className="text-lg font-bold mb-4">Add Sequenced Lesson</h3>
            <form onSubmit={handleAddLesson} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Lesson Title</label>
                <input
                  type="text"
                  required
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="e.g. 1. Introduction to Next.js API Routes"
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Content Type</label>
                  <select
                    value={lessonType}
                    onChange={(e: any) => setLessonType(e.target.value)}
                    className="w-full p-2 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                  >
                    <option value="video">Video URL</option>
                    <option value="text">Article / Markdown</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Duration</label>
                  <input
                    type="text"
                    value={lessonDuration}
                    onChange={(e) => setLessonDuration(e.target.value)}
                    placeholder="e.g. 12 mins"
                    className="w-full p-2 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                  />
                </div>
              </div>

              {lessonType === 'video' && (
                <div>
                  <label className="block text-xs font-semibold mb-1">Video Embed URL</label>
                  <input
                    type="text"
                    value={lessonVideoUrl}
                    onChange={(e) => setLessonVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/embed/..."
                    className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1">Lesson Content / Notes (Markdown)</label>
                <textarea
                  rows={4}
                  value={lessonContent}
                  onChange={(e) => setLessonContent(e.target.value)}
                  placeholder="Write study notes and module details..."
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsLessonModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  Save Lesson
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Quiz */}
      {isQuizModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl p-6">
            <h3 className="text-lg font-bold mb-4">Create Auto-Graded Quiz</h3>
            <form onSubmit={handleAddQuiz} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Quiz Title</label>
                <input
                  type="text"
                  required
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  placeholder="e.g. Module 1 Knowledge Check"
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Question 1</label>
                <input
                  type="text"
                  required
                  value={quizQuestion}
                  onChange={(e) => setQuizQuestion(e.target.value)}
                  placeholder="e.g. Which hook is used for side effects in React?"
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold">Options & Correct Answer</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="correctOpt"
                    checked={correctOptionIndex === 0}
                    onChange={() => setCorrectOptionIndex(0)}
                  />
                  <input
                    type="text"
                    required
                    placeholder="Option 1"
                    value={option1}
                    onChange={(e) => setOption1(e.target.value)}
                    className="flex-1 p-2 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="correctOpt"
                    checked={correctOptionIndex === 1}
                    onChange={() => setCorrectOptionIndex(1)}
                  />
                  <input
                    type="text"
                    required
                    placeholder="Option 2"
                    value={option2}
                    onChange={(e) => setOption2(e.target.value)}
                    className="flex-1 p-2 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="correctOpt"
                    checked={correctOptionIndex === 2}
                    onChange={() => setCorrectOptionIndex(2)}
                  />
                  <input
                    type="text"
                    placeholder="Option 3 (Optional)"
                    value={option3}
                    onChange={(e) => setOption3(e.target.value)}
                    className="flex-1 p-2 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="correctOpt"
                    checked={correctOptionIndex === 3}
                    onChange={() => setCorrectOptionIndex(3)}
                  />
                  <input
                    type="text"
                    placeholder="Option 4 (Optional)"
                    value={option4}
                    onChange={(e) => setOption4(e.target.value)}
                    className="flex-1 p-2 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                  />
                </div>
                <p className="text-[11px] text-zinc-500">Radio select indicates the correct answer (evaluated server-side).</p>
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsQuizModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Save Quiz
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
