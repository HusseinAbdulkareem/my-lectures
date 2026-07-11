import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios, request } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const PAGE_SIZE = 10;
const STATUS_TO_ACTIVE = { "الكل": undefined, "نشط": true, "غير نشط": false };

const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);

const listDoctors = (api, params) => request(api, { method: "get", url: "/doctors", params });
const createDoctor = (api, data) => request(api, { method: "post", url: "/doctors", data });
const updateDoctor = (api, id, data) => request(api, { method: "patch", url: `/doctors/${id}`, data });
const deleteDoctor = (api, id) => request(api, { method: "delete", url: `/doctors/${id}` });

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

  const query = useQuery({
    queryKey: ["doctors", queryParams],
    queryFn: () => listDoctors(api, queryParams),
    placeholderData: (prev) => prev,
  });

  const setSearch = (value) => {
    setSearchRaw(value);
    setPage(1);
  };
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

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["doctors"] });

  const createMutation = useMutation({
    mutationFn: (data) => createDoctor(api, data),
    onSuccess: () => {
      toast.success("تم إضافة المدرس بنجاح");
      setShowAddModal(false);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateDoctor(api, id, data),
    onSuccess: () => {
      toast.success("تم تحديث بيانات المدرس بنجاح");
      setEditTarget(null);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteDoctor(api, id),
    onSuccess: () => {
      toast.success("تم حذف المدرس بنجاح");
      setDeleteTarget(null);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, data }) => updateDoctor(api, id, data),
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
    onSettled: invalidate,
  });

  return {
    doctors: query.data?.data ?? [],
    totalCount: query.data?.meta?.totalResults ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    search,
    setSearch,
    subject,
    setSubject,
    status,
    setStatus,
    sort,
    setSortField,
    page,
    totalPages: query.data?.meta?.totalPages || 1,
    setPage,
    showAddModal,
    setShowAddModal,
    addDoctor: (form) => createMutation.mutate(form),
    isAdding: createMutation.isPending,
    editTarget,
    setEditTarget,
    updateDoctor: (form) => updateMutation.mutate({ id: editTarget._id, data: form }),
    isUpdating: updateMutation.isPending,
    deleteTarget,
    confirmDelete: (doctor) => setDeleteTarget(doctor),
    cancelDelete: () => setDeleteTarget(null),
    deleteDoctor: () => deleteMutation.mutate(deleteTarget._id),
    isDeleting: deleteMutation.isPending,
    toggleActive: (doctor) => toggleMutation.mutate({ id: doctor._id, data: { isActive: !doctor.isActive } }),
    toggleVisible: (doctor) => toggleMutation.mutate({ id: doctor._id, data: { isVisible: !doctor.isVisible } }),
  };
}
