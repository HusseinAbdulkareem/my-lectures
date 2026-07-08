import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import { useNotifications } from "./useNotifications";
import NotificationsTable from "@/features/notifications/components/NotificationsTable";
import NotificationsFilters from "@/features/notifications/components/NotificationsFilters";
import AddNotificationModal from "@/features/notifications/components/AddNotificationModal";
import EditNotificationModal from "@/features/notifications/components/EditNotificationModal";
import DeleteNotificationModal from "@/features/notifications/components/DeleteNotificationModal";

export default function NotificationsPage() {
  const {
    notifications,
    totalCount,
    isLoading,
    search,
    setSearch,
    audience,
    setAudience,
    status,
    setStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addNotification,
    editTarget,
    setEditTarget,
    updateNotification,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteNotification,
  } = useNotifications();

  return (
    <div className="space-y-4">
      <PageHeader
        title="الإشعارات"
        count={totalCount}
        actionLabel="إضافة إشعار"
        actionIcon={Plus}
        onAction={() => setShowAddModal(true)}
      />

      <DataToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="ابحث بعنوان الإشعار..."
      >
        <NotificationsFilters
          audience={audience}
          onAudienceChange={setAudience}
          status={status}
          onStatusChange={setStatus}
        />
      </DataToolbar>

      <NotificationsTable
        notifications={notifications}
        isLoading={isLoading}
        onEdit={setEditTarget}
        onDelete={confirmDelete}
      />

      <DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <AddNotificationModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addNotification}
      />

      <EditNotificationModal
        notification={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={updateNotification}
      />

      <DeleteNotificationModal
        notification={deleteTarget}
        onConfirm={deleteNotification}
        onCancel={cancelDelete}
      />
    </div>
  );
}
