const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::course.course', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) {
      return ctx.unauthorized('You must be logged in');
    }

    const userRole = user.role?.name || user.roleType || 'Student';
    if (!['Admin', 'Content Manager', 'Instructor'].includes(userRole)) {
      return ctx.forbidden('Only Admin, Content Manager, and Instructor can create courses');
    }

    const requestData = ctx.request.body.data || ctx.request.body;
    
    // If instructor, force instructor relation to current user
    if (userRole === 'Instructor') {
      requestData.instructor = user.id;
    } else if (!requestData.instructor) {
      requestData.instructor = user.id;
    }

    const response = await strapi.entityService.create('api::course.course', {
      data: requestData,
    });

    return response;
  },

  async update(ctx) {
    const user = ctx.state.user;
    if (!user) {
      return ctx.unauthorized('You must be logged in');
    }

    const { id } = ctx.params;
    const existing = await strapi.entityService.findOne('api::course.course', id, {
      populate: ['instructor'],
    });

    if (!existing) {
      return ctx.notFound('Course not found');
    }

    const userRole = user.role?.name || user.roleType || 'Student';
    if (['Admin', 'Content Manager'].includes(userRole)) {
      // Allowed full update
    } else if (userRole === 'Instructor') {
      const instructorId = existing.instructor?.id || existing.instructor;
      if (instructorId !== user.id) {
        return ctx.forbidden('Instructors can only edit their own courses');
      }
    } else {
      return ctx.forbidden('You are not allowed to update courses');
    }

    const requestData = ctx.request.body.data || ctx.request.body;
    const response = await strapi.entityService.update('api::course.course', id, {
      data: requestData,
    });

    return response;
  },

  async delete(ctx) {
    const user = ctx.state.user;
    if (!user) {
      return ctx.unauthorized('You must be logged in');
    }

    const { id } = ctx.params;
    const existing = await strapi.entityService.findOne('api::course.course', id, {
      populate: ['instructor'],
    });

    if (!existing) {
      return ctx.notFound('Course not found');
    }

    const userRole = user.role?.name || user.roleType || 'Student';
    if (['Admin', 'Content Manager'].includes(userRole)) {
      // Allowed delete
    } else if (userRole === 'Instructor') {
      const instructorId = existing.instructor?.id || existing.instructor;
      if (instructorId !== user.id) {
        return ctx.forbidden('Instructors can only delete their own courses');
      }
    } else {
      return ctx.forbidden('You are not allowed to delete courses');
    }

    const response = await strapi.entityService.delete('api::course.course', id);
    return response;
  },
}));
