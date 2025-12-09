import { motion } from 'framer-motion';

export type TimelineItem = {
  title: string;
  subtitle?: string;
  timeLabel?: string;
  type?: 'contrato' | 'vistoria' | 'notificacao' | 'documento' | 'alerta' | 'atividade';
  accentColor?: string;
};

const colorByType: Record<NonNullable<TimelineItem['type']>, string> = {
  contrato: '#2563eb',
  vistoria: '#16a34a',
  notificacao: '#f59e0b',
  documento: '#0ea5e9',
  alerta: '#a855f7',
  atividade: '#64748b',
};

type Props = {
  items: TimelineItem[];
};

const TimelineList = ({ items }: Props) => {
  return (
    <motion.ul
      className="timeline-list"
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.06 } },
      }}
    >
      {items.map((item, idx) => {
        const color = item.accentColor || colorByType[item.type || 'atividade'];
        return (
          <motion.li
            key={`${item.title}-${idx}`}
            className="timeline-item"
            variants={{
              hidden: { opacity: 0, y: 10 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <span className="timeline-dot" style={{ background: color }} aria-hidden />
            <div className="timeline-copy">
              <div className="timeline-title-row">
                <p className="timeline-title">{item.title}</p>
                {item.timeLabel && <span className="timeline-time">{item.timeLabel}</span>}
              </div>
              {item.subtitle && <p className="timeline-sub">{item.subtitle}</p>}
            </div>
          </motion.li>
        );
      })}
    </motion.ul>
  );
};

export default TimelineList;
