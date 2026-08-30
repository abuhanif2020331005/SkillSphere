module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/enrollments/enroll',
      handler: 'enrollment.enroll',
      config: {
        auth: {},
      },
    },
    {
      method: 'POST',
      path: '/enrollments/progress',
      handler: 'enrollment.updateProgress',
      config: {
        auth: {},
      },
    },
    {
      method: 'GET',
      path: '/enrollments/my',
      handler: 'enrollment.getMyEnrollments',
      config: {
        auth: {},
      },
    },
    {
      method: 'GET',
      path: '/enrollments/course/:courseId/progress',
      handler: 'enrollment.getCourseProgress',
      config: {
        auth: {},
      },
    },
  ],
};
