export type UserRole = 'Admin' | 'Content Manager' | 'Instructor' | 'Student';

export interface User {
  id: number;
  username: string;
  email: string;
  confirmed?: boolean;
  blocked?: boolean;
  role?: {
    id: number;
    name: UserRole;
    type?: string;
    description?: string;
  };
  roleType?: UserRole;
  createdAt?: string;
}

export interface Lesson {
  id: number;
  title: string;
  slug?: string;
  order: number;
  contentType: 'video' | 'text';
  videoUrl?: string;
  content?: string;
  duration?: string;
  course?: Course | number;
}

export interface QuizQuestion {
  id: number;
  questionText: string;
  options: string[];
  correctAnswerIndex?: number; // Only present for instructor/admin, stripped for students
  explanation?: string;
}

export interface Quiz {
  id: number;
  title: string;
  passingScore: number;
  questions: QuizQuestion[];
  course?: Course | number;
  submissions?: QuizSubmission[];
}

export interface QuizDetailedAnswer {
  questionId: number;
  questionText: string;
  options: string[];
  selectedOptionIndex: number | null;
  correctAnswerIndex: number;
  explanation?: string;
  isCorrect: boolean;
}

export interface QuizSubmission {
  id: number;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  answers: QuizDetailedAnswer[];
  submittedAt: string;
  student?: User;
  quiz?: Quiz;
}

export interface Course {
  id: number;
  title: string;
  slug: string;
  description: string;
  thumbnail: string;
  category: 'Web Development' | 'Mobile App' | 'Data Science' | 'UI/UX Design' | 'Cloud & DevOps';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  isPublished: boolean;
  instructor?: User;
  lessons?: Lesson[];
  quizzes?: Quiz[];
  enrollments?: Enrollment[];
}

export interface Enrollment {
  id: number;
  enrolledAt: string;
  progressPercentage: number;
  completedLessons: number[];
  isCompleted: boolean;
  student?: User;
  course?: Course;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl?: string;
  status: 'draft' | 'published';
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  author?: User;
}

export interface AdminStats {
  users: {
    Admin: number;
    'Content Manager': number;
    Instructor: number;
    Student: number;
    Total: number;
  };
  courses: {
    total: number;
    totalLessons: number;
  };
  enrollments: {
    total: number;
    completed: number;
  };
  quizzes: {
    total: number;
    submissions: number;
  };
  blogs: {
    total: number;
    published: number;
    drafts: number;
  };
}
