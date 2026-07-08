import { useEffect, useMemo, useState } from "react";

const INITIAL_SUBJECTS = [
  { id: 1, name: "الرياضيات", stage: "المرحلة الأولى", doctor: "د. أحمد سالم", status: "نشط" },
  { id: 2, name: "الفيزياء", stage: "المرحلة الثانية", doctor: "د. منى طارق", status: "نشط" },
  { id: 3, name: "الكيمياء", stage: "المرحلة الثانية", doctor: "د. كريم عادل", status: "غير نشط" },
  { id: 4, name: "الأحياء", stage: "المرحلة الثالثة", doctor: "د. هبة نبيل", status: "نشط" },
  { id: 5, name: "البرمجة", stage: "المرحلة الرابعة", doctor: "د. أحمد سالم", status: "نشط" },
  { id: 6, name: "الإحصاء", stage: "المرحلة الثالثة", doctor: "د. منى طارق", status: "غير نشط" },
];

const PAGE_SIZE = 5;

export function useSubjects() {
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("الكل");
  const [status, setStatus] = useState("الكل");
  const [page, setPage] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const filteredSubjects = useMemo(() => {
    return subjects.filter((subject) => {
      const matchesSearch = subject.name.includes(search);
      const matchesStage = stage === "الكل" || subject.stage === stage;
      const matchesStatus = status === "الكل" || subject.status === status;
      return matchesSearch && matchesStage && matchesStatus;
    });
  }, [subjects, search, stage, status]);

  const totalPages = Math.max(1, Math.ceil(filteredSubjects.length / PAGE_SIZE));
  const paginatedSubjects = filteredSubjects.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };
  const changeStage = (value) => {
    setStage(value);
    setPage(1);
  };
  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const addSubject = (form) => {
    setSubjects((prev) => [{ id: Date.now(), status: "نشط", ...form }, ...prev]);
    setShowAddModal(false);
  };

  const updateSubject = (form) => {
    setSubjects((prev) =>
      prev.map((s) => (s.id === editTarget.id ? { ...s, ...form } : s)),
    );
    setEditTarget(null);
  };

  const confirmDelete = (subject) => setDeleteTarget(subject);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteSubject = () => {
    setSubjects((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return {
    subjects: paginatedSubjects,
    totalCount: filteredSubjects.length,
    isLoading,
    search,
    setSearch: changeSearch,
    stage,
    setStage: changeStage,
    status,
    setStatus: changeStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addSubject,
    editTarget,
    setEditTarget,
    updateSubject,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteSubject,
  };
}
