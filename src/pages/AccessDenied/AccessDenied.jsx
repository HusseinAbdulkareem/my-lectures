import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusScreen from "@/components/StatusScreen";
import { useLogout } from "@/hooks/useLogout";

export default function AccessDenied() {
  const { logout, isLoggingOut } = useLogout();

  return (
    <StatusScreen
      icon={ShieldAlert}
      title="403 - غير مصرح بالوصول"
      description="عذراً، لا تملك الصلاحية الكافية للوصول إلى هذه الصفحة. تواصل مع المسؤول إذا كنت تعتقد أن هذا خطأ."
    >
      <Button asChild>
        <Link to="/">العودة للرئيسية</Link>
      </Button>
      <Button type="button" variant="outline" onClick={logout} disabled={isLoggingOut}>
        {isLoggingOut ? "جاري تسجيل الخروج..." : "تسجيل الدخول بحساب آخر"}
      </Button>
    </StatusScreen>
  );
}
