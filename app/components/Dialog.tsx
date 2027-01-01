"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  label: string;
  wide?: boolean;
  className?: string;
  children: ReactNode;
}

/** Native modal dialog: Esc, focus trap and background lock come from the browser. */
export default function Dialog({ open, onClose, label, wide, className = "", children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) {
      d.showModal();
      d.scrollTop = 0;
    } else if (!open && d.open) d.close();
    document.documentElement.classList.toggle("is-locked", !!document.querySelector("dialog[open]"));
  }, [open]);
  useEffect(() => () => document.documentElement.classList.remove("is-locked"), []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`dlg ${wide ? "dlg-wide" : ""} ${className}`}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="dlg-in">
        <button className="dlg-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        {children}
      </div>
    </dialog>
  );
}
