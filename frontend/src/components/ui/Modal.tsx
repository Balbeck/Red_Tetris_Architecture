import type { ReactNode } from 'react';

interface ModalProps {
  children: ReactNode;
  title?: ReactNode;
  closable?: boolean;
  onClose?: () => void;
}

const Modal = ({ children, title, closable = false, onClose }: ModalProps) => (
  <div className="modal-overlay">
    <div className="modal" role="dialog" aria-modal="true">
      {(title || closable) && (
        <div className="modal__header">
          {title && <h2 className="modal__title">{title}</h2>}
          {closable && <button className="modal__close" onClick={onClose}>✕</button>}
        </div>
      )}
      <div className="modal__body">{children}</div>
    </div>
  </div>
);

export default Modal;
