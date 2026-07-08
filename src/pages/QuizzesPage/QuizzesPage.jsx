import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import { useQuizzes } from "./useQuizzes";
import QuizzesTable from "@/features/quizzes/components/QuizzesTable";
import QuizzesFilters from "@/features/quizzes/components/QuizzesFilters";
import AddQuizModal from "@/features/quizzes/components/AddQuizModal";
import EditQuizModal from "@/features/quizzes/components/EditQuizModal";
import DeleteQuizModal from "@/features/quizzes/components/DeleteQuizModal";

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

      <QuizzesTable
        quizzes={quizzes}
        isLoading={isLoading}
        onEdit={setEditTarget}
        onDelete={confirmDelete}
      />

      <DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />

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

      <DeleteQuizModal
        quiz={deleteTarget}
        onConfirm={deleteQuiz}
        onCancel={cancelDelete}
      />
    </div>
  );
}
