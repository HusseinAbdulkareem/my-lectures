import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import ConfirmDialog from "@/components/ConfirmDialog";
import NotificationsTable from "@/features/notifications/components/NotificationsTable";
import NotificationsFilters from "@/features/notifications/components/NotificationsFilters";
import AddNotificationModal from "@/features/notifications/components/AddNotificationModal";
import EditNotificationModal from "@/features/notifications/components/EditNotificationModal";
import NotificationDetailsModal from "@/features/notifications/components/NotificationDetailsModal";
import { useNotifications } from "./useNotifications";

export default function NotificationsPage() {
  const page = useNotifications();
  if (page.isError) return <Error message={page.error?.message} onRetry={page.refetch} />;
  return <div className="space-y-4">
    <PageHeader title="الإشعارات" count={page.totalCount} actionLabel={page.canManage ? "إضافة إشعار" : undefined} actionIcon={Plus} onAction={() => page.setShowAddModal(true)} />
    <DataPanel toolbar={<DataToolbar searchValue={page.search} onSearchChange={page.setSearch} searchPlaceholder="ابحث بعنوان الإشعار..."><NotificationsFilters type={page.type} onTypeChange={page.setType} audience={page.audience} onAudienceChange={page.setAudience} published={page.published} onPublishedChange={page.setPublished} visible={page.visible} onVisibleChange={page.setVisible} status={page.status} onStatusChange={page.setStatus} /></DataToolbar>} pagination={<DataPagination page={page.page} totalPages={page.totalPages} onPageChange={page.setPage} />}>
      <NotificationsTable notifications={page.notifications} isLoading={page.isLoading} sort={page.sort} onSort={page.setSortField} onDetails={page.setDetailTarget} onEdit={page.setEditTarget} onDelete={page.confirmDelete} onTogglePublished={page.togglePublished} onToggleVisible={page.toggleVisible} onToggleActive={page.toggleActive} canManage={page.canManage} audienceLabels={page.audienceLabels} />
    </DataPanel>
    <AddNotificationModal open={page.showAddModal} onClose={() => page.setShowAddModal(false)} onAdd={page.addNotification} isSubmitting={page.isAdding} stages={page.stages} subscriptions={page.subscriptions} users={page.users} onUploadImage={page.uploadImage} getImageLabel={page.getImageLabel} isUploadingImage={page.isUploadingImage} />
    <EditNotificationModal notification={page.editTarget} onClose={() => page.setEditTarget(null)} onSave={page.updateNotification} isLoading={page.isLoadingNotification} isSubmitting={page.isUpdating} stages={page.stages} subscriptions={page.subscriptions} users={page.users} onUploadImage={page.uploadImage} getImageLabel={page.getImageLabel} isUploadingImage={page.isUploadingImage} />
    <NotificationDetailsModal notification={page.detailTarget} isLoading={page.isLoadingNotification} onClose={() => page.setDetailTarget(null)} audienceLabel={page.audienceLabels[page.detailTarget?.targetAudience?.type] || "-"} />
    <ConfirmDialog open={!!page.deleteTarget} title="تأكيد الحذف" description={<>هل أنت متأكد من حذف الإشعار <span className="font-semibold text-foreground">{page.deleteTarget?.title?.ar}</span>؟</>} confirmLabel="حذف" variant="destructive" onConfirm={page.deleteNotification} onCancel={page.cancelDelete} isLoading={page.isDeleting} />
  </div>;
}
