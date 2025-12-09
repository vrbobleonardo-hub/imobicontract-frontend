import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getSubscriptionStatus } from '../lib/api';

const SubscriptionReturn = () => {
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState(() => localStorage.getItem('imobi_email') || '');
  const [statusInfo, setStatusInfo] = useState<{
    loading: boolean;
    hasActive?: boolean;
    planId?: string;
    validUntil?: string;
    status?: string;
    error?: string;
  }>({ loading: false });

  const mpStatus = useMemo(() => search.get('status') || 'pending', [search]);
  const planId = useMemo(() => search.get('planId') || '', [search]);

  useEffect(() => {
    if (!email) return;
    const load = async () => {
      setStatusInfo((p) => ({ ...p, loading: true, error: undefined }));
      try {
        const result = await getSubscriptionStatus(email);
        setStatusInfo({
          loading: false,
          hasActive: result.hasActiveSubscription,
          planId: result.planId,
          validUntil: result.validUntil,
          status: result.status,
        });
      } catch (err: any) {
        setStatusInfo({ loading: false, error: err?.message || 'Erro ao consultar status.' });
      }
    };
    load();
  }, [email]);

  const statusLabel = statusInfo.hasActive
    ? 'Pagamento aprovado'
    : mpStatus === 'failure'
    ? 'Pagamento não concluído'
    : 'Pagamento em análise';

  return (
    <div className="landing" style={{ minHeight: '100vh', padding: 24 }}>
      <div className="card" style={{ maxWidth: 640, margin: '32px auto', padding: 24 }}>
        <h1>Status da assinatura</h1>
        <p className="muted">Retornamos do checkout do Mercado Pago.</p>

        <div className="input" style={{ marginTop: 12 }}>
          <label>E-mail usado na compra</label>
          <input
            value={email}
            onChange={(e) => {
              const value = e.target.value;
              setEmail(value);
              localStorage.setItem('imobi_email', value);
            }}
            placeholder="voce@imobiliaria.com"
          />
        </div>

        <div style={{ marginTop: 16 }}>
          <p style={{ fontWeight: 700 }}>{statusLabel}</p>
          {planId && <p className="muted">Plano: {planId}</p>}
          {statusInfo.status && <p className="muted">Status: {statusInfo.status}</p>}
          {statusInfo.validUntil && (
            <p className="muted">
              Válido até: {new Date(statusInfo.validUntil).toLocaleDateString('pt-BR')}
            </p>
          )}
          {statusInfo.loading && <p className="muted">Consultando status da assinatura...</p>}
          {statusInfo.error && <p style={{ color: '#ef4444' }}>{statusInfo.error}</p>}
          {!statusInfo.hasActive && !statusInfo.loading && (
            <p className="muted" style={{ marginTop: 8 }}>
              Se o pagamento foi aprovado, aguarde alguns segundos e recarregue para confirmar.
            </p>
          )}
        </div>

        <div className="modal-actions" style={{ marginTop: 16 }}>
          <button className="btn ghost" onClick={() => navigate('/')}>
            Voltar para landing
          </button>
          <button className="btn primary" onClick={() => navigate('/app')}>
            Ir para o painel
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionReturn;
