import { useContext } from "react";
import { Context } from "@/hooks/AuthContext";

export function usePermissions() {
  const { userToken } = useContext(Context);
  const permissions = userToken?.role?.permissions || [];

  const can = (permission) => permissions.includes(permission);

  return { can, role: userToken?.role?.name };
}
