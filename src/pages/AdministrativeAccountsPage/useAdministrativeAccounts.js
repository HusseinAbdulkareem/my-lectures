import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { getAdministrativeAccountId } from "./schema";

const PAGE_SIZE = 10;
const ALL = "all";
const BOOLEAN_FILTER = { all: undefined, true: true, false: false };

const buildSort = (sort) =>
  sort.direction === "desc" ? `-${sort.field}` : sort.field;

const getBackendMessage = (error) => {
  const body = error?.response?.data;
  return body?.errors?.[0] || body?.message || error?.message || "حدث خطأ غير متوقع";
};

const requireSuccess = (body) => {
  if (!body?.success) {
    throw new Error(body?.errors?.[0] || body?.message || "حدث خطأ غير متوقع");
  }
  return body;
};

export function useAdministrativeAccounts() {
  const api = useAxios();
  const queryClient = useQueryClient();

  const [search, setSearchRaw] = useState("");
  const [role, setRoleRaw] = useState(ALL);
  const [status, setStatusRaw] = useState(ALL);
  const [sort, setSort] = useState({ field: "createdAt", direction: "desc" });
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const debouncedSearch = useDebouncedValue(search, 400);
  const queryParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    role: role === ALL ? undefined : role,
    isActive: BOOLEAN_FILTER[status],
    sort: buildSort(sort),
  };

  const setSearch = (value) => {
    setSearchRaw(value);
    setPage(1);
  };
  const setRole = (value) => {
    setRoleRaw(value);
    setPage(1);
  };
  const setStatus = (value) => {
    setStatusRaw(value);
    setPage(1);
  };
  const setSortField = (field) => {
    setSort((previous) =>
      previous.field === field
        ? { field, direction: previous.direction === "asc" ? "desc" : "asc" }
        : { field, direction: "asc" },
    );
    setPage(1);
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["administrative-accounts", queryParams],
    queryFn: async () => {
      const response = await api.get("/administrative-accounts", { params: queryParams });
      const body = requireSuccess(response.data);
      return { data: body.data, meta: body.meta };
    },
    placeholderData: (previous) => previous,
  });

  const editId = getAdministrativeAccountId(editTarget);
  const detailId = getAdministrativeAccountId(detailTarget);

  const { data: editAccount, isLoading: isLoadingEditAccount } = useQuery({
    queryKey: ["administrative-accounts", "details", editId],
    queryFn: async () => {
      const response = await api.get(`/administrative-accounts/${editId}`);
      return requireSuccess(response.data).data;
    },
    enabled: Boolean(editId),
  });

  const { data: detailAccount, isLoading: isLoadingDetailAccount } = useQuery({
    queryKey: ["administrative-accounts", "details", detailId],
    queryFn: async () => {
      const response = await api.get(`/administrative-accounts/${detailId}`);
      return requireSuccess(response.data).data;
    },
    enabled: Boolean(detailId),
  });

  const { mutate: addAccount, isPending: isAdding } = useMutation({
    mutationFn: async (body) => {
      const response = await api.post("/administrative-accounts", body);
      return requireSuccess(response.data).data;
    },
    onSuccess: () => {
      toast.success("تمت إضافة الحساب الإداري بنجاح");
      setShowAddModal(false);
      queryClient.invalidateQueries({ queryKey: ["administrative-accounts"] });
    },
    onError: (mutationError) => toast.error(getBackendMessage(mutationError)),
  });

  const { mutate: updateAccount, isPending: isUpdating } = useMutation({
    mutationFn: async (body) => {
      const response = await api.patch(`/administrative-accounts/${editId}`, body);
      return requireSuccess(response.data).data;
    },
    onSuccess: () => {
      toast.success("تم تحديث الحساب الإداري بنجاح");
      setEditTarget(null);
      queryClient.invalidateQueries({ queryKey: ["administrative-accounts"] });
    },
    onError: (mutationError) => toast.error(getBackendMessage(mutationError)),
  });

  const { mutate: deleteAccount, isPending: isDeleting } = useMutation({
    mutationFn: async () => {
      const id = getAdministrativeAccountId(deleteTarget);
      const response = await api.delete(`/administrative-accounts/${id}`);
      return requireSuccess(response.data).data;
    },
    onSuccess: () => {
      toast.success("تم حذف الحساب الإداري بنجاح");
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["administrative-accounts"] });
    },
    onError: (mutationError) => toast.error(getBackendMessage(mutationError)),
  });

  const { mutate: toggleAccount } = useMutation({
    mutationFn: async ({ id, isActive }) => {
      const response = await api.patch(`/administrative-accounts/${id}`, { isActive });
      return requireSuccess(response.data).data;
    },
    onMutate: async ({ id, isActive }) => {
      await queryClient.cancelQueries({ queryKey: ["administrative-accounts"] });
      const previous = queryClient.getQueriesData({ queryKey: ["administrative-accounts"] });

      queryClient.setQueriesData({ queryKey: ["administrative-accounts"] }, (old) => {
        if (!Array.isArray(old?.data)) return old;
        return {
          ...old,
          data: old.data.map((account) =>
            getAdministrativeAccountId(account) === id
              ? { ...account, isActive, status: isActive ? "active" : "inactive" }
              : account,
          ),
        };
      });

      return { previous };
    },
    onError: (mutationError, _variables, context) => {
      context?.previous?.forEach(([key, value]) => queryClient.setQueryData(key, value));
      toast.error(getBackendMessage(mutationError));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["administrative-accounts"] }),
  });

  return {
    accounts: data?.data ?? [],
    totalCount: data?.meta?.totalResults ?? 0,
    totalPages: data?.meta?.totalPages || 1,
    isLoading,
    isError,
    error,
    refetch,
    search,
    setSearch,
    role,
    setRole,
    status,
    setStatus,
    sort,
    setSortField,
    page,
    setPage,
    showAddModal,
    setShowAddModal,
    addAccount,
    isAdding,
    editTarget,
    editAccount: editAccount || editTarget,
    isLoadingEditAccount,
    setEditTarget,
    updateAccount,
    isUpdating,
    detailTarget,
    detailAccount: detailAccount || detailTarget,
    isLoadingDetailAccount,
    setDetailTarget,
    deleteTarget,
    confirmDelete: setDeleteTarget,
    cancelDelete: () => setDeleteTarget(null),
    deleteAccount,
    isDeleting,
    toggleActive: (account) =>
      toggleAccount({
        id: getAdministrativeAccountId(account),
        isActive: !account.isActive,
      }),
  };
}
