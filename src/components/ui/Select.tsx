import { SelectHTMLAttributes, ReactNode } from 'react';
import '../../App.css';

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  hint?: string;
  error?: string;
  leftSlot?: ReactNode;
};

export function Select({ label, hint, error, leftSlot, className = '', children, ...rest }: Props) {
  return (
    <label className="ui-field">
      {label && <span className="ui-field__label">{label}</span>}
      <div className={`ui-input ui-select ${error ? 'ui-input--error' : ''} ${className}`.trim()}>
        {leftSlot && <span className="ui-input__slot">{leftSlot}</span>}
        <select {...rest}>{children}</select>
      </div>
      {hint && !error && <span className="ui-field__hint">{hint}</span>}
      {error && <span className="ui-field__error">{error}</span>}
    </label>
  );
}

export default Select;
