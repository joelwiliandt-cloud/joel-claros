
import React from 'react';
import { Screen } from '../types';

interface RulesProps {
  onNavigate: (screen: Screen) => void;
}

const Rules: React.FC<RulesProps> = ({ onNavigate }) => {
  const rules = [
    {
      title: "Puntualidad",
      desc: "Los alumnos deben llegar 15 minutos antes del inicio de cada sesión de entrenamiento.",
      icon: "schedule"
    },
    {
      title: "Uniforme Oficial",
      desc: "Es obligatorio el uso del kit de entrenamiento oficial (camiseta, shorts y medias) en todas las sesiones.",
      icon: "checkroom"
    },
    {
      title: "Respeto",
      desc: "Mantener una conducta respetuosa hacia entrenadores, compañeros y personal administrativo.",
      icon: "handshake"
    },
    {
      title: "Pagos",
      desc: "Las mensualidades deben cancelarse del 1 al 10 de cada mes para evitar recargos.",
      icon: "payments"
    },
    {
      title: "Asistencia",
      desc: "Tres faltas injustificadas en un mes resultarán en la suspensión temporal del alumno.",
      icon: "event_busy"
    },
    {
      title: "Cuidado de Material",
      desc: "Los alumnos son responsables del cuidado de los balones y materiales de entrenamiento.",
      icon: "sports_soccer"
    }
  ];

  return (
    <div className="flex-1 bg-background-light overflow-y-auto pb-32">
      <header className="sticky top-0 z-50 bg-primary text-white px-4 py-6 rounded-b-[2rem] shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => onNavigate('home')} className="p-2 -ml-2">
            <span className="material-icons-round">arrow_back_ios_new</span>
          </button>
          <h1 className="text-xl font-black uppercase tracking-tight">Reglamento Interno</h1>
        </div>
        <p className="text-white/60 text-xs font-bold uppercase tracking-widest ml-10">Normas de Convivencia HOPE FC</p>
      </header>

      <main className="p-6 space-y-4">
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 mb-6">
          <h2 className="text-primary font-black uppercase text-sm mb-2 tracking-tight">Compromiso HOPE FC</h2>
          <p className="text-slate-500 text-xs leading-relaxed">
            Nuestra academia busca no solo formar grandes futbolistas, sino también personas con valores sólidos. El cumplimiento de estas normas es fundamental para el desarrollo integral de nuestros alumnos.
          </p>
        </div>

        <div className="grid gap-4">
          {rules.map((rule, idx) => (
            <div key={idx} className="bg-white p-5 rounded-3xl border border-slate-50 shadow-sm flex items-start gap-4 group hover:border-primary/20 transition-all">
              <div className="size-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                <span className="material-icons-round">{rule.icon}</span>
              </div>
              <div>
                <h3 className="font-black text-primary uppercase text-sm mb-1 tracking-tight">{rule.title}</h3>
                <p className="text-slate-500 text-xs leading-relaxed">{rule.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <section className="mt-10 p-8 rounded-[3rem] bg-gradient-to-br from-primary to-[#0d121b] text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 opacity-10">
            <span className="material-icons-round text-[120px]">verified_user</span>
          </div>
          <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-2 relative z-10">Formando Campeones</h3>
          <p className="text-white/60 text-xs font-medium relative z-10">"La disciplina es el puente entre las metas y los logros."</p>
          <button 
            onClick={() => onNavigate('home')}
            className="mt-8 bg-secondary text-primary font-black px-8 py-3 rounded-2xl uppercase text-xs shadow-xl active:scale-95 transition-transform relative z-10"
          >
            Entendido
          </button>
        </section>
      </main>
    </div>
  );
};

export default Rules;
