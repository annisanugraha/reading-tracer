"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { m } from "framer-motion";

export interface ConfirmDialogProps {
  title: string;
  description?: string;
  konfirmasiLabel?: string;
  batalLabel?: string;
  variant?: "danger" | "primary";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * ConfirmDialog — neumorphic dialog dengan animated icon dan pill buttons.
 */
export function ConfirmDialog({
  title,
  description,
  konfirmasiLabel = "Hapus",
  batalLabel = "Batal",
  variant = "danger",
  open = true,
  onOpenChange,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const handleOpenChange = (next: boolean) => {
    if (onOpenChange) onOpenChange(next);
    if (!next) onCancel();
  };

  const isDanger = variant === "danger";
  const iconClass = isDanger ? "ri-delete-bin-3-line" : "ri-question-line";
  const accentColor = isDanger ? "var(--danger)" : "var(--accent)";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-sm p-0 overflow-hidden"
        style={{
          background: "var(--glass-base)",
          backdropFilter: "blur(28px) saturate(1.5)",
          WebkitBackdropFilter: "blur(28px) saturate(1.5)",
          border: "1px solid var(--border-control)",
          borderRadius: "1.25rem",
          boxShadow: "var(--shadow-modal)",
        }}
      >
        <div className="p-7">
          <DialogHeader>
            {/* Animated icon bubble */}
            <m.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="mb-4 inline-flex h-11 w-11 items-center justify-center"
              style={{
                background: "var(--paper-soft)",
                border: "1px solid var(--hairline)",
                borderRadius: "9999px",
                boxShadow: "var(--shadow-nm-inset)",
              }}
            >
              <i
                className={iconClass}
                style={{ fontSize: "1.25rem", color: accentColor }}
              />
            </m.div>

            <DialogTitle
              className="font-display text-[1.15rem] font-normal tracking-tight"
              style={{ color: "var(--navy)" }}
            >
              {title}
            </DialogTitle>
            {description && (
              <DialogDescription
                className="font-display italic text-[0.88rem] leading-relaxed mt-2"
                style={{ color: "var(--ink-mid)" }}
              >
                {description}
              </DialogDescription>
            )}
          </DialogHeader>

          <DialogFooter className="mt-7 flex gap-2.5 sm:gap-3 p-0 bg-transparent border-0">
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-ghost flex-1"
              style={{ padding: "0.7rem 1rem" }}
            >
              {batalLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="btn flex-1"
              style={{
                padding: "0.7rem 1rem",
                background: isDanger ? "var(--danger)" : "var(--btn-bg)",
                color: "var(--btn-fg)",
                boxShadow: isDanger
                  ? "0 4px 14px color-mix(in oklch, var(--danger) 28%, transparent)"
                  : "var(--shadow-btn-active)",
              }}
            >
              {isDanger && (
                <i
                  className="ri-delete-bin-3-line"
                  style={{ fontSize: "0.95rem" }}
                />
              )}
              {konfirmasiLabel}
            </button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
