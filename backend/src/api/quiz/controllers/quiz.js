const { createCoreController } = require('@strapi/strapi').factories;

function sanitizeQuizForStudent(quiz) {
  if (!quiz) return quiz;
  const sanitized = { ...quiz };
  if (Array.isArray(sanitized.questions)) {
    sanitized.questions = sanitized.questions.map((q) => {
      const { correctAnswerIndex, explanation, ...safeQuestion } = q;
      return safeQuestion;
    });
  }
  return sanitized;
}

module.exports = createCoreController('api::quiz.quiz', ({ strapi }) => ({
  async find(ctx) {
    const user = ctx.state.user;
    const userRole = user?.role?.name || user?.roleType || 'Student';
    const response = await super.find(ctx);

    if (!['Admin', 'Content Manager', 'Instructor'].includes(userRole)) {
      if (Array.isArray(response.data)) {
        response.data = response.data.map((item) => {
          if (item.attributes) {
            return {
              ...item,
              attributes: sanitizeQuizForStudent(item.attributes),
            };
          }
          return sanitizeQuizForStudent(item);
        });
      }
    }
    return response;
  },

  async findOne(ctx) {
    const user = ctx.state.user;
    const userRole = user?.role?.name || user?.roleType || 'Student';
    const response = await super.findOne(ctx);

    if (!['Admin', 'Content Manager', 'Instructor'].includes(userRole)) {
      if (response && response.data) {
        if (response.data.attributes) {
          response.data.attributes = sanitizeQuizForStudent(response.data.attributes);
        } else {
          response.data = sanitizeQuizForStudent(response.data);
        }
      }
    }
    return response;
  },

  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const userRole = user.role?.name || user.roleType || 'Student';
    if (!['Admin', 'Content Manager', 'Instructor'].includes(userRole)) {
      return ctx.forbidden('Unauthorized to create quizzes');
    }

    const requestData = ctx.request.body.data || ctx.request.body;
    const courseId = requestData.course?.id || requestData.course;

    if (userRole === 'Instructor') {
      if (!courseId) return ctx.badRequest('Course ID is required');
      const course = await strapi.entityService.findOne('api::course.course', courseId, {
        populate: ['instructor'],
      });
      if (!course) return ctx.notFound('Course not found');
      const instructorId = course.instructor?.id || course.instructor;
      if (instructorId !== user.id) {
        return ctx.forbidden('You can only create quizzes for your own courses');
      }
    }

    const response = await strapi.entityService.create('api::quiz.quiz', {
      data: requestData,
    });
    return response;
  },

  async update(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const { id } = ctx.params;
    const existing = await strapi.entityService.findOne('api::quiz.quiz', id, {
      populate: { course: { populate: ['instructor'] } },
    });
    if (!existing) return ctx.notFound('Quiz not found');

    const userRole = user.role?.name || user.roleType || 'Student';
    if (userRole === 'Instructor') {
      const instructorId = existing.course?.instructor?.id || existing.course?.instructor;
      if (instructorId !== user.id) {
        return ctx.forbidden('You can only update quizzes in your own courses');
      }
    } else if (!['Admin', 'Content Manager'].includes(userRole)) {
      return ctx.forbidden('Unauthorized to update quizzes');
    }

    const requestData = ctx.request.body.data || ctx.request.body;
    const response = await strapi.entityService.update('api::quiz.quiz', id, {
      data: requestData,
    });
    return response;
  },

  async delete(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const { id } = ctx.params;
    const existing = await strapi.entityService.findOne('api::quiz.quiz', id, {
      populate: { course: { populate: ['instructor'] } },
    });
    if (!existing) return ctx.notFound('Quiz not found');

    const userRole = user.role?.name || user.roleType || 'Student';
    if (userRole === 'Instructor') {
      const instructorId = existing.course?.instructor?.id || existing.course?.instructor;
      if (instructorId !== user.id) {
        return ctx.forbidden('You can only delete quizzes in your own courses');
      }
    } else if (!['Admin', 'Content Manager'].includes(userRole)) {
      return ctx.forbidden('Unauthorized to delete quizzes');
    }

    const response = await strapi.entityService.delete('api::quiz.quiz', id);
    return response;
  },
}));
