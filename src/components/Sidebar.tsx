import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Page } from '../ShellApp';

type Props = {
  current: Page;
  onNavigate: (page: Page) => void;
};

const Sidebar = ({ current, onNavigate }: Props) => {
  const items: { key: Page; label: string; icon?: string }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: '🏠' },
    { key: 'contracts', label: 'Contratos', icon: '📄' },
    { key: 'inspections', label: 'Vistorias', icon: '🔎' },
    { key: 'properties', label: 'Imóveis', icon: '🏘️' },
    { key: 'messages', label: 'Mensagens', icon: '💬' },
    { key: 'notifications', label: 'Notificações', icon: '📬' },
    { key: 'mentor', label: 'Mentor', icon: '🤖' },
    { key: 'settings', label: 'Configurações', icon: '⚙️' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">IC</div>
        <div>
          <p className="sidebar-title">ImobiContract</p>
          <p className="sidebar-sub">Painel</p>
        </div>
      </div>
      <nav className="sidebar-menu">
        {items.map((item) => {
          const isActive = current === item.key;
          return (
            <motion.button
              key={item.key}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => onNavigate(item.key)}
              whileHover={{ scale: 1.02, x: 2 }}
              whileTap={{ scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            >
              <span>{item.icon}</span>
              {item.label}
              <AnimatePresence>
                {isActive && (
                  <motion.span
                    className="sidebar-active-indicator"
                    layoutId="sidebar-active-indicator"
                    initial={{ opacity: 0, scaleY: 0.6 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    exit={{ opacity: 0, scaleY: 0.6 }}
                    transition={{ type: 'spring', stiffness: 240, damping: 18 }}
                  />
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
