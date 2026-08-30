'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getBlogPostBySlug } from '@/lib/api';
import { BlogPost } from '@/types';
import { Clock, User, ArrowLeft, Share2, BookOpen } from 'lucide-react';

export default function SingleBlogPostPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!slug) return;
      setLoading(true);
      try {
        const post = await getBlogPostBySlug(slug);
        setBlog(post);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <h2 className="text-xl font-bold mb-2">Article not found</h2>
        <Link href="/blog" className="text-blue-600 text-sm font-semibold hover:underline">
          Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white mb-6 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Articles</span>
        </Link>

        <article className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-10 shadow-xs">
          {blog.status === 'draft' && (
            <div className="mb-6 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold flex items-center space-x-2">
              <span>🔒 Internal Draft Preview — Visible only to authorized roles</span>
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight leading-tight mb-4">
            {blog.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 mb-8 pb-6 border-b border-zinc-100 dark:border-zinc-800">
            <span className="flex items-center">
              <User className="w-3.5 h-3.5 mr-1 text-blue-500" />
              {typeof blog.author === 'object' ? blog.author?.username : 'Content Studio'}
            </span>
            <span className="flex items-center">
              <Clock className="w-3.5 h-3.5 mr-1 text-blue-500" />
              {blog.publishedAt
                ? new Date(blog.publishedAt).toLocaleDateString()
                : 'Draft Mode'}
            </span>
          </div>

          {blog.coverImageUrl && (
            <div className="rounded-2xl overflow-hidden mb-8 max-h-96 w-full bg-zinc-100 dark:bg-zinc-800">
              <img
                src={blog.coverImageUrl}
                alt={blog.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="prose prose-zinc dark:prose-invert max-w-none text-zinc-800 dark:text-zinc-200 text-sm sm:text-base leading-relaxed whitespace-pre-line">
            {blog.content}
          </div>
        </article>
      </div>
    </div>
  );
}
