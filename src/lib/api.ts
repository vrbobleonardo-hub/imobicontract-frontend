export type MaritalStatus = 'SOLTEIRO' | 'CASADO' | 'UNIAO_ESTAVEL' | 'DIVORCIADO' | 'VIUVO';
export type MaritalRegime = 'COMUNHAO_PARCIAL' | 'COMUNHAO_TOTAL' | 'SEPARACAO_TOTAL' | 'OUTRO';

export type ContractParty = {
  id: string;
  fullName: string;
  cpf: string;
  email?: string | null;
  phone?: string | null;
};

export type Contract = {
  id: string;
  titulo: string;
  endereco: string;
  tipo: string;
  status: string;
  criadoEm: string;
  startDate?: string;
  endDate?: string;
  rentValue?: number;
  condoValue?: number;
  iptuValue?: number;
  depositValue?: number;
  dueDay?: number;
  city?: string;
  state?: string;
  fullAddress?: string;
  propertyDescription?: string | null;
  generatedText?: string | null;
  landlords?: ContractParty[];
  tenants?: ContractParty[];
};

export type NotificationType =
  | 'COBRANCA_ALUGUEL_EM_ATRASO'
  | 'COBRANCA_MULTIPLAS_PARCELAS'
  | 'REAJUSTE_ANUAL_ALUGUEL'
  | 'AVISO_REAJUSTE_ACIMA_IGPM'
  | 'AVISO_ENTRADA_VISTORIA'
  | 'AVISO_SAIDA_VISTORIA'
  | 'NOTIFICACAO_DESCUMPRIMENTO_CLAUSULA'
  | 'NOTIFICACAO_OBRAS_NAO_AUTORIZADAS'
  | 'NOTIFICACAO_BARULHO_VIZINHANCA'
  | 'NOTIFICACAO_ANIMAIS_CONDOMINIO'
  | 'AVISO_RESILICAO_ANTECIPADA'
  | 'AVISO_FIM_CONTRATO'
  | 'AVISO_RENOVACAO_PROPOSTA'
  | 'COBRANCA_CONDOMINIO_ATRASO'
  | 'COBRANCA_IPTU_ATRASO'
  | 'ADVERTENCIA_FORMAL'
  | 'ULTIMO_AVISO_EXTRAJUDICIAL';

export type NotificationStatus = 'PENDENTE' | 'ENVIADA' | 'ARQUIVADA';

