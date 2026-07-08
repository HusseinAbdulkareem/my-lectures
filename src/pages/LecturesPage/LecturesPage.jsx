import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import { useLectures } from "./useLectures";
import LecturesTable from "@/features/lectures/components/LecturesTable";
import LecturesFilters from "@/features/lectures/components/LecturesFilters";
import AddLectureModal from "@/features/lectures/components/AddLectureModal";
import EditLectureModal from "@/features/lectures/components/EditLectureModal";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function LecturesPage() {
  const {
    lectures,
    totalCount,
    isLoading,
    search,
    setSearch,
    subject,
    setSubject,
    status,
    setStatus,
    page,
    totalPages,
    setPage,
    showAddModal,
    setShowAddModal,
    addLecture,
    editTarget,
    setEditTarget,
    updateLecture,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteLecture,
  } = useLectures();

  return (
    <div className="space-y-4">
      <PageHeader
        title="المحاضرات"
        count={totalCount}
        actionLabel="إضافة محاضرة"
        actionIcon={Plus}
        onAction={() => setShowAddModal(true)}
      />

      <DataPanel
        toolbar={
          <DataToolbar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="ابحث بعنوان المحاضرة..."
          >
            <LecturesFilters
              subject={subject}
              onSubjectChange={setSubject}
              status={status}
              onStatusChange={setStatus}
            />
          </DataToolbar>
        }
        pagination={<DataPagination page={page} totalPages={totalPages} onPageChange={setPage} />}
      >
        <LecturesTable
          lectures={lectures}
          isLoading={isLoading}
          onEdit={setEditTarget}
          onDelete={confirmDelete}
        />
      </DataPanel>

      <AddLectureModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addLecture}
      />

      <EditLectureModal
        lecture={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={updateLecture}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف المحاضرة <span className="font-semibold text-foreground">{deleteTarget?.title}</span>؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={deleteLecture}
        onCancel={cancelDelete}
      />
    </div>
  );
}
