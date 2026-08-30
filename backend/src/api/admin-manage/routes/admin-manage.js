module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/admin/stats',
      handler: 'admin-manage.getStats',
      config: {
        auth: {},
      },
    },
    {
      method: 'GET',
      path: '/admin/users',
      handler: 'admin-manage.getUsers',
      config: {
        auth: {},
      },
    },
    {
      method: 'PUT',
      path: '/admin/users/:id/role',
      handler: 'admin-manage.updateUserRole',
      config: {
        auth: {},
      },
    },
  ],
};
