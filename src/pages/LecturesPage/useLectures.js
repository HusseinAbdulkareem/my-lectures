import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const PAGE_SIZE = 10;
const ALL = "all";
const BOOLEAN_FILTER = { all: undefined, true: true, false: false };
const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);

export function useLectures() {
  const api = useAxios();
  const queryClient = useQueryClient();

  const [search, setSearchRaw] = useState("");
  const [stage, setStageRaw] = useState(ALL);
  const [subject, setSubjectRaw] = useState(ALL);
  const [doctor, setDoctorRaw] = useState(ALL);
  const [published, setPublishedRaw] = useState(ALL);
  const [visible, setVisibleRaw] = useState(ALL);
  const [status, setStatusRaw] = useState(ALL);
  const [sort, setSort] = useState({ field: "order", direction: "asc" });
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewTarget, setPreviewTarget] = useState(null);

  const debouncedSearch = useDebouncedValue(search, 400);
  const queryParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    stage: stage === ALL ? undefined : stage,
    subject: subject === ALL ? undefined : subject,
    doctor: doctor === ALL ? undefined : doctor,
    isPublished: BOOLEAN_FILTER[published],
    isVisible: BOOLEAN_FILTER[visible],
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
  const setDoctor = (value) => {
    setDoctorRaw(value);
    setPage(1);
  };
  const setPublished = (value) => {
    setPublishedRaw(value);
    setPage(1);
  };
  const setVisible = (value) => {
    setVisibleRaw(value);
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
    queryKey: ["lectures", queryParams],
    queryFn: async () => {
      const { data } = await api.get("/lectures", { params: queryParams });
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return { data: data.data, meta: data.meta };
    },
    placeholderData: (previous) => previous,
  });

  const { data: lectureDetails, isLoading: isLoadingLecture } = useQuery({
    queryKey: ["lectures", editTarget?._id],
    queryFn: async () => {
      const { data } = await api.get(`/lectures/${editTarget._id}`);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return data.data;
    },
    enabled: !!editTarget?._id,
  });

  const { data: stages = [] } = useQuery({
    queryKey: ["stages", "lecture-options"],
    queryFn: async () => {
      const { data } = await api.get("/stages", { params: { limit: 100, sort: "order" } });
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل المراحل");
      return data.data;
    },
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ["subjects", "lecture-options"],
    queryFn: async () => {
      const { data } = await api.get("/subjects", { params: { limit: 100, sort: "name.ar" } });
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل المواد");
      return data.data;
    },
  });

  const { data: doctors = [] } = useQuery({
    queryKey: ["doctors", "lecture-options"],
    queryFn: async () => {
      const { data } = await api.get("/doctors", { params: { limit: 100, sort: "name.ar" } });
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل المدرسين");
      return data.data;
    },
  });

  const { mutate: addLecture, isPending: isAdding } = useMutation({
    mutationFn: async (body) => {
      const { data } = await api.post("/lectures", body);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return data.data;
    },
    onSuccess: () => {
      toast.success("تمت إضافة المحاضرة بنجاح");
      setShowAddModal(false);
      queryClient.invalidateQueries({ queryKey: ["lectures"] });
    },
    onError: (mutationError) => toast.error(mutationError.message),
  });

  const { mutate: updateLecture, isPending: isUpdating } = useMutation({
    mutationFn: async (body) => {
      const { data } = await api.patch(`/lectures/${editTarget._id}`, body);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return data.data;
    },
    onSuccess: () => {
      toast.success("تم تحديث المحاضرة بنجاح");
      setEditTarget(null);
      queryClient.invalidateQueries({ queryKey: ["lectures"] });
    },
    onError: (mutationError) => toast.error(mutationError.message),
  });

  const { mutate: deleteLecture, isPending: isDeleting } = useMutation({
    mutationFn: async () => {
      const { data } = await api.delete(`/lectures/${deleteTarget._id}`);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
    },
    onSuccess: () => {
      toast.success("تم حذف المحاضرة بنجاح");
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["lectures"] });
    },
    onError: (mutationError) => toast.error(mutationError.message),
  });

  const { mutate: toggleLecture } = useMutation({
    mutationFn: async ({ id, body }) => {
      const { data } = await api.patch(`/lectures/${id}`, body);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "حدث خطأ غير متوقع");
      return data.data;
    },
    onMutate: async ({ id, body }) => {
      await queryClient.cancelQueries({ queryKey: ["lectures"] });
      const previous = queryClient.getQueriesData({ queryKey: ["lectures"] });
      queryClient.setQueriesData({ queryKey: ["lectures"] }, (old) => {
        if (!old?.data) return old;
        return { ...old, data: old.data.map((lecture) => (lecture._id === id ? { ...lecture, ...body } : lecture)) };
      });
      return { previous };
    },
    onError: (mutationError, _variables, context) => {
      context?.previous?.forEach(([key, value]) => queryClient.setQueryData(key, value));
      toast.error(mutationError.message);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["lectures"] }),
  });

  const { mutateAsync: uploadFile } = useMutation({
    mutationFn: async ({ file, onProgress }) => {
      const body = new FormData();
      body.append("file", file);
      const { data } = await api.post("/uploads", body, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: ({ loaded, total }) => onProgress?.(total ? Math.round((loaded * 100) / total) : 0),
      });
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "فشل رفع الملف");
      return data.data;
    },
  });

  const { mutateAsync: removeUpload } = useMutation({
    mutationFn: async (id) => {
      if (!id) return;
      const { data } = await api.delete(`/uploads/${id}`);
      if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "فشل حذف الملف");
    },
  });

  return {
    lectures: data?.data ?? [],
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
    doctor,
    setDoctor,
    published,
    setPublished,
    visible,
    setVisible,
    status,
    setStatus,
    sort,
    setSortField,
    page,
    setPage,
    stages,
    subjects,
    doctors,
    showAddModal,
    setShowAddModal,
    addLecture,
    isAdding,
    editTarget: lectureDetails || editTarget,
    isLoadingLecture,
    setEditTarget,
    updateLecture,
    isUpdating,
    deleteTarget,
    confirmDelete: setDeleteTarget,
    cancelDelete: () => setDeleteTarget(null),
    deleteLecture,
    isDeleting,
    previewTarget,
    setPreviewTarget,
    togglePublished: (lecture) => toggleLecture({ id: lecture._id, body: { isPublished: !lecture.isPublished } }),
    toggleVisible: (lecture) => toggleLecture({ id: lecture._id, body: { isVisible: !lecture.isVisible } }),
    toggleActive: (lecture) => toggleLecture({ id: lecture._id, body: { isActive: !lecture.isActive } }),
    uploadFile,
    removeUpload,
  };
}
