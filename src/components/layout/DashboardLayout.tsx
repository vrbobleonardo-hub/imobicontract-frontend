import { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Page } from '../../ShellApp';
import '../layout/dashboardLayout.css';
import '../../styles/internal.css';

type Props = {
  title: string;
  children: ReactNode;
  activePage: Page;
  onNavigate: (page: Page) => void;
  userEmail?: string;
  subscriptionStatus?: {
    active?: boolean;
    planId?: string;
    validUntil?: string;
  };
};

const navItems: { key: Page; label: string; icon?: string }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { key: 'contracts', label: 'Contratos', icon: '📄' },
  { key: 'tenants', label: 'Inquilinos', icon: '👥' },
  { key: 'landlords', label: 'Locadores', icon: '🏢' },
  { key: 'properties', label: 'Imóveis', icon: '🏠' },
  { key: 'messages', label: 'Mensagens', icon: '💬' },
  { key: 'inspections', label: 'Vistorias', icon: '🔎' },
  { key: 'notifications', label: 'Notificações', icon: '📬' },
  { key: 'subscription', label: 'Assinatura', icon: '💳' },
  { key: 'settings', label: 'Configurações', icon: '⚙️' },
  { key: 'mentor', label: 'Mentor', icon: '🤖' },
];

const DashboardLayout = ({
  title,
  children,
  activePage,
  onNavigate,
  userEmail = 'leonardo@exemplo.com',
  subscriptionStatus,
}: Props) => {
  const subBadgeText = subscriptionStatus?.active
    ? `Ativa${subscriptionStatus.planId ? ` • ${subscriptionStatus.planId}` : ''}`
    : 'Sem assinatura';
  const subBadgeClass = subscriptionStatus?.active ? 'badge-pill success' : 'badge-pill warning';

  return (
    <div className="dashboard-shell">
      <aside className="dash-sidebar">
        <div className="dash-logo">ImobiContract</div>
        <nav className="dash-nav">
          {navItems.map((item) => (
            <button
              key={item.key}
              className={`dash-nav-item ${activePage === item.key ? 'active' : ''}`}
              onClick={() => onNavigate(item.key)}
            >
              <span className="dash-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="dash-main">
        <header className="dash-topbar">
          <div>
            <h1 className="dash-page-title">{title}</h1>
          </div>
          <div className="dash-topbar-right">
            <div className="dash-user">
              <div className="dash-user-avatar">{userEmail.slice(0, 1).toUpperCase()}</div>
              <div className="dash-user-info">
                <span className="dash-user-email">{userEmail}</span>
                <span className={subBadgeClass}>{subBadgeText}</span>
              </div>
            </div>
          </div>
        </header>
        <motion.main
          className="dash-content"
          initial={{ opacity: 0.92, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div className="content-container">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.main>
      </div>
    </div>
  );
};

export default DashboardLayout;
