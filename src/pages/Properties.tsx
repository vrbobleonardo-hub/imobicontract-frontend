import { useEffect, useState } from 'react';
import { Property, getProperties, createProperty, updateProperty, deleteProperty } from '../lib/api';
import InlineAlert from '../components/InlineAlert';
import EmptyState from '../components/EmptyState';
import Card from '../components/ui/Card';

const defaultForm: Partial<Property> = {
  title: '',
  address: '',
  city: '',
  state: '',
  zipCode: '',
  type: '',
  status: '',
  landlordName: '',
  landlordContact: '',
  notes: '',
};

const PropertiesPage = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [form, setForm] = useState<Partial<Property>>(defaultForm);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProperties();
      setProperties(data);
    } catch (err: any) {
      setError(err?.message || 'Não foi possível carregar os imóveis.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.address || !form.city) {
      setError('Preencha título, endereço e cidade.');
      return;
    }
    setSaving(true);
    setError(null);
    setSuccess('');
    try {
      if (form.id) {
        const updated = await updateProperty(form.id, form);
        setProperties((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        setSuccess('Imóvel atualizado com sucesso.');
      } else {
        const created = await createProperty(form);
        setProperties((prev) => [created, ...prev]);
        setSuccess('Imóvel criado com sucesso.');
      }
      setForm(defaultForm);
    } catch (err: any) {
      setError(err?.message || 'Erro ao salvar imóvel.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (p: Property) => {
    setForm(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Excluir este imóvel?')) return;
    try {
      await deleteProperty(id);
      setProperties((prev) => prev.filter((p) => p.id !== id));
      setSuccess('Imóvel excluído.');
    } catch (err: any) {
      setError(err?.message || 'Erro ao excluir imóvel.');
    }
  };

  return (
    <section className="page">
      <Card>
        <div className="header">
          <div>
            <p className="eyebrow">Portfólio</p>
            <h1>Imóveis</h1>
            <p className="subtitle">Gerencie a carteira de imóveis do corretor.</p>
          </div>
        </div>
      </Card>

      {error && <InlineAlert type="error" message={error} />}
      {success && <InlineAlert type="success" message={success} />}

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>{form.id ? 'Editar imóvel' : 'Novo imóvel'}</h3>
        <form className="grid" style={{ gap: 10 }} onSubmit={handleSubmit}>
          <div className="input">
            <label>Título *</label>
            <input
              value={form.title || ''}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Apto 34 – Fênix"
            />
          </div>
          <div className="input">
            <label>Endereço *</label>
            <input
              value={form.address || ''}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="Rua, número, bairro"
            />
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
            <div className="input">
              <label>Cidade *</label>
              <input value={form.city || ''} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
            </div>
            <div className="input">
              <label>Estado</label>
              <input value={form.state || ''} onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))} />
            </div>
            <div className="input">
              <label>CEP</label>
              <input value={form.zipCode || ''} onChange={(e) => setForm((p) => ({ ...p, zipCode: e.target.value }))} />
            </div>
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
            <div className="input">
              <label>Tipo</label>
              <input value={form.type || ''} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))} />
            </div>
            <div className="input">
              <label>Status</label>
              <input value={form.status || ''} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} />
            </div>
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            <div className="input">
              <label>Proprietário</label>
              <input
                value={form.landlordName || ''}
                onChange={(e) => setForm((p) => ({ ...p, landlordName: e.target.value }))}
              />
            </div>
            <div className="input">
              <label>Contato do proprietário</label>
              <input
                value={form.landlordContact || ''}
                onChange={(e) => setForm((p) => ({ ...p, landlordContact: e.target.value }))}
              />
            </div>
          </div>
          <div className="input">
            <label>Notas</label>
            <textarea value={form.notes || ''} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
          </div>
          <div className="actions">
            <button className="btn primary" type="submit" disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar imóvel'}
            </button>
            {form.id && (
              <button className="btn ghost" type="button" onClick={() => setForm(defaultForm)}>
                Cancelar edição
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Minha carteira de imóveis</h3>
        {loading ? (
          <p className="muted">Carregando imóveis...</p>
        ) : properties.length === 0 ? (
          <EmptyState
            title="Nenhum imóvel cadastrado"
            description="Cadastre um imóvel para iniciar a gestão da carteira."
            icon="🏠"
          />
        ) : (
          <div className="list">
            {properties.map((p) => (
              <div key={p.id} className="list-row" style={{ display: 'grid', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontWeight: 700 }}>{p.title}</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn ghost" onClick={() => handleEdit(p)}>
                      Editar
                    </button>
                    <button className="btn danger" onClick={() => handleDelete(p.id)}>
                      Excluir
                    </button>
                  </div>
                </div>
                <div className="muted">
                  {p.address} • {p.city}
                  {p.state ? `/${p.state}` : ''} {p.zipCode ? `• CEP ${p.zipCode}` : ''}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {p.type && <span className="pill gray">{p.type}</span>}
                  {p.status && <span className="pill amber">{p.status}</span>}
                  {p.landlordName && <span className="pill green">Prop: {p.landlordName}</span>}
                </div>
                {p.notes && <p className="muted" style={{ margin: 0 }}>{p.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default PropertiesPage;
