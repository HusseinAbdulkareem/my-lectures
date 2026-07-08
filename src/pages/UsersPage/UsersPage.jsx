import { UserPlus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import { useUsers } from "./useUsers";
import UsersTable from "@/features/users/components/UsersTable";
import UsersFilters from "@/features/users/components/UsersFilters";
import AddUserModal from "@/features/users/components/AddUserModal";
import EditUserModal from "@/features/users/components/EditUserModal";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function UsersPage() {
  const {
    users,
    totalCount,
    isLoading,
    search,
    setSearch,
    role,
    setRole,
    status,
    setStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addUser,
    editTarget,
    setEditTarget,
    updateUser,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteUser,
  } = useUsers();

  return (
    <div className="space-y-4">
      <PageHeader
        title="المستخدمون"
        count={totalCount}
        actionLabel="إضافة مستخدم"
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
            <UsersFilters
              role={role}
              onRoleChange={setRole}
              status={status}
              onStatusChange={setStatus}
            />
          </DataToolbar>
        }
        pagination={<DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />}
      >
        <UsersTable
          users={users}
          isLoading={isLoading}
          onEdit={setEditTarget}
          onDelete={confirmDelete}
        />
      </DataPanel>

      <AddUserModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addUser}
      />

      <EditUserModal
        user={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={updateUser}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف <span className="font-semibold text-foreground">{deleteTarget?.name}</span>؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={deleteUser}
        onCancel={cancelDelete}
      />
    </div>
  );
}
