import { InputHTMLAttributes, ReactNode } from 'react';
import '../../App.css';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  error?: string;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
};

export function Input({ label, hint, error, leftSlot, rightSlot, className = '', ...rest }: Props) {
  return (
    <label className="ui-field">
      {label && <span className="ui-field__label">{label}</span>}
      <div className={`ui-input ${error ? 'ui-input--error' : ''} ${className}`.trim()}>
        {leftSlot && <span className="ui-input__slot">{leftSlot}</span>}
        <input {...rest} />
        {rightSlot && <span className="ui-input__slot">{rightSlot}</span>}
      </div>
      {hint && !error && <span className="ui-field__hint">{hint}</span>}
      {error && <span className="ui-field__error">{error}</span>}
    </label>
  );
}

export default Input;