export type Property = {
  id: number;
  title: string;
  address: string;
  city: string;
  state?: string | null;
  zipCode?: string | null;
  type?: string | null;
  status?: string | null;
  landlordName?: string | null;
  landlordContact?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type Notification = {
  id: number;
  title: string;
  body: string;
  type: NotificationType;
  status: NotificationStatus;
  propertyId?: number | null;
  landlordId?: string | null;
  tenantId?: string | null;
  createdAt: string;
  updatedAt: string;
  property?: Property | null;
  landlord?: Tenant | Landlord | null;
  tenant?: Tenant | null;
};

export type NotificationTemplate = {
  type: NotificationType;
  label: string;
  shortDescription: string;
  defaultTitle: string;
  defaultBody: string;
  recommendedChannel: 'CARTA_REGISTRADA' | 'EMAIL' | 'WHATSAPP' | 'CARTORIO';
  tags: string[];
};

export type Inspection = {
  id: number;
  endereco: string;
  tipo: string;
  status: string;
  data: string;
  createdFromAi?: boolean;
  aiSummary?: string;
  aiJson?: any;
  contractId?: string | null;
  tenantRecordId?: string | null;
};

export type DashboardSummary = {
  totalContracts: number;
  activeContracts: number;
  reviewingContracts: number;
  pendingNotifications: number;
  totalInspections: number;
  pendingInspections: number;
};

export type PlanId = 'basic_monthly' | 'pro_monthly';
export type PlanType = 'STARTER' | 'PRO' | 'IMOBILIARIA';

export type UsageSnapshot = {
  plan: PlanType;
  limits: { maxInspections: number; maxDocuments: number };
  current: { inspectionsCount: number; documentsCount: number; year: number; month: number };
};

export type WhatsappContact = {
  id: number;
  phone: string;
  name?: string | null;
  updatedAt?: string;
};

export type WhatsappConversation = {
  id: number;
  contact: { id: number; phone: string; name?: string | null };
  label?: string | null;
  lastMessageAt?: string | null;
};

export type WhatsappMessage = {
  id: number;
  conversationId: number;
  userId: number;
  direction: 'OUTBOUND' | 'INBOUND';
  status: string;
  body: string;
  whatsappMessageId?: string | null;
  timestamp: string;
};

export interface AppSettings {
  officeName?: string;
  legalName?: string;
  cnpj?: string;
  creci?: string;
  officeAddress?: string;
  officePhone?: string;
  officeEmail?: string;
  logoUrl?: string;
  defaultContractTermMonths?: number;
  defaultReajusteIndex?: string;
  defaultMultaTipo?: string;
  defaultNoticeDays?: number;
  defaultForum?: string;
  defaultLaudoCity?: string;
  defaultLaudoState?: string;
  laudoHeaderText?: string;
  laudoFooterText?: string;
  notifyBeforeDueDays?: number;
  notifyByEmail?: boolean;
  notifyByWhatsApp?: boolean;
  emailFromName?: string;
  emailFromAddress?: string;
  mpIntegrated?: boolean;
  govBrSignaturePlanned?: boolean;
  allowMultiSession?: boolean;
  twoFactorPlanned?: boolean;
}

const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:4000';

export type ChatResponse = {
  reply: string;
  mode: string;
  source?: 'gemini' | 'fallback';
};

export type MentorAttachmentMeta = {
  id?: number;
  originalName: string;
  mimeType: string;
};

export type MentorFileUsage = {
  used: number;
  limit: number;
  month: number;
  year: number;
};

async function handleResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type');
  const isJson = contentType && contentType.includes('application/json');
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      (isJson && data?.error?.message) ||
      (isJson && typeof data?.error === 'string' ? data.error : null) ||
      (typeof data === 'string' ? data : null) ||
      'Erro na requisição';
    throw new Error(message);
  }

  if (isJson && data?.error) {
    const message =
      data.error.message ||
      (typeof data.error === 'string' ? data.error : null) ||
      'Erro na requisição';
    throw new Error(message);
  }

  return data as T;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const res = await fetch(`${API_BASE}/api/dashboard/summary`);
  return handleResponse<DashboardSummary>(res);
}

export async function getContracts(params?: {
  status?: string;
  tipo?: string;
  q?: string;
}): Promise<Contract[]> {
  const url = new URL(`${API_BASE}/api/contracts`);
  if (params?.status) url.searchParams.set('status', params.status);
  if (params?.tipo) url.searchParams.set('tipo', params.tipo);
  if (params?.q) url.searchParams.set('q', params.q);
  const res = await fetch(url);
  return handleResponse<Contract[]>(res);
}

