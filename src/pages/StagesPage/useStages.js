import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios, request } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const PAGE_SIZE = 10;
const STATUS_TO_ACTIVE = { "الكل": undefined, "نشط": true, "غير نشط": false };

const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);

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

  const setSearch = (value) => {
    setSearchRaw(value);
    setPage(1);
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["stages", queryParams],
    queryFn: () => request(api, { method: "get", url: "/stages", params: queryParams }),
    placeholderData: (prev) => prev,
  });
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

  const { mutate: addStage, isPending: isAdding } = useMutation({
    mutationFn: (data) => request(api, { method: "post", url: "/stages", data }),
    onSuccess: () => {
      toast.success("تم إضافة المرحلة بنجاح");
      setShowAddModal(false);
      queryClient.invalidateQueries({ queryKey: ["stages"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const { mutate: updateStage, isPending: isUpdating } = useMutation({
    mutationFn: (data) => request(api, { method: "patch", url: `/stages/${editTarget._id}`, data }),
    onSuccess: () => {
      toast.success("تم تحديث المرحلة بنجاح");
      setEditTarget(null);
      queryClient.invalidateQueries({ queryKey: ["stages"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const { mutate: deleteStage, isPending: isDeleting } = useMutation({
    mutationFn: () => request(api, { method: "delete", url: `/stages/${deleteTarget._id}` }),
    onSuccess: () => {
      toast.success("تم حذف المرحلة بنجاح");
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["stages"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const { mutate: toggleStage } = useMutation({
    mutationFn: ({ id, data }) => request(api, { method: "patch", url: `/stages/${id}`, data }),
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
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["stages"] }),
  });

  return {
    stages: data?.data ?? [],
    totalCount: data?.meta?.totalResults ?? 0,
    isLoading,
    isError,
    error,
    refetch,
    search,
    setSearch,
    status,
    setStatus,
    sort,
    setSortField,
    page,
    totalPages: data?.meta?.totalPages || 1,
    setPage,
    showAddModal,
    setShowAddModal,
    addStage,
    isAdding,
    editTarget,
    setEditTarget,
    updateStage,
    isUpdating,
    deleteTarget,
    confirmDelete: setDeleteTarget,
    cancelDelete: () => setDeleteTarget(null),
    deleteStage,
    isDeleting,
    toggleActive: (stage) => toggleStage({ id: stage._id, data: { isActive: !stage.isActive } }),
    toggleVisible: (stage) => toggleStage({ id: stage._id, data: { isVisible: !stage.isVisible } }),
  };
}
