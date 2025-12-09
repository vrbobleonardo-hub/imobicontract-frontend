import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './App.css';
import Dashboard from './pages/Dashboard';
import Contracts from './pages/Contracts';
import Notifications from './pages/Notifications';
import Inspections from './pages/Inspections';
import Mentor from './pages/Mentor';
import Tenants from './pages/Tenants';
import Landlords from './pages/Landlords';
import Properties from './pages/Properties';
import Settings from './pages/Settings';
import Messages from './pages/Messages';
import { getSubscriptionStatus } from './lib/api';
import DashboardLayout from './components/layout/DashboardLayout';

export type Page =
  | 'dashboard'
  | 'contracts'
  | 'notifications'
  | 'inspections'
  | 'mentor'
  | 'tenants'
  | 'landlords'
  | 'properties'
  | 'messages'
  | 'subscription'
  | 'settings';

const pathMap: Record<Page, string> = {
  dashboard: '/app',
  contracts: '/app/contratos',
  tenants: '/app/inquilinos',
  landlords: '/app/locadores',
  properties: '/app/imoveis',
  messages: '/app/mensagens',
  notifications: '/app/notificacoes',
  inspections: '/app/vistorias',
  mentor: '/app/mentor',
  subscription: '/app/assinatura',
  settings: '/app/configuracoes',
};

const ShellApp = ({ initialPage = 'dashboard' as Page }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activePage, setActivePage] = useState<Page>(initialPage);
  const [subStatus, setSubStatus] = useState<{ loading: boolean; active?: boolean; planId?: string }>({
    loading: false,
  });
  const userEmail = useMemo(() => localStorage.getItem('imobi_email') || 'leonardo@exemplo.com', []);

  useEffect(() => {
    const match = Object.entries(pathMap)
      .sort((a, b) => b[1].length - a[1].length)
      .find(([, path]) => location.pathname.startsWith(path));
    if (match) {
      setActivePage(match[0] as Page);
    }
  }, [location.pathname]);

  useEffect(() => {
    const email = userEmail;
    if (!email) return;
    const load = async () => {
      setSubStatus((p) => ({ ...p, loading: true }));
      try {
        const result = await getSubscriptionStatus(email);
        setSubStatus({ loading: false, active: result.hasActiveSubscription, planId: result.planId });
      } catch (err) {
        setSubStatus((p) => ({ ...p, loading: false }));
      }
    };
    load();
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard onNavigate={setActivePage} subscriptionStatus={subStatus} />;
      case 'contracts':
        return <Contracts />;
      case 'tenants':
        return <Tenants />;
      case 'landlords':
        return <Landlords />;
      case 'notifications':
        return <Notifications />;
      case 'inspections':
        return <Inspections />;
      case 'properties':
        return <Properties />;
      case 'mentor':
        return <Mentor />;
      case 'messages':
        return <Messages />;
      case 'subscription':
        return (
          <div className="card">
            <h2>Assinatura</h2>
            <p className="subtitle">Gerencie sua assinatura e pagamentos.</p>
            <button className="btn primary" onClick={() => (window.location.href = '/')}>
              Assinar agora
            </button>
          </div>
        );
      case 'settings':
        return <Settings />;
      default:
        return null;
    }
  };

  const titleMap: Record<Page, string> = {
    dashboard: 'Dashboard',
    contracts: 'Contratos',
    tenants: 'Inquilinos',
    landlords: 'Locadores',
    properties: 'Imóveis',
    messages: 'Mensagens',
    notifications: 'Notificações',
    inspections: 'Vistorias',
    mentor: 'Mentor Jurídico',
    subscription: 'Assinatura',
    settings: 'Configurações',
  };

  return (
    <DashboardLayout
      title={titleMap[activePage]}
      activePage={activePage}
      onNavigate={(page) => {
        setActivePage(page);
        const path = pathMap[page];
        if (path) navigate(path);
      }}
      userEmail={userEmail}
      subscriptionStatus={subStatus}
    >
      {!subStatus.loading && subStatus.active === false && (
        <div className="card alert-warning">
          <strong>Sua assinatura do Imobi Contract não está ativa.</strong>
          <p className="subtitle" style={{ color: '#9a3412' }}>
            Algumas funcionalidades podem ficar limitadas até a confirmação do pagamento.
          </p>
          <button className="btn ghost" onClick={() => (window.location.href = '/')}>
            Assinar agora
          </button>
        </div>
      )}
      {renderPage()}
    </DashboardLayout>
  );
};

export default ShellApp;
