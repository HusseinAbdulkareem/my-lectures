import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { usePermissions } from "@/hooks/usePermissions";
import { useSystemUploadRollback } from "@/hooks/useSystemUploadRollback";
import { PERMISSIONS } from "@/lib/permissions";

const PAGE_SIZE = 10;
const ALL = "all";
const BOOLEAN_FILTER = { all: undefined, true: true, false: false };
const buildSort = (sort) => sort.direction === "desc" ? `-${sort.field}` : sort.field;

export function useSubscriptions() {
  const api = useAxios();
  const queryClient = useQueryClient();
  const { trackUpload, rollbackUploads, commitUploads } = useSystemUploadRollback(api);
  const { can } = usePermissions();
  const [search, setSearchRaw] = useState("");
  const [recommended, setRecommendedRaw] = useState(ALL);
  const [visible, setVisibleRaw] = useState(ALL);
  const [status, setStatusRaw] = useState(ALL);
  const [sort, setSort] = useState({ field: "displayOrder", direction: "asc" });
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 400);
  const queryParams = { page, limit: PAGE_SIZE, search: debouncedSearch || undefined, isRecommended: BOOLEAN_FILTER[recommended], isVisible: BOOLEAN_FILTER[visible], isActive: BOOLEAN_FILTER[status], sort: buildSort(sort) };
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);
  const setSearch = (value) => { setSearchRaw(value); setPage(1); };
  const setRecommended = (value) => { setRecommendedRaw(value); setPage(1); };
  const setVisible = (value) => { setVisibleRaw(value); setPage(1); };
  const setStatus = (value) => { setStatusRaw(value); setPage(1); };
  const setSortField = (field) => { setSort((previous) => previous.field === field ? { field, direction: previous.direction === "asc" ? "desc" : "asc" } : { field, direction: "asc" }); setPage(1); };

  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ["subscriptions", queryParams], queryFn: async () => { const { data } = await api.get("/subscriptions", { params: queryParams }); if (!data?.success) throw new Error(data?.errors?.[0] || data?.message || "تعذر تحميل الاشتراكات"); return { data: data.data, meta: data.meta }; }, placeholderData: (previous) => previous });
  const selectedId = editTarget?._id || detailTarget?._id;
  const { data: subscriptionDetails, isLoading: isLoadingSubscription } = useQuery({ queryKey: ["subscriptions", selectedId], queryFn: async () => { const { data } = await api.get(`/subscriptions/${selectedId}`); if (!data?.success) throw new Error(data?.message || "تعذر تحميل الاشتراك"); return data.data; }, enabled: !!selectedId });

  const cleanUploadedAssets = async (cleanup) => {
    try {
      await cleanup();
    } catch (cleanupError) {
      toast.error(cleanupError.message || "تعذر تنظيف الملفات المرفوعة");
    }
  };

  const { mutate: addSubscription, isPending: isAdding } = useMutation({
    mutationFn: async ({ payload }) => { const { data } = await api.post("/subscriptions", payload); if (!data?.success) throw new Error(data?.errors?.[0] || data?.message); return data.data; },
    onSuccess: async (_subscription, { selectedImage }) => {
      await cleanUploadedAssets(() => commitUploads({ selected: selectedImage ? [selectedImage] : [] }));
      toast.success("تمت إضافة الاشتراك بنجاح");
      setShowAddModal(false);
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
    },
    onError: async (mutationError) => {
      await cleanUploadedAssets(rollbackUploads);
      toast.error(mutationError.message);
    },
  });
  const { mutate: updateSubscription, isPending: isUpdating } = useMutation({
    mutationFn: async ({ payload }) => { const { data } = await api.patch(`/subscriptions/${editTarget._id}`, payload); if (!data?.success) throw new Error(data?.errors?.[0] || data?.message); return data.data; },
    onSuccess: async (_subscription, { payload, selectedImage }) => {
      const previous = Object.hasOwn(payload, "image") && editTarget?.image ? [editTarget.image] : [];
      await cleanUploadedAssets(() => commitUploads({ selected: selectedImage ? [selectedImage] : [], previous }));
      toast.success("تم تحديث الاشتراك بنجاح");
      setEditTarget(null);
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
    },
    onError: async (mutationError) => {
      await cleanUploadedAssets(rollbackUploads);
      toast.error(mutationError.message);
    },
  });
  const { mutate: deleteSubscription, isPending: isDeleting } = useMutation({ mutationFn: async () => { const { data } = await api.delete(`/subscriptions/${deleteTarget._id}`); if (!data?.success) throw new Error(data?.message); }, onSuccess: () => { toast.success("تم حذف الاشتراك بنجاح"); setDeleteTarget(null); queryClient.invalidateQueries({ queryKey: ["subscriptions"] }); }, onError: (mutationError) => toast.error(mutationError.message) });
  const { mutate: toggleSubscription } = useMutation({ mutationFn: async ({ id, body }) => { const { data } = await api.patch(`/subscriptions/${id}`, body); if (!data?.success) throw new Error(data?.message); return data.data; }, onMutate: async ({ id, body }) => { await queryClient.cancelQueries({ queryKey: ["subscriptions"] }); const previous = queryClient.getQueriesData({ queryKey: ["subscriptions"] }); queryClient.setQueriesData({ queryKey: ["subscriptions"] }, (old) => old?.data ? { ...old, data: old.data.map((item) => item._id === id ? { ...item, ...body } : item) } : old); return { previous }; }, onError: (mutationError, _variables, context) => { context?.previous?.forEach(([key, value]) => queryClient.setQueryData(key, value)); toast.error(mutationError.message); }, onSettled: () => queryClient.invalidateQueries({ queryKey: ["subscriptions"] }) });
  const { mutateAsync: uploadSubscriptionImage } = useMutation({ mutationFn: async (file) => { const body = new FormData(); body.append("file", file); body.append("category", "subscription_image"); const { data } = await api.post("/uploads", body, { headers: { "Content-Type": "multipart/form-data" } }); if (!data?.success) throw new Error(data?.message || "فشل رفع الصورة"); return data.data; } });
  const toggleVisible = (subscription) => toggleSubscription({ id: subscription._id, body: { isVisible: !subscription.isVisible } });
  const toggleActive = (subscription) => toggleSubscription({ id: subscription._id, body: { isActive: !subscription.isActive } });
  const uploadImage = async (file, onChange, previousImage) => { if (!file) return; setIsUploadingImage(true); try { const uploaded = await uploadSubscriptionImage(file); trackUpload(uploaded, () => onChange(previousImage || null)); onChange(uploaded); } catch (uploadError) { toast.error(uploadError.message); } finally { setIsUploadingImage(false); } };
  const closeAddModal = async () => { await cleanUploadedAssets(rollbackUploads); setShowAddModal(false); };
  const closeEditModal = async () => { await cleanUploadedAssets(rollbackUploads); setEditTarget(null); };
  const getImageLabel = (image) => image?.originalName || "صورة مرفوعة";

  return {
    canManage, subscriptions: data?.data ?? [], totalCount: data?.meta?.totalResults ?? 0, totalPages: data?.meta?.totalPages || 1, isLoading, isError, error, refetch,
    search, setSearch, recommended, setRecommended, visible, setVisible, status, setStatus, sort, setSortField, page, setPage,
    showAddModal, setShowAddModal, closeAddModal, addSubscription, isAdding,
    editTarget: editTarget && (subscriptionDetails || editTarget), setEditTarget, closeEditModal, isLoadingSubscription, updateSubscription, isUpdating,
    detailTarget: detailTarget && (subscriptionDetails || detailTarget), setDetailTarget,
    deleteTarget, confirmDelete: setDeleteTarget, cancelDelete: () => setDeleteTarget(null), deleteSubscription, isDeleting,
    toggleVisible, toggleActive,
    uploadImage, getImageLabel, isUploadingImage,
  };
}
