import '../../App.css';

type Props = {
  width?: string | number;
  height?: string | number;
  rounded?: 'md' | 'lg' | 'full';
  className?: string;
};

export function Skeleton({ width = '100%', height = '14px', rounded = 'md', className = '' }: Props) {
  const style = { width, height };
  return <div className={`ui-skeleton ui-skeleton--${rounded} ${className}`.trim()} style={style} />;
}

export default Skeleton;
