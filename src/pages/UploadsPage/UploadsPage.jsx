import { Upload } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import DataToolbar from "@/components/DataToolbar";
import DataPagination from "@/components/DataPagination";
import DataPanel from "@/components/DataPanel";
import Error from "@/components/ui-states/Error";
import { useUploads } from "./useUploads";
import UploadsFilters from "@/features/uploads/components/UploadsFilters";
import UploadsTable from "@/features/uploads/components/UploadsTable";
import UploadPreviewModal from "@/features/uploads/components/UploadPreviewModal";
import DeleteUploadDialog from "@/features/uploads/components/DeleteUploadDialog";
import AddUploadModal from "@/features/uploads/components/AddUploadModal";

export default function UploadsPage() {
  const page = useUploads();

  if (page.isError) return <Error message={page.error?.message} onRetry={page.refetch} />;

  return (
    <div className="space-y-4">
      <PageHeader
        title="الملفات المرفوعة"
        count={page.totalCount}
        actionLabel={page.canManage ? "رفع ملف" : undefined}
        actionIcon={Upload}
        onAction={() => page.setShowAddModal(true)}
      />

      {page.isSearching && (
        <p className="text-xs text-muted-foreground">
          يعرض البحث نتائج ضمن أحدث {page.searchWindow} ملف مرفوع فقط.
        </p>
      )}

      <DataPanel
        toolbar={
          <DataToolbar searchValue={page.search} onSearchChange={page.setSearch} searchPlaceholder="ابحث باسم الملف...">
            <UploadsFilters
              category={page.category}
              onCategoryChange={page.setCategory}
              onRefresh={page.refetch}
              isRefreshing={page.isRefreshing}
            />
          </DataToolbar>
        }
        pagination={
          !page.isSearching && (
            <DataPagination page={page.page} totalPages={page.totalPages} onPageChange={page.setPage} />
          )
        }
      >
        <UploadsTable
          uploads={page.uploads}
          isLoading={page.isLoading}
          sort={page.sort}
          onSort={page.setSortField}
          onPreview={page.setPreviewTarget}
          onDelete={page.confirmDelete}
          canManage={page.canManage}
        />
      </DataPanel>

      <UploadPreviewModal upload={page.previewTarget} onClose={() => page.setPreviewTarget(null)} />
      <AddUploadModal
        open={page.showAddModal}
        onClose={() => page.setShowAddModal(false)}
        onUpload={page.addUpload}
        isSubmitting={page.isAdding}
        assignments={page.teachingAssignments}
        isLoadingAssignments={page.isLoadingAssignments}
      />
      <DeleteUploadDialog
        upload={page.deleteTarget}
        isLoading={page.isDeleting}
        onConfirm={page.deleteUpload}
        onCancel={page.cancelDelete}
      />
    </div>
  );
}
