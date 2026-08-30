const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::blog-post.blog-post', ({ strapi }) => ({
  async find(ctx) {
    const user = ctx.state.user;
    const userRole = user?.role?.name || user?.roleType || 'Public';

    // If not Admin or Content Manager, restrict to published posts only
    if (!['Admin', 'Content Manager'].includes(userRole)) {
      ctx.query = {
        ...ctx.query,
        filters: {
          ...(ctx.query.filters || {}),
          status: 'published',
        },
      };
    }

    return super.find(ctx);
  },

  async findOne(ctx) {
    const user = ctx.state.user;
    const userRole = user?.role?.name || user?.roleType || 'Public';
    const response = await super.findOne(ctx);

    if (!response || !response.data) return response;

    const post = response.data.attributes || response.data;
    if (post.status === 'draft' && !['Admin', 'Content Manager'].includes(userRole)) {
      return ctx.notFound('Blog post not found');
    }

    return response;
  },

  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const userRole = user.role?.name || user.roleType || 'Student';
    if (!['Admin', 'Content Manager'].includes(userRole)) {
      return ctx.forbidden('Only Admin and Content Manager can write blog posts');
    }

    const requestData = ctx.request.body.data || ctx.request.body;
    requestData.author = user.id;

    if (requestData.status === 'published' && !requestData.publishedAt) {
      requestData.publishedAt = new Date().toISOString();
    }

    const response = await strapi.entityService.create('api::blog-post.blog-post', {
      data: requestData,
    });
    return response;
  },

  async update(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const userRole = user.role?.name || user.roleType || 'Student';
    if (!['Admin', 'Content Manager'].includes(userRole)) {
      return ctx.forbidden('Only Admin and Content Manager can edit blog posts');
    }

    const { id } = ctx.params;
    const requestData = ctx.request.body.data || ctx.request.body;

    if (requestData.status === 'published' && !requestData.publishedAt) {
      requestData.publishedAt = new Date().toISOString();
    }

    const response = await strapi.entityService.update('api::blog-post.blog-post', id, {
      data: requestData,
    });
    return response;
  },

  async delete(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in');

    const userRole = user.role?.name || user.roleType || 'Student';
    if (!['Admin', 'Content Manager'].includes(userRole)) {
      return ctx.forbidden('Only Admin and Content Manager can delete blog posts');
    }

    const { id } = ctx.params;
    const response = await strapi.entityService.delete('api::blog-post.blog-post', id);
    return response;
  },
}));
