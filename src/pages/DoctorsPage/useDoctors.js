import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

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

export function useDoctors() {
  const api = useAxios();
  const queryClient = useQueryClient();

  const [search, setSearchRaw] = useState("");
  const [stage, setStageRaw] = useState(ALL);
  const [subject, setSubjectRaw] = useState(ALL);
  const [status, setStatusRaw] = useState(ALL);
  const [sort, setSort] = useState({ field: "createdAt", direction: "desc" });
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const debouncedSearch = useDebouncedValue(search, 400);
  const queryParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    stage: stage === ALL ? undefined : stage,
    subject: subject === ALL ? undefined : subject,
    isActive: BOOLEAN_FILTER[status],
    sort: buildSort(sort),
  };

  const setSearch = (value) => {
    setSearchRaw(value);
    setPage(1);
  };
  const setStage = (value) => {
    setStageRaw(value);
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
    setSort((previous) =>
      previous.field === field
        ? { field, direction: previous.direction === "asc" ? "desc" : "asc" }
        : { field, direction: "asc" },
    );
    setPage(1);
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["doctors", queryParams],
    queryFn: async () => {
      const response = await api.get("/doctors", { params: queryParams });
      const body = requireSuccess(response.data);
      return { data: body.data, meta: body.meta };
    },
    placeholderData: (previous) => previous,
  });

  const { data: editDoctor, isLoading: isLoadingEditDoctor } = useQuery({
    queryKey: ["doctors", "details", editTarget?._id],
    queryFn: async () => {
      const response = await api.get(`/doctors/${editTarget._id}`);
      return requireSuccess(response.data).data;
    },
    enabled: Boolean(editTarget?._id),
  });

  const { data: viewDoctor, isLoading: isLoadingViewDoctor } = useQuery({
    queryKey: ["doctors", "details", viewTarget?._id],
    queryFn: async () => {
      const response = await api.get(`/doctors/${viewTarget._id}`);
      return requireSuccess(response.data).data;
    },
    enabled: Boolean(viewTarget?._id),
  });

  const { mutate: addDoctor, isPending: isAdding } = useMutation({
    mutationFn: async (body) => {
      const response = await api.post("/doctors", body);
      return requireSuccess(response.data).data;
    },
    onSuccess: () => {
      toast.success("تمت إضافة المدرس بنجاح");
      setShowAddModal(false);
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
    },
    onError: (mutationError) => toast.error(getBackendMessage(mutationError)),
  });

  const { mutate: updateDoctor, isPending: isUpdating } = useMutation({
    mutationFn: async (body) => {
      const response = await api.patch(`/doctors/${editTarget._id}`, body);
      return requireSuccess(response.data).data;
    },
    onSuccess: () => {
      toast.success("تم تحديث بيانات المدرس بنجاح");
      setEditTarget(null);
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
    },
    onError: (mutationError) => toast.error(getBackendMessage(mutationError)),
  });

  const { mutate: deleteDoctor, isPending: isDeleting } = useMutation({
    mutationFn: async () => {
      const response = await api.delete(`/doctors/${deleteTarget._id}`);
      return requireSuccess(response.data).data;
    },
    onSuccess: () => {
      toast.success("تم حذف المدرس بنجاح");
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
    },
    onError: (mutationError) => toast.error(getBackendMessage(mutationError)),
  });

  const { mutate: toggleDoctor } = useMutation({
    mutationFn: async ({ id, body }) => {
      const response = await api.patch(`/doctors/${id}`, body);
      return requireSuccess(response.data).data;
    },
    onMutate: async ({ id, body }) => {
      await queryClient.cancelQueries({ queryKey: ["doctors"] });
      const previous = queryClient.getQueriesData({ queryKey: ["doctors"] });

      queryClient.setQueriesData({ queryKey: ["doctors"] }, (old) => {
        if (!old?.data || !Array.isArray(old.data)) return old;
        return {
          ...old,
          data: old.data.map((doctor) =>
            doctor._id === id ? { ...doctor, ...body } : doctor,
          ),
        };
      });

      return { previous };
    },
    onError: (mutationError, _variables, context) => {
      context?.previous?.forEach(([key, value]) => queryClient.setQueryData(key, value));
      toast.error(getBackendMessage(mutationError));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["doctors"] }),
  });

  return {
    doctors: data?.data ?? [],
    totalCount: data?.meta?.totalResults ?? 0,
    totalPages: data?.meta?.totalPages || 1,
    isLoading,
    isError,
    error,
    refetch,
    search,
    setSearch,
    stage,
    setStage,
    subject,
    setSubject,
    status,
    setStatus,
    sort,
    setSortField,
    page,
    setPage,
    showAddModal,
    setShowAddModal,
    addDoctor,
    isAdding,
    editTarget,
    editDoctor: editDoctor || editTarget,
    isLoadingEditDoctor,
    setEditTarget,
    updateDoctor,
    isUpdating,
    viewTarget,
    viewDoctor: viewDoctor || viewTarget,
    isLoadingViewDoctor,
    setViewTarget,
    deleteTarget,
    confirmDelete: setDeleteTarget,
    cancelDelete: () => setDeleteTarget(null),
    deleteDoctor,
    isDeleting,
    toggleActive: (doctor) =>
      toggleDoctor({ id: doctor._id, body: { isActive: !doctor.isActive } }),
  };
}
