import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { useAxios } from "@/lib/axios";

const API_ORIGIN = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5050/api"
).replace(/\/api\/?$/, "");

const getAssetUrl = (file) =>
  file?.url?.startsWith("http") ? file.url : `${API_ORIGIN}${file?.url || ""}`;

const withPreviewUrl = (file) =>
  file ? { ...file, previewUrl: getAssetUrl(file) } : null;

export function useLectureDetails() {
  const api = useAxios();
  const navigate = useNavigate();
  const { id } = useParams();

  const query = useQuery({
    queryKey: ["lectures", "details-page", id],
    queryFn: async () => {
      const { data } = await api.get(`/lectures/${id}`);
      if (!data?.success) {
        throw new Error(data?.errors?.[0] || data?.message || "تعذر تحميل تفاصيل المحاضرة");
      }

      return {
        ...data.data,
        thumbnail: withPreviewUrl(data.data.thumbnail),
        video: withPreviewUrl(data.data.video),
        pdf: withPreviewUrl(data.data.pdf),
        attachments: (data.data.attachments || []).map((file, index) => ({
          ...withPreviewUrl(file),
          id: `${file.key || file.url}-${index}`,
        })),
      };
    },
    enabled: Boolean(id),
  });

  return {
    lecture: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    goBack: () => navigate("/lectures"),
    openFile: (file) =>
      window.open(file.previewUrl, "_blank", "noopener,noreferrer"),
  };
}
