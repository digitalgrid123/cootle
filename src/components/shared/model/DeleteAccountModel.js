import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useToaster } from "@/hooks";
import { TOAST_TYPES } from "@/constants/keywords";
import { PATH_AUTH } from "@/routes/paths";

const CONFIRM_WORD = "DELETE";

const DeleteAccountModel = ({ open, onClose, email }) => {
  const { deleteAccount } = useAuth();
  const { toaster } = useToaster();
  const router = useRouter();
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    setConfirmText("");
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && !deleting && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "auto";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;

  const canDelete = confirmText.trim() === CONFIRM_WORD && !deleting;

  const handleDelete = async () => {
    if (!canDelete) return;
    setDeleting(true);
    const res = await deleteAccount();
    if (res.status) {
      toaster(res.message, TOAST_TYPES.SUCCESS);
      onClose();
      router.replace(PATH_AUTH.login);
    } else {
      toaster(res.message, TOAST_TYPES.ERROR);
      setDeleting(false);
    }
  };

  return (
    <div className="invitation-overlay delete-account-overlay" onMouseDown={(e) => e.stopPropagation()}>
      <div className="proflie-content delete-account-modal" role="dialog" aria-modal="true" aria-labelledby="delete-account-title">
        <div className="delete-account-body">
          <div className="delete-account-icon" aria-hidden="true">!</div>
          <h2 id="delete-account-title" className="delete-account-title weight-600">
            Delete your account permanently?
          </h2>
          <p className="delete-account-text">
            This will permanently delete <strong>{email || "your account"}</strong>. This
            cannot be undone and the data cannot be recovered.
          </p>
          <ul className="delete-account-list">
            <li>Your profile, name and profile picture</li>
            <li>Every company you own, with all its projects, efforts, mappings and members&apos; access</li>
            <li>Your memberships, notifications, purposes and project efforts in other companies</li>
            <li>Pending invitations sent to your email</li>
          </ul>
          <label htmlFor="delete-confirm" className="delete-account-label weight-500">
            Type <span className="delete-account-word">{CONFIRM_WORD}</span> to confirm
          </label>
          <input
            id="delete-confirm"
            type="text"
            className="profile-input f-16 weight-400 delete-account-input"
            placeholder={CONFIRM_WORD}
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleDelete()}
            autoComplete="off"
            autoFocus
            disabled={deleting}
          />
          <div className="delete-account-actions">
            <button type="button" className="close_btn" onClick={onClose} disabled={deleting}>
              <span className="weight-600">Cancel</span>
            </button>
            <button
              type="button"
              className="delete-account-btn"
              onClick={handleDelete}
              disabled={!canDelete}
            >
              <span className="weight-600">{deleting ? "Deleting…" : "Delete permanently"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteAccountModel;
