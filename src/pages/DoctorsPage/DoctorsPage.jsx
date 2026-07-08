import { UserPlus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import { useDoctors } from "./useDoctors";
import DoctorsTable from "@/features/doctors/components/DoctorsTable";
import DoctorsFilters from "@/features/doctors/components/DoctorsFilters";
import AddDoctorModal from "@/features/doctors/components/AddDoctorModal";
import EditDoctorModal from "@/features/doctors/components/EditDoctorModal";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function DoctorsPage() {
  const {
    doctors,
    totalCount,
    isLoading,
    search,
    setSearch,
    specialization,
    setSpecialization,
    status,
    setStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addDoctor,
    editTarget,
    setEditTarget,
    updateDoctor,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteDoctor,
  } = useDoctors();

  return (
    <div className="space-y-4">
      <PageHeader
        title="المدرسون"
        count={totalCount}
        actionLabel="إضافة مدرس"
        actionIcon={UserPlus}
        onAction={() => setShowAddModal(true)}
      />

      <DataPanel
        toolbar={
          <DataToolbar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="ابحث بالاسم أو البريد..."
          >
            <DoctorsFilters
              specialization={specialization}
              onSpecializationChange={setSpecialization}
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
          onEdit={setEditTarget}
          onDelete={confirmDelete}
        />
      </DataPanel>

      <AddDoctorModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addDoctor}
      />

      <EditDoctorModal
        doctor={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={updateDoctor}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف المدرس <span className="font-semibold text-foreground">{deleteTarget?.name}</span>؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={deleteDoctor}
        onCancel={cancelDelete}
      />
    </div>
  );
}
