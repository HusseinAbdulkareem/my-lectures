import { useEffect, useMemo, useState } from "react";

const INITIAL_STAGES = [
  { id: 1, name: "المرحلة الأولى", subjectsCount: 6, studentsCount: 120, status: "نشط" },
  { id: 2, name: "المرحلة الثانية", subjectsCount: 7, studentsCount: 98, status: "نشط" },
  { id: 3, name: "المرحلة الثالثة", subjectsCount: 8, studentsCount: 76, status: "نشط" },
  { id: 4, name: "المرحلة الرابعة", subjectsCount: 5, studentsCount: 54, status: "غير نشط" },
];

const PAGE_SIZE = 5;

export function useStages() {
  const [stages, setStages] = useState(INITIAL_STAGES);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("الكل");
  const [page, setPage] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const filteredStages = useMemo(() => {
    return stages.filter((stage) => {
      const matchesSearch = stage.name.includes(search);
      const matchesStatus = status === "الكل" || stage.status === status;
      return matchesSearch && matchesStatus;
    });
  }, [stages, search, status]);

  const totalPages = Math.max(1, Math.ceil(filteredStages.length / PAGE_SIZE));
  const paginatedStages = filteredStages.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };
  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const addStage = (form) => {
    setStages((prev) => [
      { id: Date.now(), subjectsCount: 0, studentsCount: 0, status: "نشط", ...form },
      ...prev,
    ]);
    setShowAddModal(false);
  };

  const updateStage = (form) => {
    setStages((prev) =>
      prev.map((s) => (s.id === editTarget.id ? { ...s, ...form } : s)),
    );
    setEditTarget(null);
  };

  const confirmDelete = (stage) => setDeleteTarget(stage);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteStage = () => {
    setStages((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return {
    stages: paginatedStages,
    totalCount: filteredStages.length,
    isLoading,
    search,
    setSearch: changeSearch,
    status,
    setStatus: changeStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addStage,
    editTarget,
    setEditTarget,
    updateStage,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteStage,
  };
}
