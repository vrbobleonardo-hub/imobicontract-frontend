import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { createCheckoutSession, PlanId } from '../../lib/api';
import { fadeUp } from '../../lib/motion';
import '../../styles/landing.css';

const LandingPage = () => {
  const navigate = useNavigate();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('basic_monthly');
  const [email, setEmail] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutInfo, setCheckoutInfo] = useState('');

  useEffect(() => {
    const savedEmail = localStorage.getItem('imobi_email');
    if (savedEmail) setEmail(savedEmail);
  }, []);

  const goToApp = () => navigate('/app');

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openCheckout = (plan: PlanId) => {
    setSelectedPlan(plan);
    setCheckoutOpen(true);
    setCheckoutError('');
    setCheckoutInfo('');
  };

  const startCheckout = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setCheckoutError('Informe um e-mail válido para continuar.');
      return;
    }
    try {
      setCheckoutLoading(true);
      setCheckoutError('');
      setCheckoutInfo('Preparando checkout seguro...');
      localStorage.setItem('imobi_email', email);
      const result = await createCheckoutSession(selectedPlan, email);
      if (result.checkoutUrl) {
        setCheckoutInfo('Redirecionando para o Mercado Pago...');
        window.location.href = result.checkoutUrl;
      } else {
        setCheckoutError('Não foi possível abrir o checkout agora. Tente novamente.');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao iniciar checkout.';
      setCheckoutError(message);
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="landing-pro">
      <Navbar onStart={() => openCheckout('basic_monthly')} onEnter={goToApp} onAnchor={(id) => scrollTo(id)} />
      <Hero onPrimary={() => openCheckout('basic_monthly')} onSecondary={() => scrollTo('demo')} />
      <TrustBar />
      <Pains />
      <HowItWorks />
      <FeatureGrid />
      <MentorLive onCta={() => openCheckout('pro_monthly')} />
      <Plans onStart={openCheckout} />
      <FinalCta onStart={() => openCheckout('basic_monthly')} />
      <FaqSection />
      <Footer />

      <AnimatePresence>
        {checkoutOpen && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              className="modal"
              style={{ maxWidth: 520 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24 }}
            >
              <div className="modal-header">
                <div className="header" style={{ margin: 0 }}>
                  <h3 style={{ margin: 0 }}>Assinar plano</h3>
                  <button className="btn ghost" onClick={() => setCheckoutOpen(false)} disabled={checkoutLoading}>
                    Fechar
                  </button>
                </div>
              </div>
              <div className="modal-body">
                <p className="muted" style={{ marginTop: 0 }}>
                  Informe seu e-mail para criar a assinatura. Usamos Mercado Pago com pagamento seguro.
                </p>
                <div className="input">
                  <label>E-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@imobiliaria.com"
                  />
                </div>
                <div className="input">
                  <label>Plano</label>
                  <select value={selectedPlan} onChange={(e) => setSelectedPlan(e.target.value as PlanId)}>
                    <option value="basic_monthly">Basic mensal - R$49,90</option>
                    <option value="pro_monthly">Pro mensal - R$97,00</option>
                  </select>
                </div>
                {checkoutError && <p style={{ color: '#ef4444', margin: 0 }}>{checkoutError}</p>}
                {checkoutInfo && <p className="muted">{checkoutInfo}</p>}
                <p className="badge-soft" style={{ marginTop: 8, width: 'fit-content' }}>
                  Você será direcionado ao checkout seguro do Mercado Pago.
                </p>
              </div>
              <div className="modal-footer">
                <button className="btn ghost" onClick={() => setCheckoutOpen(false)} disabled={checkoutLoading}>
                  Cancelar
                </button>
                <button className="btn primary" onClick={startCheckout} disabled={checkoutLoading}>
                  {checkoutLoading ? 'Redirecionando...' : 'Ir para pagamento'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

type NavbarProps = { onStart: () => void; onEnter: () => void; onAnchor: (id: string) => void };
const Navbar = ({ onStart, onEnter, onAnchor }: NavbarProps) => (
  <header className="landing-nav sticky glassy">
    <div className="landing-container nav-inner">
      <div className="nav-left">
        <div className="logo-mark">IC</div>
        <span className="logo-text">ImobiContract</span>
      </div>
      <nav className="nav-links">
        <button onClick={() => onAnchor('features')}>Funcionalidades</button>
        <button onClick={() => onAnchor('how-it-works')}>Como funciona</button>
        <button onClick={() => onAnchor('pricing')}>Planos</button>
        <button onClick={() => onAnchor('faq')}>FAQ</button>
      </nav>
      <div className="nav-actions">
        <button className="btn ghost" onClick={onEnter}>
          Entrar no app
        </button>
        <button className="btn primary" onClick={onStart}>
          Começar agora
        </button>
      </div>
    </div>
  </header>
);

type HeroProps = { onPrimary: () => void; onSecondary: () => void };
const Hero = ({ onPrimary, onSecondary }: HeroProps) => (
  <section className="hero-pro" id="hero">
    <div className="blob blob-1" />
    <div className="blob blob-2" />
    <div className="landing-container hero-grid">
      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        <span className="eyebrow-pro">
          Para corretores e imobiliárias que querem parar de sofrer com contratos e vistorias.
        </span>
        <h1 className="hero-title">
          Seu copiloto jurídico e operacional para contratos, vistorias e notificações imobiliárias.
        </h1>
        <p className="hero-sub">
          Gera contratos com IA, centraliza laudos, orienta com mentor jurídico focado na Lei do Inquilinato e Código Civil.
        </p>
        <ul className="hero-bullets">
          <li>✅ Contratos inteligentes em minutos</li>
          <li>✅ Laudos de vistoria organizados e editáveis</li>
          <li>✅ Mentor jurídico 24/7 focado em locação</li>
        </ul>
        <div className="hero-cta">
          <button className="btn-pro primary" onClick={onPrimary}>
            Começar agora
          </button>
          <button className="btn-pro secondary" onClick={onSecondary}>
            Ver o painel por dentro
          </button>
        </div>
        <div className="trust-row">
          <span className="trust-badge">🤖 IA Jurídica</span>
          <span className="trust-badge">💳 Checkout Mercado Pago</span>
          <span className="trust-badge">📑 Sem fidelidade</span>
        </div>
      </motion.div>

      <motion.div
        className="hero-card"
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.1 }}
      >
        <h3>Quero testar o Imobi Contract</h3>
        <div className="inputs">
          <label>
            Nome
            <input type="text" placeholder="Seu nome" />
          </label>
          <label>
            Imobiliária
            <input type="text" placeholder="Nome da empresa" />
          </label>
          <label>
            WhatsApp
            <input type="text" placeholder="(11) 99999-9999" />
          </label>
          <label>
            E-mail
            <input type="email" placeholder="voce@imobiliaria.com" />
          </label>
        </div>
        <button className="btn-pro primary" onClick={onPrimary}>
          Quero testar o Imobi Contract
        </button>
        <small>Sem cartão de crédito. Focado em locação imobiliária.</small>
      </motion.div>
    </div>
  </section>
);

const TrustBar = () => (
  <section className="stripe-bar">
    <div className="landing-container stripe-inner">
      <p>
        Corretores e imobiliárias no Brasil já estão automatizando contratos e vistorias com o Imobi Contract.
      </p>
      <div className="nav-links-pro" aria-label="logos">
        <span className="logo-pill">Logo aqui</span>
        <span className="logo-pill">Logo aqui</span>
        <span className="logo-pill">Logo aqui</span>
        <span className="logo-pill">Logo aqui</span>
      </div>
    </div>
  </section>
);

const Pains = () => {
  const cards = [
    { title: 'Contratos', desc: 'Padronizados, atualizados e com campos inteligentes.', icon: '📜' },
    { title: 'Vistorias', desc: 'Laudos com fotos, status e histórico por imóvel.', icon: '🔎' },
    { title: 'Notificações', desc: 'Modelos prontos para atrasos, multas e renovações.', icon: '📬' },
  ];
  return (
    <section className="section-pro" id="pains">
      <div className="landing-container section-heading-pro">
        <p className="eyebrow">Por que o Imobi Contract existe?</p>
        <h2>Chega de Word, planilha e contrato perdido no WhatsApp.</h2>
        <p className="section-subtitle">
          Contratos desatualizados, vistorias sem foto organizada e notificações mal feitas geram risco jurídico.
        </p>
      </div>
      <div className="landing-container two-col">
        <div>
          <div className="mini-cards">
            {cards.map((card, idx) => (
              <motion.div
                key={card.title}
                className="mini-card"
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className="mini-card-title">
                  <span>{card.icon}</span>
                  <span>{card.title}</span>
                </div>
                <p className="section-subtitle" style={{ margin: 0 }}>
                  {card.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
        <div>
          <p className="section-subtitle" style={{ marginTop: 0 }}>
            O Imobi Contract reúne contratos, laudos de vistoria e notificações em um único painel para corretores e
            imobiliárias. Focado em locação, com IA jurídica que respeita Lei do Inquilinato e Código Civil.
          </p>
        </div>
      </div>
    </section>
  );
};

const HowItWorks = () => {
  const steps = [
    {
      title: 'Crie sua conta em poucos minutos',
      desc: 'Cadastre sua imobiliária ou perfil solo.',
      icon: '1',
    },
    {
      title: 'Cadastre imóveis, locadores e locatários',
      desc: 'Centralize a carteira e organize dados.',
      icon: '2',
    },
    {
      title: 'Gere contratos, vistorias e notificações',
      desc: 'Tudo em poucos cliques, com IA jurídica.',
      icon: '3',
    },
  ];
  return (
    <section className="section-pro" id="how-it-works">
      <div className="landing-container section-heading-pro">
        <p className="eyebrow">Como funciona</p>
        <h2>3 passos simples para aposentar o Word.</h2>
        <p className="section-subtitle">Do cadastro à automação, com fluxo suave e guiado.</p>
      </div>
      <div className="landing-container grid-3">
        {steps.map((s, idx) => (
          <motion.div
            key={s.title}
            className="step-card"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: idx * 0.08 }}
          >
            <div className="step-number">{s.icon}</div>
            <div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

const FeatureGrid = () => {
  const features = [
    {
      icon: '🧾',
      title: 'Laudos de vistoria',
      desc: 'Histórico completo, fotos e status por imóvel.',
    },
    {
      icon: '✍️',
      title: 'Contratos com IA',
      desc: 'Auto-preenchimento e sugestões seguras em minutos.',
    },
    {
      icon: '📬',
      title: 'Notificações prontas',
      desc: 'Modelos alinhados à Lei do Inquilinato e prática imobiliária.',
    },
    {
      icon: '🤖',
      title: 'Mentor jurídico 24/7',
      desc: 'Respostas claras e rápidas para o corretor.',
    },
    {
      icon: '🏠',
      title: 'Propriedades por corretor',
      desc: 'Multi-corretor com isolamento seguro de dados.',
    },
    {
      icon: '📈',
      title: 'Uso e limites',
      desc: 'Transparência de vistorias e documentos do plano.',
    },
  ];
  return (
    <section className="section-pro" id="features">
      <div className="landing-container section-heading-pro">
        <p className="eyebrow">Funcionalidades</p>
        <h2>Ferramentas essenciais em um único painel.</h2>
        <p className="section-subtitle">Foco em locação: contratos, vistorias, notificações e mentor IA.</p>
      </div>
      <div className="landing-container features-grid">
        {features.map((f, idx) => (
          <motion.div
            key={f.title}
            className="feature-card"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ scale: 1.02, y: -4 }}
          >
            <div className="feature-icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

type MentorProps = { onCta: () => void };
const MentorLive = ({ onCta }: MentorProps) => {
  const sampleMessages = [
    { from: 'user', text: 'Preciso notificar o locatário sobre reajuste.' },
    { from: 'mentor', text: 'Claro! Posso sugerir um texto curto com base no contrato e índice de reajuste.' },
    { from: 'user', text: 'Pode incluir prazo de 15 dias e tom cordial?' },
    { from: 'mentor', text: 'Aqui está: Saudação, contexto, cálculo do reajuste, prazo de 15 dias e canal de contato.' },
  ];

  return (
    <section className="section-pro" id="demo">
      <div className="landing-container section-heading-pro">
        <div>
          <p className="eyebrow">Mentor jurídico ao vivo</p>
          <h2>Converse, envie anexos e receba orientação na hora.</h2>
          <p className="section-subtitle">IA pronta para PDFs, imagens e dúvidas rápidas.</p>
        </div>
        <button className="btn-pro primary" onClick={onCta}>
          Testar agora
        </button>
      </div>

      <div className="landing-container mentor-grid">
        <motion.div
          className="mentor-card"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.32 }}
        >
          <div className="mentor-header">
            <div className="pill green">Live</div>
            <span className="muted">Exemplo de conversa</span>
          </div>
          <div className="mentor-chat">
            {sampleMessages.map((m, idx) => (
              <motion.div
                key={`${m.from}-${idx}`}
                className={`mentor-bubble ${m.from === 'user' ? 'user' : 'mentor'}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.08 }}
              >
                {m.text}
              </motion.div>
            ))}
          </div>
          <div className="mentor-footer">
            <span className="pill gray">Suporta PDF, imagens, TXT</span>
            <button className="btn-pro secondary" onClick={onCta}>
              Abrir no app
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

type PlansProps = { onStart: (plan: PlanId) => void };
const Plans = ({ onStart }: PlansProps) => {
  const plans: Array<{
    id: PlanId;
    title: string;
    badge?: string;
    perks: string[];
  }> = [
    {
      id: 'basic_monthly',
      title: 'Corretores',
      badge: 'Essencial',
      perks: ['5 vistorias/mês', '15 documentos/mês', 'Mentor básico', 'Suporte em horário comercial'],
    },
    {
      id: 'pro_monthly',
      title: 'Imobiliárias',
      badge: 'Recomendado',
      perks: ['15 vistorias/mês', '25 documentos/mês', 'Mentor completo', 'Equipe e multi-corretor'],
    },
  ];

  return (
    <section className="section-pro" id="pricing">
      <div className="landing-container section-heading-pro">
        <p className="eyebrow">Planos</p>
        <h2>Escolha o ritmo da sua operação.</h2>
      </div>
      <div className="landing-container plans-grid">
        {plans.map((plan, idx) => (
          <motion.div
            key={plan.id}
            className={`plan-card ${plan.badge === 'Recomendado' ? 'featured' : ''}`}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: idx * 0.06 }}
            whileHover={{ scale: 1.02, y: -4 }}
          >
            <div className="plan-top">
              <div className="pill gray">{plan.badge}</div>
              <h3>{plan.title}</h3>
            </div>
            <ul>
              {plan.perks.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <button className="btn-pro primary" onClick={() => onStart(plan.id)}>
              Ver detalhes no app
            </button>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

type FinalCtaProps = { onStart: () => void };
const FinalCta = ({ onStart }: FinalCtaProps) => (
  <section className="section-pro">
    <div className="landing-container cta-block">
      <div>
        <p className="eyebrow">Chegou a hora</p>
        <h2>Pronto para aposentar o Word e o papel?</h2>
        <p className="section-subtitle">Suba para um cockpit premium e simplifique sua operação.</p>
      </div>
      <button className="btn-pro primary" onClick={onStart}>
        Criar conta agora
      </button>
    </div>
  </section>
);

const FaqSection = () => {
  const faqs = [
    { q: 'Posso testar antes de pagar?', a: 'Sim, você pode iniciar com o plano essencial e cancelar quando quiser.' },
    { q: 'Funciona para imobiliárias com equipe?', a: 'Sim, suportamos multi-corretor com isolamento por usuário.' },
    { q: 'Tem integração com WhatsApp?', a: 'Sim, usamos a Cloud API oficial para mensagens e notificações.' },
  ];
  return (
    <section className="section-pro" id="faq">
      <div className="landing-container section-heading-pro">
        <p className="eyebrow">FAQ</p>
        <h2>Perguntas frequentes.</h2>
      </div>
      <div className="landing-container faq-grid">
        {faqs.map((faq, idx) => (
          <motion.div
            key={faq.q}
            className="faq-card"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: idx * 0.04 }}
          >
            <h3>{faq.q}</h3>
            <p>{faq.a}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="landing-footer">
    <div className="landing-container footer-inner">
      <div className="footer-brand">
        <div className="logo-mark">IC</div>
        <div>
          <p className="logo-text">ImobiContract</p>
          <p className="muted">IA jurídica e gestão imobiliária.</p>
        </div>
      </div>
      <div className="footer-links">
        <a href="#hero">Início</a>
        <a href="#pricing">Planos</a>
        <a href="#faq">FAQ</a>
      </div>
    </div>
  </footer>
);

export default LandingPage;
