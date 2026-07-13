import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const PAGE_SIZE = 10;
const ALL = "all";
const BOOLEAN_FILTER = { all: undefined, true: true, false: false };
const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5050/api").replace(/\/api\/?$/, "");
const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);
const getAssetUrl = (file) => file?.url?.startsWith("http") ? file.url : `${API_ORIGIN}${file?.url || ""}`;
const formatFileSize = (size = 0) => size >= 1024 * 1024
  ? `${(size / (1024 * 1024)).toFixed(1)} MB`
  : `${Math.max(1, Math.round(size / 1024))} KB`;

const loadAllDoctors = async (api) => {
  const doctors = [];
  let page = 1;
  let totalPages = 1;

  do {
    const { data } = await api.get("/doctors", {
      params: { page, limit: 100, sort: "name.ar" },
    });
    if (!data?.success) throw new Error(data?.message || "تعذر تحميل المدرسين");
    doctors.push(...data.data);
    totalPages = data.meta?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);

  return doctors;
};

export function useLectures() {
  const api = useAxios();
  const queryClient = useQueryClient();

  const [search, setSearchRaw] = useState("");
  const [stage, setStageRaw] = useState(ALL);
  const [subject, setSubjectRaw] = useState(ALL);
  const [doctor, setDoctorRaw] = useState(ALL);
  const [published, setPublishedRaw] = useState(ALL);
  const [visible, setVisibleRaw] = useState(ALL);
  const [sort, setSort] = useState({ field: "order", direction: "asc" });
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewTarget, setPreviewTarget] = useState(null);
  const [uploadState, setUploadState] = useState({});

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

  const { data: doctors = [], isLoading: isLoadingAssignments } = useQuery({
    queryKey: ["doctors", "lecture-options"],
    queryFn: () => loadAllDoctors(api),
  });
  const teachingAssignments = doctors.flatMap(
    (doctorOption) => doctorOption.assignments || [],
  );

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
    mutationFn: async ({ file, assignmentId, onProgress }) => {
      const body = new FormData();
      body.append("file", file);
      body.append("assignmentId", assignmentId);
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

  const getFiles = (value, multiple = false) => (multiple ? value || [] : value ? [value] : []).map((file, index) => ({
    id: `${file.key || file.url}-${index}`,
    name: file.originalName || "ملف",
    details: `${formatFileSize(file.size)} · ${file.mimeType || "-"} · ${file.provider || "-"}`,
    isImage: file.mimeType?.startsWith("image/"),
    previewUrl: getAssetUrl(file),
    file,
    index,
  }));

  const uploadFiles = async ({ field, files, value, multiple, onChange, assignmentId }) => {
    if (!files.length) return;
    if (!assignmentId) {
      toast.error("اختر التكليف التدريسي قبل رفع الملفات");
      return;
    }
    setUploadState((previous) => ({ ...previous, [field]: { isUploading: true, progress: 0 } }));
    try {
      const uploaded = [];
      for (const file of files) {
        uploaded.push(await uploadFile({
          file,
          assignmentId,
          onProgress: (progress) => setUploadState((previous) => ({ ...previous, [field]: { isUploading: true, progress } })),
        }));
      }
      if (multiple) onChange([...(value || []), ...uploaded]);
      else {
        if (value?._id) await removeUpload(value._id);
        onChange(uploaded[0]);
      }
    } catch (uploadError) {
      toast.error(uploadError.message || "فشل رفع الملف");
    } finally {
      setUploadState((previous) => ({ ...previous, [field]: { isUploading: false, progress: 0 } }));
    }
  };

  const removeFile = async ({ item, value, multiple, onChange }) => {
    try {
      if (item.file._id) await removeUpload(item.file._id);
      onChange(multiple ? value.filter((_, index) => index !== item.index) : null);
    } catch (removeError) {
      toast.error(removeError.message || "فشل حذف الملف");
    }
  };

  const previewFile = (item) => window.open(item.previewUrl, "_blank", "noopener,noreferrer");

  const lectureRows = (data?.data ?? []).map((lecture) => ({
    ...lecture,
    thumbnailPreviewUrl: lecture.thumbnail?.url ? getAssetUrl(lecture.thumbnail) : null,
  }));

  const previewLecture = previewTarget && {
    ...previewTarget,
    thumbnail: previewTarget.thumbnail && { ...previewTarget.thumbnail, previewUrl: getAssetUrl(previewTarget.thumbnail) },
    video: previewTarget.video && { ...previewTarget.video, previewUrl: getAssetUrl(previewTarget.video) },
    pdf: previewTarget.pdf && { ...previewTarget.pdf, name: previewTarget.pdf.originalName || "PDF", previewUrl: getAssetUrl(previewTarget.pdf) },
    attachments: (previewTarget.attachments || []).map((file, index) => ({
      ...file,
      id: `${file.key || file.url}-${index}`,
      name: file.originalName || "مرفق",
      previewUrl: getAssetUrl(file),
    })),
  };

  return {
    lectures: lectureRows,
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
    sort,
    setSortField,
    page,
    setPage,
    stages,
    subjects,
    doctors,
    teachingAssignments,
    isLoadingAssignments,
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
    previewTarget: previewLecture,
    setPreviewTarget,
    togglePublished: (lecture) => toggleLecture({ id: lecture._id, body: { isPublished: !lecture.isPublished } }),
    toggleVisible: (lecture) => toggleLecture({ id: lecture._id, body: { isVisible: !lecture.isVisible } }),
    getFiles,
    uploadFiles,
    removeFile,
    previewFile,
    uploadState,
  };
}