export async function createContract(data: {
  landlordIds: string[];
  tenantIds: string[];
  titulo?: string;
  tipo?: string;
  status?: string;
  startDate: string;
  endDate: string;
  rentValue: number;
  condoValue?: number;
  iptuValue?: number;
  depositValue?: number;
  dueDay: number;
  city: string;
  state: string;
  fullAddress: string;
  propertyDescription?: string;
  parkingSpaces?: number;
  parkingType?: string;
  parkingNumber?: string;
  district?: string;
  postalCode?: string;
  contractDurationMonths?: number;
  exemptionMonth?: number;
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
  insuranceReferenceValue?: number;
  energyCode?: string;
  gasCode?: string;
  waterCode?: string;
}): Promise<{ contract: Contract; generatedText: string }> {
  const res = await fetch(`${API_BASE}/api/contracts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<{ contract: Contract; generatedText: string }>(res);
}

export async function generateContractDraft(description: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: description, mode: 'contract' }),
  });
  const data = await handleResponse<{ reply: string }>(res);
  return data.reply;
}

export async function getNotificationTemplates(): Promise<NotificationTemplate[]> {
  const res = await fetch(`${API_BASE}/api/notifications/templates`);
  return handleResponse<NotificationTemplate[]>(res);
}

export async function listNotifications(params?: {
  status?: NotificationStatus | 'todos';
  type?: NotificationType | 'todos';
  propertyId?: number;
  q?: string;
}): Promise<Notification[]> {
  const url = new URL(`${API_BASE}/api/notifications`);
  if (params?.status) url.searchParams.set('status', params.status);
  if (params?.type) url.searchParams.set('type', params.type);
  if (params?.propertyId) url.searchParams.set('propertyId', String(params.propertyId));
  if (params?.q) url.searchParams.set('q', params.q);
  const res = await fetch(url);
  return handleResponse<Notification[]>(res);
}

export async function createNotification(data: Partial<Notification>): Promise<Notification> {
  const res = await fetch(`${API_BASE}/api/notifications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Notification>(res);
}

export async function updateNotification(id: number, data: Partial<Notification>): Promise<Notification> {
  const res = await fetch(`${API_BASE}/api/notifications/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Notification>(res);
}

export async function generateNotificationDraft(description: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: description, mode: 'notification' }),
  });
  const data = await handleResponse<{ reply: string }>(res);
  return data.reply;
}

export async function getInspections(params?: {
  status?: string;
  tipo?: string;
  q?: string;
}): Promise<Inspection[]> {
  const url = new URL(`${API_BASE}/api/inspections`);
  if (params?.status) url.searchParams.set('status', params.status);
  if (params?.tipo) url.searchParams.set('tipo', params.tipo);
  if (params?.q) url.searchParams.set('q', params.q);
  const res = await fetch(url);
  return handleResponse<Inspection[]>(res);
}

export async function getInspectionById(id: number): Promise<Inspection> {
  const res = await fetch(`${API_BASE}/api/inspections/${id}`);
  return handleResponse<Inspection>(res);
}

export async function createInspection(data: {
  endereco: string;
  tipo: string;
  status?: string;
  data?: string;
  createdFromAi?: boolean;
  aiSummary?: string;
  aiJson?: any;
  contractId?: string;
  tenantId?: string;
}): Promise<Inspection> {
  const res = await fetch(`${API_BASE}/api/inspections`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Inspection>(res);
}

export async function updateInspectionStatus(id: number, status: string): Promise<Inspection> {
  const res = await fetch(`${API_BASE}/api/inspections/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return handleResponse<Inspection>(res);
}

export async function addInspectionAddendum(id: number, text: string): Promise<Inspection> {
  const res = await fetch(`${API_BASE}/api/inspections/${id}/addendums`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  return handleResponse<Inspection>(res);
}

export async function addInspectionManualNote(id: number, text: string): Promise<Inspection> {
  const res = await fetch(`${API_BASE}/api/inspections/${id}/manual-notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  return handleResponse<Inspection>(res);
}

// Properties
export async function getProperties(): Promise<Property[]> {
  const res = await fetch(`${API_BASE}/api/properties`);
  return handleResponse<Property[]>(res);
}

export async function createProperty(data: Partial<Property>): Promise<Property> {
  const res = await fetch(`${API_BASE}/api/properties`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Property>(res);
}

export async function updateProperty(id: number, data: Partial<Property>): Promise<Property> {
  const res = await fetch(`${API_BASE}/api/properties/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Property>(res);
}

export async function deleteProperty(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/api/properties/${id}`, {
    method: 'DELETE',
  });
  await handleResponse(res);
}

export async function getOverviewMe(): Promise<{
  totalProperties: number;
  totalInspections: number;
  totalContracts: number;
  totalNotifications: number;
}> {
  const res = await fetch(`${API_BASE}/api/overview/me`);
  return handleResponse(res);
}

export async function getMyUsage(): Promise<UsageSnapshot> {
  const res = await fetch(`${API_BASE}/api/usage/me`);
  return handleResponse(res);
}

// WhatsApp
export async function getWhatsappContacts(): Promise<WhatsappContact[]> {
  const res = await fetch(`${API_BASE}/api/whatsapp/contacts`);
  return handleResponse(res);
}

export async function getWhatsappConversations(): Promise<WhatsappConversation[]> {
  const res = await fetch(`${API_BASE}/api/whatsapp/conversations`);
  return handleResponse(res);
}

export async function getWhatsappMessages(conversationId: number): Promise<WhatsappMessage[]> {
  const res = await fetch(`${API_BASE}/api/whatsapp/conversations/${conversationId}/messages`);
  return handleResponse(res);
}

export async function sendWhatsappMessage(to: string, text: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/whatsapp/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to, text }),
  });
  const data = await handleResponse<{ ok: boolean; error?: string }>(res);
  if (!data.ok) {
    throw new Error(data.error || 'Falha ao enviar mensagem via WhatsApp.');
  }
}

export async function testWhatsappSend(): Promise<void> {
  const res = await fetch(`${API_BASE}/api/whatsapp/test`, { method: 'POST' });
  const data = await handleResponse<{ ok: boolean; error?: string }>(res);
  if (!data.ok) throw new Error(data.error || 'Falha ao enviar mensagem de teste.');
}

export async function getWhatsappHealth(): Promise<{ ok: boolean; configured: boolean; missing?: string[] }> {
  const res = await fetch(`${API_BASE}/api/whatsapp/health`);
  return handleResponse(res);
}

export async function generateInspectionDraft(description: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: description, mode: 'inspection' }),
  });
  const data = await handleResponse<{ reply: string }>(res);
  return data.reply;
}

export async function sendChatMessage(
  message: string,
  mode: 'mentor' | 'contract' | 'notification' | 'inspection' = 'mentor'
): Promise<ChatResponse> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, mode }),
  });
  return handleResponse<ChatResponse>(res);
}

export async function askMentor(
  question: string,
  attachments?: File[]
): Promise<{ reply: string; attachments?: MentorAttachmentMeta[]; source?: 'gemini' | 'fallback' }> {
  if (!attachments || attachments.length === 0) {
    return sendChatMessage(question, 'mentor');
  }

  const form = new FormData();
  form.append('question', question);
  attachments.forEach((file) => form.append('attachments', file));

  const res = await fetch(`${API_BASE}/api/mentor/ask`, {
    method: 'POST',
    body: form,
  });
  const data = await handleResponse<{ answer: string; attachments?: MentorAttachmentMeta[] }>(res);
  return { reply: data.answer, attachments: data.attachments, source: 'gemini' };
}

export async function getMentorUsage(): Promise<MentorFileUsage> {
  const res = await fetch(`${API_BASE}/api/mentor/usage`);
  return handleResponse<MentorFileUsage>(res);
}

export type InspectionDamage = {
  tipo: string;
  severidade: 'sem_danos' | 'leve' | 'moderado' | 'grave';
  descricao: string;
  acaoRecomendada: string;
};

export type InspectionPhotoAnalysis = {
  fotoId: string;
  ambiente: string;
  descricao?: string;
  descricaoAmbiente?: string;
  severidade?: InspectionDamage['severidade'];
  problemaResumo?: string;
  acaoRecomendada?: string;
  possiveisCausas?: string;
  riscosSeNaoTratar?: string;
  previewDataUrl?: string;
  fileUrl?: string;
  fileName?: string;
  danos?: InspectionDamage[];
};

export type InspectionVisionResponse = {
  source: 'gemini' | 'fallback';
  laudoGeral: string;
  fotos: InspectionPhotoAnalysis[];
  header?: any;
  resumoGeral?: string;
  ambientes?: any[];
  debugReason?: string;
};

export async function analyzeInspectionWithImages(params: {
  endereco: string;
  tipo: string;
  observacoes?: string;
  metadata?: {
    locadores?: string[];
    locatarios?: string[];
    cidadeUf?: string;
    tipoVistoria?: string;
    objetoVistoria?: string;
  };
  fotos: {
    file: File;
    ambiente?: string;
    nota?: string;
  }[];
}): Promise<InspectionVisionResponse> {
  const form = new FormData();
  form.append('endereco', params.endereco);
  form.append('tipo', params.tipo);
  if (params.observacoes) form.append('observacoes', params.observacoes);
   if (params.metadata?.cidadeUf) form.append('cidadeUf', params.metadata.cidadeUf);
   if (params.metadata?.tipoVistoria) form.append('tipoVistoria', params.metadata.tipoVistoria);
   if (params.metadata?.objetoVistoria) form.append('objetoVistoria', params.metadata.objetoVistoria);
   (params.metadata?.locadores || []).forEach((l) => form.append('locadores', l));
   (params.metadata?.locatarios || []).forEach((l) => form.append('locatarios', l));

  params.fotos.forEach((foto) => {
    form.append('files', foto.file);
    form.append('ambientes', foto.ambiente || '');
    form.append('notas', foto.nota || '');
  });

  const res = await fetch(`${API_BASE}/api/inspections/analyze`, {
    method: 'POST',
    body: form,
  });

  const raw = await res.text();
  let payload: any = raw;
  try {
    payload = raw ? JSON.parse(raw) : {};
  } catch {
    // mantém texto bruto
  }

  if (!res.ok || payload?.error) {
    const message = payload?.error?.message || payload?.message || raw || 'Erro ao analisar fotos com IA';
    throw new Error(message);
  }

  return payload as InspectionVisionResponse;
}

// Tenants (Inquilinos)
export type Tenant = {
  id: string;
  fullName: string;
  cpf: string;
  rg: string;
  rgIssuer: string;
  nationality: string;
  profession: string;
  maritalStatus: MaritalStatus;
  maritalRegime?: MaritalRegime | null;
  spouseName?: string | null;
  spouseCpf?: string | null;
  spouseRg?: string | null;
  isUnionStable?: boolean | null;
  email?: string | null;
  phone?: string | null;
  address: string;
  createdAt?: string;
  updatedAt?: string;
  contracts?: Contract[];
  name?: string; // compat
};

export async function getTenants(params?: { q?: string }): Promise<Tenant[]> {
  const url = new URL(`${API_BASE}/api/tenants`);
  if (params?.q) url.searchParams.set('q', params.q);
  const res = await fetch(url.toString());
  return handleResponse<Tenant[]>(res);
}

export async function getTenantById(id: string): Promise<Tenant> {
  const res = await fetch(`${API_BASE}/api/tenants/${id}`);
  return handleResponse<Tenant>(res);
}

export async function createTenant(data: {
  fullName: string;
  cpf: string;
  rg: string;
  rgIssuer: string;
  nationality: string;
  profession: string;
  maritalStatus: MaritalStatus;
  maritalRegime?: MaritalRegime;
  spouseName?: string;
  spouseCpf?: string;
  spouseRg?: string;
  isUnionStable?: boolean;
  email?: string;
  phone?: string;
  address: string;
}): Promise<Tenant> {
  const res = await fetch(`${API_BASE}/api/tenants`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Tenant>(res);
}

export async function updateTenant(
  id: string,
  data: {
    fullName: string;
    cpf: string;
    rg: string;
    rgIssuer: string;
    nationality: string;
    profession: string;
    maritalStatus: MaritalStatus;
    maritalRegime?: MaritalRegime;
    spouseName?: string;
    spouseCpf?: string;
    spouseRg?: string;
    isUnionStable?: boolean;
    email?: string;
    phone?: string;
    address: string;
  }
): Promise<Tenant> {
  const res = await fetch(`${API_BASE}/api/tenants/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Tenant>(res);
}

export async function deleteTenant(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/tenants/${id}`, {
    method: 'DELETE',
  });
  await handleResponse(res);
}

// Landlords (Locadores)
export type Landlord = {
  id: string;
  fullName: string;
  cpf: string;
  rg: string;
  rgIssuer: string;
  nationality: string;
  profession: string;
  maritalStatus: MaritalStatus;
  maritalRegime?: MaritalRegime | null;
  spouseName?: string | null;
  spouseCpf?: string | null;
  spouseRg?: string | null;
  isUnionStable?: boolean | null;
  email?: string | null;
  phone?: string | null;
  address: string;
  createdAt?: string;
  updatedAt?: string;
  contracts?: Contract[];
  name?: string;
};

export async function getLandlords(params?: { q?: string }): Promise<Landlord[]> {
  const url = new URL(`${API_BASE}/api/landlords`);
  if (params?.q) url.searchParams.set('q', params.q);
  const res = await fetch(url.toString());
  return handleResponse<Landlord[]>(res);
}

export async function getLandlordById(id: string): Promise<Landlord> {
  const res = await fetch(`${API_BASE}/api/landlords/${id}`);
  return handleResponse<Landlord>(res);
}

export async function createLandlord(data: Omit<Landlord, 'id' | 'createdAt' | 'updatedAt' | 'contracts' | 'name'>) {
  const res = await fetch(`${API_BASE}/api/landlords`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Landlord>(res);
}

export async function updateLandlord(
  id: string,
  data: Omit<Landlord, 'id' | 'createdAt' | 'updatedAt' | 'contracts' | 'name'>
) {
  const res = await fetch(`${API_BASE}/api/landlords/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Landlord>(res);
}

export async function deleteLandlord(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/landlords/${id}`, {
    method: 'DELETE',
  });
  await handleResponse(res);
}

export async function createCheckoutSession(planId: PlanId, email: string): Promise<{
  checkoutUrl: string;
  preferenceId: string;
  subscriptionId: number;
}> {
  const res = await fetch(`${API_BASE}/api/billing/create-checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ planId, email }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || data?.error) {
    const message = data?.error?.message || data?.error?.code || 'Erro ao iniciar checkout.';
    throw new Error(message);
  }
  return data as {
    checkoutUrl: string;
    preferenceId: string;
    subscriptionId: number;
  };
}

export async function getSubscriptionStatus(email: string): Promise<{
  hasActiveSubscription: boolean;
  planId?: PlanId;
  validUntil?: string;
  status?: string;
}> {
  const url = new URL(`${API_BASE}/api/billing/subscription-status`);
  url.searchParams.set('email', email);
  const res = await fetch(url.toString());
  return handleResponse<{
    hasActiveSubscription: boolean;
    planId?: PlanId;
    validUntil?: string;
    status?: string;
  }>(res);
}

export async function getAppSettings(): Promise<AppSettings> {
  try {
    const res = await fetch(`${API_BASE}/api/settings`);
    return handleResponse<AppSettings>(res);
  } catch (err: any) {
    throw new Error(err?.message || 'Não foi possível carregar as configurações.');
  }
}

export async function updateAppSettings(payload: AppSettings): Promise<AppSettings> {
  try {
    const res = await fetch(`${API_BASE}/api/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handleResponse<AppSettings>(res);
  } catch (err: any) {
    throw new Error(err?.message || 'Não foi possível salvar as configurações agora.');
  }
}
