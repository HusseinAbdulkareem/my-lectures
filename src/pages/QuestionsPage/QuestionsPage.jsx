import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import { useQuestions } from "./useQuestions";
import QuestionsTable from "@/features/questions/components/QuestionsTable";
import QuestionsFilters from "@/features/questions/components/QuestionsFilters";
import AddQuestionModal from "@/features/questions/components/AddQuestionModal";
import EditQuestionModal from "@/features/questions/components/EditQuestionModal";
import QuestionDetailsModal from "@/features/questions/components/QuestionDetailsModal";
import DeleteQuestionDialog from "@/features/questions/components/DeleteQuestionDialog";

export default function QuestionsPage() {
  const page = useQuestions();

  if (page.isError) return <Error message={page.error?.message} onRetry={page.refetch} />;

  return (
    <div className="space-y-4">
      <PageHeader
        title="الأسئلة"
        count={page.totalCount}
        actionLabel={page.canManage ? "إضافة سؤال" : undefined}
        actionIcon={Plus}
        onAction={() => page.setShowAddModal(true)}
      />

      <DataPanel
        toolbar={
          <DataToolbar searchValue={page.search} onSearchChange={page.setSearch} searchPlaceholder="ابحث بنص السؤال...">
            <QuestionsFilters quizzes={page.quizzes} quiz={page.quiz} onQuizChange={page.setQuiz} />
          </DataToolbar>
        }
        pagination={<DataPagination page={page.page} totalPages={page.totalPages} onPageChange={page.setPage} />}
      >
        <QuestionsTable
          questions={page.questions}
          isLoading={page.isLoading}
          sort={page.sort}
          onSort={page.setSortField}
          onDetails={page.setDetailTarget}
          onEdit={page.setEditTarget}
          onDelete={page.confirmDelete}
          canManage={page.canManage}
        />
      </DataPanel>

      <AddQuestionModal
        open={page.showAddModal}
        onClose={() => page.setShowAddModal(false)}
        onAdd={page.addQuestion}
        isSubmitting={page.isAdding}
        quizzes={page.quizzes}
      />

      <EditQuestionModal
        question={page.editTarget}
        isLoadingQuestion={page.isLoadingQuestion}
        onClose={() => page.setEditTarget(null)}
        onSave={page.updateQuestion}
        isSubmitting={page.isUpdating}
        quizzes={page.quizzes}
      />

      <QuestionDetailsModal question={page.detailTarget} isLoading={page.isLoadingQuestion} onClose={() => page.setDetailTarget(null)} />

      <DeleteQuestionDialog
        question={page.deleteTarget}
        isLoading={page.isDeleting}
        onConfirm={page.deleteQuestion}
        onCancel={page.cancelDelete}
      />
    </div>
  );
}
