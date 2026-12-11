"use client";

import { useEffect } from "react";

interface TomoiePopupConfirmationProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  closeLabel: string;
}

/** Renders a small modal confirming a successful contact form submission — closes on Escape, on the backdrop, or on its own button. */
export default function TomoiePopupConfirmation({ isOpen, onClose, title, message, closeLabel }: TomoiePopupConfirmationProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="tomoie-popup-confirmation-backdrop" onClick={onClose}>
      <div className="tomoie-popup-confirmation" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="tomoie-popup-confirmation-close" onClick={onClose} aria-label="Close">
          <i className="fa fa-times" aria-hidden="true" />
        </button>
        <span className="tomoie-popup-confirmation-icon" aria-hidden="true">
          <i className="fa fa-check-circle" aria-hidden="true" />
        </span>
        <h3>{title}</h3>
        <p>{message}</p>
        <button type="button" className="tomoie-cta-button" onClick={onClose}>
          {closeLabel}
        </button>
      </div>
    </div>
  );
}
