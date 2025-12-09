import { useEffect, useMemo, useState } from 'react';
import {
  Contract,
  Landlord,
  Tenant,
  createContract,
  createLandlord,
  createTenant,
  getContracts,
  getLandlords,
  getTenants,
} from '../lib/api';
import EmptyState from '../components/EmptyState';
import InlineAlert from '../components/InlineAlert';
import { z } from 'zod';
import Card from '../components/ui/Card';

type ContractFormState = {
  titulo?: string;
  startDate: string;
  endDate: string;
  rentValue: string;
  condoValue: string;
  iptuValue: string;
  depositValue: string;
  dueDay: string;
  city: string;
  state: string;
  fullAddress: string;
  propertyDescription?: string;
  parkingSpaces?: string;
  parkingType?: string;
  parkingNumber?: string;
  district?: string;
  postalCode?: string;
  contractDurationMonths?: string;
  exemptionMonth?: string;
  depositLimitDate?: string;
  contractSignLimitDate?: string;
  keysDeliveryDate?: string;
  rentRecipientName?: string;
  rentRecipientCpf?: string;
  bankName?: string;
  agency?: string;
  account?: string;
  pixKey?: string;
  depositAccountName?: string;
  depositBankName?: string;
  depositAgency?: string;
  depositAccount?: string;
  depositCpf?: string;
  adminName?: string;
  adminPhone?: string;
  adminWhatsapp?: string;
  adminAddress?: string;
  creci?: string;
  insuranceReferenceValue?: string;
  energyCode?: string;
  gasCode?: string;
  waterCode?: string;
};

