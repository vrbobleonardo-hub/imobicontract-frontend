import { motion } from 'framer-motion';

type UsageBarProps = {
  label: string;
  used: number;
  limit: number;
  color?: string;
};

const UsageBar = ({ label, used, limit, color = '#6366f1' }: UsageBarProps) => {
  const percent = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;

  return (
    <div className="usage-bar-card">
      <div className="usage-bar-head">
        <p className="usage-label">{label}</p>
        <p className="usage-value">
          {used} / {limit}
        </p>
      </div>
      <div className="usage-track">
        <motion.div
          className="usage-fill"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          style={{ background: color }}
        />
      </div>
      <p className="usage-caption">{percent}% do limite</p>
    </div>
  );
};

export default UsageBar;
