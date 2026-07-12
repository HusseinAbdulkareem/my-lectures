import { useQuery } from "@tanstack/react-query";
import { useAxios } from "@/lib/axios";

export function useDashboard() {
  const api = useAxios();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: async () => {
      const { data } = await api.get("/dashboard/overview");
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل بيانات لوحة التحكم");
      return data.data.dashboard;
    },
  });

  return {
    isLoading,
    isError,
    error,
    refetch,
    role: data?.role ?? null,
    stats: data?.stats ?? [],
    charts: data?.charts ?? null,
    widgets: data?.widgets ?? {},
    quickActions: data?.quickActions ?? [],
    recentActivity: data?.recentActivity ?? [],
  };
}
