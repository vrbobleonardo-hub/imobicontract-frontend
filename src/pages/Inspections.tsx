import { useEffect, useMemo, useState } from 'react';
import {
  Inspection,
  createInspection,
  generateInspectionDraft,
  getDashboardSummary,
  getInspections,
  getInspectionById,
  getContracts,
  getTenants,
  analyzeInspectionWithImages,
  InspectionVisionResponse,
  Contract,
  Tenant,
} from '../lib/api';
import { buildInspectionReportText, InspectionReportFormData } from '../utils/inspectionReport';
import EmptyState from '../components/EmptyState';
import InlineAlert from '../components/InlineAlert';
import InspectionEnvironmentCard from '../components/inspections/InspectionEnvironmentCard';
import InspectionStatusEditor from '../components/inspections/InspectionStatusEditor';
import InspectionAddendums from '../components/inspections/InspectionAddendums';
import InspectionManualNotes from '../components/inspections/InspectionManualNotes';
import Card from '../components/ui/Card';

type LocalInspectionPhoto = {
  id: string;
  file: File;
  ambiente: string;
  nota: string;
  previewUrl: string;
};

const statusOptions = [
  { value: 'todos', label: 'Todos os Status' },
  { value: 'pendente', label: 'Pendente' },
  { value: 'em_andamento', label: 'Em andamento' },
  { value: 'concluida', label: 'Concluída' },
  { value: 'cancelada', label: 'Cancelada' },
];

const typeOptions = [
  { value: 'todos', label: 'Todos os Tipos' },
  { value: 'entrada', label: 'Entrada' },
  { value: 'saída', label: 'Saída' },
  { value: 'cautelar', label: 'Cautelar' },
];

