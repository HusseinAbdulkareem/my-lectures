import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import { useSubscriptions } from "./useSubscriptions";
import SubscriptionsTable from "@/features/subscriptions/components/SubscriptionsTable";
import SubscriptionsFilters from "@/features/subscriptions/components/SubscriptionsFilters";
import AddSubscriptionModal from "@/features/subscriptions/components/AddSubscriptionModal";
import EditSubscriptionModal from "@/features/subscriptions/components/EditSubscriptionModal";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function SubscriptionsPage() {
  const {
    subscriptions,
    totalCount,
    isLoading,
    search,
    setSearch,
    plan,
    setPlan,
    status,
    setStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addSubscription,
    editTarget,
    setEditTarget,
    updateSubscription,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteSubscription,
  } = useSubscriptions();

  return (
    <div className="space-y-4">
      <PageHeader
        title="الاشتراكات"
        count={totalCount}
        actionLabel="إضافة اشتراك"
        actionIcon={Plus}
        onAction={() => setShowAddModal(true)}
      />

      <DataPanel
        toolbar={
          <DataToolbar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="ابحث باسم الطالب..."
          >
            <SubscriptionsFilters
              plan={plan}
              onPlanChange={setPlan}
              status={status}
              onStatusChange={setStatus}
            />
          </DataToolbar>
        }
        pagination={<DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />}
      >
        <SubscriptionsTable
          subscriptions={subscriptions}
          isLoading={isLoading}
          onEdit={setEditTarget}
          onDelete={confirmDelete}
        />
      </DataPanel>

      <AddSubscriptionModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addSubscription}
      />

      <EditSubscriptionModal
        subscription={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={updateSubscription}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف اشتراك <span className="font-semibold text-foreground">{deleteTarget?.studentName}</span>؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={deleteSubscription}
        onCancel={cancelDelete}
      />
    </div>
  );
}
