import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";

export function useQuizQuestions() {
  const api = useAxios();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams();
  const { can } = usePermissions();
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);

  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [questionTarget, setQuestionTarget] = useState(null);
  const [deleteQuestionTarget, setDeleteQuestionTarget] = useState(null);

  const quizQuery = useQuery({
    queryKey: ["quizzes", "questions-page", id],
    queryFn: async () => {
      const { data } = await api.get(`/quizzes/${id}`);
      if (!data?.success) {
        throw new Error(data?.errors?.[0] || data?.message || "تعذر تحميل الاختبار");
      }
      return data.data;
    },
    enabled: Boolean(id),
  });

  const questionsQuery = useQuery({
    queryKey: ["questions", "quiz-page", id],
    queryFn: async () => {
      const { data } = await api.get("/questions", {
        params: { quiz: id, limit: 100, sort: "order" },
      });
      if (!data?.success) {
        throw new Error(data?.errors?.[0] || data?.message || "تعذر تحميل الأسئلة");
      }
      return data.data;
    },
    enabled: Boolean(id),
  });

  const questionQuery = useQuery({
    queryKey: ["questions", "details", questionTarget?._id],
    queryFn: async () => {
      const { data } = await api.get(`/questions/${questionTarget._id}`);
      if (!data?.success) {
        throw new Error(data?.errors?.[0] || data?.message || "تعذر تحميل السؤال");
      }
      return data.data;
    },
    enabled: Boolean(questionTarget?._id),
  });

  const invalidateQuestions = () => {
    queryClient.invalidateQueries({ queryKey: ["questions", "quiz-page", id] });
    queryClient.invalidateQueries({ queryKey: ["quizzes"] });
  };

  const saveQuestionMutation = useMutation({
    mutationFn: async (body) => {
      const payload = {
        text: body.text,
        explanation: body.explanation,
        marks: body.marks,
        order: body.order,
        answers: body.answers.map((answer, index) => ({
          text: answer.text,
          isCorrect: answer.isCorrect,
          order: index,
        })),
        isActive: body.isActive,
        isVisible: body.isVisible,
      };
      const response = questionTarget?._id
        ? await api.patch(`/questions/${questionTarget._id}`, payload)
        : await api.post("/questions", { ...payload, quiz: id });
      if (!response.data?.success) {
        throw new Error(response.data?.errors?.[0] || response.data?.message);
      }
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(questionTarget ? "تم تحديث السؤال بنجاح" : "تمت إضافة السؤال بنجاح");
      setQuestionTarget(null);
      setShowQuestionForm(false);
      invalidateQuestions();
    },
    onError: (error) => toast.error(error.message),
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.delete(`/questions/${deleteQuestionTarget._id}`);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message);
    },
    onSuccess: () => {
      toast.success("تم حذف السؤال بنجاح");
      setDeleteQuestionTarget(null);
      invalidateQuestions();
    },
    onError: (error) => toast.error(error.message),
  });

  const reorderMutation = useMutation({
    mutationFn: async (questions) => {
      for (const [order, question] of questions.entries()) {
        const { data } = await api.patch(`/questions/${question._id}`, { order });
        if (!data?.success) throw new Error(data?.errors?.[0] || data?.message);
      }
    },
    onSuccess: invalidateQuestions,
    onError: (error) => toast.error(error.message),
  });

  const openAddQuestion = () => {
    setQuestionTarget(null);
    setShowQuestionForm(true);
  };

  const openEditQuestion = (question) => {
    setQuestionTarget(question);
    setShowQuestionForm(true);
  };

  const closeQuestionForm = () => {
    setQuestionTarget(null);
    setShowQuestionForm(false);
  };

  const moveQuestion = (index, direction) => {
    const questions = [...(questionsQuery.data || [])];
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= questions.length) return;
    [questions[index], questions[nextIndex]] = [questions[nextIndex], questions[index]];
    reorderMutation.mutate(questions);
  };

  return {
    quiz: quizQuery.data,
    questions: questionsQuery.data || [],
    isLoading: quizQuery.isLoading || questionsQuery.isLoading,
    isError: quizQuery.isError || questionsQuery.isError,
    error: quizQuery.error || questionsQuery.error,
    refetch: () => {
      quizQuery.refetch();
      questionsQuery.refetch();
    },
    canManage,
    goBack: () => navigate("/quizzes"),
    showQuestionForm,
    questionTarget: questionQuery.data || questionTarget,
    isLoadingQuestion: questionQuery.isLoading,
    openAddQuestion,
    openEditQuestion,
    closeQuestionForm,
    saveQuestion: saveQuestionMutation.mutate,
    isSavingQuestion: saveQuestionMutation.isPending,
    deleteQuestionTarget,
    setDeleteQuestionTarget,
    deleteQuestion: deleteQuestionMutation.mutate,
    isDeletingQuestion: deleteQuestionMutation.isPending,
    moveQuestion,
    isReordering: reorderMutation.isPending,
  };
}
