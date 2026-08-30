'use strict';

module.exports = {
  // GET /api/admin/stats
  async getStats(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const userRole = user.role?.name || user.roleType || 'Student';
    if (userRole !== 'Admin') {
      return ctx.forbidden('Only Admin can access platform analytics');
    }

    // 1. User stats
    const users = await strapi.documents('plugin::users-permissions.user').findMany({
      populate: ['role'],
    });

    const userCountsByRole = {
      Admin: 0,
      'Content Manager': 0,
      Instructor: 0,
      Student: 0,
      Total: users.length,
    };

    users.forEach((u) => {
      const roleName = u.role?.name || u.roleType || 'Student';
      if (typeof userCountsByRole[roleName] !== 'undefined') {
        userCountsByRole[roleName] += 1;
      } else {
        userCountsByRole.Student += 1;
      }
    });

    // 2. Course stats
    const totalCourses = await strapi.documents('api::course.course').count();
    const totalLessons = await strapi.documents('api::lesson.lesson').count();

    // 3. Enrollment stats
    const totalEnrollments = await strapi.documents('api::enrollment.enrollment').count();
    const completedEnrollments = await strapi.documents('api::enrollment.enrollment').count({
      filters: { isCompleted: true },
    });

    // 4. Quiz stats
    const totalQuizzes = await strapi.documents('api::quiz.quiz').count();
    const totalSubmissions = await strapi.documents('api::quiz-submission.quiz-submission').count();

    // 5. Blog stats
    const totalBlogs = await strapi.documents('api::blog-post.blog-post').count();
    const publishedBlogs = await strapi.documents('api::blog-post.blog-post').count({
      filters: { status: 'published' },
    });

    return {
      data: {
        totalStudents: userCountsByRole.Student,
        totalInstructors: userCountsByRole.Instructor,
        totalManagers: userCountsByRole['Content Manager'],
        totalAdmins: userCountsByRole.Admin,
        totalUsers: userCountsByRole.Total,
        totalCourses,
        totalLessons,
        totalEnrollments,
        completedEnrollments,
        totalQuizzes,
        totalSubmissions,
        totalBlogs,
        publishedBlogs,
        draftBlogs: totalBlogs - publishedBlogs,
        users: userCountsByRole,
      },
    };
  },

  // GET /api/admin/users
  async getUsers(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const userRole = user.role?.name || user.roleType || 'Student';
    if (userRole !== 'Admin') {
      return ctx.forbidden('Only Admin can view all platform users');
    }

    const users = await strapi.documents('plugin::users-permissions.user').findMany({
      populate: ['role'],
      fields: ['id', 'documentId', 'username', 'email', 'confirmed', 'blocked', 'createdAt'],
    });

    const roles = await strapi.documents('plugin::users-permissions.role').findMany();

    return {
      data: {
        users,
        availableRoles: roles.map((r) => ({ id: r.id, documentId: r.documentId, name: r.name, type: r.type })),
      },
    };
  },

  // PUT /api/admin/users/:id/role
  async updateUserRole(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const userRole = user.role?.name || user.roleType || 'Student';
    if (userRole !== 'Admin') {
      return ctx.forbidden('Only Admin can update user roles');
    }

    const { id } = ctx.params;
    const { roleId, roleName } = ctx.request.body;

    let targetRoleId = roleId;

    if (!targetRoleId && roleName) {
      const roles = await strapi.documents('plugin::users-permissions.role').findMany({
        filters: { name: roleName },
      });
      if (roles && roles.length > 0) {
        targetRoleId = roles[0].id;
      }
    }

    if (!targetRoleId) {
      return ctx.badRequest('Valid roleId or roleName is required');
    }

    // Resolve user documentId if id is numeric
    let userDocId = id;
    if (!isNaN(Number(id))) {
      const existing = await strapi.db.query('plugin::users-permissions.user').findOne({
        where: { id: Number(id) },
      });
      if (existing) {
        userDocId = existing.documentId;
      }
    }

    const updatedUser = await strapi.documents('plugin::users-permissions.user').update({
      documentId: userDocId,
      data: {
        role: targetRoleId,
      },
      populate: ['role'],
    });

    return {
      message: 'User role updated successfully',
      data: {
        id: updatedUser.id,
        documentId: updatedUser.documentId,
        username: updatedUser.username,
        email: updatedUser.email,
        role: updatedUser.role?.name,
      },
    };
  },
};
