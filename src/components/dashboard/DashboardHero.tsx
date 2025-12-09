import { motion } from 'framer-motion';

type DashboardHeroProps = {
  userName?: string;
  currentPlanName?: string;
  monthLabel?: string;
  subtitle?: string;
  highlight?: string;
  onPrimaryAction?: () => void;
  primaryLabel?: string;
  stats?: Array<{ label: string; value: string | number; icon?: string }>;
};

const DashboardHero = ({
  userName = 'corretor',
  currentPlanName = 'Plano ativo',
  monthLabel,
  subtitle = 'Resumo da sua carteira, vistorias e documentos deste mês.',
  highlight,
  onPrimaryAction,
  primaryLabel = 'Criar novo documento',
  stats = [],
}: DashboardHeroProps) => {
  const safeName = userName?.trim() || 'corretor';
  const currentMonth =
    monthLabel ||
    new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date());
  const focusLine = highlight || 'Priorize notificações pendentes e vistorias em aberto hoje.';

  return (
    <motion.div
      className="dashboard-hero-2025"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
    >
      <div className="hero-text">
        <p className="hero-eyebrow">Painel ImobiContract</p>
        <h1 className="hero-title">Olá, {safeName} 👋</h1>
        <p className="hero-subtitle">{subtitle}</p>
        <div className="hero-chips">
          <span className="hero-chip">{currentPlanName}</span>
          <span className="hero-chip ghost">{currentMonth}</span>
        </div>
        {onPrimaryAction && (
          <motion.button
            className="ui-btn ui-btn--primary"
            style={{ width: 'fit-content', marginTop: 6 }}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 240, damping: 18 }}
            onClick={onPrimaryAction}
          >
            ✨ {primaryLabel}
          </motion.button>
        )}
      </div>

      <div className="hero-highlight">
        <div className="hero-highlight-card">
          <p className="hero-highlight-label">Foco do dia</p>
          <p className="hero-highlight-value">{focusLine}</p>
          {stats.length > 0 && (
            <div className="hero-stats">
              {stats.map((stat) => (
                <div key={stat.label} className="hero-stat">
                  <span className="hero-stat-icon">{stat.icon ?? '•'}</span>
                  <div>
                    <p className="hero-stat-value">{stat.value}</p>
                    <p className="hero-stat-label">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="hero-glow" />
      </div>
    </motion.div>
  );
};

export default DashboardHero;
