import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const PAGE_SIZE = 10;
const STATUS_TO_ACTIVE = { "الكل": undefined, "نشط": true, "غير نشط": false };

const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);

export function useStudents() {
  const api = useAxios();
  const queryClient = useQueryClient();

  const [search, setSearchRaw] = useState("");
  const [stage, setStageRaw] = useState("الكل");
  const [status, setStatusRaw] = useState("الكل");
  const [sort, setSort] = useState({ field: "createdAt", direction: "desc" });
  const [page, setPage] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const debouncedSearch = useDebouncedValue(search, 400);

  const queryParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    stage: stage === "الكل" ? undefined : stage,
    isActive: STATUS_TO_ACTIVE[status],
    sort: buildSort(sort),
  };

  const setSearch = (value) => {
    setSearchRaw(value);
    setPage(1);
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["students", queryParams],
    queryFn: async () => {
      const { data } = await api.get("/students", { params: queryParams });
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    placeholderData: (prev) => prev,
  });
  const setStage = (value) => {
    setStageRaw(value);
    setPage(1);
  };
  const setStatus = (value) => {
    setStatusRaw(value);
    setPage(1);
  };
  const setSortField = (field) => {
    setSort((prev) =>
      prev.field === field
        ? { field, direction: prev.direction === "asc" ? "desc" : "asc" }
        : { field, direction: "asc" },
    );
    setPage(1);
  };

  const { mutate: addStudent, isPending: isAdding } = useMutation({
    mutationFn: async ({ accountName, email, password, ...studentData }) => {
      let account;
      try {
        const { data } = await api.post("/auth/register", { name: accountName, email, password });
        if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
        account = { data: data.data, meta: data.meta };
      } catch (err) {
        throw new Error(`فشل إنشاء حساب الدخول: ${err.message}`);
      }

      try {
        const { data } = await api.post("/students", {
          ...studentData,
          user: account.data.user._id,
        });
        if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
        return { data: data.data, meta: data.meta };
      } catch (err) {
        throw new Error(
          `تم إنشاء الحساب، لكن فشل إنشاء الملف الأكاديمي: ${err.message}`,
        );
      }
    },
    onSuccess: () => {
      toast.success("تم إضافة الطالب بنجاح");
      setShowAddModal(false);
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const { mutate: updateStudent, isPending: isUpdating } = useMutation({
    mutationFn: async (body) => {
      const { data } = await api.patch(`/students/${editTarget._id}`, body);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    onSuccess: () => {
      toast.success("تم تحديث بيانات الطالب بنجاح");
      setEditTarget(null);
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const { mutate: deleteStudent, isPending: isDeleting } = useMutation({
    mutationFn: async () => {
      const { data } = await api.delete(`/students/${deleteTarget._id}`);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    onSuccess: () => {
      toast.success("تم حذف الطالب بنجاح");
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const { mutate: toggleStudent } = useMutation({
    mutationFn: async ({ id, data: body }) => {
      const { data } = await api.patch(`/students/${id}`, body);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ["students"] });
      const previous = queryClient.getQueriesData({ queryKey: ["students"] });

      queryClient.setQueriesData({ queryKey: ["students"] }, (old) => {
        if (!old?.data) return old;
        return { ...old, data: old.data.map((s) => (s._id === id ? { ...s, ...data } : s)) };
      });

      return { previous };
    },
    onError: (err, _vars, context) => {
      context?.previous?.forEach(([key, value]) => queryClient.setQueryData(key, value));
      toast.error(err.message);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["students"] }),
  });

  return {
    students: data?.data ?? [],
    totalCount: data?.meta?.totalResults ?? 0,
    isLoading,
    isError,
    error,
    refetch,
    search,
    setSearch,
    stage,
    setStage,
    status,
    setStatus,
    sort,
    setSortField,
    page,
    totalPages: data?.meta?.totalPages || 1,
    setPage,
    showAddModal,
    setShowAddModal,
    addStudent,
    isAdding,
    editTarget,
    setEditTarget,
    updateStudent,
    isUpdating,
    deleteTarget,
    confirmDelete: setDeleteTarget,
    cancelDelete: () => setDeleteTarget(null),
    deleteStudent,
    isDeleting,
    toggleActive: (student) => toggleStudent({ id: student._id, data: { isActive: !student.isActive } }),
    toggleVisible: (student) => toggleStudent({ id: student._id, data: { isVisible: !student.isVisible } }),
  };
}