type QuickPersonForm = {
  fullName: string;
  cpf: string;
  rg: string;
  rgIssuer: string;
  nationality: string;
  profession: string;
  maritalStatus: string;
  maritalRegime?: string;
  spouseName?: string;
  spouseCpf?: string;
  spouseRg?: string;
  address: string;
  email?: string;
  phone?: string;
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

const initialContractForm: ContractFormState = {
  titulo: '',
  startDate: '',
  endDate: '',
  rentValue: '',
  condoValue: '0',
  iptuValue: '0',
  depositValue: '0',
  dueDay: '5',
  city: '',
  state: '',
  fullAddress: '',
  propertyDescription: '',
  parkingSpaces: '',
  parkingType: '',
  parkingNumber: '',
  district: '',
  postalCode: '',
  contractDurationMonths: '',
  exemptionMonth: '',
  depositLimitDate: '',
  contractSignLimitDate: '',
  keysDeliveryDate: '',
  rentRecipientName: '',
  rentRecipientCpf: '',
  bankName: '',
  agency: '',
  account: '',
  pixKey: '',
  depositAccountName: '',
  depositBankName: '',
  depositAgency: '',
  depositAccount: '',
  depositCpf: '',
  adminName: '',
  adminPhone: '',
  adminWhatsapp: '',
  adminAddress: '',
  creci: '',
  insuranceReferenceValue: '',
  energyCode: '',
  gasCode: '',
  waterCode: '',
};

const emptyQuickPerson: QuickPersonForm = {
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
  address: '',
  email: '',
  phone: '',
};

const statusOptions = [
  { value: 'todos', label: 'Todos os Status' },
  { value: 'ativo', label: 'Ativo' },
  { value: 'em revisão', label: 'Em revisão' },
  { value: 'rescindido', label: 'Rescindido' },
];

const typeOptions = [
  { value: 'todos', label: 'Todos os Tipos' },
  { value: 'residencial', label: 'Residencial' },
  { value: 'comercial', label: 'Comercial' },
];

const phoneDigits = (value: string) => value.replace(/\D/g, '');
const cpfDigits = (value: string) => value.replace(/\D/g, '');
const numberDigits = (value: string) => value.replace(/\D/g, '');
const addMonthsToDate = (dateIso: string, months: number) => {
  const base = new Date(dateIso);
  if (Number.isNaN(base.getTime())) return dateIso;
  const target = new Date(base);
  target.setMonth(target.getMonth() + months);
  return target.toISOString().slice(0, 10);
};

const contractSchema = z
  .object({
    titulo: z.string().trim().min(3, 'Título é obrigatório.').max(120),
    fullAddress: z.string().trim().min(5, 'Endereço é obrigatório.'),
    city: z.string().trim().min(2, 'Cidade é obrigatória.'),
    state: z
      .string()
      .trim()
      .toUpperCase()
      .refine((v) => v.length === 2, 'UF deve ter 2 letras.'),
    district: z.string().trim().min(2, 'Bairro é obrigatório.'),
    postalCode: z
      .string()
      .trim()
      .min(8, 'CEP é obrigatório.')
      .refine((v) => phoneDigits(v).length === 8, 'CEP deve ter 8 dígitos.'),
    propertyDescription: z.string().trim().min(3, 'Descrição é obrigatória.'),
    parkingSpaces: z
      .string()
      .trim()
      .min(1, 'Vagas são obrigatórias.')
      .refine((v) => Number(v) >= 0, 'Vagas deve ser número válido.'),
    parkingType: z.string().trim().min(2, 'Tipo de vaga é obrigatório.'),
    parkingNumber: z.string().trim().min(1, 'Número da vaga é obrigatório.'),

    startDate: z.string().min(1, 'Data de início é obrigatória.'),
    endDate: z.string().min(1, 'Data de término é obrigatória.'),
    contractDurationMonths: z
      .string()
      .trim()
      .min(1, 'Prazo é obrigatório.')
      .refine((v) => Number(v) > 0, 'Prazo deve ser maior que 0.'),
    exemptionMonth: z
      .string()
      .trim()
      .min(1, 'Mês de isenção é obrigatório.')
      .refine((v) => Number(v) > 0, 'Mês de isenção deve ser maior que 0.'),
    depositLimitDate: z.string().min(1, 'Data limite da caução é obrigatória.'),
    contractSignLimitDate: z.string().min(1, 'Data limite da assinatura é obrigatória.'),
    keysDeliveryDate: z.string().min(1, 'Data de entrega das chaves é obrigatória.'),

    rentValue: z
      .string()
      .min(1, 'Aluguel é obrigatório.')
      .refine((v) => Number(v) > 0, 'Aluguel deve ser maior que zero.'),
    condoValue: z
      .string()
      .min(1, 'Condomínio é obrigatório.')
      .refine((v) => Number(v) >= 0, 'Condomínio deve ser zero ou maior.'),
    iptuValue: z
      .string()
      .min(1, 'IPTU é obrigatório.')
      .refine((v) => Number(v) >= 0, 'IPTU deve ser zero ou maior.'),
    depositValue: z
      .string()
      .min(1, 'Caução é obrigatória.')
      .refine((v) => Number(v) >= 0, 'Caução deve ser zero ou maior.'),
    dueDay: z
      .string()
      .min(1, 'Dia de vencimento é obrigatório.')
      .refine((v) => {
        const n = Number(v);
        return Number.isInteger(n) && n >= 1 && n <= 31;
      }, 'Dia de vencimento deve estar entre 1 e 31.'),

    rentRecipientName: z.string().trim().min(3, 'Nome do recebedor é obrigatório.'),
    rentRecipientCpf: z
      .string()
      .trim()
      .min(11, 'CPF do recebedor é obrigatório.')
      .refine((v) => cpfDigits(v).length === 11, 'CPF inválido (use 11 dígitos).'),
    bankName: z.string().trim().min(2, 'Banco é obrigatório.'),
    agency: z
      .string()
      .trim()
      .min(1, 'Agência é obrigatória.')
      .refine((v) => phoneDigits(v).length <= 5, 'Agência deve ter no máximo 5 dígitos.'),
    account: z
      .string()
      .trim()
      .min(1, 'Conta é obrigatória.')
      .refine((v) => /^[0-9-]{1,13}$/.test(v), 'Conta deve ter apenas números e hífen.'),
    pixKey: z.string().trim().min(3, 'Chave PIX é obrigatória.'),

    depositAccountName: z.string().trim().min(3, 'Titular da caução é obrigatório.'),
    depositBankName: z.string().trim().min(2, 'Banco da caução é obrigatório.'),
    depositAgency: z
      .string()
      .trim()
      .min(1, 'Agência da caução é obrigatória.')
      .refine((v) => phoneDigits(v).length <= 5, 'Agência deve ter no máximo 5 dígitos.'),
    depositAccount: z
      .string()
      .trim()
      .min(1, 'Conta da caução é obrigatória.')
      .refine((v) => /^[0-9-]{1,13}$/.test(v), 'Conta deve ter apenas números e hífen.'),
    depositCpf: z
      .string()
      .trim()
      .min(11, 'CPF da caução é obrigatório.')
      .refine((v) => cpfDigits(v).length === 11, 'CPF inválido (use 11 dígitos).'),

    adminName: z.string().trim().min(3, 'Nome da administradora é obrigatório.'),
    adminPhone: z
      .string()
      .trim()
      .min(10, 'Telefone é obrigatório.')
      .refine((v) => phoneDigits(v).length >= 10 && phoneDigits(v).length <= 11, 'Telefone deve ter 10 a 11 dígitos.'),
    adminWhatsapp: z
      .string()
      .trim()
      .min(10, 'WhatsApp é obrigatório.')
      .refine((v) => phoneDigits(v).length >= 10 && phoneDigits(v).length <= 11, 'WhatsApp deve ter 10 a 11 dígitos.'),
    adminAddress: z.string().trim().min(5, 'Endereço da administradora é obrigatório.'),
    creci: z.string().trim().min(3, 'CRECI é obrigatório.'),

    insuranceReferenceValue: z
      .string()
      .trim()
      .min(1, 'Valor de referência é obrigatório.')
      .refine((v) => Number(v) >= 0, 'Valor de referência deve ser zero ou maior.'),
    energyCode: z.string().trim().min(3, 'Código de energia é obrigatório.'),
    gasCode: z.string().trim().min(3, 'Código de gás é obrigatório.'),
    waterCode: z.string().trim().min(3, 'Código de água é obrigatório.'),

    landlordIds: z.array(z.string()).min(1, 'Selecione pelo menos um locador.'),
    tenantIds: z.array(z.string()).min(1, 'Selecione pelo menos um locatário.'),
  })
  .superRefine((val, ctx) => {
    const start = new Date(val.startDate);
    const end = new Date(val.endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['endDate'], message: 'Data de término deve ser após a data de início.' });
    }
  });

