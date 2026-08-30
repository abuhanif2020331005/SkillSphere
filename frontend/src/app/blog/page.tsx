'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getBlogPosts } from '@/lib/api';
import { BlogPost } from '@/types';
import { useAuth } from '@/lib/auth-context';
import { FileText, Clock, User, ArrowRight, Sparkles, BookOpen } from 'lucide-react';

export default function BlogListPage() {
  const { user, role } = useAuth();
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const posts = await getBlogPosts();
        setBlogs(posts);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const canManageBlog = role === 'Admin' || role === 'Content Manager';

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10 text-center sm:text-left sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Platform Blog & Tech Insights
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Technical articles, architecture deep dives, and educational tutorials.
            </p>
          </div>

          {canManageBlog && (
            <Link
              href="/content"
              className="mt-4 sm:mt-0 inline-flex items-center space-x-1.5 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 shadow-xs transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>Write & Manage Blogs</span>
            </Link>
          )}
        </div>

        {/* Blog Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-72 bg-zinc-200 dark:bg-zinc-800 rounded-2xl"></div>
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <FileText className="w-12 h-12 text-zinc-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">No blog posts available</h3>
            <p className="text-xs text-zinc-500 mt-1">Check back later for technical articles.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog) => {
              const isDraft = blog.status === 'draft';

              return (
                <div
                  key={blog.id}
                  className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative h-44 w-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                      <img
                        src={
                          blog.coverImageUrl ||
                          'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800&auto=format&fit=crop&q=80'
                        }
                        alt={blog.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {isDraft && (
                        <div className="absolute top-3 left-3">
                          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500 text-white shadow-xs">
                            🔒 DRAFT (Staff Only)
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <h3 className="text-base font-bold text-zinc-900 dark:text-white line-clamp-2 mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {blog.title}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-3 mb-4">
                        {blog.excerpt || blog.content}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 pt-0 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                    <div className="text-[11px] text-zinc-400 flex items-center">
                      <Clock className="w-3.5 h-3.5 mr-1" />
                      {blog.publishedAt
                        ? new Date(blog.publishedAt).toLocaleDateString()
                        : 'Draft'}
                    </div>

                    <Link
                      href={`/blog/${blog.slug || blog.id}`}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform inline-flex items-center"
                    >
                      Read Article <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Link>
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
