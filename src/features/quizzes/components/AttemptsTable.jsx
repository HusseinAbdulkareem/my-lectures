import { Eye } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/StatusBadge";
import SortableHead from "@/components/SortableHead";
import EmptyState from "@/components/ui-states/EmptyState";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import { formatDuration } from "@/pages/AttemptsPage/schema";

export default function AttemptsTable({ attempts, isLoading, sort, onSort, onDetails }) {
  if (isLoading) return <TableSkeleton cols={9} rows={5} />;
  return <Table><TableHeader><TableRow><TableHead className="text-right">الطالب</TableHead><TableHead className="text-right">الاختبار</TableHead><SortableHead field="score" sort={sort} onSort={onSort}>الدرجة</SortableHead><SortableHead field="percentage" sort={sort} onSort={onSort}>النسبة</SortableHead><TableHead className="text-right">النتيجة</TableHead><SortableHead field="duration" sort={sort} onSort={onSort}>المدة</SortableHead><SortableHead field="attemptNumber" sort={sort} onSort={onSort}>المحاولة</SortableHead><SortableHead field="finishedAt" sort={sort} onSort={onSort}>تاريخ التسليم</SortableHead><TableHead className="text-right">التفاصيل</TableHead></TableRow></TableHeader><TableBody>{attempts.length === 0 ? <EmptyState /> : attempts.map((attempt) => <TableRow key={attempt._id}><TableCell><div>{attempt.student?.name?.ar || attempt.student?.user?.name || "-"}</div><div className="text-xs text-muted-foreground">{attempt.student?.user?.email}</div></TableCell><TableCell>{attempt.quiz?.title?.ar || "-"}</TableCell><TableCell>{attempt.score ?? 0}</TableCell><TableCell>{Number(attempt.percentage || 0).toFixed(1)}%</TableCell><TableCell><StatusBadge status={attempt.passed ? "ناجح" : "راسب"} /></TableCell><TableCell>{formatDuration(attempt.duration)}</TableCell><TableCell>{attempt.attemptNumber}</TableCell><TableCell>{attempt.finishedAt ? new Date(attempt.finishedAt).toLocaleString("ar-EG") : "لم تُسلّم"}</TableCell><TableCell><Button type="button" variant="ghost" size="icon" title="عرض تفاصيل المحاولة" aria-label="عرض تفاصيل المحاولة" onClick={() => onDetails(attempt)}><Eye className="h-4 w-4" /></Button></TableCell></TableRow>)}</TableBody></Table>;
}
