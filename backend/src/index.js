'use strict';

async function setupRolesAndPermissions(strapi) {
  try {
    const rolesPlugin = strapi.plugin('users-permissions').service('role');

    // 1. Ensure custom roles exist
    const existingRoles = await strapi.entityService.findMany('plugin::users-permissions.role');
    const existingRoleNames = existingRoles.map((r) => r.name);

    const requiredRoles = [
      { name: 'Admin', description: 'Platform Administrator with full access', type: 'admin_custom' },
      { name: 'Content Manager', description: 'Manages courses, lessons, and blogs', type: 'content_manager' },
      { name: 'Instructor', description: 'Manages own courses, lessons, quizzes, and student progress', type: 'instructor' },
      { name: 'Student', description: 'Enrolls in courses, takes quizzes, tracks progress', type: 'student' },
    ];

    for (const r of requiredRoles) {
      if (!existingRoleNames.includes(r.name)) {
        await rolesPlugin.createRole({
          name: r.name,
          description: r.description,
          type: r.type,
        });
        strapi.log.info(`Created role: ${r.name}`);
      }
    }

    const allRoles = await strapi.entityService.findMany('plugin::users-permissions.role');

    // 2. Define action lists
    const publicActions = [
      'api::course.course.find',
      'api::course.course.findOne',
      'api::lesson.lesson.find',
      'api::lesson.lesson.findOne',
      'api::blog-post.blog-post.find',
      'api::blog-post.blog-post.findOne',
    ];

    const authenticatedActions = [
      'api::course.course.find',
      'api::course.course.findOne',
      'api::course.course.create',
      'api::course.course.update',
      'api::course.course.delete',
      'api::lesson.lesson.find',
      'api::lesson.lesson.findOne',
      'api::lesson.lesson.create',
      'api::lesson.lesson.update',
      'api::lesson.lesson.delete',
      'api::quiz.quiz.find',
      'api::quiz.quiz.findOne',
      'api::quiz.quiz.create',
      'api::quiz.quiz.update',
      'api::quiz.quiz.delete',
      'api::quiz-submission.quiz-submission.find',
      'api::quiz-submission.quiz-submission.findOne',
      'api::quiz-submission.quiz-submission.create',
      'api::enrollment.enrollment.find',
      'api::enrollment.enrollment.findOne',
      'api::enrollment.enrollment.create',
      'api::enrollment.enrollment.enroll',
      'api::enrollment.enrollment.updateProgress',
      'api::enrollment.enrollment.getMyEnrollments',
      'api::enrollment.enrollment.getCourseProgress',
      'api::blog-post.blog-post.find',
      'api::blog-post.blog-post.findOne',
      'api::blog-post.blog-post.create',
      'api::blog-post.blog-post.update',
      'api::blog-post.blog-post.delete',
      'api::admin-manage.admin-manage.getStats',
      'api::admin-manage.admin-manage.getUsers',
      'api::admin-manage.admin-manage.updateUserRole',
    ];

    // Grant public permissions
    const publicRole = allRoles.find((r) => r.type === 'public');
    if (publicRole) {
      for (const action of publicActions) {
        const existing = await strapi.db.query('plugin::users-permissions.permission').findOne({
          where: { action, role: publicRole.id },
        });
        if (!existing) {
          await strapi.db.query('plugin::users-permissions.permission').create({
            data: { action, role: publicRole.id },
          });
        }
      }
    }

    // Grant authenticated & custom role permissions
    for (const role of allRoles) {
      if (role.type === 'public') continue;
      for (const action of authenticatedActions) {
        const existing = await strapi.db.query('plugin::users-permissions.permission').findOne({
          where: { action, role: role.id },
        });
        if (!existing) {
          await strapi.db.query('plugin::users-permissions.permission').create({
            data: { action, role: role.id },
          });
        }
      }
    }

    strapi.log.info('Configured LMS roles and permissions in Strapi database successfully.');
  } catch (error) {
    strapi.log.error('Error setting up roles/permissions:', error);
  }
}

