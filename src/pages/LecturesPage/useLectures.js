import { useEffect, useMemo, useState } from "react";

const INITIAL_LECTURES = [
  { id: 1, title: "مقدمة في التفاضل", subject: "الرياضيات", doctor: "د. أحمد سالم", date: "2026-06-10", status: "منشور" },
  { id: 2, title: "قوانين نيوتن", subject: "الفيزياء", doctor: "د. منى طارق", date: "2026-06-12", status: "منشور" },
  { id: 3, title: "الروابط الكيميائية", subject: "الكيمياء", doctor: "د. كريم عادل", date: "2026-06-14", status: "مسودة" },
  { id: 4, title: "الخلية الحية", subject: "الأحياء", doctor: "د. هبة نبيل", date: "2026-06-16", status: "منشور" },
  { id: 5, title: "أساسيات جافاسكريبت", subject: "البرمجة", doctor: "د. أحمد سالم", date: "2026-06-18", status: "مسودة" },
  { id: 6, title: "التكامل المحدد", subject: "الرياضيات", doctor: "د. أحمد سالم", date: "2026-06-20", status: "منشور" },
];

const PAGE_SIZE = 5;

export function useLectures() {
  const [lectures, setLectures] = useState(INITIAL_LECTURES);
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

  const filteredLectures = useMemo(() => {
    return lectures.filter((lecture) => {
      const matchesSearch = lecture.title.includes(search);
      const matchesSubject = subject === "الكل" || lecture.subject === subject;
      const matchesStatus = status === "الكل" || lecture.status === status;
      return matchesSearch && matchesSubject && matchesStatus;
    });
  }, [lectures, search, subject, status]);

  const totalPages = Math.max(1, Math.ceil(filteredLectures.length / PAGE_SIZE));
  const paginatedLectures = filteredLectures.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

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

  const addLecture = (form) => {
    setLectures((prev) => [{ id: Date.now(), status: "مسودة", ...form }, ...prev]);
    setShowAddModal(false);
  };

  const updateLecture = (form) => {
    setLectures((prev) =>
      prev.map((l) => (l.id === editTarget.id ? { ...l, ...form } : l)),
    );
    setEditTarget(null);
  };

  const confirmDelete = (lecture) => setDeleteTarget(lecture);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteLecture = () => {
    setLectures((prev) => prev.filter((l) => l.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return {
    lectures: paginatedLectures,
    totalCount: filteredLectures.length,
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
    addLecture,
    editTarget,
    setEditTarget,
    updateLecture,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteLecture,
  };
}
