import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const PAGE_SIZE = 10;
const STATUS_TO_ACTIVE = { "الكل": undefined, "نشط": true, "غير نشط": false };

const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);

export function useSubjects() {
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
    queryKey: ["subjects", queryParams],
    queryFn: async () => {
      const { data } = await api.get("/subjects", { params: queryParams });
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

  const { mutate: addSubject, isPending: isAdding } = useMutation({
    mutationFn: async (body) => {
      const { data } = await api.post("/subjects", body);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    onSuccess: () => {
      toast.success("تم إضافة المادة بنجاح");
      setShowAddModal(false);
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const { mutate: updateSubject, isPending: isUpdating } = useMutation({
    mutationFn: async (body) => {
      const { data } = await api.patch(`/subjects/${editTarget._id}`, body);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    onSuccess: () => {
      toast.success("تم تحديث المادة بنجاح");
      setEditTarget(null);
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const { mutate: deleteSubject, isPending: isDeleting } = useMutation({
    mutationFn: async () => {
      const { data } = await api.delete(`/subjects/${deleteTarget._id}`);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    onSuccess: () => {
      toast.success("تم حذف المادة بنجاح");
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const { mutate: toggleSubject } = useMutation({
    mutationFn: async ({ id, data: body }) => {
      const { data } = await api.patch(`/subjects/${id}`, body);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ["subjects"] });
      const previous = queryClient.getQueriesData({ queryKey: ["subjects"] });

      queryClient.setQueriesData({ queryKey: ["subjects"] }, (old) => {
        if (!old?.data) return old;
        return { ...old, data: old.data.map((s) => (s._id === id ? { ...s, ...data } : s)) };
      });

      return { previous };
    },
    onError: (err, _vars, context) => {
      context?.previous?.forEach(([key, value]) => queryClient.setQueryData(key, value));
      toast.error(err.message);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["subjects"] }),
  });

  return {
    subjects: data?.data ?? [],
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
    addSubject,
    isAdding,
    editTarget,
    setEditTarget,
    updateSubject,
    isUpdating,
    deleteTarget,
    confirmDelete: setDeleteTarget,
    cancelDelete: () => setDeleteTarget(null),
    deleteSubject,
    isDeleting,
    toggleActive: (subject) => toggleSubject({ id: subject._id, data: { isActive: !subject.isActive } }),
    toggleVisible: (subject) => toggleSubject({ id: subject._id, data: { isVisible: !subject.isVisible } }),
  };
}
