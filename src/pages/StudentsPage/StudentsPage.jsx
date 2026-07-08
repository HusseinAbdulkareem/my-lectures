import { UserPlus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import { useStudents } from "./useStudents";
import StudentsTable from "@/features/students/components/StudentsTable";
import StudentsFilters from "@/features/students/components/StudentsFilters";
import AddStudentModal from "@/features/students/components/AddStudentModal";
import EditStudentModal from "@/features/students/components/EditStudentModal";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function StudentsPage() {
  const {
    students,
    totalCount,
    isLoading,
    search,
    setSearch,
    stage,
    setStage,
    status,
    setStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addStudent,
    editTarget,
    setEditTarget,
    updateStudent,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteStudent,
  } = useStudents();

  return (
    <div className="space-y-4">
      <PageHeader
        title="الطلاب"
        count={totalCount}
        actionLabel="إضافة طالب"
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
            <StudentsFilters
              stage={stage}
              onStageChange={setStage}
              status={status}
              onStatusChange={setStatus}
            />
          </DataToolbar>
        }
        pagination={<DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />}
      >
        <StudentsTable
          students={students}
          isLoading={isLoading}
          onEdit={setEditTarget}
          onDelete={confirmDelete}
        />
      </DataPanel>

      <AddStudentModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addStudent}
      />

      <EditStudentModal
        student={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={updateStudent}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف الطالب <span className="font-semibold text-foreground">{deleteTarget?.name}</span>؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={deleteStudent}
        onCancel={cancelDelete}
      />
    </div>
  );
}
