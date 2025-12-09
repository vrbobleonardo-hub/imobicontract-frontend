import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { askMentor, getMentorUsage, MentorAttachmentMeta, MentorFileUsage } from '../lib/api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Textarea from '../components/ui/Textarea';
import InlineAlert from '../components/InlineAlert';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import '../App.css';

type ChatMessage = {
  role: 'user' | 'mentor';
  text: string;
  source?: 'gemini' | 'fallback';
  attachments?: MentorAttachmentMeta[];
};

const Mentor = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [isMentorTyping, setIsMentorTyping] = useState(false);
  const [typingText, setTypingText] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [usage, setUsage] = useState<MentorFileUsage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const typingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, typingText, isMentorTyping]);

  useEffect(() => {
    const loadUsage = async () => {
      try {
        const data = await getMentorUsage();
        setUsage(data);
      } catch (err) {
        console.warn('Não foi possível carregar uso do Mentor', err);
      }
    };
    loadUsage();
  }, []);

  useEffect(() => {
    return () => {
      if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
    };
  }, []);

  const startTypewriter = (reply: string, source?: 'gemini' | 'fallback', attachments?: MentorAttachmentMeta[]) => {
    setTypingText('');
    setIsMentorTyping(true);
    let idx = 0;
    const speed = 18; // ms per chunk for smooth typing
    typingIntervalRef.current = setInterval(() => {
      idx += 3;
      const partial = reply.slice(0, idx);
      setTypingText(partial);
      if (idx >= reply.length) {
        if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
        setTypingText(null);
        setIsMentorTyping(false);
        setMessages((prev) => [...prev, { role: 'mentor', text: reply, source, attachments }]);
      }
    }, speed);
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const question = input.trim();
    setMessages((prev) => [...prev, { role: 'user', text: question }]);
    setInput('');
    setError(null);
    setLoading(true);
    setIsMentorTyping(true);
    setTypingText(''); // placeholder typing start
    try {
      const { reply, attachments, source } = await askMentor(question, selectedFiles);
      startTypewriter(reply, source, attachments);
      setSelectedFiles([]);
      if (selectedFiles.length) {
        try {
          const data = await getMentorUsage();
          setUsage(data);
        } catch (err) {
          console.warn('Não foi possível atualizar uso do Mentor', err);
        }
      }
    } catch (err) {
      console.error(err);
      setError((err as Error)?.message || 'Não foi possível enviar sua pergunta.');
      setIsMentorTyping(false);
      setTypingText(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const MAX_FILES = 3;
    const MAX_SIZE_MB = 10;
    const filtered: File[] = [];
    for (const file of files) {
      const sizeMb = file.size / (1024 * 1024);
      if (sizeMb > MAX_SIZE_MB) {
        setError(`"${file.name}" ultrapassa ${MAX_SIZE_MB}MB. Remova e tente novamente.`);
        continue;
      }
      filtered.push(file);
    }
    const newList = [...selectedFiles, ...filtered].slice(0, MAX_FILES);
    if (newList.length > MAX_FILES) {
      setError(`Máximo de ${MAX_FILES} arquivos por pergunta.`);
    } else {
      setError(null);
    }
    setSelectedFiles(newList);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (name: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.name !== name));
  };

  return (
    <section className="page">
      <Card>
        <div className="header">
          <div>
            <p className="eyebrow">IA Jurídica</p>
            <h1>Mentor Jurídico</h1>
            <p className="subtitle">Pergunte e acompanhe as respostas em tempo real.</p>
          </div>
        </div>
      </Card>

      <Card>
        {usage && (
          <InlineAlert
            type={usage.limit > 0 && usage.used / usage.limit > 0.8 ? 'warning' : 'info'}
            message={`Arquivos analisados neste mês: ${usage.used}/${usage.limit}. ${
              usage.limit > 0 && usage.used / usage.limit > 0.8
                ? 'Você está próximo do limite de arquivos.'
                : 'Limite mensal do seu plano.'
            }`}
          />
        )}
        <div className="chat-container">
          {messages.length === 0 && !typingText && <div className="helper">Sem mensagens ainda.</div>}
          <AnimatePresence initial={false}>
            {messages.map((msg, idx) => (
              <motion.div
                key={`${msg.role}-${idx}-${msg.text.slice(0, 10)}`}
                className={`chat-row ${msg.role === 'user' ? 'chat-row--user' : 'chat-row--mentor'}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <div className={`chat-bubble ${msg.role === 'user' ? 'chat-bubble--user' : 'chat-bubble--mentor'}`}>
                  <div className="chat-author">{msg.role === 'user' ? 'Você' : 'Mentor'}</div>
                  <div className="chat-text">
                    {msg.role === 'mentor' ? (
                      <div className="markdown-body">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                      </div>
                    ) : (
                      msg.text
                    )}
                  </div>
                  {msg.role === 'mentor' && (
                    <div className="chat-source">
                      {msg.source === 'gemini'
                        ? 'Resposta gerada pela IA (Gemini).'
                        : 'Resposta genérica do sistema (fallback).'}
                    </div>
                  )}
                  {msg.role === 'mentor' && msg.attachments?.length ? (
                    <div className="chat-attachments">
                      <span className="muted">Anexos analisados:</span>
                      <div className="attachment-chips">
                        {msg.attachments.map((att, i) => (
                          <span key={`${att.id ?? i}-${att.originalName}`} className="attachment-chip">
                            {att.originalName}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {typingText && (
            <motion.div
              className="chat-row chat-row--mentor"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
            >
              <div className="chat-bubble chat-bubble--typing">
                <div className="chat-author">Mentor</div>
                <div className="chat-text">
                  <div className="markdown-body">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{typingText}</ReactMarkdown>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          <div ref={endRef} />
        </div>

        {isMentorTyping && (
          <div className="typing-indicator">
            <span>Mentor digitando</span>
            <span className="dots">
              <motion.span
                className="typing-dot"
                animate={{ y: [-2, 2, -2] }}
                transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut' }}
              />
              <motion.span
                className="typing-dot"
                animate={{ y: [-2, 2, -2] }}
                transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut', delay: 0.2 }}
              />
              <motion.span
                className="typing-dot"
                animate={{ y: [-2, 2, -2] }}
                transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut', delay: 0.4 }}
              />
            </span>
          </div>
        )}

        {error && <InlineAlert type="error" message={error} />}

        <form onSubmit={handleSubmit} className="grid" style={{ gap: 10 }}>
          <div className="input-row" style={{ alignItems: 'flex-end' }}>
            <div className="input" style={{ flex: 1 }}>
              <Textarea
                label="Sua pergunta"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ex.: Como funciona o reajuste anual de aluguel?"
                rows={3}
              />
            </div>
            <div className="input" style={{ minWidth: 200 }}>
              <label className="ui-field__label">Anexar arquivos (PDF/JPG/PNG/WEBP)</label>
              <div className="input-with-button">
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.txt,.doc,.docx"
                  onChange={handleFileSelect}
                />
                <Button
                  variant="ghost"
                  type="button"
                  className="text-heading"
                  style={{ color: '#0f172a' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  📎 Anexar
                </Button>
              </div>
              {selectedFiles.length > 0 && (
                <div className="attachment-chips" style={{ marginTop: 6 }}>
                  {selectedFiles.map((file) => (
                    <span key={file.name} className="attachment-chip">
                      {file.name} ({(file.size / (1024 * 1024)).toFixed(1)}MB)
                      <button className="chip-close" type="button" onClick={() => removeFile(file.name)}>
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <Button variant="primary" type="submit" disabled={loading || isMentorTyping}>
            {loading ? 'Enviando...' : 'Enviar'}
          </Button>
        </form>
      </Card>
    </section>
  );
};

export default Mentor;
