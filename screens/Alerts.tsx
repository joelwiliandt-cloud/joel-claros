
import React from 'react';
import { Screen } from '../types';
import { MOCK_NOTIFICATIONS, getLogo } from '../constants';

interface AlertsProps {
  onNavigate: (screen: Screen) => void;
}

const Alerts: React.FC<AlertsProps> = ({ onNavigate }) => {
  const LOGO_URL = getLogo();

  return (
    <div className="flex-1 bg-background-light overflow-y-auto pb-32">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg px-4 pt-12 pb-4 border-b border-gray-100 flex flex-col gap-4">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <img alt="Logo" className="size-12 object-contain" src={LOGO_URL} />
            <div>
              <h1 className="text-[#0d101b] text-2xl font-black tracking-tight leading-none uppercase">Notificaciones</h1>
              <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">HOPE FC Bolivia</p>
            </div>
          </div>
          <button className="size-10 flex items-center justify-center rounded-full bg-slate-50 text-slate-400">
            <span className="material-icons-round">settings</span>
          </button>
        </div>
        
        <div className="flex gap-2 overflow-x-auto no-scrollbar scroll-smooth">
          {['Todas', 'Pagos', 'Pedidos', 'Escuela'].map((label, idx) => (
            <button 
              key={idx}
              className={`flex h-8 shrink-0 items-center justify-center px-5 rounded-full text-xs font-bold transition-all ${
                idx === 0 ? 'bg-primary text-white shadow-md' : 'bg-white border border-gray-100 text-slate-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-primary text-lg font-black uppercase tracking-tight">Recientes</h3>
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Hoy</span>
        </div>

        <div className="space-y-4">
          {MOCK_NOTIFICATIONS.map((notif) => (
            <div 
              key={notif.id} 
              className={`bg-white p-4 rounded-2xl shadow-sm border-l-[6px] relative overflow-hidden group transition-all hover:shadow-md ${
                notif.type === 'payment' ? (notif.status === 'VENCIDO' ? 'border-accent' : 'border-secondary') : 
                notif.type === 'order' ? 'border-primary' : 'border-success'
              }`}
            >
              <div className="flex gap-4 relative z-10">
                <div className={`size-12 rounded-xl flex items-center justify-center shrink-0 border ${
                  notif.type === 'payment' ? (notif.status === 'VENCIDO' ? 'bg-accent/10 text-accent border-accent/10' : 'bg-secondary/10 text-amber-600 border-secondary/10') :
                  notif.type === 'order' ? 'bg-primary/10 text-primary border-primary/10' : 'bg-success/10 text-success border-success/10'
                }`}>
                  <span className="material-icons-round">
                    {notif.type === 'payment' ? 'payments' : notif.type === 'order' ? 'shopping_bag' : 'sports_soccer'}
                  </span>
                </div>
                <div className="flex flex-col flex-1">
                  <div className="flex justify-between items-start">
                    <h4 className="text-slate-900 text-[15px] font-extrabold leading-tight">{notif.title}</h4>
                    {notif.status && (
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ml-2 uppercase ${
                        notif.status === 'VENCIDO' ? 'bg-accent text-white' : 'bg-secondary text-primary'
                      }`}>{notif.status}</span>
                    )}
                  </div>
                  <p className="text-slate-500 text-xs mt-1.5 leading-relaxed">{notif.message}</p>
                  <span className="text-[9px] font-black text-gray-400 mt-3 uppercase tracking-wider">{notif.time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Alerts;
