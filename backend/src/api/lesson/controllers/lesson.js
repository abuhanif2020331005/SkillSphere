const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::lesson.lesson', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const userRole = user.role?.name || user.roleType || 'Student';
    if (!['Admin', 'Content Manager', 'Instructor'].includes(userRole)) {
      return ctx.forbidden('Unauthorized to add lessons');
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
        return ctx.forbidden('You can only add lessons to your own courses');
      }
    }

    const response = await strapi.entityService.create('api::lesson.lesson', {
      data: requestData,
    });
    return response;
  },

  async update(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const { id } = ctx.params;
    const existing = await strapi.entityService.findOne('api::lesson.lesson', id, {
      populate: { course: { populate: ['instructor'] } },
    });
    if (!existing) return ctx.notFound('Lesson not found');

    const userRole = user.role?.name || user.roleType || 'Student';
    if (userRole === 'Instructor') {
      const instructorId = existing.course?.instructor?.id || existing.course?.instructor;
      if (instructorId !== user.id) {
        return ctx.forbidden('You can only edit lessons in your own courses');
      }
    } else if (!['Admin', 'Content Manager'].includes(userRole)) {
      return ctx.forbidden('Unauthorized to edit lessons');
    }

    const requestData = ctx.request.body.data || ctx.request.body;
    const response = await strapi.entityService.update('api::lesson.lesson', id, {
      data: requestData,
    });
    return response;
  },

  async delete(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const { id } = ctx.params;
    const existing = await strapi.entityService.findOne('api::lesson.lesson', id, {
      populate: { course: { populate: ['instructor'] } },
    });
    if (!existing) return ctx.notFound('Lesson not found');

    const userRole = user.role?.name || user.roleType || 'Student';
    if (userRole === 'Instructor') {
      const instructorId = existing.course?.instructor?.id || existing.course?.instructor;
      if (instructorId !== user.id) {
        return ctx.forbidden('You can only delete lessons in your own courses');
      }
    } else if (!['Admin', 'Content Manager'].includes(userRole)) {
      return ctx.forbidden('Unauthorized to delete lessons');
    }

    const response = await strapi.entityService.delete('api::lesson.lesson', id);
    return response;
  },
}));
