import { useEffect, useMemo, useState } from "react";

const INITIAL_USERS = [
  { id: 1, name: "أحمد علي", email: "ahmed.ali@example.com", role: "مدير", status: "نشط" },
  { id: 2, name: "سارة محمد", email: "sara.m@example.com", role: "محلل", status: "نشط" },
  { id: 3, name: "خالد يوسف", email: "khaled.y@example.com", role: "مستخدم", status: "غير نشط" },
  { id: 4, name: "منى إبراهيم", email: "mona.i@example.com", role: "محلل", status: "نشط" },
  { id: 5, name: "عمر حسن", email: "omar.h@example.com", role: "مستخدم", status: "نشط" },
  { id: 6, name: "ليلى كريم", email: "layla.k@example.com", role: "مستخدم", status: "غير نشط" },
];

const PAGE_SIZE = 5;

export function useUsers() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("الكل");
  const [status, setStatus] = useState("الكل");
  const [page, setPage] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name.includes(search) || user.email.includes(search);
      const matchesRole = role === "الكل" || user.role === role;
      const matchesStatus = status === "الكل" || user.status === status;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, role, status]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const paginatedUsers = filteredUsers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };
  const changeRole = (value) => {
    setRole(value);
    setPage(1);
  };
  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const addUser = (form) => {
    setUsers((prev) => [{ id: Date.now(), status: "نشط", ...form }, ...prev]);
    setShowAddModal(false);
  };

  const updateUser = (form) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === editTarget.id ? { ...u, ...form } : u)),
    );
    setEditTarget(null);
  };

  const confirmDelete = (user) => setDeleteTarget(user);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteUser = () => {
    setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return {
    users: paginatedUsers,
    totalCount: filteredUsers.length,
    isLoading,
    search,
    setSearch: changeSearch,
    role,
    setRole: changeRole,
    status,
    setStatus: changeStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addUser,
    editTarget,
    setEditTarget,
    updateUser,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteUser,
  };
}
