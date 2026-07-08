import { Link } from "react-router-dom";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusScreen from "@/components/StatusScreen";

export default function SessionExpired() {
  return (
    <StatusScreen
      icon={Clock}
      title="انتهت صلاحية الجلسة"
      description="لقد انتهت جلستك الحالية لدواعي الأمان. يرجى تسجيل الدخول مرة أخرى للمتابعة."
    >
      <Button asChild>
        <Link to="/login">تسجيل الدخول مجدداً</Link>
      </Button>
    </StatusScreen>
  );
}
