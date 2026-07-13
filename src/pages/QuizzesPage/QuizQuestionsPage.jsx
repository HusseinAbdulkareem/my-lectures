import { ArrowDown, ArrowRight, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import Error from "@/components/ui-states/Error";
import EmptyState from "@/components/ui-states/EmptyState";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import QuestionFormModal from "@/features/quizzes/components/QuestionFormModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuizQuestions } from "./useQuizQuestions";

export default function QuizQuestionsPage() {
  const page = useQuizQuestions();

  if (page.isError) {
    return <Error message={page.error?.message} onRetry={page.refetch} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1>أسئلة: {page.quiz?.title?.ar || "الاختبار"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            إجمالي: {page.questions.length}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {page.canManage && (
            <Button type="button" onClick={page.openAddQuestion}>
              <Plus className="h-4 w-4" />
              إضافة سؤال
            </Button>
          )}
          <Button type="button" variant="outline" onClick={page.goBack}>
            <ArrowRight className="h-4 w-4" />
            العودة إلى الاختبارات
          </Button>
        </div>
      </div>

      <div className="space-y-3 rounded-xl bg-card p-4 shadow-sm sm:p-6">
        {page.isLoading ? (
          <TableSkeleton cols={1} rows={5} />
        ) : page.questions.length === 0 ? (
          <EmptyState asTableRow={false} />
        ) : (
          page.questions.map((question, index) => (
            <div
              key={question._id}
              className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{question.text?.ar}</span>
                  <Badge variant="outline">{question.marks} درجة</Badge>
                </div>
                <p className="truncate text-xs text-muted-foreground" dir="ltr">
                  {question.text?.en}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {question.answers?.length || 0} إجابات
                </p>
              </div>
              {page.canManage && (
                <div className="flex items-center self-end sm:self-auto">
                  <Button type="button" variant="ghost" size="icon" title="تحريك للأعلى" disabled={index === 0 || page.isReordering} onClick={() => page.moveQuestion(index, -1)}>
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" title="تحريك للأسفل" disabled={index === page.questions.length - 1 || page.isReordering} onClick={() => page.moveQuestion(index, 1)}>
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" title="تعديل السؤال" onClick={() => page.openEditQuestion(question)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" title="حذف السؤال" onClick={() => page.setDeleteQuestionTarget(question)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <QuestionFormModal
        open={page.showQuestionForm}
        question={page.questionTarget}
        onClose={page.closeQuestionForm}
        onSave={page.saveQuestion}
        isLoading={page.isLoadingQuestion}
        isSubmitting={page.isSavingQuestion}
      />
      <ConfirmDialog
        open={Boolean(page.deleteQuestionTarget)}
        title="حذف السؤال"
        description="هل أنت متأكد من حذف هذا السؤال؟"
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={page.deleteQuestion}
        onCancel={() => page.setDeleteQuestionTarget(null)}
        isLoading={page.isDeletingQuestion}
      />
    </div>
  );
}
