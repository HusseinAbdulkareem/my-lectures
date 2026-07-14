import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import MyStudentsFilters from "@/features/myStudents/components/MyStudentsFilters";
import MyStudentsTable from "@/features/myStudents/components/MyStudentsTable";
import MyStudentDetailsDialog from "@/features/myStudents/components/MyStudentDetailsDialog";
import { useMyStudents } from "./useMyStudents";

export default function MyStudentsPage() {
  const page = useMyStudents();

  if (page.isError) {
    return <Error message={page.error?.message} onRetry={page.refetch} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader title="طلابي" count={page.totalCount} />

      <DataPanel
        toolbar={
          <DataToolbar
            searchValue={page.search}
            onSearchChange={page.setSearch}
            searchPlaceholder="ابحث باسم الطالب..."
          >
            <MyStudentsFilters
              stages={page.stages}
              stage={page.stage}
              onStageChange={page.setStage}
              status={page.status}
              onStatusChange={page.setStatus}
              visibility={page.visibility}
              onVisibilityChange={page.setVisibility}
            />
          </DataToolbar>
        }
        pagination={
          <DataPagination
            page={page.page}
            totalPages={page.totalPages}
            onPageChange={page.setPage}
          />
        }
      >
        <MyStudentsTable
          students={page.students}
          isLoading={page.isLoading}
          sort={page.sort}
          onSort={page.setSortField}
          onDetails={page.setDetailTarget}
        />
      </DataPanel>

      <MyStudentDetailsDialog
        student={page.detailTarget}
        isLoading={page.isLoadingDetails}
        isError={page.isDetailsError}
        error={page.detailsError}
        onClose={() => page.setDetailTarget(null)}
      />
    </div>
  );
}
