import { useEffect, useMemo, useState } from 'react';
import {
  Landlord,
  getLandlords,
  getLandlordById,
  createLandlord,
  updateLandlord,
  deleteLandlord,
  Contract,
  MaritalStatus,
  MaritalRegime,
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

const Landlords = () => {
  const [landlords, setLandlords] = useState<Landlord[]>([]);
  const [selectedLandlord, setSelectedLandlord] = useState<Landlord | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const filtered = useMemo(() => landlords, [landlords]);

  const loadLandlords = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getLandlords(query ? { q: query } : undefined);
      setLandlords(data);
    } catch (err: any) {
      setError(err?.message || 'Erro ao carregar locadores.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLandlords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openNew = () => {
    setForm(emptyForm);
    setSelectedLandlord(null);
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const openEdit = async (id: string) => {
    setLoadingDetail(true);
    try {
      const data = await getLandlordById(id);
      setSelectedLandlord(data);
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
      setError('Não conseguimos carregar os dados do locador. Tente novamente.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const submit = async () => {
    if (!form.fullName) return setError('Nome completo é obrigatório.');
    if (!form.cpf) return setError('CPF é obrigatório.');
    if (!form.rg) return setError('RG é obrigatório.');
    if (!form.rgIssuer) return setError('Órgão emissor do RG é obrigatório.');
    if (!form.nationality) return setError('Nacionalidade é obrigatória.');
    if (!form.profession) return setError('Profissão é obrigatória.');
    if (!form.address) return setError('Endereço é obrigatório.');
    if ((form.maritalStatus === 'CASADO' || form.maritalStatus === 'UNIAO_ESTAVEL') && !form.spouseName) {
      return setError('Informe o nome do cônjuge.');
    }
    if (form.maritalStatus === 'CASADO' && !form.maritalRegime) {
      return setError('Escolha o regime de casamento.');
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
        const updated = await updateLandlord(form.id, payload as any);
        setLandlords((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        setSelectedLandlord(updated);
        setSuccess('Locador atualizado com sucesso.');
      } else {
        const created = await createLandlord(payload as any);
        setLandlords((prev) => [created, ...prev]);
        setSelectedLandlord(created);
        setSuccess('Locador criado com sucesso.');
      }
      setShowForm(false);
    } catch (err: any) {
      setError('Não foi possível salvar o locador agora. Verifique os dados e tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Remover este locador?')) return;
    try {
      await deleteLandlord(id);
      setLandlords((prev) => prev.filter((t) => t.id !== id));
      if (selectedLandlord?.id === id) setSelectedLandlord(null);
    } catch (err: any) {
      setError(err?.message || 'Erro ao remover.');
    }
  };

  return (
    <section className="page">
      <div className="header">
        <div>
          <h1>Locadores</h1>
          <p className="subtitle">Cadastre proprietários e mantenha os dados jurídicos organizados.</p>
        </div>
        <div className="actions">
          <button className="btn primary" onClick={openNew}>
            + Novo locador
          </button>
        </div>
      </div>

      <div className="card" style={{ display: 'grid', gap: 10 }}>
        <div className="input-row">
          <div className="input">
            <label>Buscar por nome ou e-mail</label>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ex.: Ana, joao@email.com" />
          </div>
          <div className="input" style={{ alignItems: 'flex-end' }}>
            <button className="btn ghost" onClick={loadLandlords} disabled={loading}>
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
              <span className="tenants-name">{t.fullName || t.name}</span>
              <span>{t.email || '—'}</span>
              <span>{t.phone || '—'}</span>
              <span>{t.cpf || '—'}</span>
              <span className="tenants-badges">
                <span className="pill gray">Contratos: {t.contracts ? t.contracts.length : 0}</span>
              </span>
              <span className="tenants-actions">
                <button className="btn ghost" onClick={() => openEdit(t.id)}>
                  Ver / Editar
                </button>
                <button className="btn ghost" onClick={() => remove(t.id)}>
                  Remover
                </button>
              </span>
            </div>
          ))}
          {filtered.length === 0 && (
            <EmptyState
              title="Nenhum locador cadastrado"
              description="Cadastre o primeiro proprietário para vincular aos contratos e vistorias."
              actionLabel="+ Novo locador"
              onAction={openNew}
              icon="🏢"
            />
          )}
        </div>
      </div>

      {selectedLandlord && (
        <div className="card" style={{ display: 'grid', gap: 10 }}>
          <h3>Detalhes do locador</h3>
          {loadingDetail ? (
            <p className="muted">Carregando detalhes...</p>
          ) : (
            <>
              <p className="muted">{selectedLandlord.fullName || selectedLandlord.name}</p>
              <p className="muted">{selectedLandlord.cpf}</p>
            </>
          )}
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            <Info label="E-mail" value={selectedLandlord.email || '—'} />
            <Info label="Telefone" value={selectedLandlord.phone || '—'} />
            <Info label="CPF" value={selectedLandlord.cpf || '—'} />
            <Info label="RG" value={selectedLandlord.rg || '—'} />
            <Info label="Órgão emissor" value={selectedLandlord.rgIssuer || '—'} />
            <Info label="Profissão" value={selectedLandlord.profession || '—'} />
            <Info label="Nacionalidade" value={selectedLandlord.nationality || '—'} />
            <Info label="Estado civil" value={selectedLandlord.maritalStatus || '—'} />
            <Info label="Regime de casamento" value={selectedLandlord.maritalRegime || '—'} />
            <Info label="Cônjuge" value={selectedLandlord.spouseName || '—'} />
            <Info label="CPF Cônjuge" value={selectedLandlord.spouseCpf || '—'} />
            <Info label="RG Cônjuge" value={selectedLandlord.spouseRg || '—'} />
            <Info label="Endereço" value={selectedLandlord.address || '—'} />
          </div>
          {selectedLandlord.contracts && selectedLandlord.contracts.length > 0 && (
            <div>
              <h4>Contratos vinculados</h4>
              <div className="dash-recent-list">
                {selectedLandlord.contracts.map((c: Contract) => (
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
                <h3 style={{ margin: 0 }}>{form.id ? 'Editar locador' : 'Novo locador'}</h3>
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

export default Landlords;
