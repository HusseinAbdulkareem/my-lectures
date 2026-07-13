import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";

const PAGE_SIZE = 10;
const ALL = "all";
const BOOLEAN_FILTER = { all: undefined, true: true, false: false };
const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);

const loadAllLectureOptions = async (api) => {
  const lectures = [];
  let page = 1;
  let totalPages = 1;

  do {
    const { data } = await api.get("/lectures", {
      params: { page, limit: 100, sort: "order" },
    });
    if (!data?.success) throw new Error(data?.message || "تعذر تحميل المحاضرات");
    lectures.push(...data.data);
    totalPages = data.meta?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);

  return lectures;
};

export function useQuizzes(initialView = "quizzes") {
  const api = useAxios();
  const queryClient = useQueryClient();
  const { can } = usePermissions();

  const [view, setView] = useState(initialView);
  const [search, setSearchRaw] = useState("");
  const [stage, setStageRaw] = useState(ALL);
  const [subject, setSubjectRaw] = useState(ALL);
  const [lecture, setLectureRaw] = useState(ALL);
  const [published, setPublishedRaw] = useState(ALL);
  const [visible, setVisibleRaw] = useState(ALL);
  const [sort, setSort] = useState({ field: "order", direction: "asc" });
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [questionsTarget, setQuestionsTarget] = useState(null);
  const [questionTarget, setQuestionTarget] = useState(null);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [deleteQuestionTarget, setDeleteQuestionTarget] = useState(null);
  const [attemptSearch, setAttemptSearchRaw] = useState("");
  const [attemptQuiz, setAttemptQuizRaw] = useState(ALL);
  const [attemptStudent, setAttemptStudentRaw] = useState(ALL);
  const [attemptResult, setAttemptResultRaw] = useState(ALL);
  const [attemptSort, setAttemptSort] = useState({ field: "startedAt", direction: "desc" });
  const [attemptPage, setAttemptPage] = useState(1);
  const [attemptTarget, setAttemptTarget] = useState(null);

  const debouncedSearch = useDebouncedValue(search, 400);
  const debouncedAttemptSearch = useDebouncedValue(attemptSearch, 300);
  const queryParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    stage: stage === ALL ? undefined : stage,
    subject: subject === ALL ? undefined : subject,
    lecture: lecture === ALL ? undefined : lecture,
    isPublished: BOOLEAN_FILTER[published],
    isVisible: BOOLEAN_FILTER[visible],
    sort: buildSort(sort),
  };
  const attemptParams = {
    page: attemptPage,
    limit: PAGE_SIZE,
    quiz: attemptQuiz === ALL ? undefined : attemptQuiz,
    student: attemptStudent === ALL ? undefined : attemptStudent,
    passed: BOOLEAN_FILTER[attemptResult],
    sort: buildSort(attemptSort),
  };
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);

  const setSearch = (value) => {
    setSearchRaw(value);
    setPage(1);
  };
  const setStage = (value) => {
    setStageRaw(value);
    setPage(1);
  };
  const setSubject = (value) => {
    setSubjectRaw(value);
    setPage(1);
  };
  const setLecture = (value) => {
    setLectureRaw(value);
    setPage(1);
  };
  const setPublished = (value) => {
    setPublishedRaw(value);
    setPage(1);
  };
  const setVisible = (value) => {
    setVisibleRaw(value);
    setPage(1);
  };
  const setAttemptSearch = (value) => {
    setAttemptSearchRaw(value);
    setAttemptPage(1);
  };
  const setAttemptQuiz = (value) => {
    setAttemptQuizRaw(value);
    setAttemptPage(1);
  };
  const setAttemptStudent = (value) => {
    setAttemptStudentRaw(value);
    setAttemptPage(1);
  };
  const setAttemptResult = (value) => {
    setAttemptResultRaw(value);
    setAttemptPage(1);
  };
  const setSortField = (field) => {
    setSort((previous) => previous.field === field ? { field, direction: previous.direction === "asc" ? "desc" : "asc" } : { field, direction: "asc" });
    setPage(1);
  };
  const setAttemptSortField = (field) => {
    setAttemptSort((previous) => previous.field === field ? { field, direction: previous.direction === "asc" ? "desc" : "asc" } : { field, direction: "asc" });
    setAttemptPage(1);
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["quizzes", queryParams],
    queryFn: async () => {
      const { data } = await api.get("/quizzes", { params: queryParams });
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    placeholderData: (previous) => previous,
  });

  const { data: quizDetails, isLoading: isLoadingQuiz } = useQuery({
    queryKey: ["quizzes", editTarget?._id],
    queryFn: async () => {
      const { data } = await api.get(`/quizzes/${editTarget._id}`);
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل الاختبار");
      return data.data;
    },
    enabled: !!editTarget?._id,
  });

  const { data: stages = [] } = useQuery({ queryKey: ["stages", "quiz-options"], queryFn: async () => { const { data } = await api.get("/stages", { params: { limit: 100, sort: "order" } }); if (!data?.success) throw new Error(data?.message); return data.data; } });
  const { data: subjects = [] } = useQuery({ queryKey: ["subjects", "quiz-options"], queryFn: async () => { const { data } = await api.get("/subjects", { params: { limit: 100, sort: "name.ar" } }); if (!data?.success) throw new Error(data?.message); return data.data; } });
  const { data: lectures = [] } = useQuery({ queryKey: ["lectures", "quiz-options"], queryFn: () => loadAllLectureOptions(api) });
  const teachingAssignments = Array.from(
    new Map(
      lectures
        .map((lectureOption) => lectureOption.assignment)
        .filter(Boolean)
        .map((assignment) => [assignment._id, assignment]),
    ).values(),
  );
  const getLecturesForAssignment = (assignmentId) =>
    assignmentId
      ? lectures.filter(
          (lectureOption) =>
            String(lectureOption.assignment?._id || lectureOption.assignment) ===
            String(assignmentId),
        )
      : [];
  const { data: quizOptions = [] } = useQuery({ queryKey: ["quizzes", "attempt-options"], queryFn: async () => { const { data } = await api.get("/quizzes", { params: { limit: 100, sort: "title.ar" } }); if (!data?.success) throw new Error(data?.message); return data.data; } });
  const { data: students = [] } = useQuery({ queryKey: ["students", "attempt-options"], queryFn: async () => { const { data } = await api.get("/students", { params: { limit: 100, sort: "name.ar" } }); if (!data?.success) throw new Error(data?.message); return data.data; }, enabled: canManage });

  const { data: questionsData, isLoading: isLoadingQuestions } = useQuery({
    queryKey: ["questions", questionsTarget?._id],
    queryFn: async () => { const { data } = await api.get("/questions", { params: { quiz: questionsTarget._id, limit: 100, sort: "order" } }); if (!data?.success) throw new Error(data?.message || "تعذر تحميل الأسئلة"); return data.data; },
    enabled: !!questionsTarget?._id,
  });

  const { data: questionDetails, isLoading: isLoadingQuestion } = useQuery({
    queryKey: ["questions", "details", questionTarget?._id],
    queryFn: async () => { const { data } = await api.get(`/questions/${questionTarget._id}`); if (!data?.success) throw new Error(data?.message || "تعذر تحميل السؤال"); return data.data; },
    enabled: !!questionTarget?._id,
  });

  const { data: attemptsData, isLoading: isLoadingAttempts, isError: isAttemptsError, error: attemptsError, refetch: refetchAttempts } = useQuery({
    queryKey: ["attempts", attemptParams],
    queryFn: async () => { const { data } = await api.get("/attempts", { params: attemptParams }); if (!data?.success) throw new Error(data?.message || "تعذر تحميل المحاولات"); return { data: data.data, meta: data.meta }; },
    placeholderData: (previous) => previous,
    enabled: view === "attempts",
  });

  const { data: attemptDetails, isLoading: isLoadingAttempt } = useQuery({
    queryKey: ["attempts", attemptTarget?._id],
    queryFn: async () => { const { data } = await api.get(`/attempts/${attemptTarget._id}`); if (!data?.success) throw new Error(data?.message || "تعذر تحميل المحاولة"); return data.data; },
    enabled: !!attemptTarget?._id,
  });

  const { mutate: addQuiz, isPending: isAdding } = useMutation({ mutationFn: async (body) => { const { data } = await api.post("/quizzes", body); if (!data?.success) throw new Error(data?.errors?.[0] || data?.message); return data.data; }, onSuccess: () => { toast.success("تمت إضافة الاختبار بنجاح"); setShowAddModal(false); queryClient.invalidateQueries({ queryKey: ["quizzes"] }); }, onError: (mutationError) => toast.error(mutationError.message) });
  const { mutate: updateQuiz, isPending: isUpdating } = useMutation({ mutationFn: async (body) => { const { data } = await api.patch(`/quizzes/${editTarget._id}`, body); if (!data?.success) throw new Error(data?.errors?.[0] || data?.message); return data.data; }, onSuccess: () => { toast.success("تم تحديث الاختبار بنجاح"); setEditTarget(null); queryClient.invalidateQueries({ queryKey: ["quizzes"] }); }, onError: (mutationError) => toast.error(mutationError.message) });
  const { mutate: deleteQuiz, isPending: isDeleting } = useMutation({ mutationFn: async () => { const { data } = await api.delete(`/quizzes/${deleteTarget._id}`); if (!data?.success) throw new Error(data?.errors?.[0] || data?.message); }, onSuccess: () => { toast.success("تم حذف الاختبار بنجاح"); setDeleteTarget(null); queryClient.invalidateQueries({ queryKey: ["quizzes"] }); }, onError: (mutationError) => toast.error(mutationError.message) });
  const { mutate: toggleQuiz } = useMutation({ mutationFn: async ({ id, body }) => { const { data } = await api.patch(`/quizzes/${id}`, body); if (!data?.success) throw new Error(data?.message); return data.data; }, onMutate: async ({ id, body }) => { await queryClient.cancelQueries({ queryKey: ["quizzes"] }); const previous = queryClient.getQueriesData({ queryKey: ["quizzes"] }); queryClient.setQueriesData({ queryKey: ["quizzes"] }, (old) => old?.data ? { ...old, data: old.data.map((quiz) => quiz._id === id ? { ...quiz, ...body } : quiz) } : old); return { previous }; }, onError: (mutationError, _variables, context) => { context?.previous?.forEach(([key, value]) => queryClient.setQueryData(key, value)); toast.error(mutationError.message); }, onSettled: () => queryClient.invalidateQueries({ queryKey: ["quizzes"] }) });

  const { mutate: saveQuestion, isPending: isSavingQuestion } = useMutation({ mutationFn: async (body) => { const payload = { text: body.text, explanation: body.explanation, marks: body.marks, order: body.order, answers: body.answers.map((answer, index) => ({ text: answer.text, isCorrect: answer.isCorrect, order: index })), isActive: body.isActive, isVisible: body.isVisible }; const response = questionTarget?._id ? await api.patch(`/questions/${questionTarget._id}`, payload) : await api.post("/questions", { ...payload, quiz: questionsTarget._id }); if (!response.data?.success) throw new Error(response.data?.errors?.[0] || response.data?.message); return response.data.data; }, onSuccess: () => { toast.success(questionTarget ? "تم تحديث السؤال بنجاح" : "تمت إضافة السؤال بنجاح"); setQuestionTarget(null); setShowQuestionForm(false); queryClient.invalidateQueries({ queryKey: ["questions", questionsTarget?._id] }); queryClient.invalidateQueries({ queryKey: ["quizzes"] }); }, onError: (mutationError) => toast.error(mutationError.message) });
  const { mutate: deleteQuestion, isPending: isDeletingQuestion } = useMutation({ mutationFn: async () => { const { data } = await api.delete(`/questions/${deleteQuestionTarget._id}`); if (!data?.success) throw new Error(data?.message); }, onSuccess: () => { toast.success("تم حذف السؤال بنجاح"); setDeleteQuestionTarget(null); queryClient.invalidateQueries({ queryKey: ["questions", questionsTarget?._id] }); queryClient.invalidateQueries({ queryKey: ["quizzes"] }); }, onError: (mutationError) => toast.error(mutationError.message) });
  const { mutate: reorderQuestions } = useMutation({ mutationFn: async (questions) => { for (const [order, question] of questions.entries()) { const { data } = await api.patch(`/questions/${question._id}`, { order }); if (!data?.success) throw new Error(data?.message); } }, onSuccess: () => queryClient.invalidateQueries({ queryKey: ["questions", questionsTarget?._id] }), onError: (mutationError) => toast.error(mutationError.message) });

  const attemptRows = (attemptsData?.data ?? []).filter((attempt) => {
    const needle = debouncedAttemptSearch.trim().toLowerCase();
    if (!needle) return true;
    return [attempt.student?.name?.ar, attempt.student?.name?.en, attempt.student?.user?.name, attempt.student?.user?.email, attempt.quiz?.title?.ar, attempt.quiz?.title?.en].some((value) => value?.toLowerCase().includes(needle));
  });
  const openAddQuestion = () => {
    setQuestionTarget(null);
    setShowQuestionForm(true);
  };
  const closeQuestionForm = () => {
    setQuestionTarget(null);
    setShowQuestionForm(false);
  };
  const openEditQuestion = (question) => {
    setQuestionTarget(question);
    setShowQuestionForm(true);
  };
  const moveQuestion = (index, direction) => {
    const nextIndex = index + direction;
    const questions = [...(questionsData ?? [])];
    if (nextIndex >= 0 && nextIndex < questions.length) {
      [questions[index], questions[nextIndex]] = [questions[nextIndex], questions[index]];
      reorderQuestions(questions);
    }
  };
  const togglePublished = (quiz) => toggleQuiz({ id: quiz._id, body: { isPublished: !quiz.isPublished } });
  const toggleVisible = (quiz) => toggleQuiz({ id: quiz._id, body: { isVisible: !quiz.isVisible } });

  return {
    view, setView, canManage,
    quizzes: data?.data ?? [], totalCount: data?.meta?.totalResults ?? 0, totalPages: data?.meta?.totalPages || 1, isLoading, isError, error, refetch,
    search, setSearch, stage, setStage, subject, setSubject, lecture, setLecture, published, setPublished, visible, setVisible, sort, setSortField, page, setPage,
    stages, subjects, lectures, teachingAssignments, getLecturesForAssignment, quizOptions, students,
    showAddModal, setShowAddModal, addQuiz, isAdding,
    editTarget: quizDetails || editTarget, setEditTarget, isLoadingQuiz, updateQuiz, isUpdating,
    deleteTarget, confirmDelete: setDeleteTarget, cancelDelete: () => setDeleteTarget(null), deleteQuiz, isDeleting,
    togglePublished, toggleVisible,
    questionsTarget, setQuestionsTarget, questions: questionsData ?? [], isLoadingQuestions,
    showQuestionForm, openAddQuestion, closeQuestionForm, questionTarget: questionDetails || questionTarget, openEditQuestion, isLoadingQuestion, saveQuestion, isSavingQuestion,
    deleteQuestionTarget, setDeleteQuestionTarget, deleteQuestion, isDeletingQuestion,
    moveQuestion,
    attempts: attemptRows, attemptsTotalCount: attemptsData?.meta?.totalResults ?? 0, attemptsTotalPages: attemptsData?.meta?.totalPages || 1, isLoadingAttempts, isAttemptsError, attemptsError, refetchAttempts,
    attemptSearch, setAttemptSearch, attemptQuiz, setAttemptQuiz, attemptStudent, setAttemptStudent, attemptResult, setAttemptResult, attemptSort, setAttemptSortField, attemptPage, setAttemptPage,
    attemptTarget: attemptDetails || attemptTarget, setAttemptTarget, isLoadingAttempt,
  };
}
