import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import { useSubjects } from "./useSubjects";
import SubjectsTable from "@/features/subjects/components/SubjectsTable";
import SubjectsFilters from "@/features/subjects/components/SubjectsFilters";
import AddSubjectModal from "@/features/subjects/components/AddSubjectModal";
import EditSubjectModal from "@/features/subjects/components/EditSubjectModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";

export default function SubjectsPage() {
  const {
    subjects,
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
    addSubject,
    isAdding,
    editTarget,
    setEditTarget,
    updateSubject,
    isUpdating,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteSubject,
    isDeleting,
    toggleActive,
    toggleVisible,
  } = useSubjects();

  const { can } = usePermissions();
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);

  if (isError) {
    return <Error message={error?.message} onRetry={refetch} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="المواد الدراسية"
        count={totalCount}
        actionLabel={canManage ? "إضافة مادة" : undefined}
        actionIcon={Plus}
        onAction={() => setShowAddModal(true)}
      />

      <DataPanel
        toolbar={
          <DataToolbar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="ابحث باسم المادة..."
          >
            <SubjectsFilters
              stage={stage}
              onStageChange={setStage}
              status={status}
              onStatusChange={setStatus}
            />
          </DataToolbar>
        }
        pagination={<DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />}
      >
        <SubjectsTable
          subjects={subjects}
          isLoading={isLoading}
          sort={sort}
          onSort={setSortField}
          onEdit={setEditTarget}
          onDelete={confirmDelete}
          onToggleActive={toggleActive}
          onToggleVisible={toggleVisible}
        />
      </DataPanel>

      <AddSubjectModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addSubject}
        isSubmitting={isAdding}
      />

      <EditSubjectModal
        subject={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={updateSubject}
        isSubmitting={isUpdating}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف المادة{" "}
            <span className="font-semibold text-foreground">{deleteTarget?.name?.ar}</span>؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={deleteSubject}
        onCancel={cancelDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}
