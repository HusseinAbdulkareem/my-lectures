import { useEffect, useMemo, useState } from "react";

const INITIAL_STUDENTS = [
  { id: 1, name: "يوسف عبد الله", email: "yousef.a@example.com", phone: "0790000001", stage: "المرحلة الأولى", status: "نشط" },
  { id: 2, name: "نور حسين", email: "nour.h@example.com", phone: "0790000002", stage: "المرحلة الثانية", status: "نشط" },
  { id: 3, name: "زيد كمال", email: "zaid.k@example.com", phone: "0790000003", stage: "المرحلة الثالثة", status: "موقوف" },
  { id: 4, name: "ريم صالح", email: "reem.s@example.com", phone: "0790000004", stage: "المرحلة الأولى", status: "نشط" },
  { id: 5, name: "حسام فؤاد", email: "hossam.f@example.com", phone: "0790000005", stage: "المرحلة الرابعة", status: "نشط" },
  { id: 6, name: "دانة عمر", email: "dana.o@example.com", phone: "0790000006", stage: "المرحلة الثانية", status: "موقوف" },
];

const PAGE_SIZE = 5;

export function useStudents() {
  const [students, setStudents] = useState(INITIAL_STUDENTS);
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

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch =
        student.name.includes(search) || student.email.includes(search);
      const matchesStage = stage === "الكل" || student.stage === stage;
      const matchesStatus = status === "الكل" || student.status === status;
      return matchesSearch && matchesStage && matchesStatus;
    });
  }, [students, search, stage, status]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const paginatedStudents = filteredStudents.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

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

  const addStudent = (form) => {
    setStudents((prev) => [{ id: Date.now(), status: "نشط", ...form }, ...prev]);
    setShowAddModal(false);
  };

  const updateStudent = (form) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === editTarget.id ? { ...s, ...form } : s)),
    );
    setEditTarget(null);
  };

  const confirmDelete = (student) => setDeleteTarget(student);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteStudent = () => {
    setStudents((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return {
    students: paginatedStudents,
    totalCount: filteredStudents.length,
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
    addStudent,
    editTarget,
    setEditTarget,
    updateStudent,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteStudent,
  };
}
