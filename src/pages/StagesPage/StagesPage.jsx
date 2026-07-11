import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import { useStages } from "./useStages";
import StagesTable from "@/features/stages/components/StagesTable";
import StagesFilters from "@/features/stages/components/StagesFilters";
import AddStageModal from "@/features/stages/components/AddStageModal";
import EditStageModal from "@/features/stages/components/EditStageModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";

export default function StagesPage() {
  const {
    stages,
    totalCount,
    isLoading,
    isError,
    error,
    refetch,
    search,
    setSearch,
    status,
    setStatus,
    sort,
    setSortField,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addStage,
    isAdding,
    editTarget,
    setEditTarget,
    updateStage,
    isUpdating,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteStage,
    isDeleting,
    toggleActive,
    toggleVisible,
  } = useStages();

  const { can } = usePermissions();
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);

  if (isError) {
    return <Error message={error?.message} onRetry={refetch} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="المراحل الدراسية"
        count={totalCount}
        actionLabel={canManage ? "إضافة مرحلة" : undefined}
        actionIcon={Plus}
        onAction={() => setShowAddModal(true)}
      />

      <DataPanel
        toolbar={
          <DataToolbar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="ابحث باسم المرحلة..."
          >
            <StagesFilters status={status} onStatusChange={setStatus} />
          </DataToolbar>
        }
        pagination={<DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />}
      >
        <StagesTable
          stages={stages}
          isLoading={isLoading}
          sort={sort}
          onSort={setSortField}
          onEdit={setEditTarget}
          onDelete={confirmDelete}
          onToggleActive={toggleActive}
          onToggleVisible={toggleVisible}
        />
      </DataPanel>

      <AddStageModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addStage}
        isSubmitting={isAdding}
      />

      <EditStageModal
        stage={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={updateStage}
        isSubmitting={isUpdating}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف المرحلة{" "}
            <span className="font-semibold text-foreground">{deleteTarget?.name?.ar}</span>؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={deleteStage}
        onCancel={cancelDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}