const Inspections = () => {
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('todos');
  const [tipo, setTipo] = useState('todos');
  const [summary, setSummary] = useState({
    totalInspections: 0,
    pendingInspections: 0,
  });
  const [iaOpen, setIaOpen] = useState(false);
  const [iaDescription, setIaDescription] = useState('');
  const [iaDraft, setIaDraft] = useState('');
  const [iaLoading, setIaLoading] = useState(false);
  const [form, setForm] = useState({
    endereco: '',
    tipo: 'entrada',
    status: 'pendente',
  });
  const [photos, setPhotos] = useState<LocalInspectionPhoto[]>([]);
  const [visionResult, setVisionResult] = useState<InspectionVisionResponse | null>(null);
  const [reportData, setReportData] = useState<InspectionReportFormData>({
    tipoVistoria: 'entrada',
    dataVistoria: '',
    cidadeUf: '',
    endereco: '',
    nomeLocador: '',
    nomeLocatario: '',
  });
  const [availableContracts, setAvailableContracts] = useState<Contract[]>([]);
  const [availableTenants, setAvailableTenants] = useState<Tenant[]>([]);
  const [selectedContractId, setSelectedContractId] = useState('');
  const [selectedTenantId, setSelectedTenantId] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedInspectionId, setSelectedInspectionId] = useState<number | null>(null);
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  async function handleSelectInspection(id: number) {
    setSelectedInspectionId(id);
    setDetailLoading(true);
    setDetailError('');
    try {
      const detail = await getInspectionById(id);
      setSelectedInspection(detail);
    } catch (err: any) {
      setDetailError(err?.message || 'Não foi possível carregar a vistoria selecionada.');
      setSelectedInspection(null);
    } finally {
      setDetailLoading(false);
    }
  }

  const load = async () => {
    setLoading(true);
    setError(null);
    setSuccessMessage('');
    setDetailError('');
    try {
      const [data, dash, contractsList, tenantsList] = await Promise.all([
        getInspections({ q: search || undefined, status, tipo }),
        getDashboardSummary(),
        getContracts({ status: 'todos', tipo: 'todos' }),
        getTenants(),
      ]);
      setInspections(data);
      setAvailableContracts(contractsList);
      setAvailableTenants(tenantsList);
      setSummary({
        totalInspections: dash.totalInspections,
        pendingInspections: dash.pendingInspections,
      });
      if (!selectedInspectionId && data.length > 0) {
        handleSelectInspection(data[0].id);
      }
    } catch (err) {
      console.error(err);
      setError('Não foi possível carregar as vistorias. Verifique sua conexão e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleContractSelect = (id: string) => {
    setSelectedContractId(id);
    const contract = availableContracts.find((c) => c.id === id);
    if (contract) {
      setForm((p) => ({
        ...p,
        endereco: p.endereco || contract.fullAddress || contract.endereco,
      }));
      setReportData((p) => ({
        ...p,
        endereco: p.endereco || contract.fullAddress || contract.endereco,
        nomeLocador: contract.landlords?.[0]?.fullName || p.nomeLocador,
        nomeLocatario: contract.tenants?.[0]?.fullName || p.nomeLocatario,
        cidadeUf:
          contract.city && contract.state ? `${contract.city}/${contract.state}` : p.cidadeUf,
      }));
      if (contract.tenants && contract.tenants[0]) {
        setSelectedTenantId((prev) => prev || contract.tenants![0].id);
      }
    }
  };

  const handleTenantSelect = (id: string) => {
    setSelectedTenantId(id);
    const tenant = availableTenants.find((t) => t.id === id);
    if (tenant) {
      setReportData((p) => ({
        ...p,
        nomeLocatario: tenant.fullName,
        endereco: p.endereco || tenant.address || form.endereco,
      }));
      if (!form.endereco && tenant.address) {
        setForm((p) => ({ ...p, endereco: tenant.address || p.endereco }));
      }
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.endereco || !form.tipo) return;
    setLoading(true);
    setError(null);
    setSuccessMessage('');
    try {
      const created = await createInspection({
        ...form,
        contractId: selectedContractId || undefined,
        tenantId: selectedTenantId || undefined,
      });
      setInspections((prev) => [...prev, created]);
      setForm({ endereco: '', tipo: 'entrada', status: 'pendente' });
      setSelectedContractId('');
      setSelectedTenantId('');
      setSuccessMessage('Vistoria cadastrada com sucesso.');
      setSelectedInspectionId(created.id);
      setSelectedInspection(created);
    } catch (err) {
      console.error(err);
      setError((err as Error)?.message || 'Não foi possível salvar a vistoria. Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateIa = async () => {
    if (!iaDescription.trim()) return;
    setIaLoading(true);
    try {
      const draft = await generateInspectionDraft(iaDescription.trim());
      setIaDraft(draft);
      if (!form.endereco) setForm((p) => ({ ...p, endereco: draft.slice(0, 60) }));
    } catch (err) {
      console.error(err);
    } finally {
      setIaLoading(false);
    }
  };

  const cards = useMemo(
    () => [
      { title: 'Total de vistorias', value: summary.totalInspections },
      { title: 'Pendentes', value: summary.pendingInspections },
    ],
    [summary]
  );

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newItems: LocalInspectionPhoto[] = Array.from(files).map((file, idx) => ({
      id: `${Date.now()}-${idx}`,
      file,
      ambiente: '',
      nota: '',
      previewUrl: URL.createObjectURL(file),
    }));
    setPhotos((prev) => [...prev, ...newItems]);
  };

  const updatePhoto = (id: string, data: Partial<LocalInspectionPhoto>) => {
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  // Libera URLs geradas para não acumular na memória
  useEffect(() => {
    return () => {
      photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
  }, [photos]);

  const handleAnalyze = async () => {
    if (!form.endereco || !form.tipo || photos.length === 0) return;
    setAnalyzing(true);
    setError(null);
    setSuccessMessage('');
    setVisionResult(null);
    try {
      const linkedContract = availableContracts.find((c) => c.id === selectedContractId);
      const metadata = {
        locadores: linkedContract?.landlords?.map((l) => l.fullName) || [],
        locatarios: linkedContract?.tenants?.map((t) => t.fullName) || [],
        cidadeUf:
          linkedContract?.city && linkedContract?.state
            ? `${linkedContract.city}/${linkedContract.state}`
            : undefined,
        tipoVistoria: form.tipo.toUpperCase(),
        objetoVistoria: linkedContract?.propertyDescription || linkedContract?.fullAddress || form.endereco,
      };
      const res = await analyzeInspectionWithImages({
        endereco: form.endereco,
        tipo: form.tipo,
        observacoes: iaDescription || undefined,
        metadata,
        fotos: photos.map((p) => ({
          file: p.file,
          ambiente: p.ambiente,
          nota: p.nota,
        })),
      });
      setVisionResult(res);
      console.log('INSPECTION AI RESULT =>', res);
      const selectedContract = availableContracts.find((c) => c.id === selectedContractId);
      const selectedTenant = availableTenants.find((t) => t.id === selectedTenantId);
      setReportData((prev) => ({
        ...prev,
        endereco: prev.endereco || form.endereco,
        tipoVistoria: (form.tipo as 'entrada' | 'saida' | 'cautelar') || prev.tipoVistoria,
        nomeLocador: prev.nomeLocador || selectedContract?.landlords?.[0]?.fullName || prev.nomeLocador,
        nomeLocatario:
          prev.nomeLocatario ||
          selectedContract?.tenants?.[0]?.fullName ||
          selectedTenant?.fullName ||
          prev.nomeLocatario,
        cidadeUf:
          prev.cidadeUf ||
          (selectedContract?.city && selectedContract?.state ? `${selectedContract.city}/${selectedContract.state}` : ''),
      }));
    } catch (err) {
      setError((err as Error).message);
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveInspectionFromVision = async () => {
    if (!visionResult) {
      setError('Nenhuma análise de IA encontrada. Gere a análise com fotos antes de salvar.');
      return;
    }
    if (!form.endereco || !form.tipo) return;
    try {
      const created = await createInspection({
        endereco: form.endereco,
        tipo: form.tipo,
        status: 'pendente',
        data: new Date().toISOString(),
        createdFromAi: true,
        aiSummary: visionResult.laudoGeral,
        aiJson: visionResult,
        contractId: selectedContractId || undefined,
        tenantId: selectedTenantId || undefined,
      });
      setInspections((prev) => [...prev, created]);
      setSuccessMessage('Vistoria salva com sucesso com laudo da IA.');
      setPhotos([]);
      setVisionResult(null);
      setIaDescription('');
    } catch (err) {
      console.error(err);
      setError((err as Error)?.message || 'Não foi possível salvar a vistoria com laudo. Tente novamente.');
    }
  };

  const reportReady =
    visionResult &&
    reportData.tipoVistoria &&
    reportData.dataVistoria &&
    reportData.cidadeUf &&
    reportData.endereco &&
    reportData.nomeLocador &&
    reportData.nomeLocatario;

  const reportText = useMemo(() => {
    if (!reportReady || !visionResult) return '';
    return buildInspectionReportText(reportData, visionResult);
  }, [reportReady, reportData, visionResult]);

  const environments = useMemo(() => {
    if (!selectedInspection?.aiJson) return [];
    let data = selectedInspection.aiJson;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch {
        return [];
      }
    }
    const fotos = data?.fotos;
    if (!Array.isArray(fotos)) return [];
    return fotos.map((foto: any, idx: number) => {
      const previewFromUpload =
        photos.find((p) => p.id === foto.fotoId || p.file?.name === foto.fotoId)?.previewUrl || undefined;
      const preview = foto.fileUrl || foto.previewDataUrl || previewFromUpload;
      return {
        id: `${foto.fotoId || idx}`,
        ambiente: foto.ambiente || 'Ambiente',
        photoLabel: foto.fileName || `Foto ${foto.fotoId || idx + 1}`,
        descricaoAmbiente: foto.descricaoAmbiente || foto.descricao || 'Ambiente sem descrição detalhada.',
        resumo: foto.problemaResumo || foto.resumoCurto || foto.descricao || '',
        recomendacao: foto.acaoRecomendada,
        severidade: foto.severidade || (foto.danos && foto.danos[0]?.severidade) || 'sem_danos',
        fotoPreviewUrl: preview,
        descricaoDanos: foto.descricaoDanos,
        possiveisCausas: foto.possiveisCausas,
        riscosSeNaoTratar: foto.riscosSeNaoTratar,
      };
    });
  }, [selectedInspection, photos]);

  const report = useMemo(() => {
    if (!selectedInspection?.aiJson) return null;
    let data = selectedInspection.aiJson;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch {
        return null;
      }
    }
    return {
      header: data.header,
      resumoGeral: data.resumoGeral || data.laudoGeral,
      ambientes: data.ambientes || [],
    };
  }, [selectedInspection]);

  const addendums = useMemo(() => {
    if (!selectedInspection?.aiJson) return [];
    let data = selectedInspection.aiJson;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch {
        return [];
      }
    }
    return Array.isArray(data?.aditivos) ? data.aditivos : [];
  }, [selectedInspection]);

  const manualNotes = useMemo(() => {
    if (!selectedInspection?.aiJson) return [];
    let data = selectedInspection.aiJson;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch {
        return [];
      }
    }
    return Array.isArray(data?.manualNotes) ? data.manualNotes : [];
  }, [selectedInspection]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => {
          if (prev === null) return prev;
          return (prev + 1) % environments.length;
        });
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => {
          if (prev === null) return prev;
          return (prev - 1 + environments.length) % environments.length;
        });
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightboxIndex, environments.length]);

  return (
    <section className="page">
      <Card>
        <div className="header">
          <div>
            <p className="eyebrow">Operações</p>
            <h1>Vistorias</h1>
            <p className="subtitle">Cadastre vistorias, gere laudos com IA e acompanhe status.</p>
          </div>
          <div className="actions">
            <button className="btn primary" onClick={() => setIaOpen(true)}>
              + Nova Vistoria
            </button>
          </div>
        </div>
      </Card>

      {error && <InlineAlert type="error" message={error} />}
      {successMessage && <InlineAlert type="success" message={successMessage} />}

      <div className="grid metrics">
        {cards.map((c) => (
          <div key={c.title} className="card">
            <p className="card-muted text-subheading">{c.title}</p>
            <h2 className="text-heading" style={{ margin: '6px 0 0', fontSize: 26 }}>
              {c.value}
            </h2>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="input-row">
          <div className="input">
            <label>Buscar por endereço ou vistoriador…</label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ex.: Rua das Flores"
            />
          </div>
          <div className="input">
            <label>Tipo</label>
            <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
              {typeOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="input">
            <label>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {statusOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="input" style={{ alignSelf: 'flex-end' }}>
            <button className="btn ghost" onClick={load} disabled={loading}>
              Filtrar
            </button>
          </div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, alignItems: 'start' }}>
        <div className="card" style={{ display: 'grid', gap: 10 }}>
          <div className="header" style={{ alignItems: 'center' }}>
            <div>
              <p className="section-title">Vistorias</p>
              <p className="section-subtitle">Selecione para ver detalhes ou crie uma nova.</p>
            </div>
            <button className="btn primary" onClick={() => setIaOpen(true)}>
              + Nova vistoria
            </button>
          </div>
          {inspections.length === 0 ? (
            <EmptyState
              title="Nenhuma vistoria cadastrada"
              description="Crie uma vistoria de entrada, saída ou cautelar e gere laudos com apoio da IA."
              actionLabel="+ Nova vistoria"
              onAction={() => setIaOpen(true)}
              icon="🔎"
            />
          ) : (
            <div className="list" style={{ maxHeight: 520, overflowY: 'auto' }}>
              {inspections.map((i) => (
                <button
                  key={i.id}
                  className="list-row"
                  style={{
                    border: selectedInspectionId === i.id ? '2px solid #2563eb' : '1px solid var(--border)',
                    textAlign: 'left',
                  }}
                  onClick={() => handleSelectInspection(i.id)}
                >
                  <div style={{ fontWeight: 700 }}>{i.endereco}</div>
                  <div className="muted">{new Date(i.data).toLocaleDateString()}</div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span className="pill gray">{i.tipo}</span>
                    <span className="pill amber">{i.status}</span>
                    {i.createdFromAi && (
                      <span className="pill" style={{ background: '#e0e7ff', color: '#4338ca' }}>
                        IA
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ display: 'grid', gap: 12 }}>
          <div className="header" style={{ alignItems: 'center' }}>
            <div>
              <p className="section-title">Detalhe da vistoria</p>
              <p className="section-subtitle">
                Veja resumo da IA e análise por ambiente. Selecione uma vistoria na lista ao lado.
              </p>
            </div>
          </div>
          {detailLoading && <p className="muted">Carregando vistoria...</p>}
          {detailError && <InlineAlert type="error" message={detailError} />}
          {!selectedInspection && !detailLoading && !detailError && (
            <EmptyState
              title="Nenhuma vistoria selecionada"
              description="Selecione uma vistoria na lista ou crie uma nova."
              icon="📋"
            />
          )}
          {selectedInspection && !detailLoading && !detailError && (
            <div className="grid" style={{ gap: 10 }}>
              <div className="card" style={{ background: '#fff' }}>
                <div className="header" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <p className="section-title">Laudo de vistoria</p>
                    <p className="section-subtitle">Informações completas da vistoria gerada pela IA.</p>
                  </div>
                  <button
                    className="btn ghost"
                    onClick={async () => {
                      if (!selectedInspectionId) return;
                      try {
                        const res = await fetch(`${(import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:4000'}/api/inspections/${selectedInspectionId}/report-pdf`);
                        const blob = await res.blob();
                        const url = window.URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `Laudo-Vistoria-${selectedInspection?.endereco || selectedInspectionId}.pdf`;
                        a.click();
                        window.URL.revokeObjectURL(url);
                      } catch (err) {
                        setDetailError('Não foi possível gerar o PDF agora.');
                      }
                    }}
                  >
                    Exportar PDF
                  </button>
                </div>
                <div className="grid" style={{ gap: 6 }}>
                  <div className="input">
                    <label className="text-subheading">Locador(es)</label>
                    <div className="text-body">{report?.header?.locadores?.join(', ') || 'Não informado'}</div>
                  </div>
                  <div className="input">
                    <label className="text-subheading">Locatário(s)</label>
                    <div className="text-body">{report?.header?.locatarios?.join(', ') || 'Não informado'}</div>
                  </div>
                  <div className="input">
                    <label className="text-subheading">Objeto da vistoria</label>
                    <div className="text-body">{report?.header?.objetoVistoria || selectedInspection.endereco}</div>
                  </div>
                  <div className="input" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                    <div>
                      <label className="text-subheading">Tipo</label>
                      <div className="text-body">{report?.header?.tipoVistoria || selectedInspection.tipo}</div>
                    </div>
                    <div>
                      <label className="text-subheading">Data</label>
                      <div className="text-body">{report?.header?.data || new Date(selectedInspection.data).toLocaleDateString()}</div>
                    </div>
                    <div>
                      <label className="text-subheading">Cidade/UF</label>
                      <div className="text-body">{report?.header?.cidadeUf || 'Não informado'}</div>
                    </div>
                  </div>
                  <div className="input">
                    <label className="text-subheading">Resumo geral</label>
                    <div className="text-body" style={{ whiteSpace: 'pre-wrap', color: '#475569', fontWeight: 500 }}>
                      {report?.resumoGeral || selectedInspection.aiSummary || 'Resumo não disponível.'}
                    </div>
                  </div>
                </div>

                {report?.ambientes?.length ? (
                  <div style={{ marginTop: 12, display: 'grid', gap: 12 }}>
                    {report.ambientes.map((amb: any, idx: number) => (
                      <div key={idx} className="card" style={{ background: '#f8fafc', border: '1px solid #e5e7eb' }}>
                        <h4 style={{ margin: 0 }}>{amb.ambiente || 'Ambiente'}</h4>
                        <p className="muted" style={{ marginTop: 4 }}>{amb.resumoAmbiente || ''}</p>
                        <div style={{ display: 'grid', gap: 6 }}>
                          {(amb.itens || []).map((item: any, j: number) => (
                            <div key={j} style={{ borderTop: '1px solid #e5e7eb', paddingTop: 6 }}>
                              <strong>{item.item || 'Item'}</strong>
                              <p style={{ margin: '4px 0', color: '#0f172a' }}>{item.estadoGeral || ''}</p>
                              {item.descricaoDanos && <p className="muted" style={{ margin: '4px 0' }}>Problema: {item.descricaoDanos}</p>}
                              {item.possiveisCausas && <p className="muted" style={{ margin: '4px 0' }}>Possíveis causas: {item.possiveisCausas}</p>}
                              {item.riscosSeNaoTratar && <p className="muted" style={{ margin: '4px 0' }}>Riscos se não tratar: {item.riscosSeNaoTratar}</p>}
                              {item.acaoRecomendada && <p className="muted" style={{ margin: '4px 0' }}>Ação recomendada: {item.acaoRecomendada}</p>}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="muted">Sem detalhes de ambientes para esta vistoria.</p>
                )}
              </div>

              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                <div className="input">
                  <label className="text-subheading">Endereço / título</label>
                  <div className="text-body">{selectedInspection.endereco}</div>
                </div>
                <div className="input">
                  <label className="text-subheading">Tipo</label>
                  <div className="text-body">
                    <span className="pill gray">{selectedInspection.tipo}</span>
                  </div>
                </div>
                <div className="input">
                  <label className="text-subheading">Status</label>
                  <div className="text-body">
                    <span className="pill amber">{selectedInspection.status}</span>
                  </div>
                </div>
                <div className="input">
                  <label className="text-subheading">Data</label>
                  <div className="text-body">{new Date(selectedInspection.data).toLocaleDateString()}</div>
                </div>
              </div>

              <div className="card" style={{ background: '#f9fafb' }}>
                <h3 className="text-heading" style={{ marginTop: 0 }}>Resumo da vistoria com IA</h3>
                <p className="text-muted" style={{ marginTop: 4 }}>
                  {selectedInspection.aiSummary || 'Resumo da IA ainda não disponível para esta vistoria.'}
                </p>
              </div>

              {selectedInspection && (
                <>
                  <InspectionStatusEditor
                    inspection={selectedInspection}
                    statusOptions={statusOptions}
                    onUpdated={(updated) => {
                      setSelectedInspection(updated);
                      setInspections((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
                    }}
                    onSuccess={(msg) => setSuccessMessage(msg)}
                  />

                  <InspectionAddendums
                    inspection={selectedInspection}
                    addendums={addendums}
                    onUpdated={(updated) => {
                      setSelectedInspection(updated);
                      setInspections((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
                    }}
                    onSuccess={(msg) => setSuccessMessage(msg)}
                  />

                  <InspectionManualNotes
                    inspection={selectedInspection}
                    manualNotes={manualNotes}
                    onUpdated={(updated) => {
                      setSelectedInspection(updated);
                      setInspections((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
                    }}
                    onSuccess={(msg) => setSuccessMessage(msg)}
                  />
                </>
              )}

              <div>
                <h3 className="text-heading" style={{ marginBottom: 4 }}>
                  Análise por ambiente (IA)
                </h3>
                <p className="text-muted" style={{ marginTop: 0 }}>
                  Cada foto foi analisada com descrição do problema, severidade e ação recomendada.
                </p>
              </div>

              {environments.length === 0 ? (
                <p className="muted">
                  Esta vistoria não possui imagens com prévia armazenada (vistoria antiga ou laudo sem fotos).
                </p>
              ) : (
                <div
                  className="grid"
                  style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12, alignItems: 'stretch' }}
                >
                  {environments.map((env, idx) => (
                    <InspectionEnvironmentCard
                      key={env.id}
                      {...env}
                      onImageClick={env.fotoPreviewUrl ? () => setLightboxIndex(idx) : undefined}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {lightboxIndex !== null && environments[lightboxIndex] && (
        <div
          className="modal-backdrop"
          style={{ background: 'rgba(0,0,0,0.75)', padding: 20 }}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="modal"
            style={{
              maxWidth: 820,
              width: '90vw',
              background: '#ffffff',
              color: '#0f172a',
              padding: 12,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="header" style={{ color: '#0f172a' }}>
              <div>
                <p className="section-title text-heading" style={{ color: '#0f172a' }}>
                  {environments[lightboxIndex].ambiente}
                </p>
                <p className="text-muted" style={{ color: '#475569' }}>
                  {environments[lightboxIndex].photoLabel}
                </p>
              </div>
              <button className="btn ghost text-heading" style={{ color: '#0f172a' }} onClick={() => setLightboxIndex(null)}>
                Fechar
              </button>
            </div>
            <div style={{ display: 'grid', justifyItems: 'center', gap: 10 }}>
              <img
                src={environments[lightboxIndex].fotoPreviewUrl}
                alt={`Imagem ampliada - ${environments[lightboxIndex].ambiente}`}
                style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain', borderRadius: 14 }}
              />
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  className="btn ghost"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? prev : (prev - 1 + environments.length) % environments.length
                    )
                  }
                >
                  ← Anterior
                </button>
                <button
                  className="btn primary"
                  onClick={() =>
                    setLightboxIndex((prev) => (prev === null ? prev : (prev + 1) % environments.length))
                  }
                >
                  Próxima →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {iaOpen && (
        <div className="card">
          <div className="header">
            <div>
              <p className="section-title">Criar vistoria com IA</p>
              <p className="section-subtitle">
                Descreva a vistoria e gere um checklist inicial.
              </p>
            </div>
            <button className="btn ghost" onClick={() => setIaOpen(false)}>
              Fechar
            </button>
          </div>

          <div className="input">
            <label>Descrição livre</label>
            <textarea
              value={iaDescription}
              onChange={(e) => setIaDescription(e.target.value)}
              placeholder="Ex.: Vistoria de entrada para apartamento na Rua X, verificar pintura e hidráulica..."
            />
            <div className="actions">
              <button className="btn primary" onClick={handleGenerateIa} disabled={iaLoading}>
                {iaLoading ? 'Gerando...' : 'Gerar com IA'}
              </button>
            </div>
          </div>

          {iaDraft && (
            <div className="card" style={{ background: '#f9fafb', borderStyle: 'dashed' }}>
              <p className="section-title">Checklist sugerido</p>
              <p className="card-muted">{iaDraft}</p>
            </div>
          )}

          <form onSubmit={handleCreate} className="grid" style={{ gap: 10 }}>
            <div className="input-row">
              <div className="input">
                <label>Vincular a um contrato</label>
                <select
                  value={selectedContractId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedContractId(id);
                    if (id) handleContractSelect(id);
                  }}
                >
                  <option value="">Sem vínculo</option>
                  {availableContracts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.titulo} • {c.fullAddress || c.endereco}
                    </option>
                  ))}
                </select>
              </div>
              <div className="input">
                <label>Locatário</label>
                <select
                  value={selectedTenantId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedTenantId(id);
                    if (id) handleTenantSelect(id);
                  }}
                >
                  <option value="">Sem vínculo</option>
                  {availableTenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} • {t.cpf}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="input-row">
              <div className="input">
                <label>Endereço</label>
                <input
                  value={form.endereco}
                  onChange={(e) => setForm((p) => ({ ...p, endereco: e.target.value }))}
                  placeholder="Rua, número, bairro"
                  required
                />
              </div>
              <div className="input">
                <label>Tipo</label>
                <select
                  value={form.tipo}
                  onChange={(e) => setForm((p) => ({ ...p, tipo: e.target.value }))}
                >
                  <option value="entrada">Entrada</option>
                  <option value="saída">Saída</option>
                  <option value="cautelar">Cautelar</option>
                </select>
              </div>
            </div>
            <div className="input-row">
              <div className="input">
                <label>Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                >
                  <option value="pendente">Pendente</option>
                  <option value="em_andamento">Em andamento</option>
                  <option value="concluida">Concluída</option>
                  <option value="cancelada">Cancelada</option>
                </select>
              </div>
            </div>
            <button className="btn accent" type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar vistoria'}
            </button>
          </form>
        </div>
      )}

      {/* Nova seção: IA com fotos */}
      <div className="card" style={{ display: 'grid', gap: 12 }}>
        <div className="header">
          <div>
            <h2 className="text-heading">Nova Vistoria com IA (fotos)</h2>
            <p className="text-muted" style={{ margin: '4px 0' }}>
              Envie fotos dos ambientes e deixe a IA descrever danos e gerar um laudo inicial.
            </p>
            <ol className="text-muted" style={{ paddingLeft: 18 }}>
              <li>Envie as fotos da vistoria.</li>
              <li>Clique em “Analisar com IA”.</li>
              <li>Revise o laudo retornado.</li>
              <li>Clique em “Salvar vistoria”.</li>
            </ol>
          </div>
        </div>

        <div className="grid" style={{ gap: 10 }}>
          <div className="input">
            <label>Contrato (opcional)</label>
            <select
              value={selectedContractId}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedContractId(id);
                if (id) handleContractSelect(id);
              }}
            >
              <option value="">Sem vínculo</option>
              {availableContracts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.titulo} • {c.fullAddress || c.endereco}
                </option>
              ))}
            </select>
          </div>
          <div className="input">
            <label>Locatário</label>
            <select
              value={selectedTenantId}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedTenantId(id);
                if (id) handleTenantSelect(id);
              }}
            >
              <option value="">Sem vínculo</option>
              {availableTenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.fullName} • {t.cpf}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid" style={{ gap: 10 }}>
          <div className="input">
            <label>Endereço</label>
            <input
              value={form.endereco}
              onChange={(e) => setForm((p) => ({ ...p, endereco: e.target.value }))}
              placeholder="Rua, número, bairro"
            />
          </div>
          <div className="input">
            <label>Tipo</label>
            <select
              value={form.tipo}
              onChange={(e) => setForm((p) => ({ ...p, tipo: e.target.value }))}
            >
              <option value="entrada">Entrada</option>
              <option value="saída">Saída</option>
              <option value="cautelar">Cautelar</option>
            </select>
          </div>
          <div className="input">
            <label>Observações (opcional)</label>
            <textarea
              value={iaDescription}
              onChange={(e) => setIaDescription(e.target.value)}
              placeholder="Ex.: mancha perto do rodapé da cozinha, verificar pintura da suíte..."
            />
          </div>
        </div>

        <div className="input">
          <label>Fotos da vistoria</label>
          <input type="file" multiple accept="image/*" onChange={handleFilesChange} />
        </div>

        {photos.length > 0 && (
          <div className="dash-grid-2">
            {photos.map((p, idx) => (
              <div key={p.id} className="dash-metric-card" style={{ gap: 8 }}>
                <img
                  src={p.previewUrl}
                  alt={`foto-${idx}`}
                  style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 12 }}
                />
                <div className="input">
                  <label>Ambiente</label>
                  <select
                    value={p.ambiente}
                    onChange={(e) => updatePhoto(p.id, { ambiente: e.target.value })}
                  >
                    <option value="">Selecione</option>
                    <option>Sala</option>
                    <option>Cozinha</option>
                    <option>Suíte 1</option>
                    <option>Quarto 1</option>
                    <option>Banheiro social</option>
                    <option>Área de serviço</option>
                    <option>Corredor</option>
                    <option>Varanda</option>
                    <option>Garagem</option>
                    <option>Outro</option>
                  </select>
                </div>
                <div className="input">
                  <label>Nota do corretor</label>
                  <input
                    value={p.nota}
                    onChange={(e) => updatePhoto(p.id, { nota: e.target.value })}
                    placeholder="Ex.: mancha perto do rodapé"
                  />
                </div>
                <button className="btn ghost" onClick={() => removePhoto(p.id)}>
                  Remover foto
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          className="btn primary"
          onClick={handleAnalyze}
          disabled={analyzing || !form.endereco || !form.tipo || photos.length === 0}
        >
          {analyzing ? 'Analisando fotos com IA...' : 'Analisar fotos com IA'}
        </button>
        {analyzing && <p className="muted">Analisando com IA…</p>}
        {error && <p style={{ color: '#f87171' }}>{error}</p>}

        {visionResult && (
          <div className="card" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div className="header">
              <div>
                <h3 className="text-heading">Laudo geral da vistoria (IA)</h3>
                <p className="subtitle" style={{ color: '#475569' }}>
                  {visionResult.source === 'gemini'
                    ? 'Analisado pela IA (Gemini)'
                    : 'Resposta genérica (sem IA ativa de visão)'}
                </p>
                {visionResult.source === 'fallback' && (
                  <p className="subtitle" style={{ color: '#c05621' }}>
                    Não foi possível analisar com IA agora, mostramos um laudo genérico. Tente novamente depois.
                  </p>
                )}
                {visionResult.debugReason && visionResult.source === 'fallback' && (
                  <p className="subtitle" style={{ color: '#f97316' }}>
                    Motivo técnico: {visionResult.debugReason}
                  </p>
                )}
              </div>
            </div>
            <p style={{ whiteSpace: 'pre-wrap' }}>{visionResult.laudoGeral}</p>

            {/* Dados do laudo */}
            <div className="card" style={{ marginTop: 12 }}>
              <h4>Dados do laudo</h4>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                <div className="input">
                  <label>Tipo de vistoria *</label>
                  <select
                    value={reportData.tipoVistoria}
                    onChange={(e) =>
                      setReportData((p) => ({
                        ...p,
                        tipoVistoria: e.target.value as InspectionReportFormData['tipoVistoria'],
                      }))
                    }
                  >
                    <option value="entrada">Entrada</option>
                    <option value="saida">Saída</option>
                    <option value="cautelar">Cautelar</option>
                  </select>
                </div>
                <div className="input">
                  <label>Data da vistoria *</label>
                  <input
                    type="date"
                    value={reportData.dataVistoria}
                    onChange={(e) => setReportData((p) => ({ ...p, dataVistoria: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>Cidade/UF *</label>
                  <input
                    value={reportData.cidadeUf}
                    onChange={(e) => setReportData((p) => ({ ...p, cidadeUf: e.target.value }))}
                    placeholder="Ex.: São Paulo/SP"
                  />
                </div>
                <div className="input">
                  <label>Número do laudo</label>
                  <input
                    value={reportData.numeroLaudo || ''}
                    onChange={(e) => setReportData((p) => ({ ...p, numeroLaudo: e.target.value }))}
                    placeholder="Opcional"
                  />
                </div>
              </div>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                <div className="input">
                  <label>Endereço *</label>
                  <input
                    value={reportData.endereco}
                    onChange={(e) => setReportData((p) => ({ ...p, endereco: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>Complemento</label>
                  <input
                    value={reportData.complemento || ''}
                    onChange={(e) => setReportData((p) => ({ ...p, complemento: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>Bairro</label>
                  <input
                    value={reportData.bairro || ''}
                    onChange={(e) => setReportData((p) => ({ ...p, bairro: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>CEP</label>
                  <input
                    value={reportData.cep || ''}
                    onChange={(e) => setReportData((p) => ({ ...p, cep: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>Tipo do imóvel</label>
                  <input
                    value={reportData.tipoImovel || ''}
                    onChange={(e) => setReportData((p) => ({ ...p, tipoImovel: e.target.value }))}
                    placeholder="Casa, apartamento..."
                  />
                </div>
                <div className="input">
                  <label>Uso do imóvel</label>
                  <input
                    value={reportData.usoImovel || ''}
                    onChange={(e) => setReportData((p) => ({ ...p, usoImovel: e.target.value }))}
                    placeholder="Residencial, comercial..."
                  />
                </div>
              </div>

              <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                <div className="input">
                  <label>Locador *</label>
                  <input
                    value={reportData.nomeLocador}
                    onChange={(e) => setReportData((p) => ({ ...p, nomeLocador: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>CPF/CNPJ Locador</label>
                  <input
                    value={reportData.cpfCnpjLocador || ''}
                    onChange={(e) => setReportData((p) => ({ ...p, cpfCnpjLocador: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>Locatário *</label>
                  <input
                    value={reportData.nomeLocatario}
                    onChange={(e) => setReportData((p) => ({ ...p, nomeLocatario: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>CPF/CNPJ Locatário</label>
                  <input
                    value={reportData.cpfCnpjLocatario || ''}
                    onChange={(e) => setReportData((p) => ({ ...p, cpfCnpjLocatario: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>Imobiliária</label>
                  <input
                    value={reportData.imobiliaria || ''}
                    onChange={(e) => setReportData((p) => ({ ...p, imobiliaria: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>CRECI</label>
                  <input
                    value={reportData.creci || ''}
                    onChange={(e) => setReportData((p) => ({ ...p, creci: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>Vistoriador</label>
                  <input
                    value={reportData.nomeVistoriador || ''}
                    onChange={(e) => setReportData((p) => ({ ...p, nomeVistoriador: e.target.value }))}
                  />
                </div>
              </div>
              <div className="input">
                <label>Observações gerais</label>
                <textarea
                  value={reportData.observacoesGerais || ''}
                  onChange={(e) => setReportData((p) => ({ ...p, observacoesGerais: e.target.value }))}
                />
              </div>
            </div>

            {/* Resumo geral */}
            <div className="card" style={{ marginTop: 12 }}>
              <h4>Resumo geral da vistoria</h4>
              <p className="muted">
                {reportData.tipoVistoria.toUpperCase()} • {reportData.dataVistoria || 'data não informada'} •{' '}
                {reportData.cidadeUf || 'cidade/UF'}
              </p>
              <p className="muted">{reportData.endereco}</p>
              <div style={{ display: 'grid', gap: 6 }}>
                {visionResult.laudoGeral
                  .split('\n')
                  .filter(Boolean)
                  .map((paragraph, idx) => (
                    <p key={idx} style={{ margin: 0, color: '#0f172a' }}>
                      {paragraph}
                    </p>
                  ))}
              </div>
            </div>

            {/* Cards por foto */}
            <div className="card" style={{ marginTop: 12 }}>
              <h4>Análise por ambiente (IA)</h4>
              <div className="inspection-grid">
                {visionResult.fotos.map((foto) => {
                  const preview =
                    photos.find((p) => p.id === foto.fotoId || p.file.name === foto.fotoId)?.previewUrl || '';
                  return (
                    <div key={foto.fotoId} className="inspection-card">
                      <div className="inspection-card-header">
                        <div>
                          <p className="dashboard-metric-sub">Foto ID: {foto.fotoId}</p>
                          <p className="dashboard-metric-title" style={{ margin: 0 }}>
                            {foto.ambiente || 'Ambiente'}
                          </p>
                        </div>
                      </div>
                      <div className="inspection-image">
                        {preview ? (
                          <img src={preview} alt={`foto-${foto.fotoId}`} />
                        ) : (
                          <div className="inspection-placeholder">📷 Prévia da foto não disponível no momento</div>
                        )}
                      </div>
                      <p className="dash-metric-sub">{foto.descricao}</p>
                      {foto.danos && foto.danos.length > 0 && (
                        <div className="inspection-damages">
                          {foto.danos.map((dano, idx) => (
                            <div key={idx} className="inspection-damage-row">
                              <span
                                className={`damage-badge ${
                                  dano.severidade === 'grave'
                                    ? 'grave'
                                    : dano.severidade === 'moderado'
                                    ? 'moderado'
                                    : 'leve'
                                }`}
                              >
                                {dano.severidade}
                              </span>
                              <div>
                                <strong>{dano.tipo}</strong>
                                <p className="dash-metric-sub">{dano.descricao}</p>
                                <p className="dash-metric-sub">Ação recomendada: {dano.acaoRecomendada}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      <button
                        className="btn ghost"
                        onClick={() =>
                          navigator.clipboard.writeText(
                            `${foto.ambiente}\n${foto.descricao}\n${(foto.danos || [])
                              .map(
                                (d) =>
                                  `- ${d.tipo} (${d.severidade}): ${d.descricao}. Recom: ${d.acaoRecomendada}`
                              )
                              .join('\n')}`
                          )
                        }
                      >
                        Copiar texto desta foto
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Laudo completo em texto */}
            <div className="card" style={{ marginTop: 12 }}>
              <h4>Laudo em texto (para copiar e enviar)</h4>
              {!reportReady ? (
                <p className="muted">
                  Preencha os dados do laudo e gere a análise com IA para visualizar o texto completo.
                </p>
              ) : (
                <>
                  <textarea value={reportText} readOnly style={{ width: '100%', minHeight: 200 }} />
                  <button
                    className="btn primary"
                    onClick={() => {
                      navigator.clipboard.writeText(reportText);
                      alert('Laudo copiado para a área de transferência.');
                    }}
                  >
                    Copiar laudo
                  </button>
                </>
              )}
            </div>

            <div style={{ marginTop: 12 }}>
              <button className="btn accent" onClick={handleSaveInspectionFromVision}>
                Salvar vistoria
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Inspections;
