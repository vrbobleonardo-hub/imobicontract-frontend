import { useEffect, useMemo, useState } from 'react';
import { AppSettings, getAppSettings, getSubscriptionStatus, updateAppSettings } from '../lib/api';
import InlineAlert from '../components/InlineAlert';

const defaultSettings: AppSettings = {};

const Settings = () => {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [subscriptionInfo, setSubscriptionInfo] = useState<{ status: string; plan?: string; validUntil?: string }>({
    status: 'Carregando...',
  });

  const userEmail = useMemo(() => localStorage.getItem('imobi_email') || '', []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getAppSettings();
        setSettings(data || defaultSettings);
      } catch (err: any) {
        setError(err?.message || 'Não foi possível carregar as configurações.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!userEmail) {
      setSubscriptionInfo({ status: 'Sem e-mail definido', plan: 'N/D' });
      return;
    }
    getSubscriptionStatus(userEmail)
      .then((res) =>
        setSubscriptionInfo({
          status: res.hasActiveSubscription ? 'Ativa' : 'Inativa',
          plan: res.planId || 'Plano não definido',
          validUntil: res.validUntil || undefined,
        })
      )
      .catch(() => setSubscriptionInfo({ status: 'Indefinido', plan: 'Plano não carregado' }));
  }, [userEmail]);

  const handleChange = (field: keyof AppSettings, value: any) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const updated = await updateAppSettings(settings);
      setSettings(updated);
      setSuccess('Configurações salvas com sucesso.');
    } catch (err: any) {
      setError(err?.message || 'Não foi possível salvar as configurações agora.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="page">
        <h1>Configurações</h1>
        <p className="subtitle">Ajuste os padrões do seu escritório, contratos e vistorias.</p>
        <div className="card">Carregando configurações…</div>
      </section>
    );
  }

  return (
    <section className="page" style={{ display: 'grid', gap: 16 }}>
      <div className="header">
        <div>
          <h1>Configurações</h1>
          <p className="subtitle">Ajuste os padrões do seu escritório, contratos e vistorias.</p>
        </div>
        <button className="btn primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Salvando...' : 'Salvar alterações'}
        </button>
      </div>

      {error && <InlineAlert type="error" message={error} />}
      {success && <InlineAlert type="success" message={success} />}

      <div className="card">
        <h3 className="text-heading">Perfil & Imobiliária</h3>
        <p className="text-muted">Dados que aparecem em contratos, laudos e comunicação.</p>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
          <Input label="Nome fantasia" value={settings.officeName || ''} onChange={(v) => handleChange('officeName', v)} />
          <Input label="Razão social" value={settings.legalName || ''} onChange={(v) => handleChange('legalName', v)} />
          <Input label="CNPJ" value={settings.cnpj || ''} onChange={(v) => handleChange('cnpj', v)} placeholder="00.000.000/0000-00" />
          <Input label="CRECI" value={settings.creci || ''} onChange={(v) => handleChange('creci', v)} />
          <Input
            label="Endereço completo"
            value={settings.officeAddress || ''}
            onChange={(v) => handleChange('officeAddress', v)}
            placeholder="Rua, número, bairro, cidade/UF"
          />
          <Input label="Telefone / WhatsApp" value={settings.officePhone || ''} onChange={(v) => handleChange('officePhone', v)} />
          <Input label="E-mail" value={settings.officeEmail || ''} onChange={(v) => handleChange('officeEmail', v)} />
          <Input label="Logo (URL)" value={settings.logoUrl || ''} onChange={(v) => handleChange('logoUrl', v)} placeholder="https://..." />
        </div>
      </div>

      <div className="card">
        <h3 className="text-heading">Padrões de Contrato</h3>
        <p className="text-muted">Defina padrões para agilizar novos contratos.</p>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          <Input
            label="Prazo padrão (meses)"
            type="number"
            value={settings.defaultContractTermMonths ?? ''}
            onChange={(v) => handleChange('defaultContractTermMonths', v === '' ? undefined : Number(v))}
          />
          <Select
            label="Índice de reajuste"
            value={settings.defaultReajusteIndex || ''}
            onChange={(v) => handleChange('defaultReajusteIndex', v)}
            options={[
              { value: '', label: 'Selecione' },
              { value: 'IPCA', label: 'IPCA' },
              { value: 'IGP-M', label: 'IGP-M' },
              { value: 'Outro', label: 'Outro' },
            ]}
          />
          <Input
            label="Multa padrão"
            value={settings.defaultMultaTipo || ''}
            onChange={(v) => handleChange('defaultMultaTipo', v)}
            placeholder="Ex.: 3 aluguéis proporcionais"
          />
          <Input
            label="Aviso prévio (dias)"
            type="number"
            value={settings.defaultNoticeDays ?? ''}
            onChange={(v) => handleChange('defaultNoticeDays', v === '' ? undefined : Number(v))}
          />
          <Input
            label="Foro padrão"
            value={settings.defaultForum || ''}
            onChange={(v) => handleChange('defaultForum', v)}
            placeholder="Comarca de ..."
          />
        </div>
      </div>

      <div className="card">
        <h3 className="text-heading">Padrões de Laudo</h3>
        <p className="text-muted">Preenchidos automaticamente na geração de laudos.</p>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          <Input label="Cidade padrão" value={settings.defaultLaudoCity || ''} onChange={(v) => handleChange('defaultLaudoCity', v)} />
          <Input label="Estado padrão" value={settings.defaultLaudoState || ''} onChange={(v) => handleChange('defaultLaudoState', v)} />
          <Textarea
            label="Texto padrão de abertura"
            value={settings.laudoHeaderText || ''}
            onChange={(v) => handleChange('laudoHeaderText', v)}
          />
          <Textarea
            label="Texto padrão de encerramento"
            value={settings.laudoFooterText || ''}
            onChange={(v) => handleChange('laudoFooterText', v)}
          />
        </div>
      </div>

      <div className="card">
        <h3 className="text-heading">Notificações & Comunicação</h3>
        <p className="text-muted">Controle lembretes e remetentes.</p>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          <Input
            label="Dias antes do vencimento para lembrar"
            type="number"
            value={settings.notifyBeforeDueDays ?? ''}
            onChange={(v) => handleChange('notifyBeforeDueDays', v === '' ? undefined : Number(v))}
          />
          <Checkbox
            label="Enviar lembretes por e-mail"
            checked={!!settings.notifyByEmail}
            onChange={(checked) => handleChange('notifyByEmail', checked)}
          />
          <Checkbox
            label="Enviar lembretes por WhatsApp (em breve)"
            checked={!!settings.notifyByWhatsApp}
            onChange={(checked) => handleChange('notifyByWhatsApp', checked)}
          />
          <Input
            label="Nome do remetente"
            value={settings.emailFromName || ''}
            onChange={(v) => handleChange('emailFromName', v)}
            placeholder="Equipe ImobiContract"
          />
          <Input
            label="E-mail do remetente"
            value={settings.emailFromAddress || ''}
            onChange={(v) => handleChange('emailFromAddress', v)}
            placeholder="contato@suaimobiliaria.com"
          />
        </div>
      </div>

      <div className="card">
        <h3 className="text-heading">Assinatura / Plano</h3>
        <p className="text-muted">Status da sua assinatura atual.</p>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          <Info label="Plano" value={subscriptionInfo.plan || 'Plano não definido'} />
          <Info label="Status" value={subscriptionInfo.status} />
          <Info label="Válido até" value={subscriptionInfo.validUntil || '—'} />
        </div>
        <button className="btn primary text-heading" onClick={() => (window.location.href = '/')}>
          Gerenciar plano
        </button>
      </div>

      <div className="card">
        <h3 className="text-heading">Integrações</h3>
        <p className="text-muted">Status das principais integrações.</p>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          <Info label="Mercado Pago" value="Integração configurada (sandbox)" />
          <Info label="IA / Google" value="Ativa para laudos e contratos" />
          <Info label="Assinatura Digital" value="Em breve (Gov.br / e-Notariado)" />
        </div>
      </div>

      <div className="card">
        <h3 className="text-heading">Segurança & Acesso</h3>
        <p className="text-muted">Controles básicos de sessão.</p>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          <Checkbox
            label="Permitir múltiplas sessões ao mesmo tempo"
            checked={!!settings.allowMultiSession}
            onChange={(checked) => handleChange('allowMultiSession', checked)}
          />
          <Checkbox
            label="Ativar autenticação em duas etapas (em breve)"
            checked={!!settings.twoFactorPlanned}
            onChange={(checked) => handleChange('twoFactorPlanned', checked)}
            disabled
          />
        </div>
      </div>

      <div className="card">
        <h3 className="text-heading">Time / Usuários</h3>
        <p className="text-muted">Gestão de permissões e convites estará disponível em breve.</p>
        <button className="btn ghost text-heading" style={{ color: '#0f172a' }} disabled>
          Convidar usuário por e-mail (em breve)
        </button>
      </div>
    </section>
  );
};

const Input = ({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
}: {
  label: string;
  value: string | number;
  onChange: (val: string) => void;
  type?: string;
  placeholder?: string;
}) => (
  <div className="input">
    <label>{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  </div>
);

const Textarea = ({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) => (
  <div className="input" style={{ gridColumn: '1 / -1' }}>
    <label>{label}</label>
    <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
  </div>
);

const Checkbox = ({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) => (
  <label className="checkbox" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} disabled={disabled} />
    <span className="text-body" style={{ color: '#0f172a', fontWeight: 600 }}>
      {label}
    </span>
  </label>
);

const Select = ({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
}) => (
  <div className="input">
    <label>{label}</label>
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

const Info = ({ label, value }: { label: string; value: string }) => (
  <div className="input">
    <label className="text-subheading">{label}</label>
    <div className="text-body">{value || '—'}</div>
  </div>
);

export default Settings;
