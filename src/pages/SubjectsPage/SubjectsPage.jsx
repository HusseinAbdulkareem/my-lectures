import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import { useSubjects } from "./useSubjects";
import SubjectsTable from "@/features/subjects/components/SubjectsTable";
import SubjectsFilters from "@/features/subjects/components/SubjectsFilters";
import AddSubjectModal from "@/features/subjects/components/AddSubjectModal";
import EditSubjectModal from "@/features/subjects/components/EditSubjectModal";
import DeleteSubjectModal from "@/features/subjects/components/DeleteSubjectModal";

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

      <SubjectsTable
        subjects={subjects}
        isLoading={isLoading}
        onEdit={setEditTarget}
        onDelete={confirmDelete}
      />

      <DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />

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

      <DeleteSubjectModal
        subject={deleteTarget}
        onConfirm={deleteSubject}
        onCancel={cancelDelete}
      />
    </div>
  );
}
