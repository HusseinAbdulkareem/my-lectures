import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";
import { ALL, getQuestionPayload } from "./schema";

const PAGE_SIZE = 10;
const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);

export function useQuestions() {
  const api = useAxios();
  const queryClient = useQueryClient();
  const { can, role } = usePermissions();
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);

  const [search, setSearchRaw] = useState("");
  const [quiz, setQuizRaw] = useState(ALL);
  const [sort, setSort] = useState({ field: "order", direction: "asc" });
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const debouncedSearch = useDebouncedValue(search, 400);
  const queryParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    quiz: quiz === ALL ? undefined : quiz,
    sort: buildSort(sort),
  };

  const setSearch = (value) => {
    setSearchRaw(value);
    setPage(1);
  };
  const setQuiz = (value) => {
    setQuizRaw(value);
    setPage(1);
  };
  const setSortField = (field) => {
    setSort((previous) =>
      previous.field === field
        ? { field, direction: previous.direction === "asc" ? "desc" : "asc" }
        : { field, direction: "asc" }
    );
    setPage(1);
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["questions", queryParams],
    queryFn: async () => {
      const { data } = await api.get("/questions", { params: queryParams });
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "تعذر تحميل الأسئلة");
      return { data: data.data, meta: data.meta };
    },
    placeholderData: (previous) => previous,
  });

  const { data: questionDetails, isLoading: isLoadingQuestion } = useQuery({
    queryKey: ["questions", editTarget?._id || detailTarget?._id],
    queryFn: async () => {
      const id = editTarget?._id || detailTarget?._id;
      const { data } = await api.get(`/questions/${id}`);
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل السؤال");
      return data.data;
    },
    enabled: !!(editTarget?._id || detailTarget?._id),
  });

  // Selector list only — resolves each question's quiz id to a display
  // title (this app's established pattern, e.g. useLectures.js fetching
  // /stages, /subjects, /doctors for the same purpose). GET /quizzes is
  // already doctor-scoped server-side, so the dropdown never leaks another
  // doctor's quizzes and a doctor can never select a foreign quiz id here.
  const { data: quizzes = [] } = useQuery({
    queryKey: ["quizzes", "question-options"],
    queryFn: async () => {
      const { data } = await api.get("/quizzes", { params: { limit: 100, sort: "title.ar" } });
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل الاختبارات");
      return data.data;
    },
  });
  const quizById = Object.fromEntries(quizzes.map((quizItem) => [quizItem._id, quizItem]));

  const { mutate: addQuestion, isPending: isAdding } = useMutation({
    mutationFn: async (body) => {
      const { data } = await api.post("/questions", { ...getQuestionPayload(body), quiz: body.quiz });
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "تعذر إضافة السؤال");
      return data.data;
    },
    onSuccess: () => {
      toast.success("تمت إضافة السؤال بنجاح");
      setShowAddModal(false);
      queryClient.invalidateQueries({ queryKey: ["questions"] });
    },
    onError: (mutationError) => toast.error(mutationError.message),
  });

  const { mutate: updateQuestion, isPending: isUpdating } = useMutation({
    mutationFn: async (body) => {
      const { data } = await api.patch(`/questions/${editTarget._id}`, getQuestionPayload(body));
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "تعذر تحديث السؤال");
      return data.data;
    },
    onSuccess: () => {
      toast.success("تم تحديث السؤال بنجاح");
      setEditTarget(null);
      queryClient.invalidateQueries({ queryKey: ["questions"] });
    },
    onError: (mutationError) => toast.error(mutationError.message),
  });

  const { mutate: deleteQuestion, isPending: isDeleting } = useMutation({
    mutationFn: async () => {
      const { data } = await api.delete(`/questions/${deleteTarget._id}`);
      if (!data?.success) throw new Error(data?.message || "تعذر حذف السؤال");
    },
    onSuccess: () => {
      toast.success("تم حذف السؤال بنجاح");
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["questions"] });
    },
    onError: (mutationError) => toast.error(mutationError.message),
  });

  const questions = (data?.data ?? []).map((question) => ({
    ...question,
    // GET /questions never populates `quiz` (question.service.js listQuestions
    // returns the raw Question document) — it is always the raw ObjectId string.
    quizTitle: quizById[question.quiz]?.title?.ar || "-",
  }));

  return {
    questions,
    totalCount: data?.meta?.totalResults ?? 0,
    totalPages: data?.meta?.totalPages || 1,
    isLoading,
    isError,
    error,
    refetch,

    search,
    setSearch,
    quiz,
    setQuiz,
    quizzes,
    sort,
    setSortField,
    page,
    setPage,

    showAddModal,
    setShowAddModal,
    addQuestion,
    isAdding,

    editTarget: editTarget && (questionDetails || editTarget),
    setEditTarget,
    isLoadingQuestion,
    updateQuestion,
    isUpdating,

    detailTarget: detailTarget && (questionDetails || detailTarget),
    setDetailTarget,

    deleteTarget,
    confirmDelete: setDeleteTarget,
    cancelDelete: () => setDeleteTarget(null),
    deleteQuestion,
    isDeleting,

    canManage,
    role,
  };
}
