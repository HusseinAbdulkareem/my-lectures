import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const PAGE_SIZE = 10;
const STATUS_TO_ACTIVE = { "الكل": undefined, "نشط": true, "غير نشط": false };

const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);

export function useDoctors() {
  const api = useAxios();
  const queryClient = useQueryClient();

  const [search, setSearchRaw] = useState("");
  const [subject, setSubjectRaw] = useState("الكل");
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
    subject: subject === "الكل" ? undefined : subject,
    isActive: STATUS_TO_ACTIVE[status],
    sort: buildSort(sort),
  };

  const setSearch = (value) => {
    setSearchRaw(value);
    setPage(1);
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["doctors", queryParams],
    queryFn: async () => {
      const { data } = await api.get("/doctors", { params: queryParams });
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    placeholderData: (prev) => prev,
  });
  const setSubject = (value) => {
    setSubjectRaw(value);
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

  const { mutate: addDoctor, isPending: isAdding } = useMutation({
    mutationFn: async (body) => {
      const { data } = await api.post("/doctors", body);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    onSuccess: () => {
      toast.success("تم إضافة المدرس بنجاح");
      setShowAddModal(false);
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const { mutate: updateDoctor, isPending: isUpdating } = useMutation({
    mutationFn: async (body) => {
      const { data } = await api.patch(`/doctors/${editTarget._id}`, body);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    onSuccess: () => {
      toast.success("تم تحديث بيانات المدرس بنجاح");
      setEditTarget(null);
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const { mutate: deleteDoctor, isPending: isDeleting } = useMutation({
    mutationFn: async () => {
      const { data } = await api.delete(`/doctors/${deleteTarget._id}`);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    onSuccess: () => {
      toast.success("تم حذف المدرس بنجاح");
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const { mutate: toggleDoctor } = useMutation({
    mutationFn: async ({ id, data: body }) => {
      const { data } = await api.patch(`/doctors/${id}`, body);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ["doctors"] });
      const previous = queryClient.getQueriesData({ queryKey: ["doctors"] });

      queryClient.setQueriesData({ queryKey: ["doctors"] }, (old) => {
        if (!old?.data) return old;
        return { ...old, data: old.data.map((d) => (d._id === id ? { ...d, ...data } : d)) };
      });

      return { previous };
    },
    onError: (err, _vars, context) => {
      context?.previous?.forEach(([key, value]) => queryClient.setQueryData(key, value));
      toast.error(err.message);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["doctors"] }),
  });

  return {
    doctors: data?.data ?? [],
    totalCount: data?.meta?.totalResults ?? 0,
    isLoading,
    isError,
    error,
    refetch,
    search,
    setSearch,
    subject,
    setSubject,
    status,
    setStatus,
    sort,
    setSortField,
    page,
    totalPages: data?.meta?.totalPages || 1,
    setPage,
    showAddModal,
    setShowAddModal,
    addDoctor,
    isAdding,
    editTarget,
    setEditTarget,
    updateDoctor,
    isUpdating,
    deleteTarget,
    confirmDelete: setDeleteTarget,
    cancelDelete: () => setDeleteTarget(null),
    deleteDoctor,
    isDeleting,
    toggleActive: (doctor) => toggleDoctor({ id: doctor._id, data: { isActive: !doctor.isActive } }),
    toggleVisible: (doctor) => toggleDoctor({ id: doctor._id, data: { isVisible: !doctor.isVisible } }),
  };
}
