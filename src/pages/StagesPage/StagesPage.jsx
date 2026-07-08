import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import { useStages } from "./useStages";
import StagesTable from "@/features/stages/components/StagesTable";
import StagesFilters from "@/features/stages/components/StagesFilters";
import AddStageModal from "@/features/stages/components/AddStageModal";
import EditStageModal from "@/features/stages/components/EditStageModal";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function StagesPage() {
  const {
    stages,
    totalCount,
    isLoading,
    search,
    setSearch,
    status,
    setStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addStage,
    editTarget,
    setEditTarget,
    updateStage,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteStage,
  } = useStages();

  return (
    <div className="space-y-4">
      <PageHeader
        title="المراحل الدراسية"
        count={totalCount}
        actionLabel="إضافة مرحلة"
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
          onEdit={setEditTarget}
          onDelete={confirmDelete}
        />
      </DataPanel>

      <AddStageModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addStage}
      />

      <EditStageModal
        stage={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={updateStage}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف المرحلة <span className="font-semibold text-foreground">{deleteTarget?.name}</span>؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={deleteStage}
        onCancel={cancelDelete}
      />
    </div>
  );
}
