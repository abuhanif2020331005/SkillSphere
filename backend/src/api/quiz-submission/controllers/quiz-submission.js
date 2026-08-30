const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::quiz-submission.quiz-submission', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('You must be logged in to submit a quiz');

    const { quizId, answers: userAnswers } = ctx.request.body.data || ctx.request.body;
    if (!quizId || !userAnswers) {
      return ctx.badRequest('Quiz ID and answers are required');
    }

    // Lookup quiz by ID or documentId
    let quiz = null;
    if (typeof quizId === 'string' && quizId.length > 10) {
      quiz = await strapi.documents('api::quiz.quiz').findOne({
        documentId: quizId,
        populate: ['course'],
      });
    }

    if (!quiz) {
      quiz = await strapi.db.query('api::quiz.quiz').findOne({
        where: { id: Number(quizId) || quizId },
        populate: ['course'],
      });
    }

    if (!quiz) {
      return ctx.notFound('Quiz not found');
    }

    const questions = Array.isArray(quiz.questions) ? quiz.questions : [];
    const totalQuestions = questions.length;
    let score = 0;

    const detailedAnswers = questions.map((question, index) => {
      let selectedOptionIndex = null;

      if (Array.isArray(userAnswers)) {
        const match = userAnswers.find(
          (a) =>
            a.questionId === question.id ||
            a.questionId === index + 1 ||
            a.questionIndex === index ||
            a.id === question.id
        );
        if (match) selectedOptionIndex = match.selectedOptionIndex;
      } else if (typeof userAnswers === 'object' && userAnswers !== null) {
        if (typeof userAnswers[index] !== 'undefined') {
          selectedOptionIndex = userAnswers[index];
        } else if (typeof userAnswers[question.id] !== 'undefined') {
          selectedOptionIndex = userAnswers[question.id];
        } else if (typeof userAnswers[String(index)] !== 'undefined') {
          selectedOptionIndex = userAnswers[String(index)];
        }
      }

      const isCorrect = Number(selectedOptionIndex) === Number(question.correctAnswerIndex);
      if (isCorrect) score += 1;

      return {
        questionId: question.id || index + 1,
        questionText: question.questionText || question.question,
        options: question.options,
        selectedOptionIndex,
        correctAnswerIndex: question.correctAnswerIndex,
        explanation: question.explanation || '',
        isCorrect,
      };
    });

    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const passingScore = quiz.passingScore || 70;
    const passed = percentage >= passingScore;

    const submission = await strapi.documents('api::quiz-submission.quiz-submission').create({
      data: {
        student: user.id,
        quiz: quiz.id,
        score,
        totalQuestions,
        percentage,
        passed,
        answers: detailedAnswers,
        submittedAt: new Date().toISOString(),
      },
      status: 'published',
    });

    return {
      data: submission,
      summary: {
        score,
        totalQuestions,
        percentage,
        passed,
        passingScore,
        detailedAnswers,
      },
    };
  },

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
    }

    return super.find(ctx);
  },
}));
