import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios, request } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const PAGE_SIZE = 10;
const STATUS_TO_ACTIVE = { "الكل": undefined, "نشط": true, "غير نشط": false };

const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);

const listStages = (api, params) => request(api, { method: "get", url: "/stages", params });
const createStage = (api, data) => request(api, { method: "post", url: "/stages", data });
const updateStage = (api, id, data) => request(api, { method: "patch", url: `/stages/${id}`, data });
const deleteStage = (api, id) => request(api, { method: "delete", url: `/stages/${id}` });

export function useStages() {
  const api = useAxios();
  const queryClient = useQueryClient();

  const [search, setSearchRaw] = useState("");
  const [status, setStatusRaw] = useState("الكل");
  const [sort, setSort] = useState({ field: "order", direction: "asc" });
  const [page, setPage] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const debouncedSearch = useDebouncedValue(search, 400);

  const queryParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    isActive: STATUS_TO_ACTIVE[status],
    sort: buildSort(sort),
  };

  const query = useQuery({
    queryKey: ["stages", queryParams],
    queryFn: () => listStages(api, queryParams),
    placeholderData: (prev) => prev,
  });

  const setSearch = (value) => {
    setSearchRaw(value);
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

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["stages"] });

  const createMutation = useMutation({
    mutationFn: (data) => createStage(api, data),
    onSuccess: () => {
      toast.success("تم إضافة المرحلة بنجاح");
      setShowAddModal(false);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateStage(api, id, data),
    onSuccess: () => {
      toast.success("تم تحديث المرحلة بنجاح");
      setEditTarget(null);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteStage(api, id),
    onSuccess: () => {
      toast.success("تم حذف المرحلة بنجاح");
      setDeleteTarget(null);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, data }) => updateStage(api, id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ["stages"] });
      const previous = queryClient.getQueriesData({ queryKey: ["stages"] });

      queryClient.setQueriesData({ queryKey: ["stages"] }, (old) => {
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
    stages: query.data?.data ?? [],
    totalCount: query.data?.meta?.totalResults ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    search,
    setSearch,
    status,
    setStatus,
    sort,
    setSortField,
    page,
    totalPages: query.data?.meta?.totalPages || 1,
    setPage,
    showAddModal,
    setShowAddModal,
    addStage: (form) => createMutation.mutate(form),
    isAdding: createMutation.isPending,
    editTarget,
    setEditTarget,
    updateStage: (form) => updateMutation.mutate({ id: editTarget._id, data: form }),
    isUpdating: updateMutation.isPending,
    deleteTarget,
    confirmDelete: (stage) => setDeleteTarget(stage),
    cancelDelete: () => setDeleteTarget(null),
    deleteStage: () => deleteMutation.mutate(deleteTarget._id),
    isDeleting: deleteMutation.isPending,
    toggleActive: (stage) => toggleMutation.mutate({ id: stage._id, data: { isActive: !stage.isActive } }),
    toggleVisible: (stage) => toggleMutation.mutate({ id: stage._id, data: { isVisible: !stage.isVisible } }),
  };
}
