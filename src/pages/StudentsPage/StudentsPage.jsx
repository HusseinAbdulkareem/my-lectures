import { UserPlus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import { useStudents } from "./useStudents";
import StudentsTable from "@/features/students/components/StudentsTable";
import StudentsFilters from "@/features/students/components/StudentsFilters";
import AddStudentModal from "@/features/students/components/AddStudentModal";
import EditStudentModal from "@/features/students/components/EditStudentModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";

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
    status,
    setStatus,
    sort,
    setSortField,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addStudent,
    isAdding,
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

  const { can } = usePermissions();
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);

  if (isError) {
    return <Error message={error?.message} onRetry={refetch} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="الطلاب"
        count={totalCount}
        actionLabel={canManage ? "إضافة طالب" : undefined}
        actionIcon={UserPlus}
        onAction={() => setShowAddModal(true)}
      />

      <DataPanel
        toolbar={
          <DataToolbar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="ابحث بالاسم..."
          >
            <StudentsFilters
              stage={stage}
              onStageChange={setStage}
              status={status}
              onStatusChange={setStatus}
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
          onEdit={setEditTarget}
          onDelete={confirmDelete}
          onToggleActive={toggleActive}
          onToggleVisible={toggleVisible}
        />
      </DataPanel>

      <AddStudentModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addStudent}
        isSubmitting={isAdding}
      />

      <EditStudentModal
        student={editTarget}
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