const Contracts = () => {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('todos');
  const [tipo, setTipo] = useState('todos');

  const [landlords, setLandlords] = useState<Landlord[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedLandlordIds, setSelectedLandlordIds] = useState<string[]>([]);
  const [selectedTenantIds, setSelectedTenantIds] = useState<string[]>([]);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [contractForm, setContractForm] = useState<ContractFormState>(initialContractForm);
  const [createError, setCreateError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [creating, setCreating] = useState(false);
  const [generatedText, setGeneratedText] = useState('');
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [globalFeedback, setGlobalFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [contractErrors, setContractErrors] = useState<Record<string, string>>({});

  const [personModal, setPersonModal] = useState<{ type: 'tenant' | 'landlord'; open: boolean }>({
    type: 'tenant',
    open: false,
  });
  const [quickPerson, setQuickPerson] = useState<QuickPersonForm>(emptyQuickPerson);
  const [peopleLoading, setPeopleLoading] = useState(false);
  const [peopleQuery, setPeopleQuery] = useState({ landlord: '', tenant: '' });
  const [dirtyEndDate, setDirtyEndDate] = useState(false);

  const validateContract = () => {
    const result = contractSchema.safeParse({
      ...contractForm,
      landlordIds: selectedLandlordIds,
      tenantIds: selectedTenantIds,
    });
    if (result.success) {
      setContractErrors({});
      setCreateError('');
      return true;
    }
    const nextErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as string;
      if (!nextErrors[field]) nextErrors[field] = issue.message;
    }
    setContractErrors(nextErrors);
    const firstError = Object.values(nextErrors)[0];
    if (firstError) setCreateError(firstError);
    return false;
  };

  const renderError = (field: string) =>
    contractErrors[field] ? (
      <p style={{ color: '#b91c1c', margin: '4px 0 0', fontSize: 12 }}>{contractErrors[field]}</p>
    ) : null;

  const errorInputStyle = (field: string) =>
    contractErrors[field] ? { borderColor: '#ef4444', outlineColor: '#ef4444' } : {};

  const handleNumericField = (key: keyof ContractFormState, value: string, maxLength?: number) => {
    const sanitized = maxLength ? numberDigits(value).slice(0, maxLength) : numberDigits(value);
    setContractForm((p) => ({ ...p, [key]: sanitized }));
    setContractErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const handleMoneyField = (key: keyof ContractFormState, value: string) => {
    const sanitized = value.replace(/[^0-9.]/g, '');
    setContractForm((p) => ({ ...p, [key]: sanitized }));
    setContractErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const loadContracts = async () => {
    setLoading(true);
    try {
      const data = await getContracts({
        q: search || undefined,
        status,
        tipo,
      });
      setContracts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadPeople = async () => {
    setPeopleLoading(true);
    try {
      const [ld, tn] = await Promise.all([
        getLandlords(peopleQuery.landlord ? { q: peopleQuery.landlord } : undefined),
        getTenants(peopleQuery.tenant ? { q: peopleQuery.tenant } : undefined),
      ]);
      setLandlords(ld);
      setTenants(tn);
    } catch (err) {
      console.error(err);
    } finally {
      setPeopleLoading(false);
    }
  };

  useEffect(() => {
    loadContracts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isWizardOpen) {
      loadPeople();
    }
  }, [isWizardOpen]);

  const handleFilter = async () => {
    await loadContracts();
  };

  const toggleSelection = (id: string, kind: 'landlord' | 'tenant') => {
    if (kind === 'landlord') {
      setSelectedLandlordIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    } else {
      setSelectedTenantIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
    }
  };

  const goToStep2 = () => {
    if (!selectedLandlordIds.length || !selectedTenantIds.length) {
      setContractErrors({
        landlordIds: !selectedLandlordIds.length ? 'Selecione pelo menos um locador.' : '',
        tenantIds: !selectedTenantIds.length ? 'Selecione pelo menos um locatário.' : '',
      });
      setCreateError('Selecione pelo menos um locador e um locatário antes de avançar.');
      return;
    }
    setContractErrors({});
    setCreateError('');
    setWizardStep(2);
  };

  const resetWizard = () => {
    setWizardStep(1);
    setSelectedLandlordIds([]);
    setSelectedTenantIds([]);
    setContractForm(initialContractForm);
    setGeneratedText('');
    setCreateError('');
    setSuccessMessage('');
  };

  const closeWizard = () => {
    resetWizard();
    setIsWizardOpen(false);
  };

  const handleOpenWizard = () => {
    resetWizard();
    setGlobalFeedback(null);
    setIsWizardOpen(true);
  };

  const handleCreateContract = async () => {
    if (!validateContract()) {
      setGlobalFeedback({ type: 'error', message: 'Revise os campos destacados antes de salvar.' });
      return;
    }

    setCreating(true);
    setCreateError('');
    setGlobalFeedback(null);
    try {
      console.log('[contracts] enviando payload', { ...contractForm, landlordIds: selectedLandlordIds, tenantIds: selectedTenantIds });
      const payload = {
        landlordIds: selectedLandlordIds,
        tenantIds: selectedTenantIds,
        titulo: contractForm.titulo || undefined,
        startDate: contractForm.startDate,
        endDate: contractForm.endDate,
        rentValue: Number(contractForm.rentValue),
        condoValue: Number(contractForm.condoValue || 0),
        iptuValue: Number(contractForm.iptuValue || 0),
        depositValue: Number(contractForm.depositValue || 0),
        dueDay: Number(contractForm.dueDay),
        city: contractForm.city,
        state: contractForm.state,
        fullAddress: contractForm.fullAddress,
        propertyDescription: contractForm.propertyDescription,
        parkingSpaces: contractForm.parkingSpaces ? Number(contractForm.parkingSpaces) : undefined,
        parkingType: contractForm.parkingType,
        parkingNumber: contractForm.parkingNumber,
        district: contractForm.district,
        postalCode: contractForm.postalCode,
        contractDurationMonths: contractForm.contractDurationMonths
          ? Number(contractForm.contractDurationMonths)
          : undefined,
        exemptionMonth: contractForm.exemptionMonth ? Number(contractForm.exemptionMonth) : undefined,
        depositLimitDate: contractForm.depositLimitDate || undefined,
        contractSignLimitDate: contractForm.contractSignLimitDate || undefined,
        keysDeliveryDate: contractForm.keysDeliveryDate || undefined,
        rentRecipientName: contractForm.rentRecipientName || undefined,
        rentRecipientCpf: contractForm.rentRecipientCpf?.replace(/\D/g, '') || undefined,
        bankName: contractForm.bankName || undefined,
        agency: contractForm.agency || undefined,
        account: contractForm.account || undefined,
        pixKey: contractForm.pixKey || undefined,
        depositAccountName: contractForm.depositAccountName || undefined,
        depositBankName: contractForm.depositBankName || undefined,
        depositAgency: contractForm.depositAgency || undefined,
        depositAccount: contractForm.depositAccount || undefined,
        depositCpf: contractForm.depositCpf?.replace(/\D/g, '') || undefined,
        adminName: contractForm.adminName || undefined,
        adminPhone: contractForm.adminPhone || undefined,
        adminWhatsapp: contractForm.adminWhatsapp || undefined,
        adminAddress: contractForm.adminAddress || undefined,
        creci: contractForm.creci || undefined,
        insuranceReferenceValue: contractForm.insuranceReferenceValue
          ? Number(contractForm.insuranceReferenceValue)
          : undefined,
        energyCode: contractForm.energyCode || undefined,
        gasCode: contractForm.gasCode || undefined,
        waterCode: contractForm.waterCode || undefined,
      };

      const result = await createContract(payload);
      setGeneratedText(result.generatedText);
      setContracts((prev) => [result.contract, ...prev]);
      setSuccessMessage('Contrato salvo com sucesso.');
      setGlobalFeedback({ type: 'success', message: 'Contrato salvo com sucesso.' });
      closeWizard();
    } catch (err: any) {
      const message = err?.message || 'Não foi possível salvar o contrato. Revise os dados e tente novamente.';
      setCreateError(message);
      setGlobalFeedback({ type: 'error', message });
    } finally {
      setCreating(false);
    }
  };

  const filteredCount = useMemo(() => contracts.length, [contracts]);
  const expiringSoon = useMemo(() => {
    const now = new Date();
    const thirty = 30 * 24 * 60 * 60 * 1000;
    return contracts.filter((c) => {
      if (!c.endDate) return false;
      const end = new Date(c.endDate);
      return end.getTime() - now.getTime() <= thirty && end.getTime() >= now.getTime();
    }).length;
  }, [contracts]);

  const filteredLandlords = landlords.filter((l) =>
    `${l.fullName} ${l.email ?? ''} ${l.cpf}`.toLowerCase().includes(peopleQuery.landlord.toLowerCase())
  );
  const filteredTenants = tenants.filter((t) =>
    `${t.fullName} ${t.email ?? ''} ${t.cpf}`.toLowerCase().includes(peopleQuery.tenant.toLowerCase())
  );

  const handleQuickPersonSave = async () => {
    if (!quickPerson.fullName || !quickPerson.cpf || !quickPerson.rg || !quickPerson.rgIssuer || !quickPerson.address) {
      setCreateError('Preencha os campos obrigatórios do cadastro rápido.');
      return;
    }
    if (cpfDigits(quickPerson.cpf).length !== 11) {
      setCreateError('CPF do cadastro rápido deve ter 11 dígitos.');
      return;
    }
    if (quickPerson.rg && quickPerson.rg.length > 15) {
      setCreateError('RG muito longo.');
      return;
    }
    if (quickPerson.phone && (phoneDigits(quickPerson.phone).length < 10 || phoneDigits(quickPerson.phone).length > 11)) {
      setCreateError('Telefone do cadastro rápido deve ter 10 a 11 dígitos.');
      return;
    }
    if (
      (quickPerson.maritalStatus === 'CASADO' || quickPerson.maritalStatus === 'UNIAO_ESTAVEL') &&
      !quickPerson.spouseName
    ) {
      setCreateError('Informe o cônjuge para casados ou união estável.');
      return;
    }
    try {
      const payload = {
        ...quickPerson,
        cpf: quickPerson.cpf.replace(/\D/g, ''),
        spouseCpf: quickPerson.spouseCpf?.replace(/\D/g, ''),
      };
      if (personModal.type === 'tenant') {
        const created = await createTenant(payload as any);
        setTenants((prev) => [created, ...prev]);
        setSelectedTenantIds((prev) => [...prev, created.id]);
      } else {
        const created = await createLandlord(payload as any);
        setLandlords((prev) => [created, ...prev]);
        setSelectedLandlordIds((prev) => [...prev, created.id]);
      }
      setPersonModal((p) => ({ ...p, open: false }));
      setQuickPerson(emptyQuickPerson);
      setCreateError('');
    } catch (err: any) {
      setCreateError(err?.message || 'Erro ao salvar cadastro rápido.');
    }
  };

  const renderChips = (ids: string[], list: (Landlord | Tenant)[], onRemove: (id: string) => void) => (
    <div className="chip-row">
      {ids.map((id) => {
        const person = list.find((p) => p.id === id);
        return (
          <span key={id} className="pill blue" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {person?.fullName || 'Selecionado'}
            <button className="btn ghost" onClick={() => onRemove(id)} style={{ padding: '0 6px' }}>
              ✕
            </button>
          </span>
        );
      })}
      {ids.length === 0 && <span className="muted">Nenhum selecionado</span>}
    </div>
  );

  const disableSave = creating;

  return (
    <section className="page">
      <Card>
        <div className="header">
          <div>
            <p className="eyebrow">Operações</p>
            <h1>Contratos</h1>
            <p className="subtitle">Organize contratos, datas e valores em um só lugar.</p>
          </div>
          <div className="actions">
            <span className="badge">{filteredCount} cadastrados</span>
            <button className="btn primary" onClick={handleOpenWizard}>
              + Novo contrato
            </button>
          </div>
        </div>
      </Card>

      {globalFeedback && <InlineAlert type={globalFeedback.type} message={globalFeedback.message} />}

      <div className="card" style={{ display: 'grid', gap: 12 }}>
        <div className="input-row">
          <div className="input">
            <label>Buscar por nome ou endereço…</label>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Ex.: Rua das Flores" />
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
          <div className="input" style={{ alignSelf: 'flex-end' }}>
            <button className="btn ghost text-heading" style={{ color: '#0f172a' }} onClick={handleFilter} disabled={loading}>
              Filtrar
            </button>
          </div>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <SummaryCard title="Total de contratos" value={contracts.length} />
          <SummaryCard title="Contratos ativos" value={contracts.filter((c) => c.status === 'ativo').length} />
          <SummaryCard title="Vencendo em 30 dias" value={expiringSoon} />
        </div>
      </div>

      {contracts.length === 0 ? (
        <EmptyState
          title="Nenhum contrato cadastrado ainda"
          description="Crie seu primeiro contrato para organizar locações e gerar documentos completos em poucos cliques."
          actionLabel="+ Novo contrato"
          onAction={handleOpenWizard}
          icon="📄"
        />
      ) : (
        <div className="card">
          <div className="list-header">
            <div>Título</div>
            <div>Locadores</div>
            <div>Locatários</div>
            <div>Status</div>
            <div>Início</div>
            <div>Fim</div>
            <div>Valor</div>
          </div>
          <div className="list">
            {contracts.map((c) => (
              <div key={c.id} className="list-row">
                <div>{c.titulo}</div>
                <div className="muted">{(c.landlords || []).map((p) => p.fullName).join(', ') || '—'}</div>
                <div className="muted">{(c.tenants || []).map((p) => p.fullName).join(', ') || '—'}</div>
                <div>
                  <span className="pill green">{c.status}</span>
                </div>
                <div>{c.startDate ? new Date(c.startDate).toLocaleDateString() : '—'}</div>
                <div>{c.endDate ? new Date(c.endDate).toLocaleDateString() : '—'}</div>
                <div>{c.rentValue ? `R$ ${c.rentValue?.toLocaleString('pt-BR')}` : '—'}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isWizardOpen && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 940, width: '90vw' }}>
            <div className="modal-header">
              <div className="header" style={{ alignItems: 'flex-start' }}>
                <div>
                  <p className="section-title">Novo contrato</p>
                  <p className="section-subtitle">Etapa {wizardStep} de 3 — configure partes, condições e revise.</p>
                </div>
                <button className="btn ghost text-heading" style={{ color: '#0f172a' }} onClick={closeWizard}>
                  Fechar
                </button>
              </div>
            </div>
            <div className="modal-body">
              {successMessage && <InlineAlert type="success" message={successMessage} />}
              {createError && <InlineAlert type="error" message={createError} />}
              <div className="wizard-steps">
                {[1, 2, 3].map((step) => (
                  <div key={step} className={`wizard-step ${wizardStep === step ? 'active' : ''}`}>
                    <span className="wizard-number">{step}</span>
                    <span>{step === 1 ? 'Etapa 1 • Partes' : step === 2 ? 'Etapa 2 • Condições' : 'Etapa 3 • Revisão'}</span>
                  </div>
                ))}
              </div>

              {wizardStep === 1 && (
                <div className="grid" style={{ gap: 16 }}>
                  <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="input">
                      <div className="input-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                        <label>Locadores</label>
                        <button className="btn ghost" onClick={() => setPersonModal({ type: 'landlord', open: true })}>
                          Cadastrar locador
                        </button>
                      </div>
                      <input
                        placeholder="Buscar locadores por nome ou CPF"
                        value={peopleQuery.landlord}
                        onChange={(e) => setPeopleQuery((p) => ({ ...p, landlord: e.target.value }))}
                      />
                      <div className="select-list" style={{ maxHeight: 220 }}>
                        {filteredLandlords.map((l) => (
                          <label key={l.id} className="checkbox select-item">
                            <input
                              type="checkbox"
                              checked={selectedLandlordIds.includes(l.id)}
                              onChange={() => toggleSelection(l.id, 'landlord')}
                            />
                            <div>
                              <strong>{l.fullName}</strong>
                              <p className="muted" style={{ margin: 0 }}>
                                CPF {l.cpf} {l.email ? `• ${l.email}` : ''}
                              </p>
                            </div>
                          </label>
                        ))}
                        {filteredLandlords.length === 0 && (
                          <p className="muted">
                            Nenhum locador cadastrado ainda. Clique em "Cadastrar novo locador" para criar o primeiro.
                          </p>
                        )}
                      </div>
                      <div className="muted" style={{ marginTop: 6 }}>
                        Selecionados:
                      </div>
                      {renderChips(selectedLandlordIds, landlords, (id) => toggleSelection(id, 'landlord'))}
                      {renderError('landlordIds')}
                    </div>

                    <div className="input">
                      <div className="input-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                        <label>Locatários</label>
                        <button className="btn ghost" onClick={() => setPersonModal({ type: 'tenant', open: true })}>
                          Cadastrar locatário
                        </button>
                      </div>
                      <input
                        placeholder="Buscar locatários por nome ou CPF"
                        value={peopleQuery.tenant}
                        onChange={(e) => setPeopleQuery((p) => ({ ...p, tenant: e.target.value }))}
                      />
                      <div className="select-list" style={{ maxHeight: 220 }}>
                        {filteredTenants.map((t) => (
                          <label key={t.id} className="checkbox select-item">
                            <input
                              type="checkbox"
                              checked={selectedTenantIds.includes(t.id)}
                              onChange={() => toggleSelection(t.id, 'tenant')}
                            />
                            <div>
                              <strong>{t.fullName}</strong>
                              <p className="muted" style={{ margin: 0 }}>
                                CPF {t.cpf} {t.email ? `• ${t.email}` : ''}
                              </p>
                            </div>
                          </label>
                        ))}
                        {filteredTenants.length === 0 && (
                          <p className="muted">
                            Nenhum locatário cadastrado ainda. Clique em "Cadastrar novo locatário" para criar o primeiro.
                          </p>
                        )}
                      </div>
                      <div className="muted" style={{ marginTop: 6 }}>
                        Selecionados:
                      </div>
                      {renderChips(selectedTenantIds, tenants, (id) => toggleSelection(id, 'tenant'))}
                      {renderError('tenantIds')}
                    </div>
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="grid" style={{ gap: 16 }}>
                  <div className="section-block">
                    <h4>Dados do imóvel</h4>
                    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                      <div className="input">
                        <label>Título interno</label>
                        <input
                          value={contractForm.titulo}
                          onChange={(e) => setContractForm((p) => ({ ...p, titulo: e.target.value }))}
                          placeholder="Contrato de locação..."
                        />
                      </div>
                      <div className="input">
                        <label>Endereço completo *</label>
                        <input
                          style={errorInputStyle('fullAddress')}
                          value={contractForm.fullAddress}
                          onChange={(e) => setContractForm((p) => ({ ...p, fullAddress: e.target.value }))}
                          placeholder="Rua, número, bairro"
                        />
                        {renderError('fullAddress')}
                      </div>
                      <div className="input">
                        <label>Cidade *</label>
                        <input
                          style={errorInputStyle('city')}
                          value={contractForm.city}
                          onChange={(e) => setContractForm((p) => ({ ...p, city: e.target.value }))}
                        />
                        {renderError('city')}
                      </div>
                      <div className="input">
                        <label>UF *</label>
                        <input
                          style={errorInputStyle('state')}
                          value={contractForm.state}
                          onChange={(e) => setContractForm((p) => ({ ...p, state: e.target.value.toUpperCase() }))}
                          maxLength={2}
                        />
                        {renderError('state')}
                      </div>
                      <div className="input">
                        <label>Bairro</label>
                        <input
                          value={contractForm.district}
                          onChange={(e) => setContractForm((p) => ({ ...p, district: e.target.value }))}
                        />
                      </div>
                      <div className="input">
                        <label>CEP</label>
                        <input
                          style={errorInputStyle('postalCode')}
                          value={contractForm.postalCode}
                          onChange={(e) => setContractForm((p) => ({ ...p, postalCode: e.target.value }))}
                        />
                        {renderError('postalCode')}
                      </div>
                      <div className="input">
                        <label>Complemento / descrição</label>
                        <input
                          value={contractForm.propertyDescription}
                          onChange={(e) => setContractForm((p) => ({ ...p, propertyDescription: e.target.value }))}
                          placeholder="Bloco, ap, vagas..."
                        />
                      </div>
                      <div className="input">
                        <label>Vagas de garagem</label>
                        <input
                          value={contractForm.parkingSpaces}
                          onChange={(e) => setContractForm((p) => ({ ...p, parkingSpaces: e.target.value }))}
                        />
                      </div>
                      <div className="input">
                        <label>Tipo da vaga</label>
                        <input
                          value={contractForm.parkingType}
                          onChange={(e) => setContractForm((p) => ({ ...p, parkingType: e.target.value }))}
                          placeholder="Coberta / descoberta"
                        />
                      </div>
                      <div className="input">
                        <label>Número da vaga</label>
                        <input
                          value={contractForm.parkingNumber}
                          onChange={(e) => setContractForm((p) => ({ ...p, parkingNumber: e.target.value }))}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="section-block">
                    <h4>Condições financeiras</h4>
                    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                      <div className="input">
                        <label>Data de início *</label>
                        <input
                          type="date"
                          style={errorInputStyle('startDate')}
                          value={contractForm.startDate}
                          onChange={(e) => {
                            const nextStart = e.target.value;
                            setDirtyEndDate(false);
                            setContractForm((p) => ({
                              ...p,
                              startDate: nextStart,
                              endDate:
                                p.contractDurationMonths && !dirtyEndDate
                                  ? addMonthsToDate(nextStart, Number(p.contractDurationMonths || 0))
                                  : p.endDate,
                            }));
                          }}
                        />
                        {renderError('startDate')}
                      </div>
                      <div className="input">
                        <label>Data de término *</label>
                        <input
                          type="date"
                          style={errorInputStyle('endDate')}
                          value={contractForm.endDate}
                          onChange={(e) => {
                            setDirtyEndDate(true);
                            setContractForm((p) => ({ ...p, endDate: e.target.value }));
                          }}
                        />
                        {renderError('endDate')}
                      </div>
                      <div className="input">
                        <label>Prazo (meses)</label>
                        <input
                          type="number"
                          min={1}
                          value={contractForm.contractDurationMonths}
                          onChange={(e) => {
                            const sanitized = numberDigits(e.target.value).slice(0, 3);
                            setContractForm((p) => ({
                              ...p,
                              contractDurationMonths: sanitized,
                              endDate:
                                p.startDate && sanitized
                                  ? addMonthsToDate(p.startDate, Number(sanitized))
                                  : p.endDate,
                            }));
                          }}
                          placeholder="Ex.: 30"
                        />
                        {renderError('contractDurationMonths')}
                      </div>
                      <div className="input">
                        <label>Mês de isenção da multa</label>
                        <input
                          type="number"
                          value={contractForm.exemptionMonth}
                          onChange={(e) => setContractForm((p) => ({ ...p, exemptionMonth: e.target.value }))}
                          placeholder="Ex.: 12"
                        />
                      </div>
                      <div className="input">
                        <label>Aluguel (R$) *</label>
                        <input
                          type="number"
                          style={errorInputStyle('rentValue')}
                          value={contractForm.rentValue}
                          onChange={(e) => setContractForm((p) => ({ ...p, rentValue: e.target.value }))}
                          placeholder="2000"
                        />
                        {renderError('rentValue')}
                      </div>
                      <div className="input">
                        <label>Condomínio (R$)</label>
                        <input
                          type="number"
                          value={contractForm.condoValue}
                          onChange={(e) => setContractForm((p) => ({ ...p, condoValue: e.target.value }))}
                        />
                      </div>
                      <div className="input">
                        <label>IPTU (R$)</label>
                        <input
                          type="number"
                          value={contractForm.iptuValue}
                          onChange={(e) => setContractForm((p) => ({ ...p, iptuValue: e.target.value }))}
                        />
                      </div>
                      <div className="input">
                        <label>Caução (R$)</label>
                        <input
                          type="number"
                          value={contractForm.depositValue}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositValue: e.target.value }))}
                          placeholder="Valor total"
                        />
                      </div>
                      <div className="input">
                        <label>Dia de vencimento *</label>
                        <input
                          type="number"
                          style={errorInputStyle('dueDay')}
                          value={contractForm.dueDay}
                          onChange={(e) => setContractForm((p) => ({ ...p, dueDay: e.target.value }))}
                          min={1}
                          max={31}
                        />
                        {renderError('dueDay')}
                      </div>
                      <div className="input">
                        <label>Dados bancários (nome/CPF)</label>
                        <input
                          value={contractForm.rentRecipientName}
                          onChange={(e) => setContractForm((p) => ({ ...p, rentRecipientName: e.target.value }))}
                          placeholder="Titular da conta"
                        />
                        <input
                          value={contractForm.rentRecipientCpf}
                          onChange={(e) => setContractForm((p) => ({ ...p, rentRecipientCpf: e.target.value }))}
                          placeholder="CPF"
                          style={{ marginTop: 6 }}
                        />
                        {renderError('rentRecipientCpf')}
                      </div>
                      <div className="input">
                        <label>Banco / Agência / Conta</label>
                        <input
                          value={contractForm.bankName}
                          onChange={(e) => setContractForm((p) => ({ ...p, bankName: e.target.value }))}
                          placeholder="Banco"
                        />
                        <input
                          value={contractForm.agency}
                          onChange={(e) => setContractForm((p) => ({ ...p, agency: e.target.value }))}
                          placeholder="Agência"
                          style={{ marginTop: 6, ...errorInputStyle('agency') }}
                        />
                        <input
                          value={contractForm.account}
                          onChange={(e) => setContractForm((p) => ({ ...p, account: e.target.value }))}
                          placeholder="Conta"
                          style={{ marginTop: 6, ...errorInputStyle('account') }}
                        />
                        {renderError('agency')}
                        {renderError('account')}
                      </div>
                      <div className="input">
                        <label>PIX</label>
                        <input
                          value={contractForm.pixKey}
                          onChange={(e) => setContractForm((p) => ({ ...p, pixKey: e.target.value }))}
                          placeholder="Chave PIX"
                        />
                      </div>
                      <div className="input">
                        <label>Dados da caução</label>
                        <input
                          value={contractForm.depositAccountName}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositAccountName: e.target.value }))}
                          placeholder="Titular conta caução"
                        />
                        <input
                          value={contractForm.depositBankName}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositBankName: e.target.value }))}
                          placeholder="Banco caução"
                          style={{ marginTop: 6 }}
                        />
                        <input
                          value={contractForm.depositAgency}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositAgency: e.target.value }))}
                          placeholder="Agência"
                          style={{ marginTop: 6 }}
                        />
                        <input
                          value={contractForm.depositAccount}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositAccount: e.target.value }))}
                          placeholder="Conta"
                          style={{ marginTop: 6 }}
                        />
                        <input
                          value={contractForm.depositCpf}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositCpf: e.target.value }))}
                          placeholder="CPF"
                          style={{ marginTop: 6, ...errorInputStyle('depositCpf') }}
                        />
                        {renderError('depositCpf')}
                      </div>
                      <div className="input">
                        <label>Datas de caução e assinatura</label>
                        <input
                          type="date"
                          value={contractForm.depositLimitDate}
                          onChange={(e) => setContractForm((p) => ({ ...p, depositLimitDate: e.target.value }))}
                        />
                        <input
                          type="date"
                          value={contractForm.contractSignLimitDate}
                          onChange={(e) => setContractForm((p) => ({ ...p, contractSignLimitDate: e.target.value }))}
                          style={{ marginTop: 6 }}
                        />
                        <input
                          type="date"
                          value={contractForm.keysDeliveryDate}
                          onChange={(e) => setContractForm((p) => ({ ...p, keysDeliveryDate: e.target.value }))}
                          style={{ marginTop: 6 }}
                        />
                      </div>
                      <div className="input">
                        <label>Dados da administradora</label>
                        <input
                          value={contractForm.adminName}
                          onChange={(e) => setContractForm((p) => ({ ...p, adminName: e.target.value }))}
                          placeholder="Nome"
                        />
                        <input
                          value={contractForm.adminPhone}
                          onChange={(e) => setContractForm((p) => ({ ...p, adminPhone: e.target.value }))}
                          placeholder="Telefone"
                          style={{ marginTop: 6, ...errorInputStyle('adminPhone') }}
                        />
                        <input
                          value={contractForm.adminWhatsapp}
                          onChange={(e) => setContractForm((p) => ({ ...p, adminWhatsapp: e.target.value }))}
                          placeholder="WhatsApp"
                          style={{ marginTop: 6, ...errorInputStyle('adminWhatsapp') }}
                        />
                        {renderError('adminPhone')}
                        {renderError('adminWhatsapp')}
                        <input
                          value={contractForm.adminAddress}
                          onChange={(e) => setContractForm((p) => ({ ...p, adminAddress: e.target.value }))}
                          placeholder="Endereço"
                          style={{ marginTop: 6 }}
                        />
                        <input
                          value={contractForm.creci}
                          onChange={(e) => setContractForm((p) => ({ ...p, creci: e.target.value }))}
                          placeholder="CRECI"
                          style={{ marginTop: 6 }}
                        />
                      </div>
                      <div className="input">
                        <label>Valor de referência (seguro)</label>
                        <input
                          type="number"
                          value={contractForm.insuranceReferenceValue}
                          onChange={(e) => setContractForm((p) => ({ ...p, insuranceReferenceValue: e.target.value }))}
                          placeholder="Ex.: 300000"
                        />
                      </div>
                      <div className="input">
                        <label>Códigos de instalação</label>
                        <input
                          value={contractForm.energyCode}
                          onChange={(e) => setContractForm((p) => ({ ...p, energyCode: e.target.value }))}
                          placeholder="Energia"
                        />
                        <input
                          value={contractForm.gasCode}
                          onChange={(e) => setContractForm((p) => ({ ...p, gasCode: e.target.value }))}
                          placeholder="Gás"
                          style={{ marginTop: 6 }}
                        />
                        <input
                          value={contractForm.waterCode}
                          onChange={(e) => setContractForm((p) => ({ ...p, waterCode: e.target.value }))}
                          placeholder="Água/Esgoto"
                          style={{ marginTop: 6 }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="grid" style={{ gap: 16 }}>
                  <p className="section-subtitle">Confira o resumo antes de salvar.</p>
                  <div className="card" style={{ background: '#f8fafc' }}>
                    <strong>{contractForm.titulo || 'Contrato de locação'}</strong>
                    <p className="muted" style={{ marginTop: 4 }}>
                      {contractForm.fullAddress || 'Endereço não informado'}
                    </p>
                    <p className="muted">
                      Início {contractForm.startDate || '—'} • Fim {contractForm.endDate || '—'} • Aluguel R${' '}
                      {contractForm.rentValue || '—'}
                    </p>
                  </div>
                  <textarea
                    value={generatedText || 'O contrato será gerado com base nos dados informados.'}
                    readOnly
                    style={{ width: '100%', minHeight: 220, whiteSpace: 'pre-wrap' }}
                  />
                </div>
              )}
            </div>

            <div className="modal-footer">
              {wizardStep === 1 && (
                <button className="btn primary" onClick={goToStep2}>
                  Avançar para dados do imóvel
                </button>
              )}
              {wizardStep === 2 && (
                <>
                  <button className="btn ghost" onClick={() => setWizardStep(1)}>
                    Voltar
                  </button>
                  <button className="btn primary" onClick={() => (validateContract() ? setWizardStep(3) : null)}>
                    Avançar para resumo
                  </button>
                </>
              )}
              {wizardStep === 3 && (
                <>
                  <button className="btn ghost" onClick={() => setWizardStep(2)}>
                    Voltar
                  </button>
                  <button className="btn primary" onClick={handleCreateContract} disabled={disableSave}>
                    {creating ? 'Salvando...' : 'Salvar contrato'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {personModal.open && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 720 }}>
            <div className="modal-header">
              <div className="header" style={{ margin: 0 }}>
                <h3 style={{ margin: 0 }}>Cadastro rápido de {personModal.type === 'tenant' ? 'locatário' : 'locador'}</h3>
                <button
                  className="btn ghost text-heading"
                  style={{ color: '#0f172a' }}
                  onClick={() => setPersonModal((p) => ({ ...p, open: false }))}
                >
                  Fechar
                </button>
              </div>
            </div>
            <div className="modal-body">
              {createError && <p style={{ color: '#ef4444', margin: 0 }}>{createError}</p>}
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="input">
                  <label>Nome completo *</label>
                  <input
                    value={quickPerson.fullName}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, fullName: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>CPF *</label>
                  <input
                    value={quickPerson.cpf}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, cpf: e.target.value.replace(/[^\d.-]/g, '') }))}
                    placeholder="000.000.000-00"
                  />
                </div>
                <div className="input">
                  <label>RG *</label>
                  <input
                    value={quickPerson.rg}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, rg: e.target.value.replace(/[^\dA-Za-z.-]/g, '') }))}
                  />
                </div>
                <div className="input">
                  <label>Órgão emissor *</label>
                  <input
                    value={quickPerson.rgIssuer}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, rgIssuer: e.target.value }))}
                    placeholder="SSP/UF"
                  />
                </div>
                <div className="input">
                  <label>Nacionalidade *</label>
                  <input
                    value={quickPerson.nationality}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, nationality: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>Profissão *</label>
                  <input
                    value={quickPerson.profession}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, profession: e.target.value }))}
                  />
                </div>
                <div className="input">
                  <label>Estado civil *</label>
                  <select
                    value={quickPerson.maritalStatus}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, maritalStatus: e.target.value }))}
                  >
                    {maritalStatusOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                {(quickPerson.maritalStatus === 'CASADO' || quickPerson.maritalStatus === 'UNIAO_ESTAVEL') && (
                  <>
                    <div className="input">
                      <label>Regime</label>
                      <select
                        value={quickPerson.maritalRegime}
                        onChange={(e) => setQuickPerson((p) => ({ ...p, maritalRegime: e.target.value }))}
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
                      <label>Nome do cônjuge</label>
                      <input
                        value={quickPerson.spouseName}
                        onChange={(e) => setQuickPerson((p) => ({ ...p, spouseName: e.target.value }))}
                      />
                    </div>
                    <div className="input">
                      <label>CPF do cônjuge</label>
                      <input
                        value={quickPerson.spouseCpf}
                        onChange={(e) => setQuickPerson((p) => ({ ...p, spouseCpf: e.target.value.replace(/[^\d.-]/g, '') }))}
                      />
                    </div>
                    <div className="input">
                      <label>RG do cônjuge</label>
                      <input
                        value={quickPerson.spouseRg}
                        onChange={(e) => setQuickPerson((p) => ({ ...p, spouseRg: e.target.value }))}
                      />
                    </div>
                  </>
                )}
                <div className="input" style={{ gridColumn: '1 / -1' }}>
                  <label>Endereço completo *</label>
                  <input
                    value={quickPerson.address}
                    onChange={(e) => setQuickPerson((p) => ({ ...p, address: e.target.value }))}
                    placeholder="Rua, número, bairro, cidade/UF"
                  />
                </div>
                <div className="input">
                  <label>E-mail</label>
                  <input value={quickPerson.email} onChange={(e) => setQuickPerson((p) => ({ ...p, email: e.target.value }))} />
                </div>
                <div className="input">
                  <label>Telefone</label>
                  <input value={quickPerson.phone} onChange={(e) => setQuickPerson((p) => ({ ...p, phone: e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn ghost" onClick={() => setPersonModal((p) => ({ ...p, open: false }))}>
                Cancelar
              </button>
              <button className="btn primary" onClick={handleQuickPersonSave}>
                Salvar pessoa
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

const SummaryCard = ({ title, value }: { title: string; value: number }) => (
  <div className="card" style={{ padding: 14, display: 'grid', gap: 6 }}>
    <p className="muted" style={{ margin: 0 }}>
      {title}
    </p>
    <h3 style={{ margin: 0, fontSize: 22 }}>{value}</h3>
  </div>
);

export default Contracts;
