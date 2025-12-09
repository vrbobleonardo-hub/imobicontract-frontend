import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  DashboardSummary,
  getDashboardSummary,
  getContracts,
  listNotifications,
  getSubscriptionStatus,
  Contract,
  getOverviewMe,
  getMyUsage,
  UsageSnapshot,
} from '../lib/api';
import { Page } from '../ShellApp';
import DashboardHero from '../components/dashboard/DashboardHero';
import MetricCard from '../components/dashboard/MetricCard';
import UsageBar from '../components/dashboard/UsageBar';
import TimelineList, { TimelineItem } from '../components/dashboard/TimelineList';

type Props = {
  onNavigate: (page: Page) => void;
  subscriptionStatus?: { active?: boolean; planId?: string };
};

type DashboardMetric = {
  title: string;
  value: number | string;
  sub: string;
  icon?: string;
  trendLabel?: string;
  trendType?: 'up' | 'down' | 'neutral';
  onClick?: () => void;
};

type OverviewMetric = {
  title: string;
  value: number;
  sub: string;
  icon?: string;
  onClick?: () => void;
};

const Dashboard = ({ onNavigate, subscriptionStatus }: Props) => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [notificationStats, setNotificationStats] = useState({ sentLast30: 0, pendingDrafts: 0 });
  const [recentContracts, setRecentContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState<{
    totalProperties: number;
    totalInspections: number;
    totalContracts: number;
    totalNotifications: number;
  } | null>(null);
  const [usage, setUsage] = useState<UsageSnapshot | null>(null);
  const [subInfo, setSubInfo] = useState<{ label: string; active: boolean }>({
    label: subscriptionStatus?.active ? 'Ativa' : 'Sem assinatura',
    active: Boolean(subscriptionStatus?.active),
  });

  const userEmail = useMemo(() => localStorage.getItem('imobi_email') || '', []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [sum, notifications, contracts, ov, usageData] = await Promise.all([
          getDashboardSummary(),
          listNotifications(),
          getContracts(),
          getOverviewMe().catch(() => null),
          getMyUsage().catch(() => null),
        ]);

        setSummary(sum);
        if (ov) setOverview(ov);
        if (usageData) setUsage(usageData);

        const now = new Date();
        const days30Ago = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        const sentLast30 = notifications.filter(
          (n) => n.status === 'ENVIADA' && new Date(n.createdAt) >= days30Ago
        ).length;
        const pendingDrafts = notifications.filter((n) => n.status === 'PENDENTE').length;
        setNotificationStats({ sentLast30, pendingDrafts });

        const orderedContracts = [...contracts].sort(
          (a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime()
        );
        setRecentContracts(orderedContracts.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  useEffect(() => {
    if (!userEmail) return;
    getSubscriptionStatus(userEmail)
      .then((data) => {
        setSubInfo({
          label: data.hasActiveSubscription
            ? `Ativa • ${data.planId ?? 'Plano'}`
            : 'Sem assinatura / pendente',
          active: data.hasActiveSubscription,
        });
      })
      .catch(() => {
        setSubInfo({ label: 'Sem assinatura / pendente', active: false });
      });
  }, [userEmail]);

  const metrics: DashboardMetric[] = [
    {
      title: 'Contratos Ativos',
      value: loading ? '—' : summary?.activeContracts ?? 0,
      sub: 'contratos em andamento',
      icon: '📄',
      onClick: () => onNavigate('contracts'),
    },
    {
      title: 'Vistorias em Aberto',
      value: loading ? '—' : summary?.pendingInspections ?? 0,
      sub: 'aguardando conclusão',
      icon: '🔎',
      onClick: () => onNavigate('inspections'),
    },
    {
      title: 'Notificações Pendentes',
      value: loading ? '—' : summary?.pendingNotifications ?? 0,
      sub: 'avisos não enviados',
      icon: '📬',
      trendLabel: `${notificationStats.pendingDrafts} rascunhos`,
      trendType: notificationStats.pendingDrafts > 0 ? 'down' : 'neutral',
      onClick: () => onNavigate('notifications'),
    },
    {
      title: 'Assinatura',
      value: subInfo.label,
      sub: subInfo.active ? 'assinatura ativa' : 'sem assinatura',
      icon: '💳',
    },
  ];

  const overviewMetrics: OverviewMetric[] = overview
    ? [
        {
          title: 'Imóveis na carteira',
          value: overview.totalProperties,
          sub: 'atrelados a este corretor',
          icon: '🏠',
          onClick: () => onNavigate('properties'),
        },
        {
          title: 'Laudos cadastrados',
          value: overview.totalInspections,
          sub: 'vistorias deste corretor',
          icon: '🧾',
          onClick: () => onNavigate('inspections'),
        },
        {
          title: 'Contratos',
          value: overview.totalContracts,
          sub: 'contratos deste corretor',
          icon: '📑',
          onClick: () => onNavigate('contracts'),
        },
        {
          title: 'Notificações',
          value: overview.totalNotifications,
          sub: 'avisos cadastrados',
          icon: '📢',
          onClick: () => onNavigate('notifications'),
        },
      ]
    : [];

  const proximosVencimentos = [
    { nome: 'Contrato Loja Central', tipo: 'Contrato', vencimento: '12/02/2025' },
    { nome: 'Aluguel Rua das Flores, 120', tipo: 'Aluguel', vencimento: '18/02/2025' },
    { nome: 'Condomínio Torre B', tipo: 'Condomínio', vencimento: '25/02/2025' },
  ];

  const atividades = [
    { texto: 'Contrato “Rua das Flores” criado', data: 'Hoje 09:30', cor: '#2563eb' },
    { texto: 'Vistoria do apto 303 concluída', data: 'Ontem 16:10', cor: '#16a34a' },
    { texto: 'Notificação enviada para João Silva', data: 'Ontem 10:05', cor: '#f59e0b' },
  ];

  const displayName = useMemo(() => {
    const stored = localStorage.getItem('imobi_name');
    if (stored) return stored;
    if (userEmail) return userEmail.split('@')[0];
    return 'corretor';
  }, [userEmail]);

  const monthLabel = useMemo(
    () => new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date()),
    []
  );

  const heroHighlight = useMemo(() => {
    if (summary?.pendingNotifications) {
      return `${summary.pendingNotifications} notificações aguardam envio.`;
    }
    if (summary?.pendingInspections) {
      return `${summary.pendingInspections} vistorias em aberto para concluir.`;
    }
    return 'Priorize notificações pendentes e vistorias em aberto hoje.';
  }, [summary]);

  const alertTimeline: TimelineItem[] = proximosVencimentos.map((item) => ({
    title: item.nome,
    subtitle: item.tipo,
    timeLabel: item.vencimento,
    type: 'alerta',
  }));

  const activityTimeline: TimelineItem[] = atividades.map((item) => ({
    title: item.texto,
    subtitle: 'Atividade recente',
    timeLabel: item.data,
    type: 'atividade',
    accentColor: item.cor,
  }));

  const heroStats = [
    { label: 'Contratos ativos', value: summary?.activeContracts ?? 0, icon: '📄' },
    { label: 'Vistorias em aberto', value: summary?.pendingInspections ?? 0, icon: '🔍' },
    { label: 'Notificações pendentes', value: summary?.pendingNotifications ?? 0, icon: '📬' },
  ];

  return (
    <div className="dashboard-2025">
      <DashboardHero
        userName={displayName}
        currentPlanName={subInfo.label}
        monthLabel={monthLabel}
        highlight={heroHighlight}
        subtitle="Resumo da sua carteira, vistorias e documentos deste mês."
        onPrimaryAction={() => onNavigate('contracts')}
        primaryLabel="Criar novo documento"
        stats={heroStats}
      />

      <section className="section-card-2025">
        <div className="section-heading-2025">
          <div>
            <p className="section-eyebrow">Resumo do mês</p>
            <h2 className="section-title-2025">Indicadores principais</h2>
            <p className="section-subtitle-2025">
              Contratos, vistorias e notificações em tempo real.
            </p>
          </div>
          <span className="section-chip">
            {notificationStats.sentLast30} envios nos últimos 30 dias
          </span>
        </div>

        <motion.div
          className="metrics-grid-2025"
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }}
        >
          {metrics.map((m, idx) => (
            <motion.div
              key={m.title}
              variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.22, ease: 'easeOut', delay: idx * 0.02 }}
            >
              <MetricCard
                title={m.title}
                value={m.value}
                subLabel={m.sub}
                icon={m.icon}
                trendLabel={m.trendLabel}
                trendType={m.trendType}
                onClick={m.onClick}
                delay={0}
              />
            </motion.div>
          ))}
        </motion.div>
      </section>

      {usage && (
        <section className="section-card-2025">
          <div className="section-heading-2025">
            <div>
              <p className="section-eyebrow">Uso de plano</p>
              <h2 className="section-title-2025">Consumo do ciclo</h2>
              <p className="section-subtitle-2025">
                {usage.plan} • mês {usage.current.month}/{usage.current.year}
              </p>
            </div>
          </div>
          <div className="usage-grid-2025">
            <UsageBar
              label="Vistorias"
              used={usage.current.inspectionsCount}
              limit={usage.limits.maxInspections}
              color="#6366f1"
            />
            <UsageBar
              label="Documentos"
              used={usage.current.documentsCount}
              limit={usage.limits.maxDocuments}
              color="#22c55e"
            />
          </div>
        </section>
      )}

      {overviewMetrics.length > 0 && (
        <section className="section-card-2025">
          <div className="section-heading-2025">
            <div>
              <p className="section-eyebrow">Carteira e produtividade</p>
              <h2 className="section-title-2025">Distribuição por ativo</h2>
            </div>
          </div>
          <div className="metrics-grid-2025 compact">
            <AnimatePresence>
              {overviewMetrics.map((m, idx) => (
                <motion.div
                  key={m.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: 'easeOut', delay: idx * 0.02 }}
                >
                  <MetricCard
                    title={m.title}
                    value={m.value}
                    subLabel={m.sub}
                    icon={m.icon}
                    onClick={m.onClick}
                    compact
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>
      )}

      <div className="section-grid-2025 two">
        <section className="section-card-2025">
          <div className="section-heading-2025">
            <div>
              <p className="section-eyebrow">Alertas de prazo</p>
              <h2 className="section-title-2025">Próximos vencimentos</h2>
            </div>
          </div>
          <TimelineList items={alertTimeline} />
        </section>

        <section className="section-card-2025">
          <div className="section-heading-2025">
            <div>
              <p className="section-eyebrow">Atividade recente</p>
              <h2 className="section-title-2025">Movimentações</h2>
            </div>
          </div>
          <TimelineList items={activityTimeline} />
        </section>
      </div>

      <section className="section-card-2025">
        <div className="section-heading-2025">
          <div>
            <p className="section-eyebrow">Contratos</p>
            <h2 className="section-title-2025">Últimos 5 contratos</h2>
            <p className="section-subtitle-2025">
              Acesso rápido aos contratos criados recentemente.
            </p>
          </div>
          <button className="btn primary" type="button" onClick={() => onNavigate('contracts')}>
            Ver todos
          </button>
        </div>

        {loading ? (
          <div className="recent-skeletons">
            <div className="ui-skeleton" style={{ height: 54 }} />
            <div className="ui-skeleton" style={{ height: 54 }} />
            <div className="ui-skeleton" style={{ height: 54 }} />
          </div>
        ) : recentContracts.length === 0 ? (
          <div className="dash-empty modern">
            <p>📄 Nenhum contrato</p>
            <p className="dash-metric-sub">Crie seu primeiro contrato e ele aparecerá aqui.</p>
          </div>
        ) : (
          <div className="recent-list-2025">
            {recentContracts.map((c) => (
              <div key={c.id} className="recent-item-2025">
                <div>
                  <p className="recent-title">{c.titulo}</p>
                  <p className="recent-sub">{c.endereco}</p>
                </div>
                <span className="recent-pill">#{c.id}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
