"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import { Modal } from "@/components/Modal";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="text-sm leading-relaxed text-[#cfc0ad]">{message}</p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-white/15 bg-[#1a140f] px-6 py-3 text-sm font-semibold text-[#faf6f0] transition-colors hover:border-amber-400/50 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-500/50 bg-rose-500/20 px-6 py-3 text-sm font-bold text-rose-100 transition-colors hover:bg-rose-500/35 cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
          <span>{confirmLabel}</span>
        </button>
      </div>
    </Modal>
  );
}
