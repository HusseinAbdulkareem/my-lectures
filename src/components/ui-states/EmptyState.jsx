import { Inbox, Sparkles } from "lucide-react";
import { TableRow, TableCell } from "@/components/ui/table";

export default function EmptyState() {
  return (
    <TableRow key="empty-state">
      <TableCell colSpan={10} className="py-14 text-center">
        <div className="flex flex-col items-center justify-center gap-4 px-4">
          <div className="relative flex flex-col items-center">
            <Inbox
              className="mb-2 h-12 w-12 text-primary"
              strokeWidth={1.5}
            />
            <Sparkles className="absolute -right-3 -top-2 h-4 w-4 text-primary" />
          </div>
          <h3 className="text-card text-foreground">
            لا توجد نتائج
          </h3>
          <p className="max-w-md text-sm leading-6 text-muted-foreground">
            لم يتم العثور على أي عناصر. جرب إضافة عنصر جديد أو تغيير معايير
            البحث.
          </p>
        </div>
      </TableCell>
    </TableRow>
  );
}
