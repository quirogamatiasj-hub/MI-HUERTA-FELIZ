import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Close } from "./Icons";

export default function Dialog({ title, eyebrow, onClose, children, className = "" }: {
  title: string; eyebrow?: string; onClose: () => void; children: ReactNode; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current!;
    const returnTo = document.activeElement as HTMLElement | null;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => { dialog.close(); document.body.style.overflow = old; returnTo?.focus({ preventScroll: true }); };
  }, []);
  return createPortal(
    <dialog ref={ref} aria-labelledby={id} className={`garden-dialog ${className}`} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => {
      if (e.target !== ref.current) return;
      const bounds = ref.current!.getBoundingClientRect();
      if (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom) onClose();
    }}>
      <div className="dialog-head"><div>{eyebrow && <p className="section-label">{eyebrow}</p>}<h2 id={id}>{title}</h2></div><button type="button" onClick={onClose} className="icon-button" aria-label="Cerrar ventana"><Close /></button></div>
      <div className="dialog-body">{children}</div>
    </dialog>, document.body
  );
}