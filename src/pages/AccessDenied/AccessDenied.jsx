import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusScreen from "@/components/StatusScreen";
import { Context } from "@/hooks/Context";

export default function AccessDenied() {
  const navigate = useNavigate();
  const { clearSession } = useContext(Context);

  const loginWithAnotherAccount = () => {
    clearSession();
    navigate("/login", { replace: true });
  };

  return (
    <StatusScreen
      icon={ShieldAlert}
      title="403 - غير مصرح بالوصول"
      description="عذراً، لا تملك الصلاحية الكافية للوصول إلى هذه الصفحة. تواصل مع المسؤول إذا كنت تعتقد أن هذا خطأ."
    >
      <Button asChild>
        <Link to="/">العودة للرئيسية</Link>
      </Button>
      <Button type="button" variant="outline" onClick={loginWithAnotherAccount}>
        تسجيل الدخول بحساب آخر
      </Button>
    </StatusScreen>
  );
}
