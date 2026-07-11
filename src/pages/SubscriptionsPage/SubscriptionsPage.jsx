import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import ConfirmDialog from "@/components/ConfirmDialog";
import SubscriptionsTable from "@/features/subscriptions/components/SubscriptionsTable";
import SubscriptionsFilters from "@/features/subscriptions/components/SubscriptionsFilters";
import AddSubscriptionModal from "@/features/subscriptions/components/AddSubscriptionModal";
import EditSubscriptionModal from "@/features/subscriptions/components/EditSubscriptionModal";
import SubscriptionDetailsModal from "@/features/subscriptions/components/SubscriptionDetailsModal";
import { useSubscriptions } from "./useSubscriptions";

export default function SubscriptionsPage() {
  const page = useSubscriptions();
  if (page.isError) return <Error message={page.error?.message} onRetry={page.refetch} />;
  return <div className="space-y-4">
    <PageHeader title="الاشتراكات" count={page.totalCount} actionLabel={page.canManage ? "إضافة اشتراك" : undefined} actionIcon={Plus} onAction={() => page.setShowAddModal(true)} />
    <DataPanel toolbar={<DataToolbar searchValue={page.search} onSearchChange={page.setSearch} searchPlaceholder="ابحث باسم الاشتراك..."><SubscriptionsFilters recommended={page.recommended} onRecommendedChange={page.setRecommended} visible={page.visible} onVisibleChange={page.setVisible} status={page.status} onStatusChange={page.setStatus} /></DataToolbar>} pagination={<DataPagination page={page.page} totalPages={page.totalPages} onPageChange={page.setPage} />}>
      <SubscriptionsTable subscriptions={page.subscriptions} isLoading={page.isLoading} sort={page.sort} onSort={page.setSortField} onDetails={page.setDetailTarget} onEdit={page.setEditTarget} onDelete={page.confirmDelete} onToggleVisible={page.toggleVisible} onToggleActive={page.toggleActive} canManage={page.canManage} />
    </DataPanel>
    <AddSubscriptionModal open={page.showAddModal} onClose={() => page.setShowAddModal(false)} onAdd={page.addSubscription} isSubmitting={page.isAdding} onUploadImage={page.uploadImage} getImageLabel={page.getImageLabel} isUploadingImage={page.isUploadingImage} />
    <EditSubscriptionModal subscription={page.editTarget} onClose={() => page.setEditTarget(null)} onSave={page.updateSubscription} isLoading={page.isLoadingSubscription} isSubmitting={page.isUpdating} onUploadImage={page.uploadImage} getImageLabel={page.getImageLabel} isUploadingImage={page.isUploadingImage} />
    <SubscriptionDetailsModal subscription={page.detailTarget} isLoading={page.isLoadingSubscription} onClose={() => page.setDetailTarget(null)} />
    <ConfirmDialog open={!!page.deleteTarget} title="تأكيد الحذف" description={<>هل أنت متأكد من حذف الاشتراك <span className="font-semibold text-foreground">{page.deleteTarget?.name?.ar}</span>؟</>} confirmLabel="حذف" variant="destructive" onConfirm={page.deleteSubscription} onCancel={page.cancelDelete} isLoading={page.isDeleting} />
  </div>;
}
