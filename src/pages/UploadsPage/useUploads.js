import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";
import { ALL } from "./schema";

const PAGE_SIZE = 10;
// The backend's GET /uploads has no text-search parameter (upload.validation.js
// only accepts page/limit/sort/category/provider). Rather than inventing one,
// a search term widens the fetch to this larger window and filters it
// client-side — a real, if bounded, search instead of a fake one that only
// ever matched the 10 rows already on screen.
const SEARCH_WINDOW = 100;

const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);

const loadAllDoctors = async (api) => {
  const doctors = [];
  let page = 1;
  let totalPages = 1;

  do {
    const { data } = await api.get("/doctors", {
      params: { page, limit: 100, sort: "name.ar" },
    });
    if (!data?.success) throw new Error(data?.message || "تعذر تحميل التكليفات");
    doctors.push(...data.data);
    totalPages = data.meta?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);

  return doctors;
};

export function useUploads() {
  const api = useAxios();
  const queryClient = useQueryClient();
  const { can, role } = usePermissions();
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);

  const [searchRaw, setSearchRaw] = useState("");
  const [category, setCategoryRaw] = useState(ALL);
  const [sort, setSort] = useState({ field: "createdAt", direction: "desc" });
  const [page, setPageRaw] = useState(1);
  const [previewTarget, setPreviewTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const debouncedSearch = useDebouncedValue(searchRaw, 400);
  const isSearching = debouncedSearch.trim().length > 0;

  const queryParams = {
    page: isSearching ? 1 : page,
    limit: isSearching ? SEARCH_WINDOW : PAGE_SIZE,
    category: category === ALL ? undefined : category,
    sort: buildSort(sort),
  };

  const setSearch = (value) => setSearchRaw(value);
  const setCategory = (value) => {
    setCategoryRaw(value);
    setPageRaw(1);
  };
  const setPage = (value) => setPageRaw(value);
  const setSortField = (field) => {
    setSort((previous) =>
      previous.field === field
        ? { field, direction: previous.direction === "asc" ? "desc" : "asc" }
        : { field, direction: "asc" }
    );
    setPageRaw(1);
  };

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["uploads", queryParams],
    queryFn: async () => {
      const { data } = await api.get("/uploads", { params: queryParams });
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل الملفات");
      return { data: data.data, meta: data.meta };
    },
    placeholderData: (previous) => previous,
  });

  const { data: doctors = [], isLoading: isLoadingAssignments } = useQuery({
    queryKey: ["doctors", "upload-options"],
    queryFn: () => loadAllDoctors(api),
  });
  const teachingAssignments = doctors.flatMap(
    (doctorOption) => doctorOption.assignments || [],
  );

  const allRows = data?.data ?? [];
  const uploads = isSearching
    ? allRows.filter((upload) => upload.originalName?.toLowerCase().includes(debouncedSearch.trim().toLowerCase()))
    : allRows;

  const { mutate: addUpload, isPending: isAdding } = useMutation({
    mutationFn: async ({ assignmentId, file }) => {
      const body = new FormData();
      body.append("file", file);
      body.append("assignmentId", assignmentId);
      const { data } = await api.post("/uploads", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (!data?.success) {
        throw new Error(data?.errors?.[0] || data?.message || "تعذر رفع الملف");
      }
      return data.data;
    },
    onSuccess: () => {
      toast.success("تم رفع الملف بنجاح");
      setShowAddModal(false);
      queryClient.invalidateQueries({ queryKey: ["uploads"] });
    },
    onError: (mutationError) => toast.error(mutationError.message),
  });

  const { mutate: deleteUpload, isPending: isDeleting } = useMutation({
    mutationFn: async () => {
      const { data } = await api.delete(`/uploads/${deleteTarget._id}`);
      if (!data?.success) throw new Error(data?.message || "تعذر حذف الملف");
    },
    onSuccess: () => {
      toast.success("تم حذف الملف بنجاح");
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["uploads"] });
    },
    onError: (mutationError) => toast.error(mutationError.message),
  });

  return {
    uploads,
    totalCount: isSearching ? uploads.length : data?.meta?.totalResults ?? 0,
    totalPages: isSearching ? 1 : data?.meta?.totalPages || 1,
    isLoading,
    isError,
    error,
    refetch,
    isRefreshing: isFetching,
    isSearching,
    searchWindow: SEARCH_WINDOW,

    search: searchRaw,
    setSearch,
    category,
    setCategory,
    sort,
    setSortField,
    page: isSearching ? 1 : page,
    setPage,

    previewTarget,
    setPreviewTarget,
    deleteTarget,
    confirmDelete: setDeleteTarget,
    cancelDelete: () => setDeleteTarget(null),
    deleteUpload,
    isDeleting,

    canManage,
    role,
    teachingAssignments,
    isLoadingAssignments,
    showAddModal,
    setShowAddModal,
    addUpload,
    isAdding,
  };
}
