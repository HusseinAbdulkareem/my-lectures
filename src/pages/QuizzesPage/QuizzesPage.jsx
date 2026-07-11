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
import QuestionBuilderModal from "@/features/quizzes/components/QuestionBuilderModal";
import QuestionFormModal from "@/features/quizzes/components/QuestionFormModal";
import AttemptsFilters from "@/features/quizzes/components/AttemptsFilters";
import AttemptsTable from "@/features/quizzes/components/AttemptsTable";
import AttemptDetailsModal from "@/features/quizzes/components/AttemptDetailsModal";
import { useQuizzes } from "./useQuizzes";

export default function QuizzesPage({ initialView }) {
  const page = useQuizzes(initialView);
  if (page.view === "quizzes" && page.isError) return <Error message={page.error?.message} onRetry={page.refetch} />;
  if (page.view === "attempts" && page.isAttemptsError) return <Error message={page.attemptsError?.message} onRetry={page.refetchAttempts} />;

  return <div className="space-y-4">
    <PageHeader title="الاختبارات" count={page.view === "quizzes" ? page.totalCount : page.attemptsTotalCount} actionLabel={page.view === "quizzes" && page.canManage ? "إضافة اختبار" : undefined} actionIcon={Plus} onAction={() => page.setShowAddModal(true)} />
    <Tabs value={page.view} onValueChange={page.setView}>
      <TabsList><TabsTrigger value="quizzes">الاختبارات</TabsTrigger><TabsTrigger value="attempts">المحاولات</TabsTrigger></TabsList>
      <TabsContent value="quizzes"><DataPanel toolbar={<DataToolbar searchValue={page.search} onSearchChange={page.setSearch} searchPlaceholder="ابحث بعنوان الاختبار..."><QuizzesFilters stages={page.stages} subjects={page.subjects} lectures={page.lectures} stage={page.stage} onStageChange={page.setStage} subject={page.subject} onSubjectChange={page.setSubject} lecture={page.lecture} onLectureChange={page.setLecture} published={page.published} onPublishedChange={page.setPublished} visible={page.visible} onVisibleChange={page.setVisible} status={page.status} onStatusChange={page.setStatus} /></DataToolbar>} pagination={<DataPagination page={page.page} totalPages={page.totalPages} onPageChange={page.setPage} />}><QuizzesTable quizzes={page.quizzes} isLoading={page.isLoading} sort={page.sort} onSort={page.setSortField} onEdit={page.setEditTarget} onDelete={page.confirmDelete} onQuestions={page.setQuestionsTarget} onTogglePublished={page.togglePublished} onToggleVisible={page.toggleVisible} onToggleActive={page.toggleActive} canManage={page.canManage} /></DataPanel></TabsContent>
      <TabsContent value="attempts"><DataPanel toolbar={<DataToolbar searchValue={page.attemptSearch} onSearchChange={page.setAttemptSearch} searchPlaceholder="ابحث بالطالب أو الاختبار..."><AttemptsFilters quizzes={page.quizOptions} students={page.students} quiz={page.attemptQuiz} onQuizChange={page.setAttemptQuiz} student={page.attemptStudent} onStudentChange={page.setAttemptStudent} result={page.attemptResult} onResultChange={page.setAttemptResult} canManage={page.canManage} /></DataToolbar>} pagination={<DataPagination page={page.attemptPage} totalPages={page.attemptsTotalPages} onPageChange={page.setAttemptPage} />}><AttemptsTable attempts={page.attempts} isLoading={page.isLoadingAttempts} sort={page.attemptSort} onSort={page.setAttemptSortField} onDetails={page.setAttemptTarget} /></DataPanel></TabsContent>
    </Tabs>

    <AddQuizModal open={page.showAddModal} onClose={() => page.setShowAddModal(false)} onAdd={page.addQuiz} isSubmitting={page.isAdding} stages={page.stages} subjects={page.subjects} lectures={page.lectures} />
    <EditQuizModal quiz={page.editTarget} onClose={() => page.setEditTarget(null)} onSave={page.updateQuiz} isLoading={page.isLoadingQuiz} isSubmitting={page.isUpdating} stages={page.stages} subjects={page.subjects} lectures={page.lectures} />
    <ConfirmDialog open={!!page.deleteTarget} title="تأكيد الحذف" description={<>هل أنت متأكد من حذف الاختبار <span className="font-semibold text-foreground">{page.deleteTarget?.title?.ar}</span>؟ لا يمكن التراجع عن هذا الإجراء.</>} confirmLabel="حذف" variant="destructive" onConfirm={page.deleteQuiz} onCancel={page.cancelDelete} isLoading={page.isDeleting} />

    <QuestionBuilderModal quiz={page.questionsTarget} questions={page.questions} isLoading={page.isLoadingQuestions} onClose={() => page.setQuestionsTarget(null)} onAdd={page.openAddQuestion} onEdit={page.openEditQuestion} onDelete={page.setDeleteQuestionTarget} onMove={page.moveQuestion} canManage={page.canManage} />
    <QuestionFormModal open={page.showQuestionForm} question={page.questionTarget} onClose={page.closeQuestionForm} onSave={page.saveQuestion} isLoading={page.isLoadingQuestion} isSubmitting={page.isSavingQuestion} />
    <ConfirmDialog open={!!page.deleteQuestionTarget} title="حذف السؤال" description="هل أنت متأكد من حذف هذا السؤال؟" confirmLabel="حذف" variant="destructive" onConfirm={page.deleteQuestion} onCancel={() => page.setDeleteQuestionTarget(null)} isLoading={page.isDeletingQuestion} />
    <AttemptDetailsModal attempt={page.attemptTarget} isLoading={page.isLoadingAttempt} onClose={() => page.setAttemptTarget(null)} />
  </div>;
}
