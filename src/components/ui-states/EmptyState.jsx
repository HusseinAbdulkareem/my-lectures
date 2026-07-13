import { Inbox, Sparkles } from "lucide-react";
import { TableRow, TableCell } from "@/components/ui/table";

export default function EmptyState({
  asTableRow = true,
  colSpan = 10,
  title = "لا توجد نتائج",
  description = "لم يتم العثور على أي عناصر. جرّب تغيير البحث أو عوامل التصفية.",
}) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center">
      <div className="relative flex flex-col items-center">
        <Inbox className="mb-2 h-11 w-11 text-primary" strokeWidth={1.5} />
        <Sparkles className="absolute -right-3 -top-2 h-4 w-4 text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );

  if (!asTableRow) {
    return <div className="rounded-xl border border-dashed border-border bg-muted/30">{content}</div>;
  }

  return (
    <TableRow key="empty-state" className="hover:bg-transparent">
      <TableCell colSpan={colSpan} className="p-0">
        {content}
      </TableCell>
    </TableRow>
  );
}
