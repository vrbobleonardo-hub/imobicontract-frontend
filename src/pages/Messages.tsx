import { useEffect, useMemo, useState } from 'react';
import {
  WhatsappConversation,
  WhatsappMessage,
  getWhatsappConversations,
  getWhatsappMessages,
  sendWhatsappMessage,
  testWhatsappSend,
  getWhatsappHealth,
} from '../lib/api';
import InlineAlert from '../components/InlineAlert';
import Card from '../components/ui/Card';

const formatDate = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`;
};

const MessagesPage = () => {
  const [conversations, setConversations] = useState<WhatsappConversation[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [messages, setMessages] = useState<WhatsappMessage[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [text, setText] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [health, setHealth] = useState<{ ok: boolean; configured: boolean; missing?: string[] } | null>(null);

  const loadConversations = async () => {
    setLoadingConvs(true);
    setError(null);
    try {
      const list = await getWhatsappConversations();
      setConversations(list);
      if (!selectedId && list.length) setSelectedId(list[0].id);
    } catch (err: any) {
      setError(err?.message || 'Falha ao carregar conversas.');
    } finally {
      setLoadingConvs(false);
    }
  };

  const loadMessages = async (conversationId: number) => {
    setLoadingMsgs(true);
    setError(null);
    try {
      const list = await getWhatsappMessages(conversationId);
      setMessages(list);
    } catch (err: any) {
      setError(err?.message || 'Falha ao carregar mensagens.');
    } finally {
      setLoadingMsgs(false);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const h = await getWhatsappHealth();
        setHealth(h);
      } catch (err: any) {
        setHealth({ ok: false, configured: false, missing: [] });
        setError(err?.message || 'Falha ao checar status do WhatsApp.');
      }
      await loadConversations();
    };
    bootstrap();
  }, []);

  useEffect(() => {
    if (selectedId) {
      loadMessages(selectedId);
      const interval = setInterval(() => loadMessages(selectedId), 8000);
      return () => clearInterval(interval);
    }
  }, [selectedId]);

  const selectedConversation = useMemo(
    () => conversations.find((c) => c.id === selectedId) || null,
    [conversations, selectedId]
  );

  const handleSend = async () => {
    if (!text.trim()) return;
    setSuccess(null);
    setSending(true);
    setError(null);
    try {
      const target = selectedConversation?.contact.phone || phoneInput;
      if (!target) {
        setError('Informe um telefone no formato E.164, ex.: 5511999999999.');
        return;
      }
      await sendWhatsappMessage(target, text);
      setText('');
      if (selectedConversation?.id) {
        await loadMessages(selectedConversation.id);
        await loadConversations();
      }
      setSuccess(`Mensagem enviada com sucesso para ${target}.`);
    } catch (err: any) {
      setError(err?.message || 'Falha ao enviar mensagem via WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  const handleTestSend = async () => {
    setSuccess(null);
    setError(null);
    setSending(true);
    try {
      await testWhatsappSend();
      setSuccess('Mensagem de teste enviada para WHATSAPP_TEST_TO.');
    } catch (err: any) {
      setError(err?.message || 'Falha ao enviar mensagem de teste.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="page">
      <div className="page-header-pro">
        <div>
          <p className="eyebrow">Comunicação</p>
          <h1>Mensagens</h1>
          <p>Envie e acompanhe conversas via WhatsApp Cloud.</p>
        </div>
      </div>
      {health && !health.configured && (
        <InlineAlert
          type="error"
          message={
            `WhatsApp ainda não está configurado. Preencha WHATSAPP_API_BASE_URL, WHATSAPP_PHONE_NUMBER_ID, ` +
            `WHATSAPP_API_TOKEN e WHATSAPP_WEBHOOK_VERIFY_TOKEN no backend/.env e reinicie o servidor.` +
            (health.missing?.length ? ` Faltando: ${health.missing.join(', ')}` : '')
          }
        />
      )}
      <div className="messages-shell">
        <Card className="messages-list">
          <div className="header" style={{ marginBottom: 8 }}>
            <div>
              <h3 style={{ margin: 0 }}>Conversas</h3>
              <p className="subtitle">Contatos recentes pelo WhatsApp</p>
            </div>
            <button className="btn ghost" onClick={loadConversations} disabled={loadingConvs}>
              Atualizar
            </button>
          </div>
          {loadingConvs && <p className="muted">Carregando...</p>}
          {conversations.map((c) => (
            <button
              key={c.id}
              className="data-row"
              style={{
                borderColor: selectedId === c.id ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.08)',
                textAlign: 'left',
              }}
              onClick={() => setSelectedId(c.id)}
            >
              <div style={{ fontWeight: 700 }}>{c.contact.name || c.contact.phone}</div>
              <div className="muted">{c.contact.phone}</div>
              <div className="muted" style={{ fontSize: 12 }}>
                {c.lastMessageAt ? formatDate(c.lastMessageAt) : 'Sem mensagens'}
              </div>
            </button>
          ))}
          {conversations.length === 0 && !loadingConvs && <p className="muted">Nenhuma conversa ainda.</p>}
        </Card>

        <Card className="messages-chat">
          <div className="header">
            <div>
              <h3 style={{ margin: 0 }}>
                {selectedConversation ? selectedConversation.contact.name || selectedConversation.contact.phone : 'Nova conversa'}
              </h3>
              <p className="subtitle">
                {selectedConversation ? selectedConversation.contact.phone : 'Informe um telefone para iniciar (E.164)'}
              </p>
            </div>
          </div>

          <div style={{ overflowY: 'auto', display: 'grid', gap: 8, padding: 4 }}>
            {error && <InlineAlert type="error" message={error} />}
            {success && <InlineAlert type="success" message={success} />}
            {loadingMsgs && <p className="muted">Carregando mensagens...</p>}
            {messages.length === 0 && !loadingMsgs && <p className="muted">Nenhuma mensagem nesta conversa.</p>}
            <div style={{ display: 'grid', gap: 8 }}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`chat-bubble ${m.direction === 'OUTBOUND' ? 'chat-bubble--user' : 'chat-bubble--mentor'}`}
                  style={{ justifySelf: m.direction === 'OUTBOUND' ? 'end' : 'start' }}
                >
                  <div style={{ fontSize: 13 }}>{m.body}</div>
                  <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>
                    {formatDate(m.timestamp)} • {m.status}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="messages-input">
            <div style={{ flex: 1, display: 'grid', gap: 6 }}>
              {!selectedConversation && (
                <div className="input">
                  <label>Telefone (E.164)</label>
                  <input value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} placeholder="5511999999999" />
                </div>
              )}
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Digite uma mensagem..."
                rows={3}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn ghost" onClick={handleTestSend} disabled={sending}>
                  Enviar mensagem de teste (WHATSAPP_TEST_TO)
                </button>
                <button
                  className="btn primary"
                  onClick={handleSend}
                  disabled={sending || (!selectedConversation && !phoneInput)}
                >
                  {sending ? 'Enviando...' : 'Enviar'}
                </button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
};

export default MessagesPage;
