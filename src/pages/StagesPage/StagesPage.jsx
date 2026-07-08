import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import { useStages } from "./useStages";
import StagesTable from "@/features/stages/components/StagesTable";
import StagesFilters from "@/features/stages/components/StagesFilters";
import AddStageModal from "@/features/stages/components/AddStageModal";
import EditStageModal from "@/features/stages/components/EditStageModal";
import DeleteStageModal from "@/features/stages/components/DeleteStageModal";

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

      <DataToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="ابحث باسم المرحلة..."
      >
        <StagesFilters status={status} onStatusChange={setStatus} />
      </DataToolbar>

      <StagesTable
        stages={stages}
        isLoading={isLoading}
        onEdit={setEditTarget}
        onDelete={confirmDelete}
      />

      <DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />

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

      <DeleteStageModal
        stage={deleteTarget}
        onConfirm={deleteStage}
        onCancel={cancelDelete}
      />
    </div>
  );
}
