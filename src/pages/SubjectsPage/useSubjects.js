import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios, request } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const PAGE_SIZE = 10;
const STATUS_TO_ACTIVE = { "الكل": undefined, "نشط": true, "غير نشط": false };

const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);

const listSubjects = (api, params) => request(api, { method: "get", url: "/subjects", params });
const createSubject = (api, data) => request(api, { method: "post", url: "/subjects", data });
const updateSubject = (api, id, data) => request(api, { method: "patch", url: `/subjects/${id}`, data });
const deleteSubject = (api, id) => request(api, { method: "delete", url: `/subjects/${id}` });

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

  const query = useQuery({
    queryKey: ["subjects", queryParams],
    queryFn: () => listSubjects(api, queryParams),
    placeholderData: (prev) => prev,
  });

  const setSearch = (value) => {
    setSearchRaw(value);
    setPage(1);
  };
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

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["subjects"] });

  const createMutation = useMutation({
    mutationFn: (data) => createSubject(api, data),
    onSuccess: () => {
      toast.success("تم إضافة المادة بنجاح");
      setShowAddModal(false);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateSubject(api, id, data),
    onSuccess: () => {
      toast.success("تم تحديث المادة بنجاح");
      setEditTarget(null);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteSubject(api, id),
    onSuccess: () => {
      toast.success("تم حذف المادة بنجاح");
      setDeleteTarget(null);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, data }) => updateSubject(api, id, data),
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
    onSettled: invalidate,
  });

  return {
    subjects: query.data?.data ?? [],
    totalCount: query.data?.meta?.totalResults ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    search,
    setSearch,
    stage,
    setStage,
    status,
    setStatus,
    sort,
    setSortField,
    page,
    totalPages: query.data?.meta?.totalPages || 1,
    setPage,
    showAddModal,
    setShowAddModal,
    addSubject: (form) => createMutation.mutate(form),
    isAdding: createMutation.isPending,
    editTarget,
    setEditTarget,
    updateSubject: (form) => updateMutation.mutate({ id: editTarget._id, data: form }),
    isUpdating: updateMutation.isPending,
    deleteTarget,
    confirmDelete: (subject) => setDeleteTarget(subject),
    cancelDelete: () => setDeleteTarget(null),
    deleteSubject: () => deleteMutation.mutate(deleteTarget._id),
    isDeleting: deleteMutation.isPending,
    toggleActive: (subject) => toggleMutation.mutate({ id: subject._id, data: { isActive: !subject.isActive } }),
    toggleVisible: (subject) => toggleMutation.mutate({ id: subject._id, data: { isVisible: !subject.isVisible } }),
  };
}
