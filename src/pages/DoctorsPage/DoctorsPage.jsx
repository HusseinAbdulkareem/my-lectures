import { UserPlus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import { useDoctors } from "./useDoctors";
import DoctorsTable from "@/features/doctors/components/DoctorsTable";
import DoctorsFilters from "@/features/doctors/components/DoctorsFilters";
import AddDoctorModal from "@/features/doctors/components/AddDoctorModal";
import EditDoctorModal from "@/features/doctors/components/EditDoctorModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";

export default function DoctorsPage() {
  const {
    doctors,
    totalCount,
    isLoading,
    isError,
    error,
    refetch,
    search,
    setSearch,
    subject,
    setSubject,
    status,
    setStatus,
    sort,
    setSortField,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addDoctor,
    isAdding,
    editTarget,
    setEditTarget,
    updateDoctor,
    isUpdating,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteDoctor,
    isDeleting,
    toggleActive,
    toggleVisible,
  } = useDoctors();

  const { can } = usePermissions();
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);

  if (isError) {
    return <Error message={error?.message} onRetry={refetch} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="المدرسون"
        count={totalCount}
        actionLabel={canManage ? "إضافة مدرس" : undefined}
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
            <DoctorsFilters
              subject={subject}
              onSubjectChange={setSubject}
              status={status}
              onStatusChange={setStatus}
            />
          </DataToolbar>
        }
        pagination={<DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />}
      >
        <DoctorsTable
          doctors={doctors}
          isLoading={isLoading}
          sort={sort}
          onSort={setSortField}
          onEdit={setEditTarget}
          onDelete={confirmDelete}
          onToggleActive={toggleActive}
          onToggleVisible={toggleVisible}
        />
      </DataPanel>

      <AddDoctorModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addDoctor}
        isSubmitting={isAdding}
      />

      <EditDoctorModal
        doctor={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={updateDoctor}
        isSubmitting={isUpdating}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف المدرس{" "}
            <span className="font-semibold text-foreground">{deleteTarget?.name?.ar}</span>؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={deleteDoctor}
        onCancel={cancelDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}
