import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAxios } from "@/lib/axios";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";
import { ALL, BOOLEAN_FILTER } from "./schema";

const PAGE_SIZE = 10;
const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);

export function useAttempts() {
  const api = useAxios();
  const navigate = useNavigate();
  const { can, role } = usePermissions();
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);

  const [quiz, setQuizRaw] = useState(ALL);
  const [student, setStudentRaw] = useState(ALL);
  const [result, setResultRaw] = useState(ALL);
  const [sort, setSort] = useState({ field: "startedAt", direction: "desc" });
  const [page, setPage] = useState(1);

  const queryParams = {
    page,
    limit: PAGE_SIZE,
    quiz: quiz === ALL ? undefined : quiz,
    student: student === ALL ? undefined : student,
    passed: BOOLEAN_FILTER[result],
    sort: buildSort(sort),
  };

  const setQuiz = (value) => {
    setQuizRaw(value);
    setPage(1);
  };
  const setStudent = (value) => {
    setStudentRaw(value);
    setPage(1);
  };
  const setResult = (value) => {
    setResultRaw(value);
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
    queryKey: ["attempts", queryParams],
    queryFn: async () => {
      const { data } = await api.get("/attempts", { params: queryParams });
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل المحاولات");
      return { data: data.data, meta: data.meta };
    },
    placeholderData: (previous) => previous,
  });

  // Selector lists only — resolve the Quiz/Student filter dropdown options.
  // GET /quizzes and GET /students are already role-scoped server-side
  // (same doctorScope pattern as /attempts itself), so a doctor is never
  // offered another doctor's quiz here; picking a foreign quiz/student
  // simply yields zero rows from GET /attempts (verified server-side, not
  // filtered by this frontend).
  const { data: quizzes = [] } = useQuery({
    queryKey: ["quizzes", "attempt-options"],
    queryFn: async () => {
      const { data } = await api.get("/quizzes", { params: { limit: 100, sort: "title.ar" } });
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل الاختبارات");
      return data.data;
    },
  });

  const { data: students = [] } = useQuery({
    queryKey: ["students", "attempt-options"],
    queryFn: async () => {
      const { data } = await api.get("/students", { params: { limit: 100, sort: "name.ar" } });
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل الطلاب");
      return data.data;
    },
    enabled: canManage,
  });

  return {
    attempts: data?.data ?? [],
    totalCount: data?.meta?.totalResults ?? 0,
    totalPages: data?.meta?.totalPages || 1,
    isLoading,
    isError,
    error,
    refetch,

    quiz,
    setQuiz,
    quizzes,
    student,
    setStudent,
    students,
    result,
    setResult,
    sort,
    setSortField,
    page,
    setPage,

    openDetailsPage: (attempt) =>
      navigate(`/attempts/${attempt._id}`, {
        state: { attempt, from: "/attempts" },
      }),

    canManage,
    role,
  };
}
