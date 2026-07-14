import { UserPlus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import ConfirmDialog from "@/components/ConfirmDialog";
import AdministrativeAccountsFilters from "@/features/administrativeAccounts/components/AdministrativeAccountsFilters";
import AdministrativeAccountsTable from "@/features/administrativeAccounts/components/AdministrativeAccountsTable";
import AdministrativeAccountDetailsDialog from "@/features/administrativeAccounts/components/AdministrativeAccountDetailsDialog";
import AddAdministrativeAccountModal from "@/features/administrativeAccounts/components/AddAdministrativeAccountModal";
import EditAdministrativeAccountModal from "@/features/administrativeAccounts/components/EditAdministrativeAccountModal";
import { useStageOptions } from "@/hooks/useStageOptions";
import { useSubjectOptions } from "@/hooks/useSubjectOptions";
import { getAdministrativeAccountName } from "./schema";
import { useAdministrativeAccounts } from "./useAdministrativeAccounts";

export default function AdministrativeAccountsPage() {
  const page = useAdministrativeAccounts();
  const { stages, isLoading: isLoadingStages } = useStageOptions();
  const { subjects, isLoading: isLoadingSubjects } = useSubjectOptions();
  const isLoadingOptions = isLoadingStages || isLoadingSubjects;

  if (page.isError) {
    return <Error message={page.error?.message} onRetry={page.refetch} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="الحسابات الإدارية"
        count={page.totalCount}
        actionLabel="إضافة حساب"
        actionIcon={UserPlus}
        onAction={() => page.setShowAddModal(true)}
      />

      <DataPanel
        toolbar={
          <DataToolbar
            searchValue={page.search}
            onSearchChange={page.setSearch}
            searchPlaceholder="ابحث بالاسم أو البريد الإلكتروني..."
          >
            <AdministrativeAccountsFilters
              role={page.role}
              onRoleChange={page.setRole}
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
        <AdministrativeAccountsTable
          accounts={page.accounts}
          isLoading={page.isLoading}
          sort={page.sort}
          onSort={page.setSortField}
          onView={page.setDetailTarget}
          onEdit={page.setEditTarget}
          onDelete={page.confirmDelete}
          onToggleActive={page.toggleActive}
        />
      </DataPanel>

      <AddAdministrativeAccountModal
        open={page.showAddModal}
        onClose={() => page.setShowAddModal(false)}
        onAdd={page.addAccount}
        isSubmitting={page.isAdding}
        stages={stages}
        subjects={subjects}
        isLoadingOptions={isLoadingOptions}
      />

      <EditAdministrativeAccountModal
        open={Boolean(page.editTarget)}
        account={page.editAccount}
        onClose={() => page.setEditTarget(null)}
        onSave={page.updateAccount}
        isLoading={page.isLoadingEditAccount}
        isSubmitting={page.isUpdating}
        stages={stages}
        subjects={subjects}
        isLoadingOptions={isLoadingOptions}
      />

      <AdministrativeAccountDetailsDialog
        open={Boolean(page.detailTarget)}
        account={page.detailAccount}
        isLoading={page.isLoadingDetailAccount}
        onClose={() => page.setDetailTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(page.deleteTarget)}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف الحساب الإداري{" "}
            <span className="font-semibold text-foreground">
              {getAdministrativeAccountName(page.deleteTarget)}
            </span>
            ؟ لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={page.deleteAccount}
        onCancel={page.cancelDelete}
        isLoading={page.isDeleting}
      />
    </div>
  );
}
