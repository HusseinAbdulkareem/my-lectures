import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import { useSubscriptions } from "./useSubscriptions";
import SubscriptionsTable from "@/features/subscriptions/components/SubscriptionsTable";
import SubscriptionsFilters from "@/features/subscriptions/components/SubscriptionsFilters";
import AddSubscriptionModal from "@/features/subscriptions/components/AddSubscriptionModal";
import EditSubscriptionModal from "@/features/subscriptions/components/EditSubscriptionModal";
import DeleteSubscriptionModal from "@/features/subscriptions/components/DeleteSubscriptionModal";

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

      <SubscriptionsTable
        subscriptions={subscriptions}
        isLoading={isLoading}
        onEdit={setEditTarget}
        onDelete={confirmDelete}
      />

      <DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />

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

      <DeleteSubscriptionModal
        subscription={deleteTarget}
        onConfirm={deleteSubscription}
        onCancel={cancelDelete}
      />
    </div>
  );
}
