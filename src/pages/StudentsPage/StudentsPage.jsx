import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import { useStudents } from "./useStudents";
import StudentsTable from "@/features/students/components/StudentsTable";
import StudentsFilters from "@/features/students/components/StudentsFilters";
import EditStudentModal from "@/features/students/components/EditStudentModal";
import StudentDetailsModal from "@/features/students/components/StudentDetailsModal";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function StudentsPage() {
  const {
    students,
    totalCount,
    isLoading,
    isError,
    error,
    refetch,
    search,
    setSearch,
    stage,
    setStage,
    stages,
    status,
    setStatus,
    visibility,
    setVisibility,
    sort,
    setSortField,
    page,
    totalPages,
    setPage,
    canManage,
    detailTarget,
    setDetailTarget,
    isLoadingDetails,
    studentAttempts,
    attemptsTotalCount,
    isLoadingAttempts,
    editTarget,
    setEditTarget,
    updateStudent,
    isUpdating,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteStudent,
    isDeleting,
    toggleActive,
    toggleVisible,
  } = useStudents();

  if (isError) {
    return <Error message={error?.message} onRetry={refetch} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="الطلاب"
        count={totalCount}
      />

      <DataPanel
        toolbar={
          <DataToolbar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="ابحث بالاسم..."
          >
            <StudentsFilters
              stages={stages}
              stage={stage}
              onStageChange={setStage}
              status={status}
              onStatusChange={setStatus}
              visibility={visibility}
              onVisibilityChange={setVisibility}
            />
          </DataToolbar>
        }
        pagination={<DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />}
      >
        <StudentsTable
          students={students}
          isLoading={isLoading}
          sort={sort}
          onSort={setSortField}
          onDetails={setDetailTarget}
          onEdit={setEditTarget}
          onDelete={confirmDelete}
          onToggleActive={toggleActive}
          onToggleVisible={toggleVisible}
          canManage={canManage}
        />
      </DataPanel>

      <StudentDetailsModal
        student={detailTarget}
        attempts={studentAttempts}
        attemptsTotalCount={attemptsTotalCount}
        isLoading={isLoadingDetails}
        isLoadingAttempts={isLoadingAttempts}
        onClose={() => setDetailTarget(null)}
      />

      <EditStudentModal
        student={editTarget}
        stages={stages}
        onClose={() => setEditTarget(null)}
        onSave={updateStudent}
        isSubmitting={isUpdating}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف الطالب{" "}
            <span className="font-semibold text-foreground">{deleteTarget?.name?.ar}</span>؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={deleteStudent}
        onCancel={cancelDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}
