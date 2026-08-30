const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::enrollment.enrollment', ({ strapi }) => ({
  // Enroll in a course (Student only)
  async enroll(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in to enroll');

    const userRole = user.role?.name || user.roleType || 'Student';
    if (userRole !== 'Student' && userRole !== 'Admin') {
      return ctx.forbidden('Only students can enroll in courses');
    }

    const { courseId } = ctx.request.body;
    if (!courseId) return ctx.badRequest('courseId is required');

    // Check if course exists
    const course = await strapi.entityService.findOne('api::course.course', courseId);
    if (!course) return ctx.notFound('Course not found');

    // Check existing enrollment
    const existing = await strapi.entityService.findMany('api::enrollment.enrollment', {
      filters: {
        student: { id: user.id },
        course: { id: courseId },
      },
    });

    if (existing && existing.length > 0) {
      return { message: 'Already enrolled', data: existing[0] };
    }

    const enrollment = await strapi.entityService.create('api::enrollment.enrollment', {
      data: {
        student: user.id,
        course: courseId,
        enrolledAt: new Date().toISOString(),
        progressPercentage: 0,
        completedLessons: [],
        isCompleted: false,
      },
    });

    return { message: 'Enrolled successfully', data: enrollment };
  },

  // Update progress / mark lesson complete
  async updateProgress(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const { courseId, lessonId, isCompleted = true } = ctx.request.body;
    if (!courseId || !lessonId) {
      return ctx.badRequest('courseId and lessonId are required');
    }

    // Find enrollment
    const enrollments = await strapi.entityService.findMany('api::enrollment.enrollment', {
      filters: {
        student: { id: user.id },
        course: { id: courseId },
      },
    });

    if (!enrollments || enrollments.length === 0) {
      return ctx.badRequest('You are not enrolled in this course');
    }

    const enrollment = enrollments[0];
    let completedLessons = Array.isArray(enrollment.completedLessons)
      ? [...enrollment.completedLessons]
      : [];

    const numLessonId = Number(lessonId);

    if (isCompleted) {
      if (!completedLessons.includes(numLessonId)) {
        completedLessons.push(numLessonId);
      }
    } else {
      completedLessons = completedLessons.filter((id) => id !== numLessonId);
    }

    // Count total lessons in course
    const totalLessons = await strapi.entityService.count('api::lesson.lesson', {
      filters: {
        course: { id: courseId },
      },
    });

    const progressPercentage =
      totalLessons > 0
        ? Math.min(100, Math.round((completedLessons.length / totalLessons) * 100))
        : 100;

    const courseCompleted = progressPercentage >= 100;

    const updated = await strapi.entityService.update('api::enrollment.enrollment', enrollment.id, {
      data: {
        completedLessons,
        progressPercentage,
        isCompleted: courseCompleted,
      },
    });

    return {
      message: 'Progress updated successfully',
      data: updated,
      stats: {
        completedCount: completedLessons.length,
        totalLessons,
        progressPercentage,
        isCompleted: courseCompleted,
      },
    };
  },

  // Get current student's enrolled courses with progress
  async getMyEnrollments(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const enrollments = await strapi.entityService.findMany('api::enrollment.enrollment', {
      filters: {
        student: { id: user.id },
      },
      populate: {
        course: {
          populate: ['instructor', 'lessons', 'quizzes'],
        },
      },
    });

    return { data: enrollments };
  },

  // Get single course progress for current student
  async getCourseProgress(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const { courseId } = ctx.params;
    const enrollments = await strapi.entityService.findMany('api::enrollment.enrollment', {
      filters: {
        student: { id: user.id },
        course: { id: courseId },
      },
      populate: {
        course: {
          populate: ['lessons'],
        },
      },
    });

    if (!enrollments || enrollments.length === 0) {
      return { enrolled: false, progressPercentage: 0, completedLessons: [] };
    }

    return {
      enrolled: true,
      data: enrollments[0],
      progressPercentage: enrollments[0].progressPercentage,
      completedLessons: enrollments[0].completedLessons || [],
    };
  },

  // Find all enrollments (RBAC: Admin & Content Manager see all, Instructor sees own students, Student sees own)
  async find(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const userRole = user.role?.name || user.roleType || 'Student';

    if (userRole === 'Student') {
      ctx.query = {
        ...ctx.query,
        filters: {
          ...(ctx.query.filters || {}),
          student: { id: user.id },
        },
      };
    } else if (userRole === 'Instructor') {
      // Find courses owned by this instructor
      const instructorCourses = await strapi.entityService.findMany('api::course.course', {
        filters: { instructor: { id: user.id } },
        fields: ['id'],
      });
      const courseIds = instructorCourses.map((c) => c.id);

      ctx.query = {
        ...ctx.query,
        filters: {
          ...(ctx.query.filters || {}),
          course: { id: { $in: courseIds } },
        },
      };
    }

    return super.find(ctx);
  },
}));
