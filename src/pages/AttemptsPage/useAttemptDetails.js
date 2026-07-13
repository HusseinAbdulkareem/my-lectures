import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useAxios } from "@/lib/axios";

export function useAttemptDetails() {
  const api = useAxios();
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const listAttempt = location.state?.attempt;

  const attemptQuery = useQuery({
    queryKey: ["attempts", "details-page", id],
    queryFn: async () => {
      const { data } = await api.get(`/attempts/${id}`);
      if (!data?.success) {
        throw new Error(data?.errors?.[0] || data?.message || "تعذر تحميل تفاصيل المحاولة");
      }
      return data.data;
    },
    enabled: Boolean(id),
  });

  const rawQuiz = attemptQuery.data?.quiz;
  const quizId = typeof rawQuiz === "string" ? rawQuiz : rawQuiz?._id;
  const needsQuiz = Boolean(quizId) && !rawQuiz?.title && !listAttempt?.quiz?.title;
  const quizQuery = useQuery({
    queryKey: ["quizzes", "attempt-details", quizId],
    queryFn: async () => {
      const { data } = await api.get(`/quizzes/${quizId}`);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "تعذر تحميل الاختبار");
      return data.data;
    },
    enabled: needsQuiz,
  });

  const attempt = attemptQuery.data
    ? {
        ...listAttempt,
        ...attemptQuery.data,
        quiz: quizQuery.data || listAttempt?.quiz || attemptQuery.data.quiz,
        student: attemptQuery.data.student || listAttempt?.student,
      }
    : listAttempt;

  return {
    attempt,
    isLoading: attemptQuery.isLoading || quizQuery.isLoading,
    isError: attemptQuery.isError || quizQuery.isError,
    error: attemptQuery.error || quizQuery.error,
    refetch: () => {
      attemptQuery.refetch();
      if (needsQuiz) quizQuery.refetch();
    },
    goBack: () => navigate(location.state?.from || "/attempts"),
  };
}
