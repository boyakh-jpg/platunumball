import { lazy, Suspense, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { MapPinned, X } from "lucide-react";
import useBodyScrollLock from "../../hooks/useBodyScrollLock.js";
import ModalShell from "../common/ModalShell.jsx";

const CourtDetail = lazy(() => import("../../pages/CourtDetail.jsx"));

export default function CourtDetailModal({ app, courtId = "", open = false, onClose }) {
  const closeButtonRef = useRef(null);
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return undefined;
    closeButtonRef.current?.focus();
    const closeOnEscape = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose, open]);

  if (!open || !courtId || typeof document === "undefined") return null;

  return createPortal(
    <div className="court-detail-modal-backdrop" role="presentation" onClick={onClose}>
      <ModalShell
        className="court-detail-modal-shell"
        role="dialog"
        aria-modal="true"
        aria-label="구장 상세 정보"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="court-detail-modal-heading">
          <h2><MapPinned size={19} aria-hidden="true" /> 구장 정보</h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="button ui-button button-secondary ui-button-secondary button-sm ui-button-sm button-icon"
            title="닫기"
            aria-label="구장 정보 닫기"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </header>
        <div className="court-detail-modal-scroll">
          <Suspense fallback={<div className="court-detail-state">구장 정보를 불러오는 중입니다.</div>}>
            <CourtDetail app={app} courtId={courtId} embedded onClose={onClose} />
          </Suspense>
        </div>
      </ModalShell>
    </div>,
    document.body,
  );
}
