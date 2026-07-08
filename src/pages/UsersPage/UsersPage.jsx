import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import { useUsers } from "./useUsers";
import UsersTable from "@/features/users/components/UsersTable";
import AddUserModal from "@/features/users/components/AddUserModal";
import DeleteUserModal from "@/features/users/components/DeleteUserModal";

export default function UsersPage() {
  const {
    users,
    showAddModal,
    setShowAddModal,
    addUser,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteUser,
  } = useUsers();

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">المستخدمون</h1>
          <p className="text-sm text-muted-foreground mt-1">
            إجمالي: {users.length}
          </p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <UserPlus className="h-4 w-4 ml-2" />
          إضافة مستخدم
        </Button>
      </div>

      {/*    البيانات + callback للحذف */}
      <UsersTable users={users} onDelete={confirmDelete} />

      {/* مودال الإضافة */}
      <AddUserModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addUser}
      />

      {/* مودال  الحذف */}
      <DeleteUserModal
        user={deleteTarget}
        onConfirm={deleteUser}
        onCancel={cancelDelete}
      />
    </div>
  );
}
