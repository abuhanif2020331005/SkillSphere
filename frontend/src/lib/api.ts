import axios from 'axios';
import { Course, Lesson, Quiz, QuizSubmission, Enrollment, BlogPost, AdminStats, User, UserRole } from '@/types';

const API_URL = 
  process.env.NEXT_PUBLIC_API_URL || 
  process.env.NEXT_PUBLIC_STRAPI_API_URL || 
  'http://localhost:1337';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach JWT token
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('lms_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// ==========================================
// AUTHENTICATION APIS
// ==========================================
export async function loginUser(identifier: string, password: string): Promise<{ jwt: string; user: User }> {
  const res = await apiClient.post('/api/auth/local', { identifier, password });
  return res.data;
}

export async function registerUser(username: string, email: string, password: string): Promise<{ jwt: string; user: User }> {
  const res = await apiClient.post('/api/auth/local/register', { username, email, password });
  return res.data;
}

export async function getMe(): Promise<User> {
  const res = await apiClient.get('/api/users/me?populate=role');
  return res.data;
}

// ==========================================
// COURSE APIS
// ==========================================
export async function getCourses(): Promise<Course[]> {
  try {
    const res = await apiClient.get('/api/courses?populate=*');
    const data = res.data?.data || res.data;
    if (Array.isArray(data)) {
      return data.map((item: any) => ({
        id: item.id,
        ...(item.attributes || item),
        instructor: item.attributes?.instructor?.data?.attributes || item.instructor,
        lessons: (item.attributes?.lessons?.data || item.lessons || []).map((l: any) => ({
          id: l.id,
          ...(l.attributes || l),
        })),
        quizzes: (item.attributes?.quizzes?.data || item.quizzes || []).map((q: any) => ({
          id: q.id,
          ...(q.attributes || q),
        })),
      }));
    }
    return [];
  } catch (error) {
    console.error('Failed to fetch courses:', error);
    return [];
  }
}

export async function getCourseById(id: string | number): Promise<Course | null> {
  try {
    const res = await apiClient.get(`/api/courses/${id}?populate[instructor]=*&populate[lessons]=*&populate[quizzes]=*`);
    const item = res.data?.data || res.data;
    if (!item) return null;
    return {
      id: item.id,
      ...(item.attributes || item),
      instructor: item.attributes?.instructor?.data?.attributes || item.instructor,
      lessons: (item.attributes?.lessons?.data || item.lessons || []).map((l: any) => ({
        id: l.id,
        ...(l.attributes || l),
      })).sort((a: Lesson, b: Lesson) => a.order - b.order),
      quizzes: (item.attributes?.quizzes?.data || item.quizzes || []).map((q: any) => ({
        id: q.id,
        ...(q.attributes || q),
      })),
    };
  } catch (error) {
    console.error(`Failed to fetch course ${id}:`, error);
    return null;
  }
}

export async function createCourse(data: Partial<Course>): Promise<Course> {
  const res = await apiClient.post('/api/courses', { data });
  return res.data?.data || res.data;
}

export async function updateCourse(id: number, data: Partial<Course>): Promise<Course> {
  const res = await apiClient.put(`/api/courses/${id}`, { data });
  return res.data?.data || res.data;
}

export async function deleteCourse(id: number): Promise<void> {
  await apiClient.delete(`/api/courses/${id}`);
}

// ==========================================
// LESSON APIS
// ==========================================
export async function createLesson(data: Partial<Lesson>): Promise<Lesson> {
  const res = await apiClient.post('/api/lessons', { data });
  return res.data?.data || res.data;
}

export async function updateLesson(id: number, data: Partial<Lesson>): Promise<Lesson> {
  const res = await apiClient.put(`/api/lessons/${id}`, { data });
  return res.data?.data || res.data;
}

export async function deleteLesson(id: number): Promise<void> {
  await apiClient.delete(`/api/lessons/${id}`);
}

// ==========================================
// QUIZ & AUTO-GRADING APIS
// ==========================================
export async function getQuiz(id: number): Promise<Quiz | null> {
  try {
    const res = await apiClient.get(`/api/quizzes/${id}?populate=*`);
    const item = res.data?.data || res.data;
    if (!item) return null;
    return {
      id: item.id,
      ...(item.attributes || item),
    };
  } catch (error) {
    console.error(`Failed to fetch quiz ${id}:`, error);
    return null;
  }
}

export async function createQuiz(data: Partial<Quiz>): Promise<Quiz> {
  const res = await apiClient.post('/api/quizzes', { data });
  return res.data?.data || res.data;
}

export async function updateQuiz(id: number, data: Partial<Quiz>): Promise<Quiz> {
  const res = await apiClient.put(`/api/quizzes/${id}`, { data });
  return res.data?.data || res.data;
}

export async function deleteQuiz(id: number): Promise<void> {
  await apiClient.delete(`/api/quizzes/${id}`);
}

export async function submitQuizAnswers(quizId: number, answers: Record<number, number>): Promise<{
  data: QuizSubmission;
  summary: {
    score: number;
    totalQuestions: number;
    percentage: number;
    passed: boolean;
    passingScore: number;
    detailedAnswers: any[];
  };
}> {
  const res = await apiClient.post('/api/quiz-submissions', {
    quizId,
    answers,
  });
  return res.data;
}

export async function getMyQuizSubmissions(): Promise<QuizSubmission[]> {
  try {
    const res = await apiClient.get('/api/quiz-submissions?populate=*');
    const data = res.data?.data || res.data;
    return (data || []).map((item: any) => ({
      id: item.id,
      ...(item.attributes || item),
    }));
  } catch (error) {
    return [];
  }
}

// ==========================================
// ENROLLMENT & PROGRESS APIS
// ==========================================
export async function enrollInCourse(courseId: number): Promise<Enrollment> {
  const res = await apiClient.post('/api/enrollments/enroll', { courseId });
  return res.data?.data || res.data;
}

export async function getMyEnrollments(): Promise<Enrollment[]> {
  try {
    const res = await apiClient.get('/api/enrollments/my');
    return res.data?.data || [];
  } catch (error) {
    console.error('Failed to get enrollments:', error);
    return [];
  }
}

export async function getCourseProgress(courseId: number): Promise<{
  enrolled: boolean;
  progressPercentage: number;
  completedLessons: number[];
  data?: Enrollment;
}> {
  try {
    const res = await apiClient.get(`/api/enrollments/course/${courseId}/progress`);
    return res.data;
  } catch (error) {
    return { enrolled: false, progressPercentage: 0, completedLessons: [] };
  }
}

export async function updateLessonProgress(
  courseId: number,
  lessonId: number,
  isCompleted: boolean = true
): Promise<{
  message: string;
  data: Enrollment;
  stats: {
    completedCount: number;
    totalLessons: number;
    progressPercentage: number;
    isCompleted: boolean;
  };
}> {
  const res = await apiClient.post('/api/enrollments/progress', {
    courseId,
    lessonId,
    isCompleted,
  });
  return res.data;
}

// ==========================================
// BLOG APIS (Draft / Published)
// ==========================================
export async function getBlogPosts(): Promise<BlogPost[]> {
  try {
    const res = await apiClient.get('/api/blog-posts?populate=*&sort=createdAt:desc');
    const data = res.data?.data || res.data;
    if (Array.isArray(data)) {
      return data.map((item: any) => ({
        id: item.id,
        ...(item.attributes || item),
        author: item.attributes?.author?.data?.attributes || item.author,
      }));
    }
    return [];
  } catch (error) {
    console.error('Failed to fetch blog posts:', error);
    return [];
  }
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const res = await apiClient.get(`/api/blog-posts?filters[slug][$eq]=${slug}&populate=*`);
    const items = res.data?.data || res.data;
    if (items && items.length > 0) {
      const item = items[0];
      return {
        id: item.id,
        ...(item.attributes || item),
        author: item.attributes?.author?.data?.attributes || item.author,
      };
    }
    return null;
  } catch (error) {
    console.error(`Failed to fetch blog post ${slug}:`, error);
    return null;
  }
}

export async function createBlogPost(data: Partial<BlogPost>): Promise<BlogPost> {
  const res = await apiClient.post('/api/blog-posts', { data });
  return res.data?.data || res.data;
}

export async function updateBlogPost(id: number, data: Partial<BlogPost>): Promise<BlogPost> {
  const res = await apiClient.put(`/api/blog-posts/${id}`, { data });
  return res.data?.data || res.data;
}

export async function deleteBlogPost(id: number): Promise<void> {
  await apiClient.delete(`/api/blog-posts/${id}`);
}

// ==========================================
// ADMIN DASHBOARD & USER ROLE MANAGEMENT APIS
// ==========================================
export async function getAdminStats(): Promise<AdminStats> {
  const res = await apiClient.get('/api/admin/stats');
  return res.data;
}

export async function getAdminUsers(): Promise<{ users: User[]; availableRoles: any[] }> {
  const res = await apiClient.get('/api/admin/users');
  return res.data;
}

export async function updateUserRole(userId: number, roleName: UserRole): Promise<any> {
  const res = await apiClient.put(`/api/admin/users/${userId}/role`, { roleName });
  return res.data;
}
