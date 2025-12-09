import { useEffect, useMemo, useState } from 'react';
import {
  Tenant,
  getTenants,
  getTenantById,
  createTenant,
  updateTenant,
  deleteTenant,
  Contract,
  MaritalRegime,
  MaritalStatus,
} from '../lib/api';
import EmptyState from '../components/EmptyState';
import InlineAlert from '../components/InlineAlert';

type FormState = {
  id?: string;
  fullName: string;
  cpf: string;
  rg: string;
  rgIssuer: string;
  nationality: string;
  profession: string;
  maritalStatus: MaritalStatus;
  maritalRegime?: MaritalRegime | '';
  spouseName?: string;
  spouseCpf?: string;
  spouseRg?: string;
  isUnionStable?: boolean;
  email?: string;
  phone?: string;
  address: string;
};

const emptyForm: FormState = {
  fullName: '',
  cpf: '',
  rg: '',
  rgIssuer: '',
  nationality: '',
  profession: '',
  maritalStatus: 'SOLTEIRO',
  maritalRegime: '',
  spouseName: '',
  spouseCpf: '',
  spouseRg: '',
  isUnionStable: false,
  email: '',
  phone: '',
  address: '',
};

const maritalStatusOptions = [
  { value: 'SOLTEIRO', label: 'Solteiro(a)' },
  { value: 'CASADO', label: 'Casado(a)' },
  { value: 'UNIAO_ESTAVEL', label: 'União estável' },
  { value: 'DIVORCIADO', label: 'Divorciado(a)' },
  { value: 'VIUVO', label: 'Viúvo(a)' },
];

const maritalRegimeOptions = [
  { value: 'COMUNHAO_PARCIAL', label: 'Comunhão parcial' },
  { value: 'COMUNHAO_TOTAL', label: 'Comunhão total' },
  { value: 'SEPARACAO_TOTAL', label: 'Separação total' },
  { value: 'OUTRO', label: 'Outro' },
];

