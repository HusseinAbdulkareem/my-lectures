import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function RowActionsMenu({
  actions = [],
  onEdit,
  onDelete,
  canEdit = true,
  canDelete = true,
}) {
  if (actions.length === 0 && !canEdit && !canDelete) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="فتح قائمة الإجراءات" title="الإجراءات">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36" dir="rtl">
        {actions.map(({ label, icon: Icon, onSelect, destructive = false }) => (
          <DropdownMenuItem
            key={label}
            onClick={onSelect}
            className={destructive ? "text-destructive focus:text-destructive" : undefined}
          >
            {Icon && <Icon className="h-4 w-4" />}
            {label}
          </DropdownMenuItem>
        ))}
        {canEdit && (
          <DropdownMenuItem onClick={onEdit}>
            <Pencil className="h-4 w-4" />
            تعديل
          </DropdownMenuItem>
        )}
        {canDelete && (
          <DropdownMenuItem
            onClick={onDelete}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
            حذف
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
