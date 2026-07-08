import { Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusScreen from "@/components/StatusScreen";

export default function Maintenance() {
  return (
    <StatusScreen
      icon={Wrench}
      title="الموقع تحت الصيانة"
      description="نقوم حالياً بإجراء بعض التحديثات لتحسين تجربتك. الموقع سيعود للعمل خلال وقت قصير، نعتذر عن الإزعاج."
    >
      <Button onClick={() => window.location.reload()}>إعادة المحاولة</Button>
    </StatusScreen>
  );
}