const Tenants = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const filtered = useMemo(() => tenants, [tenants]);

  const loadTenants = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getTenants(query ? { q: query } : undefined);
      setTenants(data);
    } catch (err: any) {
      setError(err?.message || 'Erro ao carregar inquilinos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTenants();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openNew = () => {
    setForm(emptyForm);
    setSelectedTenant(null);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const openEdit = async (id: string) => {
    setLoadingDetail(true);
    try {
      const data = await getTenantById(id);
      setSelectedTenant(data);
      setForm({
        id: data.id,
        fullName: data.fullName || data.name || '',
        cpf: data.cpf || '',
        rg: data.rg || '',
        rgIssuer: data.rgIssuer || '',
        nationality: data.nationality || '',
        profession: data.profession || '',
        maritalStatus: (data.maritalStatus as MaritalStatus) || 'SOLTEIRO',
        maritalRegime: (data.maritalRegime as MaritalRegime) || '',
        spouseName: data.spouseName || '',
        spouseCpf: data.spouseCpf || '',
        spouseRg: data.spouseRg || '',
        isUnionStable: Boolean(data.isUnionStable),
        email: data.email || '',
        phone: data.phone || '',
        address: data.address || '',
      });
      setShowForm(true);
      setError('');
      setSuccess('');
    } catch (err: any) {
      setError('Não conseguimos carregar os dados do inquilino. Tente novamente.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const submit = async () => {
    if (!form.fullName) {
      setError('Nome completo é obrigatório.');
      return;
    }
    if (!form.cpf) {
      setError('CPF é obrigatório.');
      return;
    }
    if (!form.rg) {
      setError('RG é obrigatório.');
      return;
    }
    if (!form.rgIssuer) {
      setError('Órgão emissor do RG é obrigatório.');
      return;
    }
    if (!form.nationality) {
      setError('Nacionalidade é obrigatória.');
      return;
    }
    if (!form.profession) {
      setError('Profissão é obrigatória.');
      return;
    }
    if (!form.address) {
      setError('Endereço é obrigatório.');
      return;
    }
    if ((form.maritalStatus === 'CASADO' || form.maritalStatus === 'UNIAO_ESTAVEL') && !form.spouseName) {
      setError('Informe o nome do cônjuge.');
      return;
    }
    if (form.maritalStatus === 'CASADO' && !form.maritalRegime) {
      setError('Escolha o regime de casamento.');
      return;
    }
    const cpfClean = form.cpf.replace(/\D/g, '');
    setSaving(true);
    setError('');
    try {
      const payload = {
        fullName: form.fullName,
        cpf: cpfClean,
        rg: form.rg,
        rgIssuer: form.rgIssuer,
        nationality: form.nationality,
        profession: form.profession,
        maritalStatus: form.maritalStatus,
        maritalRegime: (form.maritalRegime as MaritalRegime) || undefined,
        spouseName: form.spouseName || undefined,
        spouseCpf: form.spouseCpf?.replace(/\D/g, '') || undefined,
        spouseRg: form.spouseRg || undefined,
        isUnionStable: form.isUnionStable,
        email: form.email || undefined,
        phone: form.phone || undefined,
        address: form.address,
      };
      if (form.id) {
        const updated = await updateTenant(form.id, payload);
        setTenants((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        setSelectedTenant(updated);
        setSuccess('Inquilino atualizado com sucesso.');
      } else {
        const created = await createTenant(payload);
        setTenants((prev) => [created, ...prev]);
        setSelectedTenant(created);
        setSuccess('Inquilino criado com sucesso.');
      }
      setShowForm(false);
    } catch (err: any) {
      setError('Não foi possível salvar o inquilino agora. Verifique os dados e tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Remover este inquilino?')) return;
    try {
      await deleteTenant(id);
      setTenants((prev) => prev.filter((t) => t.id !== id));
      if (selectedTenant?.id === id) setSelectedTenant(null);
    } catch (err: any) {
      setError(err?.message || 'Erro ao remover.');
    }
  };

  return (
    <section className="page">
      <div className="header">
        <div>
          <h1>Inquilinos</h1>
          <p className="subtitle">Gerencie dados jurídicos e contatos dos inquilinos.</p>
        </div>
        <div className="actions">
          <button className="btn primary" onClick={openNew}>
            + Novo inquilino
          </button>
        </div>
      </div>

      <div className="card" style={{ display: 'grid', gap: 10 }}>
        <div className="input-row">
          <div className="input">
            <label>Buscar por nome ou e-mail</label>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ex.: João, maria@email.com" />
          </div>
          <div className="input" style={{ alignItems: 'flex-end' }}>
            <button className="btn ghost text-heading" style={{ color: '#0f172a' }} onClick={loadTenants} disabled={loading}>
              {loading ? 'Buscando...' : 'Buscar'}
            </button>
          </div>
        </div>
        {error && <InlineAlert type="error" message={error} />}
        {success && <InlineAlert type="success" message={success} />}
        <div className="tenants-table">
          <div className="tenants-header">
            <span>Nome</span>
            <span>E-mail</span>
            <span>Telefone</span>
            <span>CPF</span>
            <span>Contratos</span>
            <span>Ações</span>
          </div>
          {filtered.map((t) => (
            <div key={t.id} className="tenants-row">
              <span className="tenants-name text-heading" style={{ color: '#0f172a' }}>
                {t.fullName || t.name}
              </span>
              <span className="text-body">{t.email || '—'}</span>
              <span className="text-body">{t.phone || '—'}</span>
              <span className="text-body">{t.cpf || '—'}</span>
              <span className="tenants-badges">
                <span className="pill gray text-heading" style={{ color: '#0f172a' }}>
                  Contratos: {t.contracts ? t.contracts.length : 0}
                </span>
              </span>
              <span className="tenants-actions">
                <button className="btn ghost text-heading" style={{ color: '#0f172a' }} onClick={() => openEdit(t.id)}>
                  Ver / Editar
                </button>
                <button className="btn ghost text-heading" style={{ color: '#0f172a' }} onClick={() => remove(t.id)}>
                  Remover
                </button>
              </span>
            </div>
          ))}
          {filtered.length === 0 && (
            <EmptyState
              title="Nenhum inquilino cadastrado"
              description="Cadastre o primeiro inquilino para vincular a contratos e vistorias."
              actionLabel="+ Novo inquilino"
              onAction={openNew}
              icon="👤"
            />
          )}
        </div>
      </div>

      {selectedTenant && (
        <div className="card" style={{ display: 'grid', gap: 10 }}>
          <h3>Detalhes do inquilino</h3>
          {loadingDetail ? (
            <p className="muted">Carregando detalhes...</p>
          ) : (
            <>
              <p className="muted">{selectedTenant.fullName || selectedTenant.name}</p>
              <p className="muted">{selectedTenant.cpf}</p>
            </>
          )}
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            <Info label="E-mail" value={selectedTenant.email || '—'} />
            <Info label="Telefone" value={selectedTenant.phone || '—'} />
            <Info label="CPF" value={selectedTenant.cpf || '—'} />
            <Info label="RG" value={selectedTenant.rg || '—'} />
            <Info label="Órgão emissor" value={selectedTenant.rgIssuer || '—'} />
            <Info label="Profissão" value={selectedTenant.profession || '—'} />
            <Info label="Nacionalidade" value={selectedTenant.nationality || '—'} />
            <Info label="Estado civil" value={selectedTenant.maritalStatus || '—'} />
            <Info label="Regime de casamento" value={selectedTenant.maritalRegime || '—'} />
            <Info label="Cônjuge" value={selectedTenant.spouseName || '—'} />
            <Info label="CPF Cônjuge" value={selectedTenant.spouseCpf || '—'} />
            <Info label="RG Cônjuge" value={selectedTenant.spouseRg || '—'} />
            <Info label="Endereço" value={selectedTenant.address || '—'} />
          </div>
          {selectedTenant.contracts && selectedTenant.contracts.length > 0 && (
            <div>
              <h4>Contratos vinculados</h4>
              <div className="dash-recent-list">
                {selectedTenant.contracts.map((c: Contract) => (
                  <div key={c.id} className="dash-recent-item">
                    <strong>{c.titulo}</strong>
                    <p className="dash-recent-sub">{c.endereco}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {showForm && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 720 }}>
            <div className="modal-header">
              <div className="header" style={{ margin: 0 }}>
                <h3 style={{ margin: 0 }}>{form.id ? 'Editar inquilino' : 'Novo inquilino'}</h3>
                <button
                  className="btn ghost text-heading"
                  style={{ color: '#0f172a' }}
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Fechar
                </button>
              </div>
            </div>
            <div className="modal-body">
              {error && <InlineAlert type="error" message={error} />}
              {success && <InlineAlert type="success" message={success} />}
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="input">
                  <label>Nome completo *</label>
                  <input value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} />
                </div>
                <div className="input">
                  <label>CPF *</label>
                  <input
                    value={form.cpf}
                    onChange={(e) => setForm((p) => ({ ...p, cpf: e.target.value.replace(/[^\d.-]/g, '') }))}
                    placeholder="000.000.000-00"
                  />
                </div>
                <div className="input">
                  <label>E-mail</label>
                  <input value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
                </div>
                <div className="input">
                  <label>Telefone</label>
                  <input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
                </div>
                <div className="input">
                  <label>RG *</label>
                  <input
                    value={form.rg}
                    onChange={(e) => setForm((p) => ({ ...p, rg: e.target.value.replace(/[^\dA-Za-z.-]/g, '') }))}
                    placeholder="00.000.000-0"
                  />
                </div>
                <div className="input">
                  <label>Órgão emissor *</label>
                  <input
                    value={form.rgIssuer}
                    onChange={(e) => setForm((p) => ({ ...p, rgIssuer: e.target.value }))}
                    placeholder="SSP/SP, etc."
                  />
                </div>
                <div className="input">
                  <label>Nacionalidade *</label>
                  <input
                    value={form.nationality}
                    onChange={(e) => setForm((p) => ({ ...p, nationality: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>Profissão *</label>
                  <input
                    value={form.profession}
                    onChange={(e) => setForm((p) => ({ ...p, profession: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>Estado civil *</label>
                  <select
                    value={form.maritalStatus}
                    onChange={(e) => setForm((p) => ({ ...p, maritalStatus: e.target.value as MaritalStatus }))}
                  >
                    {maritalStatusOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                {(form.maritalStatus === 'CASADO' || form.maritalStatus === 'UNIAO_ESTAVEL') && (
                  <>
                    <div className="input">
                      <label>Regime de casamento {form.maritalStatus === 'CASADO' ? '*' : ''}</label>
                      <select
                        value={form.maritalRegime}
                        onChange={(e) => setForm((p) => ({ ...p, maritalRegime: e.target.value as MaritalRegime }))}
                      >
                        <option value="">Selecione</option>
                        {maritalRegimeOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="input">
                      <label>Nome do cônjuge *</label>
                      <input
                        value={form.spouseName}
                        onChange={(e) => setForm((p) => ({ ...p, spouseName: e.target.value }))}
                      />
                    </div>
                    <div className="input">
                      <label>CPF do cônjuge</label>
                      <input
                        value={form.spouseCpf}
                        onChange={(e) => setForm((p) => ({ ...p, spouseCpf: e.target.value.replace(/[^\d.-]/g, '') }))}
                        placeholder="000.000.000-00"
                      />
                    </div>
                    <div className="input">
                      <label>RG do cônjuge</label>
                      <input
                        value={form.spouseRg}
                        onChange={(e) => setForm((p) => ({ ...p, spouseRg: e.target.value }))}
                      />
                    </div>
                    <div className="input" style={{ gridColumn: '1 / -1' }}>
                      <label className="checkbox">
                        <input
                          type="checkbox"
                          checked={!!form.isUnionStable}
                          onChange={(e) => setForm((p) => ({ ...p, isUnionStable: e.target.checked }))}
                        />
                        <span>O casal possui união estável formalizada</span>
                      </label>
                    </div>
                  </>
                )}
                <div className="input" style={{ gridColumn: '1 / -1' }}>
                  <label>Endereço completo *</label>
                  <input
                    value={form.address}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                    placeholder="Rua, número, bairro, cidade/UF"
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn ghost" onClick={() => setShowForm(false)} disabled={saving}>
                Cancelar
              </button>
              <button className="btn primary" onClick={submit} disabled={saving}>
                {saving ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

const Info = ({ label, value }: { label: string; value: any }) => (
  <div className="input">
    <label>{label}</label>
    <div>{value || '—'}</div>
  </div>
);

export default Tenants;
