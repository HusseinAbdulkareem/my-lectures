import { UserPlus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import { useUsers } from "./useUsers";
import UsersTable from "@/features/users/components/UsersTable";
import UsersFilters from "@/features/users/components/UsersFilters";
import AddUserModal from "@/features/users/components/AddUserModal";
import EditUserModal from "@/features/users/components/EditUserModal";
import DeleteUserModal from "@/features/users/components/DeleteUserModal";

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

      <UsersTable
        users={users}
        isLoading={isLoading}
        onEdit={setEditTarget}
        onDelete={confirmDelete}
      />

      <DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />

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

      <DeleteUserModal
        user={deleteTarget}
        onConfirm={deleteUser}
        onCancel={cancelDelete}
      />
    </div>
  );
}
