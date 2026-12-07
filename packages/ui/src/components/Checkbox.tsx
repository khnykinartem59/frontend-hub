import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';

import { classNames } from '../lib/classNames';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  description?: ReactNode;
  label: ReactNode;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    {
      className,
      description,
      id: providedId,
      label,
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const id = providedId ?? generatedId;
    const descriptionId = description ? `${id}-description` : undefined;

    return (
      <label className={classNames('fh-checkbox', className)} htmlFor={id}>
        <input
          aria-describedby={descriptionId}
          className="fh-checkbox__input"
          id={id}
          ref={ref}
          type="checkbox"
          {...props}
        />
        <span aria-hidden="true" className="fh-checkbox__control" />
        <span className="fh-checkbox__content">
          <span className="fh-checkbox__label">{label}</span>
          {description && (
            <span className="fh-checkbox__description" id={descriptionId}>
              {description}
            </span>
          )}
        </span>
      </label>
    );
  },
);
