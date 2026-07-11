import { useQuery } from "@tanstack/react-query";
import { useAxios, request } from "@/lib/axios";

const listStages = (api, params) => request(api, { method: "get", url: "/stages", params });

export function useStageOptions() {
  const api = useAxios();

  const query = useQuery({
    queryKey: ["stages", "options"],
    queryFn: () => listStages(api, { limit: 100, sort: "order" }),
  });

  return { stages: query.data?.data ?? [], isLoading: query.isLoading };
}
