import { useEffect, useMemo, useState } from "react";

const INITIAL_QUIZZES = [
  { id: 1, title: "اختبار التفاضل والتكامل", subject: "الرياضيات", questionsCount: 20, duration: 30, status: "منشور" },
  { id: 2, title: "اختبار قوانين نيوتن", subject: "الفيزياء", questionsCount: 15, duration: 25, status: "منشور" },
  { id: 3, title: "اختبار الروابط الكيميائية", subject: "الكيمياء", questionsCount: 18, duration: 20, status: "مسودة" },
  { id: 4, title: "اختبار الخلية", subject: "الأحياء", questionsCount: 12, duration: 15, status: "منشور" },
  { id: 5, title: "اختبار أساسيات البرمجة", subject: "البرمجة", questionsCount: 25, duration: 40, status: "مسودة" },
];

const PAGE_SIZE = 5;

export function useQuizzes() {
  const [quizzes, setQuizzes] = useState(INITIAL_QUIZZES);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("الكل");
  const [status, setStatus] = useState("الكل");
  const [page, setPage] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const filteredQuizzes = useMemo(() => {
    return quizzes.filter((quiz) => {
      const matchesSearch = quiz.title.includes(search);
      const matchesSubject = subject === "الكل" || quiz.subject === subject;
      const matchesStatus = status === "الكل" || quiz.status === status;
      return matchesSearch && matchesSubject && matchesStatus;
    });
  }, [quizzes, search, subject, status]);

  const totalPages = Math.max(1, Math.ceil(filteredQuizzes.length / PAGE_SIZE));
  const paginatedQuizzes = filteredQuizzes.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };
  const changeSubject = (value) => {
    setSubject(value);
    setPage(1);
  };
  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const addQuiz = (form) => {
    setQuizzes((prev) => [{ id: Date.now(), status: "مسودة", ...form }, ...prev]);
    setShowAddModal(false);
  };

  const updateQuiz = (form) => {
    setQuizzes((prev) =>
      prev.map((q) => (q.id === editTarget.id ? { ...q, ...form } : q)),
    );
    setEditTarget(null);
  };

  const confirmDelete = (quiz) => setDeleteTarget(quiz);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteQuiz = () => {
    setQuizzes((prev) => prev.filter((q) => q.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return {
    quizzes: paginatedQuizzes,
    totalCount: filteredQuizzes.length,
    isLoading,
    search,
    setSearch: changeSearch,
    subject,
    setSubject: changeSubject,
    status,
    setStatus: changeStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addQuiz,
    editTarget,
    setEditTarget,
    updateQuiz,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteQuiz,
  };
}
