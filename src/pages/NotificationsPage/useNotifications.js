import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { usePermissions } from "@/hooks/usePermissions";
import { useSystemUploadRollback } from "@/hooks/useSystemUploadRollback";
import { PERMISSIONS } from "@/lib/permissions";
import { AUDIENCE_TYPES } from "./schema";

const PAGE_SIZE = 10;
const ALL = "all";
const BOOLEAN_FILTER = { all: undefined, true: true, false: false };
const buildSort = (sort) => sort.direction === "desc" ? `-${sort.field}` : sort.field;
const AUDIENCE_LABELS = Object.fromEntries(AUDIENCE_TYPES.map((item) => [item.value, item.label]));

export function useNotifications() {
  const api = useAxios();
  const queryClient = useQueryClient();
  const { trackUpload, rollbackUploads, commitUploads } = useSystemUploadRollback(api);
  const { can } = usePermissions();

  const [search, setSearchRaw] = useState("");
  const [type, setTypeRaw] = useState(ALL);
  const [audience, setAudienceRaw] = useState(ALL);
  const [published, setPublishedRaw] = useState(ALL);
  const [visible, setVisibleRaw] = useState(ALL);
  const [status, setStatusRaw] = useState(ALL);
  const [sort, setSort] = useState({ field: "createdAt", direction: "desc" });
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 400);
  const queryParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    type: type === ALL ? undefined : type,
    isPublished: BOOLEAN_FILTER[published],
    isVisible: BOOLEAN_FILTER[visible],
    isActive: BOOLEAN_FILTER[status],
    sort: buildSort(sort),
  };
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);

  const setSearch = (value) => { setSearchRaw(value); setPage(1); };
  const setType = (value) => { setTypeRaw(value); setPage(1); };
  const setAudience = (value) => { setAudienceRaw(value); setPage(1); };
  const setPublished = (value) => { setPublishedRaw(value); setPage(1); };
  const setVisible = (value) => { setVisibleRaw(value); setPage(1); };
  const setStatus = (value) => { setStatusRaw(value); setPage(1); };
  const setSortField = (field) => { setSort((previous) => previous.field === field ? { field, direction: previous.direction === "asc" ? "desc" : "asc" } : { field, direction: "asc" }); setPage(1); };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["notifications", queryParams],
    queryFn: async () => { const { data } = await api.get("/notifications", { params: queryParams }); if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "تعذر تحميل الإشعارات"); return { data: data.data, meta: data.meta }; },
    placeholderData: (previous) => previous,
  });

  const selectedId = editTarget?._id || detailTarget?._id;
  const { data: notificationDetails, isLoading: isLoadingNotification } = useQuery({
    queryKey: ["notifications", selectedId],
    queryFn: async () => { const { data } = await api.get(`/notifications/${selectedId}`); if (!data?.success) throw new Error(data?.message || "تعذر تحميل الإشعار"); return data.data; },
    enabled: !!selectedId,
  });

  const { data: stages = [] } = useQuery({ queryKey: ["stages", "notification-options"], queryFn: async () => { const { data } = await api.get("/stages", { params: { limit: 100, sort: "order" } }); if (!data?.success) throw new Error(data?.message); return data.data; } });

  const cleanUploadedAssets = async (cleanup) => {
    try {
      await cleanup();
    } catch (cleanupError) {
      toast.error(cleanupError.message || "تعذر تنظيف الملفات المرفوعة");
    }
  };

  const { mutate: addNotification, isPending: isAdding } = useMutation({
    mutationFn: async ({ payload }) => { const { data } = await api.post("/notifications", payload); if (!data?.success) throw new Error(data?.errors?.[0] || data?.message); return data.data; },
    onSuccess: async (_notification, { selectedImage }) => {
      await cleanUploadedAssets(() => commitUploads({ selected: selectedImage ? [selectedImage] : [] }));
      toast.success("تمت إضافة الإشعار بنجاح");
      setShowAddModal(false);
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: async (mutationError) => {
      await cleanUploadedAssets(rollbackUploads);
      toast.error(mutationError.message);
    },
  });
  const { mutate: updateNotification, isPending: isUpdating } = useMutation({
    mutationFn: async ({ payload }) => { const { data } = await api.patch(`/notifications/${editTarget._id}`, payload); if (!data?.success) throw new Error(data?.errors?.[0] || data?.message); return data.data; },
    onSuccess: async (_notification, { payload, selectedImage }) => {
      const previous = Object.hasOwn(payload, "image") && editTarget?.image ? [editTarget.image] : [];
      await cleanUploadedAssets(() => commitUploads({ selected: selectedImage ? [selectedImage] : [], previous }));
      toast.success("تم تحديث الإشعار بنجاح");
      setEditTarget(null);
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: async (mutationError) => {
      await cleanUploadedAssets(rollbackUploads);
      toast.error(mutationError.message);
    },
  });
  const { mutate: deleteNotification, isPending: isDeleting } = useMutation({ mutationFn: async () => { const { data } = await api.delete(`/notifications/${deleteTarget._id}`); if (!data?.success) throw new Error(data?.message); }, onSuccess: () => { toast.success("تم حذف الإشعار بنجاح"); setDeleteTarget(null); queryClient.invalidateQueries({ queryKey: ["notifications"] }); }, onError: (mutationError) => toast.error(mutationError.message) });
  const { mutate: toggleNotification } = useMutation({ mutationFn: async ({ id, body }) => { const { data } = await api.patch(`/notifications/${id}`, body); if (!data?.success) throw new Error(data?.message); return data.data; }, onMutate: async ({ id, body }) => { await queryClient.cancelQueries({ queryKey: ["notifications"] }); const previous = queryClient.getQueriesData({ queryKey: ["notifications"] }); queryClient.setQueriesData({ queryKey: ["notifications"] }, (old) => old?.data ? { ...old, data: old.data.map((item) => item._id === id ? { ...item, ...body } : item) } : old); return { previous }; }, onError: (mutationError, _variables, context) => { context?.previous?.forEach(([key, value]) => queryClient.setQueryData(key, value)); toast.error(mutationError.message); }, onSettled: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }) });
  const { mutateAsync: uploadNotificationImage } = useMutation({ mutationFn: async (file) => { const body = new FormData(); body.append("file", file); body.append("category", "notification_image"); const { data } = await api.post("/uploads", body, { headers: { "Content-Type": "multipart/form-data" } }); if (!data?.success) throw new Error(data?.message || "فشل رفع الصورة"); return data.data; } });

  const notifications = (data?.data ?? []).filter((notification) => audience === ALL || notification.targetAudience?.type === audience);
  const togglePublished = (notification) => toggleNotification({ id: notification._id, body: { isPublished: !notification.isPublished } });
  const toggleVisible = (notification) => toggleNotification({ id: notification._id, body: { isVisible: !notification.isVisible } });
  const toggleActive = (notification) => toggleNotification({ id: notification._id, body: { isActive: !notification.isActive } });
  const uploadImage = async (file, onChange, previousImage) => { if (!file) return; setIsUploadingImage(true); try { const uploaded = await uploadNotificationImage(file); trackUpload(uploaded, () => onChange(previousImage || null)); onChange(uploaded); } catch (uploadError) { toast.error(uploadError.message); } finally { setIsUploadingImage(false); } };
  const closeAddModal = async () => { await cleanUploadedAssets(rollbackUploads); setShowAddModal(false); };
  const closeEditModal = async () => { await cleanUploadedAssets(rollbackUploads); setEditTarget(null); };
  const getImageLabel = (image) => image?.originalName || "صورة مرفوعة";

  return {
    canManage, audienceLabels: AUDIENCE_LABELS, notifications, totalCount: data?.meta?.totalResults ?? 0, totalPages: data?.meta?.totalPages || 1, isLoading, isError, error, refetch,
    search, setSearch, type, setType, audience, setAudience, published, setPublished, visible, setVisible, status, setStatus, sort, setSortField, page, setPage,
    stages,
    showAddModal, setShowAddModal, closeAddModal, addNotification, isAdding,
    editTarget: editTarget && (notificationDetails || editTarget), setEditTarget, closeEditModal, isLoadingNotification, updateNotification, isUpdating,
    detailTarget: detailTarget && (notificationDetails || detailTarget), setDetailTarget,
    deleteTarget, confirmDelete: setDeleteTarget, cancelDelete: () => setDeleteTarget(null), deleteNotification, isDeleting,
    togglePublished, toggleVisible, toggleActive,
    uploadImage, getImageLabel, isUploadingImage,
  };
}
