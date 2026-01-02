import React, { useState } from 'react';
import { ChevronRight, Check, BarChart, Users, Calendar, MessageSquare, Shield, ArrowRight, X } from 'lucide-react';

/* Assets mapping - assumes images are in /public root */
const images = {
  main: '/main.jpg',
  leads: '/leads.jpg',
  agenda: '/agenda.jpg',
  chat: '/chat.jpg',
  analytics: '/analytics.jpg',
  admin: '/painel admin.jpg',
  reports: '/relatorio.jpg',
  monitor: '/monitor.jpg'
};

const ContactModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Obrigado pelo interesse! Entraremos em contato em breve.");
    onClose();
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
      <div className="glass-card" style={{ width: '90%', maxWidth: '500px', padding: '2rem', background: 'var(--bg-surface)', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <X size={24} />
        </button>

        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.8rem' }}>Agende uma Demonstração</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Preencha seus dados e nossa equipe entrará em contato.</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input type="text" placeholder="Nome Completo" required style={{ padding: '0.8rem', borderRadius: '8px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'white' }} />
          <input type="email" placeholder="Email Corporativo" required style={{ padding: '0.8rem', borderRadius: '8px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'white' }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <input type="tel" placeholder="Telefone" required style={{ padding: '0.8rem', borderRadius: '8px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'white' }} />
            <input type="text" placeholder="Melhor Horário" style={{ padding: '0.8rem', borderRadius: '8px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'white' }} />
          </div>
          <input type="text" placeholder="Nome da Empresa / Escola" required style={{ padding: '0.8rem', borderRadius: '8px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'white' }} />

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
            <input type="checkbox" style={{ accentColor: 'var(--color-primary)' }} />
            Receber contato via WhatsApp
          </label>

          <textarea placeholder="Observações (Opcional)" rows="3" style={{ padding: '0.8rem', borderRadius: '8px', background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'white', resize: 'vertical' }}></textarea>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '1rem', borderRadius: '8px', background: 'transparent', border: '1px solid var(--border-color)', color: 'white', cursor: 'pointer' }}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" style={{ flex: 1, padding: '1rem', borderRadius: '8px', cursor: 'pointer' }}>
              Enviar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const NavBar = ({ onOpenModal }) => (
  <nav style={{
    position: 'fixed',
    top: 0,
    width: '100%',
    padding: '1.5rem 0',
    background: 'rgba(11, 18, 32, 0.8)',
    backdropFilter: 'blur(10px)',
    zIndex: 100,
    borderBottom: '1px solid rgba(255,255,255,0.05)'
  }}>
    <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <div style={{
          width: 32, height: 32, background: 'var(--brand-gradient)',
          borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 'bold', color: 'white'
        }}>C</div>
        <span style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.5px' }}>CONVERTA</span>
      </div>
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        <a href="#features" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Funcionalidades</a>
        <a href="#about" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Sobre</a>
        <button className="btn-primary" style={{ padding: '0.5rem 1.5rem', fontSize: '0.9rem' }} onClick={onOpenModal}>
          Agende uma demonstração
        </button>
      </div>
    </div>
  </nav>
);

const Hero = ({ onOpenModal }) => (
  <section id="about" style={{ paddingTop: '160px', paddingBottom: '80px', textAlign: 'center', position: 'relative' }}>
    <div className="container">
      <div className="animate-fade-in">
        <h1 style={{ fontSize: '4rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '1.5rem' }}>
          Transforme Leads em <br />
          <span className="text-gradient">Matrículas Reais</span>
        </h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', maxWidth: '700px', margin: '0 auto 2.5rem' }}>
          A plataforma de gestão escolar definitiva. Do primeiro contato até a formatura,
          centralize vendas, atendimento e gestão pedagógica em um só lugar.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '4rem' }}>
          <button className="btn-primary" onClick={onOpenModal}>
            Começar Demonstração
            <ArrowRight size={20} style={{ marginLeft: 8, display: 'inline-block', verticalAlign: 'middle' }} />
          </button>
          <a href="#features" style={{
            background: 'transparent', border: '1px solid var(--border-color)',
            padding: '1rem 2rem', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '1.1rem', textDecoration: 'none', display: 'inline-block'
          }}>
            Ver Funcionalidades
          </a>
        </div>
      </div>

      {/* Hero Image */}
      <div className="animate-fade-in" style={{ animationDelay: '0.2s', position: 'relative' }}>
        <div style={{
          position: 'absolute', top: -50, left: '50%', transform: 'translateX(-50%)',
          width: '80%', height: '100%', background: 'var(--color-primary)', filter: 'blur(100px)', opacity: 0.2, zIndex: -1
        }} />
        <img
          src={images.main}
          alt="Dashboard Preview"
          className="glass-card"
          style={{ width: '100%', maxWidth: '1000px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}
        />
      </div>
    </div>
  </section>
);

const Feature = ({ title, desc, img, reverse, points }) => (
  <div style={{ padding: '5rem 0' }}>
    <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '4rem', flexDirection: reverse ? 'row-reverse' : 'row' }}>
      <div style={{ flex: 1 }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem' }}>{title}</h2>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</p>
        <ul style={{ marginTop: '2rem', listStyle: 'none', padding: 0 }}>
          {points.map((item, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.8rem', color: 'var(--text-primary)', fontSize: '1.05rem' }}>
              <div style={{ background: 'rgba(34, 197, 94, 0.1)', padding: '4px', borderRadius: '50%' }}>
                <Check size={16} color="var(--color-success)" strokeWidth={3} />
              </div>
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div style={{ flex: 1 }}>
        <img src={img} alt={title} className="glass-card" style={{ width: '100%', borderRadius: '12px', boxShadow: '0 20px 40px rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)' }} />
      </div>
    </div>
  </div>
);

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="landing-page" style={{ overflowX: 'hidden' }}>
      <NavBar onOpenModal={() => setIsModalOpen(true)} />
      <Hero onOpenModal={() => setIsModalOpen(true)} />

      <section id="features" style={{ background: 'linear-gradient(to bottom, var(--bg-primary), #050a14)', paddingBottom: '4rem' }}>
        <Feature
          title="Gestão de Leads Impecável"
          desc="Nunca mais perca um aluno interessado. Acompanhe cada etapa do funil de vendas, desde a captação até a matrícula efetiva."
          img={images.leads}
          points={[
            'Funil de Vendas Visual (Kanban)',
            'Histórico Completo de Interações',
            'Status Personalizáveis e Tags',
            'Agendamento de Retornos'
          ]}
        />
        <Feature
          reverse
          title="Comunicação Unificada"
          desc="Chat integrado. Converse com sua equipe, tire dúvidas e resolva problemas sem sair da plataforma."
          img={images.chat}
          points={[
            'Mensagens diretas e seguras',
            'Troca de Arquivos e Mídia',
            'Notificações em Tempo Real',
            'Histórico Centralizado'
          ]}
        />
        <Feature
          title="Agenda e Organização"
          desc="Organize sua rotina de atendimentos. Visualize seus compromissos e tarefas com facilidade."
          img={images.agenda}
          points={[
            'Lista de atendimentos por lead',
            'Histórico de tarefas completadas',
            'Lembretes automáticos',
            'Visão Clara do Dia'
          ]}
        />
        <Feature
          reverse
          title="Painel de Atendimento"
          desc="Controle total sobre quem está aguardando atendimento. Priorize e distribua a demanda de forma eficiente."
          img={images.leads}
          points={[
            'Fila de espera organizada',
            'Distribuição inteligente de leads',
            'Tempo médio de atendimento',
            'Priorização por urgência'
          ]}
        />
        <Feature
          title="Monitoramento em Tempo Real"
          desc="Acompanhe a produtividade da sua equipe. Visualize o status dos operadores e garanta a qualidade do atendimento."
          img={images.monitor}
          points={[
            'Espelhamento de telas em tempo real',
            'Status dos operadores (Online/Offline)',
            'Supervisão remota eficiente',
            'Controle de qualidade no atendimento'
          ]}
        />
        <Feature
          reverse
          title="Analytics para Decisões"
          desc="Dashboards completos para diretores e gestores. Visualize matrículas, desempenho de vendas e retenção em tempo real."
          img={images.analytics}
          points={[
            'Taxas de Conversão do Funil',
            'Acompanhamento de Metas de Vendas',
            'Relatórios Exportáveis (PDF/Excel)',
            'Insights de Performance da Equipe'
          ]}
        />
      </section>

      <section style={{ padding: '6rem 0', textAlign: 'center', borderTop: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}>
        <div className="container">
          <h2 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '1rem' }}>
            Painel Administrativo <span className="text-gradient">Robusto</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto 3rem', fontSize: '1.2rem' }}>
            Controle total sobre permissões, configurações e dados da sua instituição.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <img src={images.admin} className="glass-card" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <img src={images.reports} className="glass-card" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>
      </section>

      <footer style={{ padding: '4rem 0', borderTop: '1px solid var(--border-color)', background: '#050a14' }}>
        <div className="container" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          <div style={{ marginBottom: '2rem' }}>
            <span style={{ fontSize: '2rem', fontWeight: 800, color: 'white' }}>CONVERTA</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '2rem' }}>
            <a href="#" style={{ color: 'white', textDecoration: 'none' }}>Termos de Uso</a>
            <a href="#" style={{ color: 'white', textDecoration: 'none' }}>Privacidade</a>
            <a href="#" style={{ color: 'white', textDecoration: 'none' }}>Suporte</a>
          </div>
          <p>&copy; {new Date().getFullYear()} Converta Tecnologia Educacional. Todos os direitos reservados.</p>
        </div>
      </footer>

      <ContactModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}

export default App;