async function seedInitialData(strapi) {
  try {
    const userCount = await strapi.documents('plugin::users-permissions.user').count();
    if (userCount > 0) {
      strapi.log.info('Users already seeded, skipping seed.');
      return;
    }

    strapi.log.info('Seeding initial LMS demo data (Users, Courses, Lessons, Quizzes, Blogs)...');

    const allRoles = await strapi.entityService.findMany('plugin::users-permissions.role');
    const getRoleId = (name) => allRoles.find((r) => r.name === name)?.id;
    const userDocService = strapi.documents('plugin::users-permissions.user');

    // 1. Create Demo Users for all 4 roles via Document Service (which automatically hashes password)
    const adminUser = await userDocService.create({
      data: {
        username: 'admin',
        email: 'admin@lms.com',
        password: 'AdminPassword123!',
        provider: 'local',
        confirmed: true,
        blocked: false,
        role: getRoleId('Admin'),
      },
      status: 'published',
    });

    const managerUser = await userDocService.create({
      data: {
        username: 'content_manager',
        email: 'manager@lms.com',
        password: 'ManagerPassword123!',
        provider: 'local',
        confirmed: true,
        blocked: false,
        role: getRoleId('Content Manager'),
      },
      status: 'published',
    });

    const instructorUser = await userDocService.create({
      data: {
        username: 'instructor_alex',
        email: 'instructor@lms.com',
        password: 'InstructorPassword123!',
        provider: 'local',
        confirmed: true,
        blocked: false,
        role: getRoleId('Instructor'),
      },
      status: 'published',
    });

    const studentUser = await userDocService.create({
      data: {
        username: 'student_rahim',
        email: 'student@lms.com',
        password: 'StudentPassword123!',
        provider: 'local',
        confirmed: true,
        blocked: false,
        role: getRoleId('Student'),
      },
      status: 'published',
    });

    // 2. Create Sample Courses
    const course1 = await strapi.documents('api::course.course').create({
      data: {
        title: 'Mastering Modern Full-Stack Development with Next.js & Strapi',
        slug: 'mastering-modern-full-stack-development',
        description: 'Comprehensive step-by-step masterclass on building enterprise-grade scalable web applications using Next.js App Router, Tailwind CSS, TypeScript, and Strapi Headless CMS.',
        thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
        category: 'Web Development',
        level: 'Intermediate',
        isPublished: true,
        instructor: instructorUser.id,
      },
      status: 'published',
    });

    const course2 = await strapi.documents('api::course.course').create({
      data: {
        title: 'Production-Ready React Architecture & State Management',
        slug: 'production-ready-react-architecture',
        description: 'Learn clean code principles, custom hooks design, performance optimizations, and scalable frontend state management for modern web applications.',
        thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop&q=80',
        category: 'Web Development',
        level: 'Beginner',
        isPublished: true,
        instructor: instructorUser.id,
      },
      status: 'published',
    });

    // 3. Create Sample Lessons for Course 1
    const lesson1 = await strapi.documents('api::lesson.lesson').create({
      data: {
        title: '1. Introduction to Headless Architecture & Strapi CMS',
        slug: 'introduction-to-headless-architecture',
        order: 1,
        contentType: 'video',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        content: `### Welcome to the Course!\n\nIn this foundational lesson, we explore:\n- What is a Headless CMS and why it dominates modern development\n- Decoupled Frontend vs Monolithic Web frameworks\n- Strapi's role-based permission system and API architecture\n\nMake sure to take notes and complete the quiz at the end of the module!`,
        duration: '12 mins',
        course: course1.id,
      },
      status: 'published',
    });

    const lesson2 = await strapi.documents('api::lesson.lesson').create({
      data: {
        title: '2. Next.js App Router, Server Components & Authentication',
        slug: 'nextjs-app-router-server-components-auth',
        order: 2,
        contentType: 'video',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        content: `### Next.js Architecture Deep Dive\n\nKey takeaways from this module:\n1. Server Components vs Client Components\n2. Secure JWT cookie management and middleware route protection\n3. Optimized data fetching and caching mechanisms`,
        duration: '18 mins',
        course: course1.id,
      },
      status: 'published',
    });

    const lesson3 = await strapi.documents('api::lesson.lesson').create({
      data: {
        title: '3. Role-Based Access Control (RBAC) Implementation Guide',
        slug: 'role-based-access-control-rbac-guide',
        order: 3,
        contentType: 'text',
        videoUrl: '',
        content: `### Security First: Implementing Multi-Role RBAC\n\nRole-Based Access Control ensures that each user has access only to what they are explicitly authorized to do:\n\n- **Admin:** Full control over users, platform roles, content, and analytics.\n- **Content Manager:** Global content creation without user management overhead.\n- **Instructor:** Isolation of course materials and visibility into student progress.\n- **Student:** Learning pathways, progress tracking, and interactive quizzes.`,
        duration: '15 mins',
        course: course1.id,
      },
      status: 'published',
    });

    // 4. Create Lessons for Course 2
    await strapi.documents('api::lesson.lesson').create({
      data: {
        title: '1. Modern React 19 Fundamentals & Hooks',
        slug: 'modern-react-19-fundamentals',
        order: 1,
        contentType: 'video',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        content: `Learn all about React 19 Actions, useActionState, useOptimistic, and best practices.`,
        duration: '10 mins',
        course: course2.id,
      },
      status: 'published',
    });

    // 5. Create Quiz for Course 1
    await strapi.documents('api::quiz.quiz').create({
      data: {
        title: 'Course 1 Final Assessment: Full-Stack Mastery Quiz',
        passingScore: 70,
        course: course1.id,
        questions: [
          {
            id: 1,
            questionText: 'What is the primary benefit of a Headless CMS like Strapi?',
            options: [
              'It forces you to use a specific frontend framework',
              'It provides decoupled content APIs consumable by any frontend or device',
              'It does not require any database',
              'It only works with static HTML files',
            ],
            correctAnswerIndex: 1,
            explanation: 'Headless CMS decouples content management from presentation, allowing API-first consumption.',
          },
          {
            id: 2,
            questionText: 'Where should Role-Based Access Control (RBAC) primarily be enforced for security?',
            options: [
              'Only in the frontend CSS by hiding buttons',
              'Exclusively in localStorage',
              'On the backend server/API controllers and database policies',
              'Inside browser cookies only',
            ],
            correctAnswerIndex: 2,
            explanation: 'Backend authorization is mandatory because frontend UI can be bypassed by direct API calls.',
          },
          {
            id: 3,
            questionText: 'How should student progress percentage be persisted in an LMS?',
            options: [
              'Stored in browser memory only',
              'Persisted in the database per student enrollment record',
              'Recalculated from scratch without storing',
              'Stored in temporary cache that deletes on refresh',
            ],
            correctAnswerIndex: 1,
            explanation: 'Persistent database storage ensures student progress is retained across logins and devices.',
          },
        ],
      },
      status: 'published',
    });

    // 6. Create Initial Enrollment for Student Rahim
    await strapi.documents('api::enrollment.enrollment').create({
      data: {
        student: studentUser.id,
        course: course1.id,
        enrolledAt: new Date().toISOString(),
        progressPercentage: 33,
        completedLessons: [lesson1.id],
        isCompleted: false,
      },
      status: 'published',
    });

    // 7. Create Sample Blog Posts (Published & Draft)
    await strapi.documents('api::blog-post.blog-post').create({
      data: {
        title: 'Building Modern Scalable Learning Platforms in 2026',
        slug: 'building-modern-scalable-learning-platforms',
        excerpt: 'An in-depth look at architectural patterns, microservices vs modular monoliths, and API-first content systems.',
        content: `### The Evolution of E-Learning Architecture\n\nOver the past decade, Learning Management Systems have shifted from heavy, inflexible monoliths to modular, API-first ecosystems.\n\n#### Why Next.js and Strapi?\nCombining **Next.js** for high-performance frontend rendering with **Strapi** for extensible backend content management provides the ideal balance of developer productivity and enterprise scalability.`,
        coverImageUrl: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800&auto=format&fit=crop&q=80',
        status: 'published',
        publishedAt: new Date().toISOString(),
        author: managerUser.id,
      },
      status: 'published',
    });

    await strapi.documents('api::blog-post.blog-post').create({
      data: {
        title: '[Draft Preview] Upcoming Features: Interactive Live Coding Sandboxes',
        slug: 'upcoming-features-interactive-live-coding-sandboxes',
        excerpt: 'Exclusive internal roadmap preview for interactive code editors embedded in lessons.',
        content: `### Internal Design Document\n\nThis article is currently in draft status and only visible to Content Managers and Administrators.\n\nWe plan to introduce WebContainer-powered real-time coding sandboxes in the upcoming release.`,
        coverImageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80',
        status: 'draft',
        author: adminUser.id,
      },
      status: 'published',
    });

    strapi.log.info('LMS initial demo data seeded successfully with Document Service (single-pass hashing)!');
  } catch (error) {
    strapi.log.error('Error seeding demo data:', error);
  }
}

module.exports = {
  register(/*{ strapi }*/) {},

  async bootstrap({ strapi }) {
    await setupRolesAndPermissions(strapi);
    await seedInitialData(strapi);
  },
};
