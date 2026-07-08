import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import { useSubjects } from "./useSubjects";
import SubjectsTable from "@/features/subjects/components/SubjectsTable";
import SubjectsFilters from "@/features/subjects/components/SubjectsFilters";
import AddSubjectModal from "@/features/subjects/components/AddSubjectModal";
import EditSubjectModal from "@/features/subjects/components/EditSubjectModal";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function SubjectsPage() {
  const {
    subjects,
    totalCount,
    isLoading,
    search,
    setSearch,
    stage,
    setStage,
    status,
    setStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addSubject,
    editTarget,
    setEditTarget,
    updateSubject,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteSubject,
  } = useSubjects();

  return (
    <div className="space-y-4">
      <PageHeader
        title="المواد الدراسية"
        count={totalCount}
        actionLabel="إضافة مادة"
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
          onEdit={setEditTarget}
          onDelete={confirmDelete}
        />
      </DataPanel>

      <AddSubjectModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addSubject}
      />

      <EditSubjectModal
        subject={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={updateSubject}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف المادة <span className="font-semibold text-foreground">{deleteTarget?.name}</span>؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={deleteSubject}
        onCancel={cancelDelete}
      />
    </div>
  );
}
