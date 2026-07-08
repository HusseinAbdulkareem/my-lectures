import { useEffect, useMemo, useState } from "react";

const INITIAL_NOTIFICATIONS = [
  { id: 1, title: "بدء التسجيل للفصل الجديد", audience: "جميع المستخدمين", date: "2026-06-01", status: "مرسل" },
  { id: 2, title: "موعد اختبار الرياضيات", audience: "الطلاب", date: "2026-06-15", status: "مرسل" },
  { id: 3, title: "اجتماع هيئة التدريس", audience: "المدرسون", date: "2026-07-01", status: "مجدول" },
  { id: 4, title: "تحديث سياسة الاشتراكات", audience: "جميع المستخدمين", date: "2026-07-10", status: "مسودة" },
  { id: 5, title: "تذكير بتسليم الواجبات", audience: "الطلاب", date: "2026-06-25", status: "مجدول" },
];

const PAGE_SIZE = 5;

export function useNotifications() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [audience, setAudience] = useState("الكل");
  const [status, setStatus] = useState("الكل");
  const [page, setPage] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      const matchesSearch = notification.title.includes(search);
      const matchesAudience = audience === "الكل" || notification.audience === audience;
      const matchesStatus = status === "الكل" || notification.status === status;
      return matchesSearch && matchesAudience && matchesStatus;
    });
  }, [notifications, search, audience, status]);

  const totalPages = Math.max(1, Math.ceil(filteredNotifications.length / PAGE_SIZE));
  const paginatedNotifications = filteredNotifications.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };
  const changeAudience = (value) => {
    setAudience(value);
    setPage(1);
  };
  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const addNotification = (form) => {
    setNotifications((prev) => [{ id: Date.now(), status: "مسودة", ...form }, ...prev]);
    setShowAddModal(false);
  };

  const updateNotification = (form) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === editTarget.id ? { ...n, ...form } : n)),
    );
    setEditTarget(null);
  };

  const confirmDelete = (notification) => setDeleteTarget(notification);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteNotification = () => {
    setNotifications((prev) => prev.filter((n) => n.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return {
    notifications: paginatedNotifications,
    totalCount: filteredNotifications.length,
    isLoading,
    search,
    setSearch: changeSearch,
    audience,
    setAudience: changeAudience,
    status,
    setStatus: changeStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addNotification,
    editTarget,
    setEditTarget,
    updateNotification,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteNotification,
  };
}
