import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import { useLectures } from "./useLectures";
import LecturesTable from "@/features/lectures/components/LecturesTable";
import LecturesFilters from "@/features/lectures/components/LecturesFilters";
import AddLectureModal from "@/features/lectures/components/AddLectureModal";
import EditLectureModal from "@/features/lectures/components/EditLectureModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import PreviewLectureModal from "@/features/lectures/components/PreviewLectureModal";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";

export default function LecturesPage() {
  const {
    lectures,
    totalCount,
    isLoading,
    isError,
    error,
    refetch,
    search,
    setSearch,
    stage,
    setStage,
    subject,
    setSubject,
    doctor,
    setDoctor,
    published,
    setPublished,
    visible,
    setVisible,
    status,
    setStatus,
    sort,
    setSortField,
    page,
    totalPages,
    setPage,
    stages,
    subjects,
    doctors,
    showAddModal,
    setShowAddModal,
    addLecture,
    isAdding,
    editTarget,
    isLoadingLecture,
    setEditTarget,
    updateLecture,
    isUpdating,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteLecture,
    isDeleting,
    previewTarget,
    setPreviewTarget,
    togglePublished,
    toggleVisible,
    toggleActive,
    getFiles,
    uploadFiles,
    removeFile,
    previewFile,
    uploadState,
  } = useLectures();

  const { can } = usePermissions();
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);

  if (isError) return <Error message={error?.message} onRetry={refetch} />;

  return (
    <div className="space-y-4">
      <PageHeader
        title="المحاضرات"
        count={totalCount}
        actionLabel={canManage ? "إضافة محاضرة" : undefined}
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
              stages={stages}
              subjects={subjects}
              doctors={doctors}
              stage={stage}
              onStageChange={setStage}
              subject={subject}
              onSubjectChange={setSubject}
              doctor={doctor}
              onDoctorChange={setDoctor}
              published={published}
              onPublishedChange={setPublished}
              visible={visible}
              onVisibleChange={setVisible}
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
          sort={sort}
          onSort={setSortField}
          onEdit={setEditTarget}
          onDelete={confirmDelete}
          onPreview={setPreviewTarget}
          onTogglePublished={togglePublished}
          onToggleVisible={toggleVisible}
          onToggleActive={toggleActive}
          canManage={canManage}
        />
      </DataPanel>

      <AddLectureModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addLecture}
        isSubmitting={isAdding}
        stages={stages}
        subjects={subjects}
        doctors={doctors}
        getFiles={getFiles}
        onUpload={uploadFiles}
        onRemove={removeFile}
        onPreview={previewFile}
        uploadState={uploadState}
      />

      <EditLectureModal
        lecture={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={updateLecture}
        isLoadingLecture={isLoadingLecture}
        isSubmitting={isUpdating}
        stages={stages}
        subjects={subjects}
        doctors={doctors}
        getFiles={getFiles}
        onUpload={uploadFiles}
        onRemove={removeFile}
        onPreview={previewFile}
        uploadState={uploadState}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="تأكيد الحذف"
        description={
          <>
            هل أنت متأكد من حذف المحاضرة <span className="font-semibold text-foreground">{deleteTarget?.title?.ar}</span>؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        confirmLabel="حذف"
        variant="destructive"
        onConfirm={deleteLecture}
        onCancel={cancelDelete}
        isLoading={isDeleting}
      />

      <PreviewLectureModal lecture={previewTarget} onClose={() => setPreviewTarget(null)} onPreviewFile={previewFile} />
    </div>
  );
}
