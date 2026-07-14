import { useQuery } from "@tanstack/react-query";
import { useAxios } from "@/lib/axios";

export function useProfile() {
  const api = useAxios();

  const query = useQuery({
    queryKey: ["profile", "me"],
    queryFn: async () => {
      const { data } = await api.get("/users/me");
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل الملف الشخصي");
      return data.data;
    },
  });

  return {
    profile: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
