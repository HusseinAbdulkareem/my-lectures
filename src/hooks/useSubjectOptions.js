import { useQuery } from "@tanstack/react-query";
import { useAxios, request } from "@/lib/axios";

const listSubjects = (api, params) => request(api, { method: "get", url: "/subjects", params });

export function useSubjectOptions() {
  const api = useAxios();

  const query = useQuery({
    queryKey: ["subjects", "options"],
    queryFn: () => listSubjects(api, { limit: 100 }),
  });

  return { subjects: query.data?.data ?? [], isLoading: query.isLoading };
}
