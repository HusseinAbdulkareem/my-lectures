import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import { useAttempts } from "./useAttempts";
import AttemptsFilters from "@/features/attempts/components/AttemptsFilters";
import AttemptsTable from "@/features/attempts/components/AttemptsTable";
import AttemptDetailsModal from "@/features/attempts/components/AttemptDetailsModal";

export default function AttemptsPage() {
  const page = useAttempts();

  if (page.isError) return <Error message={page.error?.message} onRetry={page.refetch} />;

  return (
    <div className="space-y-4">
      <PageHeader title="المحاولات" count={page.totalCount} />

      <DataPanel
        toolbar={
          <DataToolbar showSearch={false}>
            <AttemptsFilters
              quizzes={page.quizzes}
              quiz={page.quiz}
              onQuizChange={page.setQuiz}
              students={page.students}
              student={page.student}
              onStudentChange={page.setStudent}
              result={page.result}
              onResultChange={page.setResult}
              canManage={page.canManage}
            />
          </DataToolbar>
        }
        pagination={<DataPagination page={page.page} totalPages={page.totalPages} onPageChange={page.setPage} />}
      >
        <AttemptsTable
          attempts={page.attempts}
          isLoading={page.isLoading}
          sort={page.sort}
          onSort={page.setSortField}
          onDetails={page.setDetailTarget}
        />
      </DataPanel>

      <AttemptDetailsModal attempt={page.detailTarget} isLoading={page.isLoadingDetails} onClose={() => page.setDetailTarget(null)} />
    </div>
  );
}
