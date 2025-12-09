import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

type MetricCardProps = {
  title: string;
  value: number | string;
  subLabel?: string;
  icon?: string;
  trendLabel?: string;
  trendType?: 'up' | 'down' | 'neutral';
  onClick?: () => void;
  compact?: boolean;
  delay?: number;
};

const formatNumber = (val: number) => new Intl.NumberFormat('pt-BR').format(val);

const MetricCard = ({
  title,
  value,
  subLabel,
  icon,
  trendLabel,
  trendType = 'neutral',
  onClick,
  compact = false,
  delay = 0,
}: MetricCardProps) => {
  const [displayValue, setDisplayValue] = useState<number | string>(
    typeof value === 'number' ? 0 : value
  );

  useEffect(() => {
    if (typeof value !== 'number') {
      setDisplayValue(value);
      return;
    }

    const duration = 520;
    const startValue = 0;
    const start = performance.now();
    let frame: number;

    const step = (timestamp: number) => {
      const progress = Math.min((timestamp - start) / duration, 1);
      const nextValue = Math.round(startValue + (value - startValue) * progress);
      setDisplayValue(nextValue);
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      }
    };

    frame = requestAnimationFrame(step);

    return () => cancelAnimationFrame(frame);
  }, [value]);

  const contentValue =
    typeof displayValue === 'number' ? formatNumber(displayValue) : displayValue || '—';

  const colorByTrend =
    trendType === 'up' ? '#16a34a' : trendType === 'down' ? '#dc2626' : '#475569';

  return (
    <motion.div
      className={`metric-card ${compact ? 'compact' : ''} ${onClick ? 'interactive' : ''}`.trim()}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut', delay }}
      whileHover={onClick ? { scale: 1.015, y: -2 } : { scale: 1.01, y: -1 }}
      whileTap={onClick ? { scale: 0.995 } : undefined}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label={onClick ? `${title} - abrir` : title}
    >
      <div className="metric-top">
        <div className="metric-icon" aria-hidden={!icon}>
          {icon}
        </div>
        {trendLabel && (
          <span className={`metric-trend ${trendType}`} style={{ color: colorByTrend }}>
            {trendLabel}
          </span>
        )}
      </div>
      <div className="metric-body">
        <p className="metric-title">{title}</p>
        <p className="metric-value">{contentValue}</p>
      </div>
      {subLabel && <p className="metric-sub">{subLabel}</p>}
    </motion.div>
  );
};

export default MetricCard;
