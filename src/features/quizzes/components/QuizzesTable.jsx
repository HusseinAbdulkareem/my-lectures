import { ListChecks } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import StatusBadge from "@/components/StatusBadge";
import RowActionsMenu from "@/components/RowActionsMenu";
import SortableHead from "@/components/SortableHead";
import EmptyState from "@/components/ui-states/EmptyState";
import TableSkeleton from "@/components/ui-states/TableSkeleton";

export default function QuizzesTable({ quizzes, isLoading, sort, onSort, onEdit, onDelete, onQuestions, onTogglePublished, onToggleVisible, canManage }) {
  if (isLoading) return <TableSkeleton cols={9} rows={5} />;
  return <Table><TableHeader><TableRow><SortableHead field="title.ar" sort={sort} onSort={onSort}>الاختبار</SortableHead><TableHead className="text-right">المرحلة</TableHead><TableHead className="text-right">المادة</TableHead><TableHead className="text-right">المحاضرة</TableHead><SortableHead field="duration" sort={sort} onSort={onSort}>المدة</SortableHead><TableHead className="text-right">الدرجات</TableHead><TableHead className="text-right">النشر</TableHead><TableHead className="text-right">الظهور</TableHead><TableHead className="text-right">الإجراءات</TableHead></TableRow></TableHeader><TableBody>{quizzes.length === 0 ? <EmptyState /> : quizzes.map((quiz) => <TableRow key={quiz._id}><TableCell className="font-medium"><div>{quiz.title?.ar}</div><div className="text-xs text-muted-foreground">{quiz.title?.en}</div></TableCell><TableCell>{quiz.lecture?.assignment?.stage?.name?.ar || "-"}</TableCell><TableCell>{quiz.lecture?.assignment?.subject?.name?.ar || "-"}</TableCell><TableCell>{quiz.lecture?.title?.ar || "-"}</TableCell><TableCell>{quiz.duration} دقيقة</TableCell><TableCell>{quiz.totalMarks ?? 0}</TableCell><TableCell><div className="flex items-center gap-2"><Switch checked={quiz.isPublished} onCheckedChange={() => onTogglePublished(quiz)} disabled={!canManage} /><StatusBadge status={quiz.isPublished ? "منشور" : "مسودة"} /></div></TableCell><TableCell><div className="flex items-center gap-2"><Switch checked={quiz.isVisible} onCheckedChange={() => onToggleVisible(quiz)} disabled={!canManage} /><StatusBadge status={quiz.isVisible ? "ظاهر" : "مخفي"} /></div></TableCell><TableCell><div className="flex items-center"><Button type="button" variant="ghost" size="icon" onClick={() => onQuestions(quiz)}><ListChecks className="h-4 w-4" /></Button><RowActionsMenu onEdit={() => onEdit(quiz)} onDelete={() => onDelete(quiz)} canEdit={canManage} canDelete={canManage} /></div></TableCell></TableRow>)}</TableBody></Table>;
}
