import { useState } from "react";

export function useSettings() {
  const [activeTab, setActiveTab] = useState("profile");
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const openConfirm = (config) => setConfirmDialog(config);
  const closeConfirm = () => setConfirmDialog(null);

  return {
    activeTab,
    setActiveTab,
    confirmDialog,
    openConfirm,
    closeConfirm,
    previewOpen,
    setPreviewOpen,
  };
}
