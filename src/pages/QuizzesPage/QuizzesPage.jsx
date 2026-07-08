import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import { useQuizzes } from "./useQuizzes";
import QuizzesTable from "@/features/quizzes/components/QuizzesTable";
import QuizzesFilters from "@/features/quizzes/components/QuizzesFilters";
import AddQuizModal from "@/features/quizzes/components/AddQuizModal";
import EditQuizModal from "@/features/quizzes/components/EditQuizModal";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function QuizzesPage() {
  const {
    quizzes,
    totalCount,
    isLoading,
    search,
    setSearch,
    subject,
    setSubject,
    status,
    setStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addQuiz,
    editTarget,
    setEditTarget,
    updateQuiz,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteQuiz,
  } = useQuizzes();

  return (
    <div className="space-y-4">
      <PageHeader
        title="الاختبارات"
        count={totalCount}
        actionLabel="إضافة اختبار"
        actionIcon={Plus}
        onAction={() => setShowAddModal(true)}
      />

      <DataPanel
        toolbar={
          <DataToolbar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="ابحث بعنوان الاختبار..."
          >
            <QuizzesFilters
              subject={subject}
              onSubjectChange={setSubject}
              status={status}
              onStatusChange={setStatus}
            />
          </DataToolbar>
        }
        pagination={<DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />}
      >
        <QuizzesTable
          quizzes={quizzes}
          isLoading={isLoading}
          onEdit={setEditTarget}
          onDelete={confirmDelete}
        />
      </DataPanel>

      <AddQuizModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addQuiz}
      />

      <EditQuizModal
        quiz={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={updateQuiz}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف الاختبار <span className="font-semibold text-foreground">{deleteTarget?.title}</span>؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={deleteQuiz}
        onCancel={cancelDelete}
      />
    </div>
  );
}
