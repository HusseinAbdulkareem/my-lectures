import { useCallback, useEffect, useRef } from "react";

const getUploadId = (upload) => upload?._id || upload?.id || null;
const getUploadIdentity = (upload) => getUploadId(upload) || (upload?.key ? `key:${upload.key}` : null);

export function useSystemUploadRollback(api) {
  const apiRef = useRef(api);
  const mountedRef = useRef(true);
  const pendingUploadsRef = useRef(new Map());
  apiRef.current = api;

  const deleteUpload = useCallback(
    async (upload) => {
      let id = getUploadId(upload);
      let page = 1;

      while (!id && upload?.key) {
        const { data } = await apiRef.current.get("/uploads", {
          params: { page, limit: 100, sort: "-createdAt" },
        });
        if (!data?.success) {
          throw new Error(data?.message || "تعذر العثور على الملف المرفوع");
        }

        id = data.data.find((item) => item.key === upload.key)?._id || null;
        if (id || page >= (data.meta?.totalPages || 1)) break;
        page += 1;
      }

      if (!id) return false;

      const { data } = await apiRef.current.delete(`/uploads/${id}`);
      if (!data?.success) {
        throw new Error(data?.message || "تعذر حذف الملف المرفوع");
      }

      return true;
    },
    [],
  );

  const trackUpload = useCallback((upload, clearSelection) => {
    if (!mountedRef.current) {
      void deleteUpload(upload);
      return upload;
    }

    const id = getUploadId(upload);
    if (id) pendingUploadsRef.current.set(id, { upload, clearSelection });
    return upload;
  }, [deleteUpload]);

  const deletePendingEntries = useCallback(
    async (entries, { restoreSelection = true } = {}) => {
      const failed = [];

      for (const [id, entry] of [...entries].reverse()) {
        try {
          await deleteUpload(entry.upload);
          pendingUploadsRef.current.delete(id);
          if (restoreSelection) entry.clearSelection?.();
        } catch (error) {
          failed.push(error);
        }
      }

      if (failed.length) {
        throw failed[0];
      }
    },
    [deleteUpload],
  );

  const rollbackUploads = useCallback(async ({ restoreSelection = true } = {}) => {
    await deletePendingEntries([...pendingUploadsRef.current.entries()], { restoreSelection });
  }, [deletePendingEntries]);

  const commitUploads = useCallback(
    async ({ selected = [], previous = [] } = {}) => {
      const selectedIdentities = new Set(selected.map(getUploadIdentity).filter(Boolean));
      const selectedIds = new Set(selected.map(getUploadId).filter(Boolean));
      const pendingEntries = [...pendingUploadsRef.current.entries()];

      selectedIds.forEach((id) => pendingUploadsRef.current.delete(id));
      await deletePendingEntries(
        pendingEntries.filter(([id]) => !selectedIds.has(id)),
        { restoreSelection: false },
      );

      const previousToDelete = previous.filter((upload) => {
        const identity = getUploadIdentity(upload);
        return identity && !selectedIdentities.has(identity);
      });
      await Promise.all(previousToDelete.map(deleteUpload));
    },
    [deletePendingEntries, deleteUpload],
  );

  useEffect(
    () => () => {
      mountedRef.current = false;
      void rollbackUploads({ restoreSelection: false });
    },
    [rollbackUploads],
  );

  return { trackUpload, rollbackUploads, commitUploads };
}
