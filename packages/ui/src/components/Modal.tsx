import {
  useEffect,
  useId,
  useRef,
  type DialogHTMLAttributes,
  type ReactNode,
} from 'react';

import { classNames } from '../lib/classNames';

import { Button } from './Button';

export interface ModalProps extends Omit<
  DialogHTMLAttributes<HTMLDialogElement>,
  'open' | 'title'
> {
  children: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  open: boolean;
  title: ReactNode;
}

export function Modal({
  children,
  className,
  description,
  footer,
  onClose,
  open,
  title,
  ...props
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      aria-describedby={description ? descriptionId : undefined}
      aria-labelledby={titleId}
      className={classNames('fh-modal', className)}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
      ref={dialogRef}
      {...props}
    >
      <div className="fh-modal__panel">
        <div className="fh-modal__header">
          <div>
            <h2 className="fh-modal__title" id={titleId}>
              {title}
            </h2>
            {description && (
              <p className="fh-modal__description" id={descriptionId}>
                {description}
              </p>
            )}
          </div>
          <Button
            aria-label="Закрыть окно"
            onClick={onClose}
            size="sm"
            variant="ghost"
          >
            Закрыть
          </Button>
        </div>
        <div className="fh-modal__content">{children}</div>
        {footer && <div className="fh-modal__footer">{footer}</div>}
      </div>
    </dialog>
  );
}
