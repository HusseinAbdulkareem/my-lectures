import { authStore } from "@/lib/authStore";
import { queryClient } from "@/lib/queryClient";

export const clearAuthenticatedSession = ({ expired = false } = {}) => {
  queryClient.clear();
  if (expired) authStore.expire();
  else authStore.clear();
};
