import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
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

const loadAllDoctors = async (api) => {
  const doctors = [];
  let page = 1;
  let totalPages = 1;

  do {
    const { data } = await api.get("/doctors", {
      params: { page, limit: 100, sort: "name.ar" },
    });
    if (!data?.success) throw new Error(data?.message || "تعذر تحميل التكليفات");
    doctors.push(...data.data);
    totalPages = data.meta?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);

  return doctors;
};

export function useQuizzes(initialView = "quizzes") {
  const api = useAxios();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { can } = usePermissions();

  const [view, setView] = useState(initialView);
  const [search, setSearchRaw] = useState("");
  const [stage, setStageRaw] = useState(ALL);
  const [subject, setSubjectRaw] = useState(ALL);
  const [lecture, setLectureRaw] = useState(ALL);
  const [published, setPublishedRaw] = useState(ALL);
  const [sort, setSort] = useState({ field: "order", direction: "asc" });
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [attemptSearch, setAttemptSearchRaw] = useState("");
  const [attemptQuiz, setAttemptQuizRaw] = useState(ALL);
  const [attemptStudent, setAttemptStudentRaw] = useState(ALL);
  const [attemptResult, setAttemptResultRaw] = useState(ALL);
  const [attemptSort, setAttemptSort] = useState({ field: "startedAt", direction: "desc" });
  const [attemptPage, setAttemptPage] = useState(1);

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
  const { data: doctors = [], isLoading: isLoadingAssignments } = useQuery({
    queryKey: ["doctors", "quiz-options"],
    queryFn: () => loadAllDoctors(api),
  });
  const teachingAssignments = doctors.flatMap(
    (doctorOption) => doctorOption.assignments || [],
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

  const { data: attemptsData, isLoading: isLoadingAttempts, isError: isAttemptsError, error: attemptsError, refetch: refetchAttempts } = useQuery({
    queryKey: ["attempts", attemptParams],
    queryFn: async () => { const { data } = await api.get("/attempts", { params: attemptParams }); if (!data?.success) throw new Error(data?.message || "تعذر تحميل المحاولات"); return { data: data.data, meta: data.meta }; },
    placeholderData: (previous) => previous,
    enabled: view === "attempts",
  });

  const { mutate: addQuiz, isPending: isAdding } = useMutation({ mutationFn: async (body) => { const { data } = await api.post("/quizzes", body); if (!data?.success) throw new Error(data?.errors?.[0] || data?.message); return data.data; }, onSuccess: () => { toast.success("تمت إضافة الاختبار بنجاح"); setShowAddModal(false); queryClient.invalidateQueries({ queryKey: ["quizzes"] }); }, onError: (mutationError) => toast.error(mutationError.message) });
  const { mutate: updateQuiz, isPending: isUpdating } = useMutation({ mutationFn: async (body) => { const { data } = await api.patch(`/quizzes/${editTarget._id}`, body); if (!data?.success) throw new Error(data?.errors?.[0] || data?.message); return data.data; }, onSuccess: () => { toast.success("تم تحديث الاختبار بنجاح"); setEditTarget(null); queryClient.invalidateQueries({ queryKey: ["quizzes"] }); }, onError: (mutationError) => toast.error(mutationError.message) });
  const { mutate: deleteQuiz, isPending: isDeleting } = useMutation({ mutationFn: async () => { const { data } = await api.delete(`/quizzes/${deleteTarget._id}`); if (!data?.success) throw new Error(data?.errors?.[0] || data?.message); }, onSuccess: () => { toast.success("تم حذف الاختبار بنجاح"); setDeleteTarget(null); queryClient.invalidateQueries({ queryKey: ["quizzes"] }); }, onError: (mutationError) => toast.error(mutationError.message) });
  const { mutate: toggleQuiz } = useMutation({ mutationFn: async ({ id, body }) => { const { data } = await api.patch(`/quizzes/${id}`, body); if (!data?.success) throw new Error(data?.message); return data.data; }, onMutate: async ({ id, body }) => { await queryClient.cancelQueries({ queryKey: ["quizzes"] }); const previous = queryClient.getQueriesData({ queryKey: ["quizzes"] }); queryClient.setQueriesData({ queryKey: ["quizzes"] }, (old) => old?.data ? { ...old, data: old.data.map((quiz) => quiz._id === id ? { ...quiz, ...body } : quiz) } : old); return { previous }; }, onError: (mutationError, _variables, context) => { context?.previous?.forEach(([key, value]) => queryClient.setQueryData(key, value)); toast.error(mutationError.message); }, onSettled: () => queryClient.invalidateQueries({ queryKey: ["quizzes"] }) });

  const attemptRows = (attemptsData?.data ?? []).filter((attempt) => {
    const needle = debouncedAttemptSearch.trim().toLowerCase();
    if (!needle) return true;
    return [attempt.student?.name?.ar, attempt.student?.name?.en, attempt.student?.user?.name, attempt.student?.user?.email, attempt.quiz?.title?.ar, attempt.quiz?.title?.en].some((value) => value?.toLowerCase().includes(needle));
  });
  const togglePublished = (quiz) => toggleQuiz({ id: quiz._id, body: { isPublished: !quiz.isPublished } });
  const openQuestionsPage = (quiz) => navigate(`/quizzes/${quiz._id}/questions`);
  const openAttemptDetailsPage = (attempt) =>
    navigate(`/attempts/${attempt._id}`, {
      state: { attempt, from: "/quizzes" },
    });

  return {
    view, setView, canManage,
    quizzes: data?.data ?? [], totalCount: data?.meta?.totalResults ?? 0, totalPages: data?.meta?.totalPages || 1, isLoading, isError, error, refetch,
    search, setSearch, stage, setStage, subject, setSubject, lecture, setLecture, published, setPublished, sort, setSortField, page, setPage,
    stages, subjects, lectures, teachingAssignments, isLoadingAssignments, getLecturesForAssignment, quizOptions, students,
    showAddModal, setShowAddModal, addQuiz, isAdding,
    editTarget: quizDetails || editTarget, setEditTarget, isLoadingQuiz, updateQuiz, isUpdating,
    deleteTarget, confirmDelete: setDeleteTarget, cancelDelete: () => setDeleteTarget(null), deleteQuiz, isDeleting,
    togglePublished, openQuestionsPage, openAttemptDetailsPage,
    attempts: attemptRows, attemptsTotalCount: attemptsData?.meta?.totalResults ?? 0, attemptsTotalPages: attemptsData?.meta?.totalPages || 1, isLoadingAttempts, isAttemptsError, attemptsError, refetchAttempts,
    attemptSearch, setAttemptSearch, attemptQuiz, setAttemptQuiz, attemptStudent, setAttemptStudent, attemptResult, setAttemptResult, attemptSort, setAttemptSortField, attemptPage, setAttemptPage,
  };
}
