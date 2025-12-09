import { ButtonHTMLAttributes, ReactNode } from 'react';
import '../../App.css';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type Size = 'sm' | 'md';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  iconLeft?: ReactNode;
};

export function Button({ variant = 'primary', size = 'md', iconLeft, className = '', children, ...rest }: Props) {
  return (
    <button className={`ui-btn ui-btn--${variant} ui-btn--${size} ${className}`.trim()} {...rest}>
      {iconLeft && <span className="ui-btn__icon">{iconLeft}</span>}
      {children}
    </button>
  );
}

export default Button;
