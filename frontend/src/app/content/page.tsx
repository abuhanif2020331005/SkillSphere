'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  getCourses,
  createCourse,
  deleteCourse,
  getBlogPosts,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} from '@/lib/api';
import { Course, BlogPost } from '@/types';
import { useAuth } from '@/lib/auth-context';
import { RoleBadge } from '@/components/RoleBadge';
import {
  BookOpen,
  FileText,
  Plus,
  Trash2,
  Edit,
  Eye,
  CheckCircle,
  Clock,
  Layers,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export default function ContentManagerPage() {
  const { user, role } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [activeTab, setActiveTab] = useState<'courses' | 'blogs'>('courses');
  const [loading, setLoading] = useState(true);

  // New Course Modal
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDescription, setCourseDescription] = useState('');
  const [courseCategory, setCourseCategory] = useState<'Web Development' | 'Mobile App' | 'Data Science' | 'UI/UX Design' | 'Cloud & DevOps'>('Web Development');
  const [courseLevel, setCourseLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [courseThumbnail, setCourseThumbnail] = useState('');

  // Blog Post Modal
  const [isBlogModalOpen, setIsBlogModalOpen] = useState(false);
  const [blogTitle, setBlogTitle] = useState('');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogContent, setBlogContent] = useState('');
  const [blogCover, setBlogCover] = useState('');
  const [blogStatus, setBlogStatus] = useState<'draft' | 'published'>('published');
  const [editingBlogId, setEditingBlogId] = useState<number | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [courseData, blogData] = await Promise.all([getCourses(), getBlogPosts()]);
      setCourses(courseData);
      setBlogs(blogData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const slug = courseTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      await createCourse({
        title: courseTitle,
        slug,
        description: courseDescription,
        category: courseCategory,
        level: courseLevel,
        thumbnail:
          courseThumbnail ||
          'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
        isPublished: true,
      });
      setIsCourseModalOpen(false);
      setCourseTitle('');
      setCourseDescription('');
      loadData();
    } catch (e) {
      console.error(e);
      alert('Failed to create course.');
    }
  };

  const handleDeleteCourse = async (id: number) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    try {
      await deleteCourse(id);
      loadData();
    } catch (e) {
      alert('Failed to delete course');
    }
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const slug = blogTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      if (editingBlogId) {
        await updateBlogPost(editingBlogId, {
          title: blogTitle,
          excerpt: blogExcerpt,
          content: blogContent,
          coverImageUrl: blogCover,
          status: blogStatus,
        });
      } else {
        await createBlogPost({
          title: blogTitle,
          slug,
          excerpt: blogExcerpt,
          content: blogContent,
          coverImageUrl:
            blogCover ||
            'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800&auto=format&fit=crop&q=80',
          status: blogStatus,
        });
      }
      setIsBlogModalOpen(false);
      setEditingBlogId(null);
      setBlogTitle('');
      setBlogExcerpt('');
      setBlogContent('');
      loadData();
    } catch (e) {
      console.error(e);
      alert('Failed to save blog post.');
    }
  };

  const handleDeleteBlog = async (id: number) => {
    if (!confirm('Delete this blog post?')) return;
    try {
      await deleteBlogPost(id);
      loadData();
    } catch (e) {
      alert('Failed to delete blog post');
    }
  };

  const handleTogglePublishBlog = async (blog: BlogPost) => {
    const newStatus = blog.status === 'published' ? 'draft' : 'published';
    try {
      await updateBlogPost(blog.id, { status: newStatus });
      loadData();
    } catch (e) {
      alert('Failed to update status');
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
                Content Studio
              </h1>
              <RoleBadge role="Content Manager" size="md" />
            </div>
            <p className="text-xs text-zinc-500">
              Manage platform-wide course curriculum and publish articles with Draft vs Published control.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {activeTab === 'courses' ? (
              <button
                onClick={() => setIsCourseModalOpen(true)}
                className="inline-flex items-center space-x-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
              >
                <Plus className="w-4 h-4" />
                <span>New Course</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setEditingBlogId(null);
                  setBlogTitle('');
                  setBlogExcerpt('');
                  setBlogContent('');
                  setBlogCover('');
                  setBlogStatus('published');
                  setIsBlogModalOpen(true);
                }}
                className="inline-flex items-center space-x-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
              >
                <Plus className="w-4 h-4" />
                <span>Write Blog Post</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-2 mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <button
            onClick={() => setActiveTab('courses')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'courses'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Platform Courses ({courses.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('blogs')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
              activeTab === 'blogs'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Platform Blogs ({blogs.length})</span>
          </button>
        </div>

        {/* Tab 1: Courses Management */}
        {activeTab === 'courses' && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 dark:bg-zinc-800/60 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 font-semibold">
                  <tr>
                    <th className="p-4">Course Title</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Level</th>
                    <th className="p-4">Lessons</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {courses.map((course) => (
                    <tr key={course.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition">
                      <td className="p-4 font-semibold text-zinc-900 dark:text-zinc-100">
                        {course.title}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                          {course.category}
                        </span>
                      </td>
                      <td className="p-4 text-zinc-500">{course.level}</td>
                      <td className="p-4 font-mono">{course.lessons?.length || 0}</td>
                      <td className="p-4 text-right space-x-2">
                        <Link
                          href={`/courses/${course.id}`}
                          className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-800 dark:text-zinc-200 rounded-md font-medium inline-flex items-center"
                        >
                          View
                        </Link>
                        <button
                          onClick={() => handleDeleteCourse(course.id)}
                          className="px-2.5 py-1 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-red-600 rounded-md font-medium inline-flex items-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Blog Management (Draft vs Published) */}
        {activeTab === 'blogs' && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 dark:bg-zinc-800/60 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 font-semibold">
                  <tr>
                    <th className="p-4">Article Title</th>
                    <th className="p-4">Author</th>
                    <th className="p-4">State</th>
                    <th className="p-4">Toggle Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {blogs.map((blog) => (
                    <tr key={blog.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition">
                      <td className="p-4 font-semibold text-zinc-900 dark:text-zinc-100">
                        {blog.title}
                      </td>
                      <td className="p-4 text-zinc-500">
                        {typeof blog.author === 'object' ? blog.author?.username : 'Content Team'}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            blog.status === 'published'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300'
                          }`}
                        >
                          {blog.status === 'published' ? 'PUBLISHED' : 'DRAFT'}
                        </span>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => handleTogglePublishBlog(blog)}
                          className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          {blog.status === 'published' ? 'Revert to Draft' : 'Publish Now'}
                        </button>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <Link
                          href={`/blog/${blog.slug || blog.id}`}
                          className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-800 dark:text-zinc-200 rounded-md font-medium inline-flex items-center"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" /> View
                        </Link>
                        <button
                          onClick={() => handleDeleteBlog(blog.id)}
                          className="px-2.5 py-1 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-red-600 rounded-md font-medium inline-flex items-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Create Course */}
      {isCourseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl p-6">
            <h3 className="text-lg font-bold mb-4">Add Global Platform Course</h3>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="e.g. Microservices with Docker & Kubernetes"
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  placeholder="Course outline and target audience..."
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    value={courseCategory}
                    onChange={(e: any) => setCourseCategory(e.target.value)}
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
                    value={courseLevel}
                    onChange={(e: any) => setCourseLevel(e.target.value)}
                    className="w-full p-2 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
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
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Save Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Write Blog Post (Draft vs Published) */}
      {isBlogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl p-6">
            <h3 className="text-lg font-bold mb-4">
              {editingBlogId ? 'Edit Blog Post' : 'Write New Blog Article'}
            </h3>
            <form onSubmit={handleSaveBlog} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Article Title</label>
                <input
                  type="text"
                  required
                  value={blogTitle}
                  onChange={(e) => setBlogTitle(e.target.value)}
                  placeholder="e.g. Next.js 15 Server Actions: Best Practices"
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Excerpt</label>
                <input
                  type="text"
                  value={blogExcerpt}
                  onChange={(e) => setBlogExcerpt(e.target.value)}
                  placeholder="Brief preview sentence..."
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Publication State</label>
                <select
                  value={blogStatus}
                  onChange={(e: any) => setBlogStatus(e.target.value)}
                  className="w-full p-2 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg font-bold"
                >
                  <option value="published">Published (Visible to Students & Public)</option>
                  <option value="draft">Draft (Private - Only Content Managers & Admin)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Article Body (Markdown)</label>
                <textarea
                  rows={6}
                  required
                  value={blogContent}
                  onChange={(e) => setBlogContent(e.target.value)}
                  placeholder="Write article in markdown..."
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border rounded-lg"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsBlogModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {blogStatus === 'published' ? 'Publish Article' : 'Save Draft'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
