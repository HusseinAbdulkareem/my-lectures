import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios, request } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const PAGE_SIZE = 10;
const STATUS_TO_ACTIVE = { "الكل": undefined, "نشط": true, "غير نشط": false };

const buildSort = (sort) => (sort.direction === "desc" ? `-${sort.field}` : sort.field);

const listStudents = (api, params) => request(api, { method: "get", url: "/students", params });
const createStudent = (api, data) => request(api, { method: "post", url: "/students", data });
const updateStudent = (api, id, data) => request(api, { method: "patch", url: `/students/${id}`, data });
const deleteStudent = (api, id) => request(api, { method: "delete", url: `/students/${id}` });
const registerStudentAccount = (api, data) => request(api, { method: "post", url: "/auth/register", data });

export function useStudents() {
  const api = useAxios();
  const queryClient = useQueryClient();

  const [search, setSearchRaw] = useState("");
  const [stage, setStageRaw] = useState("الكل");
  const [status, setStatusRaw] = useState("الكل");
  const [sort, setSort] = useState({ field: "createdAt", direction: "desc" });
  const [page, setPage] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const debouncedSearch = useDebouncedValue(search, 400);

  const queryParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    stage: stage === "الكل" ? undefined : stage,
    isActive: STATUS_TO_ACTIVE[status],
    sort: buildSort(sort),
  };

  const query = useQuery({
    queryKey: ["students", queryParams],
    queryFn: () => listStudents(api, queryParams),
    placeholderData: (prev) => prev,
  });

  const setSearch = (value) => {
    setSearchRaw(value);
    setPage(1);
  };
  const setStage = (value) => {
    setStageRaw(value);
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

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["students"] });

  const createMutation = useMutation({
    mutationFn: async ({ accountName, email, password, ...studentData }) => {
      let account;
      try {
        account = await registerStudentAccount(api, { name: accountName, email, password });
      } catch (err) {
        throw new Error(`فشل إنشاء حساب الدخول: ${err.message}`);
      }

      try {
        return await createStudent(api, { ...studentData, user: account.data.user._id });
      } catch (err) {
        throw new Error(
          `تم إنشاء الحساب، لكن فشل إنشاء الملف الأكاديمي: ${err.message}`,
        );
      }
    },
    onSuccess: () => {
      toast.success("تم إضافة الطالب بنجاح");
      setShowAddModal(false);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateStudent(api, id, data),
    onSuccess: () => {
      toast.success("تم تحديث بيانات الطالب بنجاح");
      setEditTarget(null);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteStudent(api, id),
    onSuccess: () => {
      toast.success("تم حذف الطالب بنجاح");
      setDeleteTarget(null);
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, data }) => updateStudent(api, id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ["students"] });
      const previous = queryClient.getQueriesData({ queryKey: ["students"] });

      queryClient.setQueriesData({ queryKey: ["students"] }, (old) => {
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
    students: query.data?.data ?? [],
    totalCount: query.data?.meta?.totalResults ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    search,
    setSearch,
    stage,
    setStage,
    status,
    setStatus,
    sort,
    setSortField,
    page,
    totalPages: query.data?.meta?.totalPages || 1,
    setPage,
    showAddModal,
    setShowAddModal,
    addStudent: (form) => createMutation.mutate(form),
    isAdding: createMutation.isPending,
    editTarget,
    setEditTarget,
    updateStudent: (form) => updateMutation.mutate({ id: editTarget._id, data: form }),
    isUpdating: updateMutation.isPending,
    deleteTarget,
    confirmDelete: (student) => setDeleteTarget(student),
    cancelDelete: () => setDeleteTarget(null),
    deleteStudent: () => deleteMutation.mutate(deleteTarget._id),
    isDeleting: deleteMutation.isPending,
    toggleActive: (student) => toggleMutation.mutate({ id: student._id, data: { isActive: !student.isActive } }),
    toggleVisible: (student) => toggleMutation.mutate({ id: student._id, data: { isVisible: !student.isVisible } }),
  };
}
