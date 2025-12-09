import { ReactNode } from 'react';
import '../../App.css';

type Variant = 'success' | 'warning' | 'error' | 'neutral' | 'info';

type Props = {
  variant?: Variant;
  children: ReactNode;
  className?: string;
};

export function Badge({ variant = 'neutral', children, className = '' }: Props) {
  return <span className={`ui-badge ui-badge--${variant} ${className}`.trim()}>{children}</span>;
}

export default Badge;
