import { forwardRef, TextareaHTMLAttributes } from 'react';
import '../../App.css';

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  hint?: string;
  error?: string;
};

export const Textarea = forwardRef<HTMLTextAreaElement, Props>(
  ({ label, hint, error, className = '', ...rest }, ref) => {
    return (
      <label className="ui-field">
        {label && <span className="ui-field__label">{label}</span>}
        <textarea
          ref={ref}
          className={`ui-textarea ${error ? 'ui-input--error' : ''} ${className}`.trim()}
          {...rest}
        />
        {hint && !error && <span className="ui-field__hint">{hint}</span>}
        {error && <span className="ui-field__error">{error}</span>}
      </label>
    );
  }
);

Textarea.displayName = 'Textarea';

export default Textarea;
