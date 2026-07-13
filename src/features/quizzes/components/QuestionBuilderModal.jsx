import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/ui-states/EmptyState";
import TableSkeleton from "@/components/ui-states/TableSkeleton";

export default function QuestionBuilderModal({ quiz, questions, isLoading, onClose, onAdd, onEdit, onDelete, onMove, canManage }) {
  if (!quiz) return null;
  return <Dialog open onOpenChange={onClose}><DialogContent dir="rtl"><DialogHeader className="border-b border-border p-5 text-right"><div className="flex items-center justify-between"><DialogTitle>أسئلة: {quiz.title?.ar}</DialogTitle>{canManage && <Button type="button" size="sm" onClick={onAdd}><Plus className="h-4 w-4" />إضافة سؤال</Button>}</div></DialogHeader><div className="space-y-3 p-5">
    {isLoading ? <TableSkeleton cols={1} rows={5} /> : questions.length === 0 ? <EmptyState asTableRow={false} /> : questions.map((question, index) => <div key={question._id} className="flex items-center gap-3 rounded-lg border border-border p-3"><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><span className="font-medium">{question.text?.ar}</span><Badge variant="outline">{question.marks} درجة</Badge></div><p className="truncate text-xs text-muted-foreground" dir="ltr">{question.text?.en}</p><p className="mt-1 text-xs text-muted-foreground">{question.answers?.length || 0} إجابات</p></div>{canManage && <div className="flex items-center"><Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => onMove(index, -1)}><ArrowUp className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" disabled={index === questions.length - 1} onClick={() => onMove(index, 1)}><ArrowDown className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" onClick={() => onEdit(question)}><Pencil className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" onClick={() => onDelete(question)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div>}</div>)}
  </div></DialogContent></Dialog>;
}
