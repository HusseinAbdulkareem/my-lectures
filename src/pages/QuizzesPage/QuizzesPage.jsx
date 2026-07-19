import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import QuizzesTable from "@/features/quizzes/components/QuizzesTable";
import QuizzesFilters from "@/features/quizzes/components/QuizzesFilters";
import AddQuizModal from "@/features/quizzes/components/AddQuizModal";
import EditQuizModal from "@/features/quizzes/components/EditQuizModal";
import AttemptsFilters from "@/features/quizzes/components/AttemptsFilters";
import AttemptsTable from "@/features/quizzes/components/AttemptsTable";
import { useQuizzes } from "./useQuizzes";

export default function QuizzesPage({ initialView }) {
  const page = useQuizzes(initialView);
  if (page.view === "quizzes" && page.isError) return <Error message={page.error?.message} onRetry={page.refetch} />;
  if (page.view === "attempts" && page.isAttemptsError) return <Error message={page.attemptsError?.message} onRetry={page.refetchAttempts} />;

  return <div className="space-y-4">
    <PageHeader title="الاختبارات" count={page.view === "quizzes" ? page.totalCount : page.attemptsTotalCount} actionLabel={page.view === "quizzes" && page.canManage ? "إضافة اختبار" : undefined} actionIcon={Plus} onAction={() => page.setShowAddModal(true)} />
    <Tabs value={page.view} onValueChange={page.setView}>
      <TabsList><TabsTrigger value="quizzes">الاختبارات</TabsTrigger><TabsTrigger value="attempts">المحاولات</TabsTrigger></TabsList>
      <TabsContent value="quizzes"><DataPanel toolbar={<DataToolbar searchValue={page.search} onSearchChange={page.setSearch} searchPlaceholder="ابحث بعنوان الاختبار..."><QuizzesFilters stages={page.stages} subjects={page.subjects} lectures={page.lectures} stage={page.stage} onStageChange={page.setStage} subject={page.subject} onSubjectChange={page.setSubject} lecture={page.lecture} onLectureChange={page.setLecture} published={page.published} onPublishedChange={page.setPublished} /></DataToolbar>} pagination={<DataPagination page={page.page} totalPages={page.totalPages} onPageChange={page.setPage} />}><QuizzesTable quizzes={page.quizzes} isLoading={page.isLoading} sort={page.sort} onSort={page.setSortField} onEdit={page.setEditTarget} onDelete={page.confirmDelete} onQuestions={page.openQuestionsPage} onTogglePublished={page.togglePublished} canManage={page.canManage} /></DataPanel></TabsContent>
      <TabsContent value="attempts"><DataPanel toolbar={<DataToolbar searchValue={page.attemptSearch} onSearchChange={page.setAttemptSearch} searchPlaceholder="ابحث بالطالب أو الاختبار..."><AttemptsFilters quizzes={page.quizOptions} students={page.students} quiz={page.attemptQuiz} onQuizChange={page.setAttemptQuiz} student={page.attemptStudent} onStudentChange={page.setAttemptStudent} result={page.attemptResult} onResultChange={page.setAttemptResult} canManage={page.canManage} /></DataToolbar>} pagination={<DataPagination page={page.attemptPage} totalPages={page.attemptsTotalPages} onPageChange={page.setAttemptPage} />}><AttemptsTable attempts={page.attempts} isLoading={page.isLoadingAttempts} sort={page.attemptSort} onSort={page.setAttemptSortField} onDetails={page.openAttemptDetailsPage} /></DataPanel></TabsContent>
    </Tabs>

    <AddQuizModal open={page.showAddModal} onClose={() => page.setShowAddModal(false)} onAdd={page.addQuiz} isSubmitting={page.isAdding} assignments={page.teachingAssignments} isLoadingAssignments={page.isLoadingAssignments} getLecturesForAssignment={page.getLecturesForAssignment} />
    <EditQuizModal quiz={page.editTarget} onClose={() => page.setEditTarget(null)} onSave={page.updateQuiz} isLoading={page.isLoadingQuiz} isSubmitting={page.isUpdating} assignments={page.teachingAssignments} isLoadingAssignments={page.isLoadingAssignments} getLecturesForAssignment={page.getLecturesForAssignment} />
    <ConfirmDialog open={!!page.deleteTarget} title="تأكيد الحذف" description={<>هل أنت متأكد من حذف الاختبار <span className="font-semibold text-foreground">{page.deleteTarget?.title?.ar}</span>؟ لا يمكن التراجع عن هذا الإجراء.</>} confirmLabel="حذف" variant="destructive" onConfirm={page.deleteQuiz} onCancel={page.cancelDelete} isLoading={page.isDeleting} />
  </div>;
}
