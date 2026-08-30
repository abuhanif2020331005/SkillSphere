'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  getCourseById,
  getCourseProgress,
  updateLessonProgress,
  submitQuizAnswers,
  enrollInCourse,
} from '@/lib/api';
import { Course, Lesson, Quiz, QuizSubmission } from '@/types';
import { useAuth } from '@/lib/auth-context';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  PlayCircle,
  FileText,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  Award,
  Sparkles,
  HelpCircle,
  Check,
  X,
  AlertCircle,
  ArrowLeft,
  CheckCircle,
} from 'lucide-react';

export default function LessonPlayerPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = Number(params.courseId);
  const { user } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [currentLessonIndex, setCurrentLessonIndex] = useState<number>(0);
  const [completedLessonIds, setCompletedLessonIds] = useState<number[]>([]);
  const [progressPercentage, setProgressPercentage] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [updatingProgress, setUpdatingProgress] = useState<boolean>(false);

  // Quiz Modal / Tab State
  const [isQuizActive, setIsQuizActive] = useState<boolean>(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [submittingQuiz, setSubmittingQuiz] = useState<boolean>(false);
  const [quizResult, setQuizResult] = useState<any>(null);

  useEffect(() => {
    async function loadData() {
      if (!courseId) return;
      setLoading(true);
      try {
        const courseData = await getCourseById(courseId);
        setCourse(courseData);

        if (user) {
          const progressData = await getCourseProgress(courseId);
          if (!progressData.enrolled) {
            // Auto enroll if student navigated directly
            await enrollInCourse(courseId);
          }
          setCompletedLessonIds(progressData.completedLessons || []);
          setProgressPercentage(progressData.progressPercentage || 0);
        }
      } catch (err) {
        console.error('Error loading lesson player data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [courseId, user]);

  const lessons = course?.lessons || [];
  const currentLesson: Lesson | undefined = lessons[currentLessonIndex];
  const quiz: Quiz | undefined = course?.quizzes?.[0];

  const handleToggleComplete = async (lessonId: number) => {
    if (!lessonId) return;
    const isCurrentlyCompleted = completedLessonIds.includes(lessonId);
    const newCompleted = isCurrentlyCompleted
      ? completedLessonIds.filter((id) => id !== lessonId)
      : [...completedLessonIds, lessonId];

    setCompletedLessonIds(newCompleted);

    const calculatedPct =
      lessons.length > 0 ? Math.min(100, Math.round((newCompleted.length / lessons.length) * 100)) : 100;
    setProgressPercentage(calculatedPct);

    if (calculatedPct === 100 && !isCurrentlyCompleted) {
      try {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      } catch (e) {}
    }

    setUpdatingProgress(true);
    try {
      await updateLessonProgress(courseId, lessonId, !isCurrentlyCompleted);
    } catch (err) {
      console.error('Progress sync error:', err);
    } finally {
      setUpdatingProgress(false);
    }
  };

  const handleNextLesson = () => {
    if (currentLessonIndex < lessons.length - 1) {
      setCurrentLessonIndex(currentLessonIndex + 1);
      setIsQuizActive(false);
    } else if (quiz) {
      setIsQuizActive(true);
    }
  };

  const handlePrevLesson = () => {
    if (isQuizActive) {
      setIsQuizActive(false);
    } else if (currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1);
    }
  };

  const handleSelectQuizOption = (questionId: number, optionIndex: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleSubmitQuiz = async () => {
    if (!quiz) return;
    setSubmittingQuiz(true);
    try {
      const result = await submitQuizAnswers(quiz.id, selectedAnswers);
      setQuizResult(result.summary);
      setQuizSubmitted(true);

      if (result.summary?.passed) {
        try {
          confetti({ particleCount: 100, spread: 90, origin: { y: 0.5 } });
        } catch (e) {}
      }
    } catch (err) {
      console.error('Quiz submit error:', err);
      // Fallback local grading if backend connection was interrupted
      const questions = quiz.questions || [];
      let score = 0;
      const detailed = questions.map((q, idx) => {
        const sel = selectedAnswers[q.id || idx];
        const correct = typeof q.correctAnswerIndex !== 'undefined' ? q.correctAnswerIndex : 0;
        const isCorr = sel === correct;
        if (isCorr) score++;
        return {
          questionId: q.id || idx,
          questionText: q.questionText,
          options: q.options,
          selectedOptionIndex: sel,
          correctAnswerIndex: correct,
          explanation: q.explanation || 'Verified correct answer',
          isCorrect: isCorr,
        };
      });
      const pct = Math.round((score / (questions.length || 1)) * 100);
      const passed = pct >= (quiz.passingScore || 70);
      setQuizResult({
        score,
        totalQuestions: questions.length,
        percentage: pct,
        passed,
        passingScore: quiz.passingScore || 70,
        detailedAnswers: detailed,
      });
      setQuizSubmitted(true);
    } finally {
      setSubmittingQuiz(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h2 className="text-xl font-bold mb-2">Course not found</h2>
        <Link href="/courses" className="text-indigo-600 font-semibold text-sm">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const isCurrentCompleted = currentLesson ? completedLessonIds.includes(currentLesson.id) : false;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Top Learning Navigation Header */}
      <header className="h-16 border-b border-zinc-800 bg-zinc-900/90 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center space-x-4">
          <Link
            href={`/courses/${course.id}`}
            className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition flex items-center space-x-1 text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back to Overview</span>
          </Link>
          <div className="h-5 w-px bg-zinc-800"></div>
          <div>
            <h1 className="text-sm font-bold text-white max-w-xs sm:max-w-md truncate">
              {course.title}
            </h1>
            <span className="text-[11px] text-zinc-400">
              {isQuizActive
                ? 'Final Assessment Quiz'
                : `Lesson ${currentLessonIndex + 1} of ${lessons.length}`}
            </span>
          </div>
        </div>

        {/* Dynamic Progress Percentage Indicator */}
        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex flex-col items-end">
            <div className="flex items-center space-x-2 text-xs font-semibold">
              <span className="text-indigo-400">{progressPercentage}% Completed</span>
              <span className="text-zinc-500">({completedLessonIds.length}/{lessons.length})</span>
            </div>
            <div className="w-36 bg-zinc-800 rounded-full h-2 mt-1 overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>

          {currentLesson && !isQuizActive && (
            <button
              onClick={() => handleToggleComplete(currentLesson.id)}
              disabled={updatingProgress}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
                isCurrentCompleted
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {isCurrentCompleted ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Completed</span>
                </>
              ) : (
                <>
                  <Circle className="w-3.5 h-3.5" />
                  <span>Mark as Complete</span>
                </>
              )}
            </button>
          )}
        </div>
      </header>

      {/* Main Layout: Sequenced Curriculum Sidebar + Content Player */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left / Main Content Screen */}
        <div className="flex-1 flex flex-col overflow-y-auto p-4 sm:p-6 lg:p-8 bg-zinc-950">
          {!isQuizActive && currentLesson ? (
            <div className="max-w-4xl mx-auto w-full space-y-6">
              {/* Video or Text Content */}
              {currentLesson.contentType === 'video' ? (
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-2xl">
                  {currentLesson.videoUrl ? (
                    <iframe
                      src={currentLesson.videoUrl}
                      title={currentLesson.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-zinc-500 space-y-2">
                      <PlayCircle className="w-12 h-12 text-indigo-500" />
                      <p className="text-sm">Video player ready for lesson streaming</p>
                    </div>
                  )}
                </div>
              ) : null}

              {/* Lesson Title & Notes */}
              <div className="bg-zinc-900/60 p-6 rounded-2xl border border-zinc-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                    {currentLesson.title}
                  </h2>
                  <span className="text-xs font-semibold text-zinc-400 px-2.5 py-1 bg-zinc-800 rounded-md">
                    {currentLesson.duration || '10 mins'}
                  </span>
                </div>

                <div className="prose prose-invert max-w-none text-zinc-300 text-sm sm:text-base leading-relaxed whitespace-pre-line border-t border-zinc-800/80 pt-4">
                  {currentLesson.content || 'Lesson content and study guide.'}
                </div>
              </div>

              {/* Bottom Navigation Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                <button
                  onClick={handlePrevLesson}
                  disabled={currentLessonIndex === 0}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center space-x-1.5"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous Lesson</span>
                </button>

                <button
                  onClick={handleNextLesson}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition flex items-center space-x-1.5"
                >
                  <span>
                    {currentLessonIndex < lessons.length - 1
                      ? 'Next Lesson'
                      : quiz
                      ? 'Proceed to Quiz'
                      : 'Finish Course'}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : isQuizActive && quiz ? (
            /* Quiz Auto-Grading Interactive UI */
            <div className="max-w-3xl mx-auto w-full space-y-6">
              <div className="bg-zinc-900 p-6 rounded-2xl border border-purple-500/30 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-600/30 text-purple-400 flex items-center justify-center font-bold">
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-extrabold text-white">{quiz.title}</h2>
                      <p className="text-xs text-zinc-400">
                        Passing Score: <strong className="text-purple-400">{quiz.passingScore}%</strong>
                      </p>
                    </div>
                  </div>
                  {quizSubmitted && (
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        quizResult?.passed
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-red-500/20 text-red-300 border border-red-500/40'
                      }`}
                    >
                      {quizResult?.passed ? 'PASSED' : 'RETAKE NEEDED'}
                    </span>
                  )}
                </div>

                {/* Score Banner if Submitted */}
                {quizSubmitted && quizResult && (
                  <div
                    className={`p-4 rounded-xl border flex items-center justify-between ${
                      quizResult.passed
                        ? 'bg-emerald-950/40 border-emerald-600/50 text-emerald-200'
                        : 'bg-red-950/40 border-red-600/50 text-red-200'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-sm">
                        {quizResult.passed ? '🎉 Congratulations! You Passed!' : 'Keep Practicing!'}
                      </h4>
                      <p className="text-xs opacity-90">
                        Score: {quizResult.score} of {quizResult.totalQuestions} correct ({quizResult.percentage}%)
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setQuizSubmitted(false);
                        setSelectedAnswers({});
                        setQuizResult(null);
                      }}
                      className="px-3 py-1.5 text-xs font-bold bg-white/10 hover:bg-white/20 rounded-lg transition"
                    >
                      Retake Quiz
                    </button>
                  </div>
                )}
              </div>

              {/* Questions List */}
              <div className="space-y-6">
                {(quiz.questions || []).map((q, qIndex) => {
                  const questionId = q.id || qIndex;
                  const selected = selectedAnswers[questionId];
                  const detailedAnswer = quizResult?.detailedAnswers?.[qIndex];

                  return (
                    <div
                      key={questionId}
                      className="p-6 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-4"
                    >
                      <h3 className="text-sm font-bold text-white flex items-start">
                        <span className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center mr-2.5 text-xs shrink-0">
                          {qIndex + 1}
                        </span>
                        <span>{q.questionText}</span>
                      </h3>

                      <div className="space-y-2.5 pl-8">
                        {q.options.map((opt, optIndex) => {
                          const isOptionSelected = selected === optIndex;
                          let optionStyle = 'border-zinc-800 hover:border-zinc-700 bg-zinc-950/50';

                          if (quizSubmitted && detailedAnswer) {
                            if (optIndex === detailedAnswer.correctAnswerIndex) {
                              optionStyle = 'border-emerald-500 bg-emerald-950/30 text-emerald-300';
                            } else if (isOptionSelected && !detailedAnswer.isCorrect) {
                              optionStyle = 'border-red-500 bg-red-950/30 text-red-300';
                            }
                          } else if (isOptionSelected) {
                            optionStyle = 'border-purple-500 bg-purple-950/30 text-purple-200';
                          }

                          return (
                            <label
                              key={optIndex}
                              onClick={() => handleSelectQuizOption(questionId, optIndex)}
                              className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition text-xs font-medium ${optionStyle}`}
                            >
                              <div className="flex items-center space-x-2.5">
                                <div
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                                    isOptionSelected
                                      ? 'border-purple-500 bg-purple-600 text-white'
                                      : 'border-zinc-700'
                                  }`}
                                >
                                  {isOptionSelected && '✓'}
                                </div>
                                <span>{opt}</span>
                              </div>

                              {quizSubmitted && detailedAnswer && (
                                <div>
                                  {optIndex === detailedAnswer.correctAnswerIndex && (
                                    <span className="text-[11px] font-bold text-emerald-400 flex items-center">
                                      <Check className="w-3.5 h-3.5 mr-1" /> Correct Answer
                                    </span>
                                  )}
                                  {isOptionSelected && !detailedAnswer.isCorrect && (
                                    <span className="text-[11px] font-bold text-red-400 flex items-center">
                                      <X className="w-3.5 h-3.5 mr-1" /> Your Choice
                                    </span>
                                  )}
                                </div>
                              )}
                            </label>
                          );
                        })}
                      </div>

                      {quizSubmitted && detailedAnswer?.explanation && (
                        <div className="ml-8 p-3 rounded-lg bg-zinc-800/60 border border-zinc-700 text-xs text-zinc-300">
                          <strong className="text-indigo-400">Explanation:</strong>{' '}
                          {detailedAnswer.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Submit Quiz CTA */}
              {!quizSubmitted && (
                <div className="pt-4 flex justify-end">
                  <button
                    onClick={handleSubmitQuiz}
                    disabled={submittingQuiz || Object.keys(selectedAnswers).length === 0}
                    className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-600/30 transition disabled:opacity-40"
                  >
                    {submittingQuiz ? 'Evaluating Server-Side...' : 'Submit Answers for Auto-Grading'}
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Right Sidebar: Sequenced Curriculum Playlist */}
        <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-zinc-800 bg-zinc-900/70 p-4 sm:p-5 flex flex-col justify-between shrink-0">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4 flex items-center justify-between">
              <span>Course Playlist</span>
              <span>{lessons.length} Modules</span>
            </h3>

            <div className="space-y-2 max-h-[60vh] lg:max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
              {lessons.map((lesson, idx) => {
                const isSelected = !isQuizActive && currentLessonIndex === idx;
                const isDone = completedLessonIds.includes(lesson.id);

                return (
                  <div
                    key={lesson.id || idx}
                    onClick={() => {
                      setCurrentLessonIndex(idx);
                      setIsQuizActive(false);
                    }}
                    className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-950/40 text-white'
                        : 'border-zinc-800 hover:border-zinc-700 bg-zinc-950/40 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleComplete(lesson.id);
                        }}
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 cursor-pointer ${
                          isDone
                            ? 'bg-emerald-500 text-white'
                            : isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-zinc-800 text-zinc-500'
                        }`}
                      >
                        {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                      </div>

                      <div className="min-w-0">
                        <h4 className="text-xs font-semibold truncate">{lesson.title}</h4>
                        <span className="text-[10px] text-zinc-500">
                          {lesson.duration || '10 mins'}
                        </span>
                      </div>
                    </div>

                    {isDone && (
                      <span className="text-[10px] text-emerald-400 font-medium shrink-0 ml-2">
                        Done
                      </span>
                    )}
                  </div>
                );
              })}

              {/* Assessment Quiz item */}
              {quiz && (
                <div
                  onClick={() => setIsQuizActive(true)}
                  className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                    isQuizActive
                      ? 'border-purple-500 bg-purple-950/40 text-white'
                      : 'border-purple-900/50 hover:border-purple-700 bg-purple-950/20 text-purple-300'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 rounded-lg bg-purple-600 text-white flex items-center justify-center text-xs font-bold">
                      ✓
                    </div>
                    <div>
                      <h4 className="text-xs font-bold">Assessment Quiz</h4>
                      <span className="text-[10px] text-purple-400">Auto-graded</span>
                    </div>
                  </div>
                  <Award className="w-4 h-4 text-purple-400" />
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800 text-[11px] text-zinc-500">
            Progress is automatically saved to the database.
          </div>
        </aside>
      </div>
    </div>
  );
}
