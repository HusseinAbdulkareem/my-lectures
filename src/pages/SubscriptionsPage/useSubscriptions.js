import { useEffect, useMemo, useState } from "react";

const INITIAL_SUBSCRIPTIONS = [
  { id: 1, studentName: "يوسف عبد الله", plan: "مميزة", startDate: "2026-01-01", endDate: "2026-07-01", status: "نشط" },
  { id: 2, studentName: "نور حسين", plan: "أساسية", startDate: "2025-12-01", endDate: "2026-06-01", status: "منتهي" },
  { id: 3, studentName: "زيد كمال", plan: "احترافية", startDate: "2026-02-15", endDate: "2026-08-15", status: "نشط" },
  { id: 4, studentName: "ريم صالح", plan: "أساسية", startDate: "2026-03-01", endDate: "2026-09-01", status: "ملغى" },
  { id: 5, studentName: "حسام فؤاد", plan: "مميزة", startDate: "2026-04-10", endDate: "2026-10-10", status: "نشط" },
];

const PAGE_SIZE = 5;

export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState(INITIAL_SUBSCRIPTIONS);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [plan, setPlan] = useState("الكل");
  const [status, setStatus] = useState("الكل");
  const [page, setPage] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((subscription) => {
      const matchesSearch = subscription.studentName.includes(search);
      const matchesPlan = plan === "الكل" || subscription.plan === plan;
      const matchesStatus = status === "الكل" || subscription.status === status;
      return matchesSearch && matchesPlan && matchesStatus;
    });
  }, [subscriptions, search, plan, status]);

  const totalPages = Math.max(1, Math.ceil(filteredSubscriptions.length / PAGE_SIZE));
  const paginatedSubscriptions = filteredSubscriptions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };
  const changePlan = (value) => {
    setPlan(value);
    setPage(1);
  };
  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const addSubscription = (form) => {
    setSubscriptions((prev) => [{ id: Date.now(), status: "نشط", ...form }, ...prev]);
    setShowAddModal(false);
  };

  const updateSubscription = (form) => {
    setSubscriptions((prev) =>
      prev.map((s) => (s.id === editTarget.id ? { ...s, ...form } : s)),
    );
    setEditTarget(null);
  };

  const confirmDelete = (subscription) => setDeleteTarget(subscription);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteSubscription = () => {
    setSubscriptions((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return {
    subscriptions: paginatedSubscriptions,
    totalCount: filteredSubscriptions.length,
    isLoading,
    search,
    setSearch: changeSearch,
    plan,
    setPlan: changePlan,
    status,
    setStatus: changeStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addSubscription,
    editTarget,
    setEditTarget,
    updateSubscription,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteSubscription,
  };
}
