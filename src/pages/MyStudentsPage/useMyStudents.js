import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAxios } from "@/lib/axios";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { ALL, BOOLEAN_FILTER } from "./schema";

const PAGE_SIZE = 10;

const buildSort = (sort) =>
  sort.direction === "desc" ? `-${sort.field}` : sort.field;

export function useMyStudents() {
  const api = useAxios();

  const [search, setSearchRaw] = useState("");
  const [stage, setStageRaw] = useState(ALL);
  const [status, setStatusRaw] = useState(ALL);
  const [visibility, setVisibilityRaw] = useState(ALL);
  const [sort, setSort] = useState({
    field: "createdAt",
    direction: "desc",
  });
  const [page, setPage] = useState(1);
  const [detailTarget, setDetailTarget] = useState(null);

  const debouncedSearch = useDebouncedValue(search, 400);
  const queryParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    stage: stage === ALL ? undefined : stage,
    isActive: BOOLEAN_FILTER[status],
    isVisible: BOOLEAN_FILTER[visibility],
    sort: buildSort(sort),
  };

  const studentsQuery = useQuery({
    queryKey: ["my-students", queryParams],
    queryFn: async () => {
      const { data } = await api.get("/students", { params: queryParams });
      if (!data?.success) {
        throw new Error(
          data?.errors?.[0] || data?.message || "تعذر تحميل طلابك",
        );
      }
      return { data: data.data, meta: data.meta };
    },
    placeholderData: (previous) => previous,
  });

  const stagesQuery = useQuery({
    queryKey: ["stages", "my-students-options"],
    queryFn: async () => {
      const { data } = await api.get("/stages", {
        params: { limit: 100, sort: "order" },
      });
      if (!data?.success) {
        throw new Error(
          data?.errors?.[0] || data?.message || "تعذر تحميل المراحل",
        );
      }
      return data.data;
    },
  });

  const detailsQuery = useQuery({
    queryKey: ["my-students", "details", detailTarget?._id],
    queryFn: async () => {
      const { data } = await api.get(`/students/${detailTarget._id}`);
      if (!data?.success) {
        throw new Error(
          data?.errors?.[0] || data?.message || "تعذر تحميل تفاصيل الطالب",
        );
      }
      return data.data;
    },
    enabled: Boolean(detailTarget?._id),
  });

  const resetPage = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const setSortField = (field) => {
    setSort((previous) =>
      previous.field === field
        ? {
            field,
            direction: previous.direction === "asc" ? "desc" : "asc",
          }
        : { field, direction: "asc" },
    );
    setPage(1);
  };

  return {
    students: studentsQuery.data?.data ?? [],
    totalCount: studentsQuery.data?.meta?.totalResults ?? 0,
    totalPages: studentsQuery.data?.meta?.totalPages || 1,
    isLoading: studentsQuery.isLoading,
    isError: studentsQuery.isError,
    error: studentsQuery.error,
    refetch: studentsQuery.refetch,
    stages: stagesQuery.data ?? [],
    search,
    setSearch: resetPage(setSearchRaw),
    stage,
    setStage: resetPage(setStageRaw),
    status,
    setStatus: resetPage(setStatusRaw),
    visibility,
    setVisibility: resetPage(setVisibilityRaw),
    sort,
    setSortField,
    page,
    setPage,
    detailTarget:
      detailTarget && (detailsQuery.data || detailTarget),
    setDetailTarget,
    isLoadingDetails: detailsQuery.isLoading,
    isDetailsError: detailsQuery.isError,
    detailsError: detailsQuery.error,
  };
}
