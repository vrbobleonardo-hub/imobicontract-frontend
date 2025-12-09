import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import InlineAlert from '../components/InlineAlert';
import EmptyState from '../components/EmptyState';
import {
  Notification,
  NotificationStatus,
  NotificationTemplate,
  NotificationType,
  Property,
  createNotification,
  getNotificationTemplates,
  getProperties,
  listNotifications,
  updateNotification,
  getTenants,
  getLandlords,
  Tenant,
  Landlord,
  sendChatMessage,
} from '../lib/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Textarea from '../components/ui/Textarea';
import Select from '../components/ui/Select';
import NotificationFilters from '../components/notifications/NotificationFilters';
import NotificationList from '../components/notifications/NotificationList';

type Filters = {
  status: NotificationStatus | 'todos';
  type: NotificationType | 'todos';
  propertyId: number | 'todos';
  q?: string;
  timeScope: 'all' | 'dueSoon' | 'overdue';
};

const defaultType: NotificationType = 'COBRANCA_ALUGUEL_EM_ATRASO';

const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [landlords, setLandlords] = useState<Landlord[]>([]);
  const [filters, setFilters] = useState<Filters>({
    status: 'todos',
    type: 'todos',
    propertyId: 'todos',
    q: '',
    timeScope: 'all',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);

  const [form, setForm] = useState<{
    title: string;
    body: string;
    type: NotificationType;
    status: NotificationStatus;
    propertyId: number | null;
    landlordId: string | null;
    tenantId: string | null;
  }>({
    title: '',
    body: '',
    type: defaultType,
    status: 'PENDENTE',
    propertyId: null,
    landlordId: null,
    tenantId: null,
  });

  const selectedNotification = useMemo(
    () => notifications.find((n) => n.id === selectedId) ?? null,
    [notifications, selectedId]
  );

  const templateMap = useMemo(
    () => new Map<NotificationType, NotificationTemplate>(templates.map((t) => [t.type, t])),
    [templates]
  );

  const activeTemplate = templateMap.get(form.type);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [tpls, props, list, tenantList, landlordList] = await Promise.all([
          getNotificationTemplates(),
          getProperties(),
          listNotifications({}),
          getTenants().catch(() => []),
          getLandlords().catch(() => []),
        ]);
        setTemplates(tpls);
        setProperties(props);
        setTenants(tenantList);
        setLandlords(landlordList);
        setNotifications(list);
        const firstType = (tpls[0]?.type ?? defaultType) as NotificationType;
        setForm((prev) => ({
          ...prev,
          type: firstType,
          title: prev.title || tpls[0]?.defaultTitle || '',
          body: prev.body || tpls[0]?.defaultBody || '',
        }));
      } catch (err) {
        setError('Não conseguimos carregar notificações agora.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const fetchNotifications = async () => {
    setLoadingList(true);
    setError('');
    try {
      const data = await listNotifications({
        status: filters.status === 'todos' ? undefined : filters.status,
        type: filters.type === 'todos' ? undefined : filters.type,
        propertyId: filters.propertyId === 'todos' ? undefined : filters.propertyId,
        q: filters.q,
      });
      setNotifications(data);
    } catch (err) {
      setError('Não conseguimos carregar as notificações. Verifique sua conexão.');
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, filters.type, filters.propertyId, filters.q]);

  const displayedNotifications = useMemo(() => {
    const now = new Date().getTime();
    const fifteenDays = 15 * 24 * 60 * 60 * 1000;
    return notifications.filter((n) => {
      if (filters.timeScope === 'dueSoon') {
        return n.status === 'PENDENTE' && now - new Date(n.createdAt).getTime() <= fifteenDays;
      }
      if (filters.timeScope === 'overdue') {
        return n.status === 'PENDENTE' && now - new Date(n.createdAt).getTime() > fifteenDays;
      }
      return true;
    });
  }, [notifications, filters.timeScope]);

  const resetForm = () => {
    const tpl = templateMap.get(defaultType) || templates[0];
    setSelectedId(null);
    setFieldErrors({});
    setSuccess('');
    setForm({
      title: tpl?.defaultTitle || '',
      body: tpl?.defaultBody || '',
      type: (tpl?.type ?? defaultType) as NotificationType,
      status: 'PENDENTE',
      propertyId: null,
      tenantId: null,
      landlordId: null,
    });
  };

  const handleSelectNotification = (n: Notification) => {
    setSelectedId(n.id);
    setFieldErrors({});
    setSuccess('');
    setForm({
      title: n.title,
      body: n.body,
      type: n.type,
      status: n.status,
      propertyId: n.propertyId ?? null,
      tenantId: n.tenantId ?? null,
      landlordId: n.landlordId ?? null,
    });
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!form.title.trim()) errors.title = 'Título é obrigatório.';
    if (!form.body.trim()) errors.body = 'Texto da notificação é obrigatório.';
    if (!form.type) errors.type = 'Selecione um tipo.';
    if (!form.status) errors.status = 'Selecione um status.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setSaving(true);
    setError('');
    setSuccess('');

    const payload: Partial<Notification> = {
      title: form.title.trim(),
      body: form.body.trim(),
      type: form.type,
      status: form.status,
      propertyId: form.propertyId || undefined,
      tenantId: form.tenantId || undefined,
      landlordId: form.landlordId || undefined,
    };

    try {
      let saved: Notification;
      if (selectedId) {
        saved = await updateNotification(selectedId, payload);
        setNotifications((prev) => prev.map((n) => (n.id === selectedId ? saved : n)));
      } else {
        saved = await createNotification(payload);
        setNotifications((prev) => [saved, ...prev]);
      }
      setSelectedId(saved.id);
      setSuccess('Notificação salva com sucesso.');
    } catch (err: any) {
      setError(err?.message || 'Não foi possível salvar a notificação.');
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = () => {
    if (!selectedNotification) return;
    setSelectedId(null);
    setFieldErrors({});
    setSuccess('Duplicando como nova. Ajuste o texto e salve.');
    setForm({
      title: selectedNotification.title,
      body: selectedNotification.body,
      type: selectedNotification.type,
      status: 'PENDENTE',
      propertyId: selectedNotification.propertyId ?? null,
      tenantId: selectedNotification.tenantId ?? null,
      landlordId: selectedNotification.landlordId ?? null,
    });
  };

  const handleMarkStatus = async (nextStatus: NotificationStatus) => {
    if (!selectedId) {
      setForm((prev) => ({ ...prev, status: nextStatus }));
      return;
    }
    await handleSaveWithStatus(nextStatus);
  };

  const handleSaveWithStatus = async (nextStatus: NotificationStatus) => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const payload: Partial<Notification> = {
        ...form,
        status: nextStatus,
      };
      const updated = await updateNotification(selectedId as number, payload);
      setNotifications((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
      setForm((prev) => ({ ...prev, status: updated.status }));
      setSuccess('Status atualizado.');
    } catch (err: any) {
      setError(err?.message || 'Não foi possível atualizar.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${form.title}\n\n${form.body}`);
      setSuccess('Texto copiado.');
    } catch (err: any) {
      setError(err?.message || 'Não foi possível copiar o texto.');
    }
  };

  const handleGeneratePdf = () => {
    const win = window.open('', '_blank');
    if (!win) return;
    const html = `
      <html>
        <head>
          <title>${form.title}</title>
          <style>
            body { font-family: 'Inter', system-ui, sans-serif; padding: 32px; color: #0f172a; }
            h1 { margin: 0 0 12px 0; font-size: 22px; }
            .meta { color: #475569; margin-bottom: 12px; }
            p { line-height: 1.6; margin: 0 0 10px 0; }
            .footer { margin-top: 16px; color: #475569; }
          </style>
        </head>
        <body>
          <h1>${form.title}</h1>
          <div class="meta">${activeTemplate?.label || form.type} • Status: ${form.status}</div>
          ${form.body
            .split('\n')
            .map((line) => `<p>${line || '&nbsp;'}</p>`)
            .join('')}
          <div class="footer">
            Canal recomendado: ${activeTemplate ? activeTemplate.recommendedChannel : '—'}
          </div>
        </body>
      </html>
    `;
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  const handleGenerateText = async () => {
    setGenerating(true);
    setError('');
    try {
      const tenant = form.tenantId ? tenants.find((t) => t.id === form.tenantId)?.fullName : null;
      const landlord = form.landlordId ? landlords.find((l) => l.id === form.landlordId)?.fullName : null;
      const property = form.propertyId ? properties.find((p) => p.id === form.propertyId)?.title : null;
      const recipient = tenant || landlord || property || previewTarget || 'destinatário';
      const basePrompt = `Tipo: ${form.type}. Status: ${form.status}. Destinatário: ${recipient}. Imóvel: ${property}.`;
      const payload = `${basePrompt}\nElabore uma notificação clara e objetiva com tom profissional:\n${form.body || 'Esboço atual: nenhum texto.'}`;
      const result = await sendChatMessage(payload, 'notification');
      setForm((prev) => ({ ...prev, body: result.reply }));
      setSuccess('Texto gerado automaticamente. Revise antes de enviar.');
    } catch (err: any) {
      setError(err?.message || 'Não foi possível gerar o texto.');
    } finally {
      setGenerating(false);
    }
  };

  const tenantName = form.tenantId ? tenants.find((t) => t.id === form.tenantId)?.fullName : null;
  const landlordName = form.landlordId ? landlords.find((l) => l.id === form.landlordId)?.fullName : null;
  const propertyName = form.propertyId ? properties.find((p) => p.id === form.propertyId)?.title : null;
  const previewTarget = tenantName || landlordName || propertyName || 'Destinatário';

  return (
    <section className="page notifications-2025">
      <div className="header page-hero">
        <div>
          <p className="eyebrow">Central de notificações</p>
          <h1>Notificações</h1>
          <p className="subtitle">Inbox inteligente para acompanhar, editar e enviar avisos.</p>
        </div>
        <div className="actions">
          <Button
            variant="ghost"
            className="text-heading"
            style={{ color: '#0f172a' }}
            onClick={resetForm}
          >
            Nova notificação
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Salvando...' : selectedId ? 'Salvar alterações' : 'Salvar notificação'}
          </Button>
        </div>
      </div>

      {(error || success) && (
        <InlineAlert type={error ? 'error' : 'success'} message={error || success} />
      )}

      <div className="notif-layout">
        <div className="notif-left">
          <motion.div
            className="editor-card-2025"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div className="section-heading-2025">
              <div>
                <p className="section-eyebrow">Edição</p>
                <h3 className="section-title-2025">Texto e metadados</h3>
                <p className="section-subtitle-2025">
                  Ajuste o texto, vincule imóvel e destinatário. O painel reflete em tempo real.
                </p>
              </div>
              <div className="editor-actions">
                <Button
                  variant="ghost"
                  className="text-heading"
                  style={{ color: '#0f172a' }}
                  onClick={resetForm}
                >
                  Limpar
                </Button>
                <Button variant="primary" onClick={handleSave} disabled={saving}>
                  {saving ? 'Salvando...' : selectedId ? 'Salvar alterações' : 'Salvar notificação'}
                </Button>
              </div>
            </div>

            <div className="input-row two-cols">
              <Select
                label="Tipo de notificação"
                value={form.type}
                onChange={(e) => {
                  const nextType = e.target.value as NotificationType;
                  const tpl = templateMap.get(nextType);
                  setForm((prev) => ({
                    ...prev,
                    type: nextType,
                    title: prev.title || tpl?.defaultTitle || '',
                    body: prev.body || tpl?.defaultBody || '',
                  }));
                }}
                hint={activeTemplate?.shortDescription}
                error={fieldErrors.type || undefined}
                className="text-body"
              >
                {templates.map((tpl) => (
                  <option key={tpl.type} value={tpl.type}>
                    {tpl.label}
                  </option>
                ))}
              </Select>
              <Select
                label="Status"
                value={form.status}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as NotificationStatus }))}
                error={fieldErrors.status || undefined}
                className="text-body"
              >
                <option value="PENDENTE">Pendente envio</option>
                <option value="ENVIADA">Enviada</option>
                <option value="ARQUIVADA">Arquivada</option>
              </Select>
            </div>

            <div className="input-row two-cols">
              <Select
                label="Destinatário (locatário)"
                value={form.tenantId ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    tenantId: e.target.value || null,
                  }))
                }
                className="text-body"
              >
                <option value="">Selecione</option>
                {tenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.fullName}
                  </option>
                ))}
              </Select>
              <Select
                label="Locador"
                value={form.landlordId ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    landlordId: e.target.value || null,
                  }))
                }
                className="text-body"
              >
                <option value="">Selecione</option>
                {landlords.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.fullName}
                  </option>
                ))}
              </Select>
            </div>

            <div className="input-row two-cols">
              <Select
                label="Imóvel"
                value={form.propertyId ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    propertyId: e.target.value ? Number(e.target.value) : null,
                  }))
                }
                className="text-body"
              >
                <option value="">Selecione</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} {p.city ? `• ${p.city}` : ''}
                  </option>
                ))}
              </Select>
              <Input
                label="Resumo destino"
                value={previewTarget}
                readOnly
                hint="Imóvel/locador/locatário vinculados à notificação"
              />
            </div>

            <Input
              label="Título"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Ex.: Cobrança amigável"
              error={fieldErrors.title || undefined}
            />

            <Textarea
              label="Texto da notificação"
              value={form.body}
              onChange={(e) => setForm((prev) => ({ ...prev, body: e.target.value }))}
              placeholder="Corpo da notificação"
              rows={9}
              ref={bodyRef}
            />
            <div className="input-footer">
              <span className="muted">{form.body.length} caracteres</span>
              {fieldErrors.body && <p className="field-error">{fieldErrors.body}</p>}
            </div>

            <div className="editor-actions">
              <Button
                variant="ghost"
                className="text-heading"
                onClick={handleGenerateText}
                disabled={generating}
                style={{ color: '#0f172a' }}
              >
                {generating ? 'Gerando...' : 'Gerar texto'}
              </Button>
              <Button variant="primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Salvando...' : selectedId ? 'Salvar alterações' : 'Salvar notificação'}
              </Button>
            </div>
          </motion.div>
        </div>

        <div className="notif-right">
          <motion.div
            className="notif-detail-card preview-card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div className="section-heading-2025">
              <div>
                <p className="section-eyebrow">Pré-visualização</p>
                <h3 className="section-title-2025">{form.title || 'Título da notificação'}</h3>
                <p className="section-subtitle-2025">
                  {activeTemplate ? activeTemplate.recommendedChannel : 'Canal não informado'} • {previewTarget}
                </p>
              </div>
              <Button variant="ghost" className="text-heading" onClick={handleGeneratePdf} style={{ color: '#0f172a' }}>
                Exportar
              </Button>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${form.title}-${form.body}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="preview-paper"
              >
                {form.body
                  ? form.body.split('\n').map((line, idx) => (
                      <p key={`${line}-${idx}`} className="preview-line">
                        {line || <>&nbsp;</>}
                      </p>
                    ))
                  : 'Digite ou gere o texto para ver a pré-visualização.'}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <div className="notif-list-card">
            <NotificationFilters
              status={filters.status}
              type={filters.type}
              propertyId={filters.propertyId}
              searchTerm={searchTerm}
              timeScope={filters.timeScope}
              templates={templates}
              properties={properties}
              onStatusChange={(status) => setFilters((prev) => ({ ...prev, status }))}
              onTypeChange={(type) => setFilters((prev) => ({ ...prev, type }))}
              onPropertyChange={(id) => setFilters((prev) => ({ ...prev, propertyId: id }))}
              onSearchTermChange={setSearchTerm}
              onApplySearch={() => setFilters((prev) => ({ ...prev, q: searchTerm.trim() || undefined }))}
              onTimeScopeChange={(scope) => setFilters((prev) => ({ ...prev, timeScope: scope }))}
            />
            {notifications.length === 0 && !loadingList ? (
              <EmptyState
                title="Nenhuma notificação ainda"
                description="Comece gerando uma notificação a partir de um contrato ou imóvel."
                actionLabel="Criar nova"
                onAction={resetForm}
                icon="📬"
              />
            ) : (
              <NotificationList
                notifications={displayedNotifications}
                loading={loadingList || loading}
                selectedId={selectedId}
                onSelect={handleSelectNotification}
                templates={templates}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Notifications;
