import { Link } from "react-router-dom";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusScreen from "@/components/StatusScreen";

export default function NotFound() {
  return (
    <StatusScreen
      icon={FileQuestion}
      title="404 - الصفحة غير موجودة"
      description="عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها إلى رابط آخر."
    >
      <Button asChild>
        <Link to="/">العودة للرئيسية</Link>
      </Button>
    </StatusScreen>
  );
}
