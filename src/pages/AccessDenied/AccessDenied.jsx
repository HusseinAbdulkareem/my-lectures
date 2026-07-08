import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusScreen from "@/components/StatusScreen";

export default function AccessDenied() {
  return (
    <StatusScreen
      icon={ShieldAlert}
      title="403 - غير مصرح بالوصول"
      description="عذراً، لا تملك الصلاحية الكافية للوصول إلى هذه الصفحة. تواصل مع المسؤول إذا كنت تعتقد أن هذا خطأ."
    >
      <Button asChild>
        <Link to="/">العودة للرئيسية</Link>
      </Button>
      <Button asChild variant="outline">
        <Link to="/login">تسجيل الدخول بحساب آخر</Link>
      </Button>
    </StatusScreen>
  );
}
