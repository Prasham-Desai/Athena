'use client';

import { Modal } from '@/components/ui/modal';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
}

/** Confirmation for actions that change or remove data. */
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDestructive = true,
}: ConfirmModalProps) {
  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size="sm"
      eyebrow={isDestructive ? 'Please confirm' : 'Confirm'}
      title={title}
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-outline">
            {cancelText}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={isDestructive ? 'btn btn-danger' : 'btn btn-primary'}
          >
            {confirmText}
          </button>
        </>
      }
    >
      <p className="text-sm text-ink-soft">{message}</p>
    </Modal>
  );
}
