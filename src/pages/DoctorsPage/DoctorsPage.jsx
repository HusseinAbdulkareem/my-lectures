import { UserPlus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import ConfirmDialog from "@/components/ConfirmDialog";
import DoctorsTable from "@/features/doctors/components/DoctorsTable";
import DoctorsFilters from "@/features/doctors/components/DoctorsFilters";
import AddDoctorModal from "@/features/doctors/components/AddDoctorModal";
import EditDoctorModal from "@/features/doctors/components/EditDoctorModal";
import DoctorDetailsDialog from "@/features/doctors/components/DoctorDetailsDialog";
import { useStageOptions } from "@/hooks/useStageOptions";
import { useSubjectOptions } from "@/hooks/useSubjectOptions";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";
import { getDoctorDisplayName } from "./schema";
import { useDoctors } from "./useDoctors";

export default function DoctorsPage() {
  const page = useDoctors();
  const { stages, isLoading: isLoadingStages } = useStageOptions();
  const { subjects, isLoading: isLoadingSubjects } = useSubjectOptions();
  const { can } = usePermissions();
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);
  const isLoadingOptions = isLoadingStages || isLoadingSubjects;

  if (page.isError) {
    return <Error message={page.error?.message} onRetry={page.refetch} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="المدرسون"
        count={page.totalCount}
        actionLabel={canManage ? "إضافة مدرس" : undefined}
        actionIcon={UserPlus}
        onAction={() => page.setShowAddModal(true)}
      />

      <DataPanel
        toolbar={
          <DataToolbar
            searchValue={page.search}
            onSearchChange={page.setSearch}
            searchPlaceholder="ابحث باسم المدرس..."
          >
            <DoctorsFilters
              stages={stages}
              subjects={subjects}
              stage={page.stage}
              onStageChange={page.setStage}
              subject={page.subject}
              onSubjectChange={page.setSubject}
              status={page.status}
              onStatusChange={page.setStatus}
            />
          </DataToolbar>
        }
        pagination={
          <DataPagination
            page={page.page}
            totalPages={page.totalPages}
            onPageChange={page.setPage}
          />
        }
      >
        <DoctorsTable
          doctors={page.doctors}
          isLoading={page.isLoading}
          sort={page.sort}
          onSort={page.setSortField}
          onView={page.setViewTarget}
          onEdit={page.setEditTarget}
          onDelete={page.confirmDelete}
          onToggleActive={page.toggleActive}
          canManage={canManage}
        />
      </DataPanel>

      <AddDoctorModal
        open={page.showAddModal}
        onClose={() => page.setShowAddModal(false)}
        onAdd={page.addDoctor}
        isSubmitting={page.isAdding}
        stages={stages}
        subjects={subjects}
        isLoadingOptions={isLoadingOptions}
      />

      <EditDoctorModal
        open={Boolean(page.editTarget)}
        doctor={page.editDoctor}
        onClose={() => page.setEditTarget(null)}
        onSave={page.updateDoctor}
        isLoading={page.isLoadingEditDoctor}
        isSubmitting={page.isUpdating}
        stages={stages}
        subjects={subjects}
        isLoadingOptions={isLoadingOptions}
      />

      <DoctorDetailsDialog
        open={Boolean(page.viewTarget)}
        doctor={page.viewDoctor}
        isLoading={page.isLoadingViewDoctor}
        onClose={() => page.setViewTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(page.deleteTarget)}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف المدرس{" "}
            <span className="font-semibold text-foreground">
              {getDoctorDisplayName(page.deleteTarget)}
            </span>
            ؟ لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={page.deleteDoctor}
        onCancel={page.cancelDelete}
        isLoading={page.isDeleting}
      />
    </div>
  );
}
