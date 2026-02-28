
import React, { useState, useEffect } from 'react';
import { Screen, User } from '../types';
import { getLogo } from '../constants';

interface HomeProps {
  onNavigate: (screen: Screen) => void;
  isOverdue: boolean;
  isAdmin: boolean;
  onLogout: () => void;
}

const Home: React.FC<HomeProps> = ({ onNavigate, isOverdue, isAdmin, onLogout }) => {
  const currentLogo = getLogo();
  const [user, setUser] = useState<User | null>(null);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  useEffect(() => {
    const list: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
    const currentId = localStorage.getItem('hope_fc_current_user_id');
    const found = list.find(u => u.id === currentId);
    if (found) {
      setUser(found);
      setContactForm(prev => ({ ...prev, name: found.name }));
      if (found.status === 'blocked' && !isAdmin) {
        onLogout();
        alert("Tu acceso ha sido revocado por administración.");
      }
    }
  }, []);

  const isCoach = user?.role === 'COACH';
  const showPaymentCard = !isAdmin && !isCoach;

  const getRoleLabel = () => {
    if (isAdmin) return 'Admin';
    if (!user) return 'Alumno';
    switch(user.role) {
      case 'PLAYER': return 'Jugador';
      case 'COACH': return 'Entrenador';
      case 'PARENT': return 'Padre / Tutor';
      default: return 'Usuario';
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    // Simulate API call
    setTimeout(() => {
      setIsSending(false);
      setSentSuccess(true);
      setTimeout(() => {
        setSentSuccess(false);
        setIsContactModalOpen(false);
        setContactForm({ ...contactForm, message: '' });
      }, 2000);
    }, 1500);
  };

  const greetingName = user ? user.name.split(' ')[0] : 'Visitante';

  return (
    <div className="flex-1 bg-background-light overflow-y-auto pb-32">
      <header className="pt-14 pb-4 px-6 flex flex-col items-center relative">
        <button 
          onClick={onLogout}
          className="absolute top-10 left-4 p-2 bg-slate-200/50 rounded-full text-slate-600"
        >
          <span className="material-icons-round">logout</span>
        </button>

        {isAdmin && (
          <button 
            onClick={() => onNavigate('admin')}
            className="absolute top-10 right-4 p-2 bg-primary/10 rounded-full text-primary border border-primary/20"
          >
            <span className="material-icons-round">admin_panel_settings</span>
          </button>
        )}

        <div className="relative w-32 h-32 mb-4 drop-shadow-2xl flex items-center justify-center overflow-hidden">
          <img alt="Logo" className="w-full h-full object-contain" src={currentLogo} />
        </div>
        <div className="text-center">
          <h1 className="font-bebas text-4xl tracking-wider text-primary uppercase">Hope FC Academia</h1>
          <div className="flex flex-col items-center">
            <p className="text-slate-500 text-sm font-medium">¡Hola de nuevo, {greetingName}!</p>
            <span className="bg-primary/5 text-primary text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-[0.2em] mt-2 inline-flex items-center gap-1 border border-primary/10">
              <span className="material-icons-round text-[10px]">stars</span>
              {getRoleLabel()}
            </span>
          </div>
        </div>
      </header>

      <main className="px-6 space-y-6">
        {showPaymentCard && (
          <section className={`p-6 rounded-[2rem] text-white shadow-xl relative overflow-hidden ${isOverdue ? 'bg-gradient-to-br from-accent to-[#9e151a]' : 'bg-primary'}`}>
            <div className="flex justify-between items-start mb-6 z-10 relative">
              <div>
                <p className="text-white/70 text-xs uppercase tracking-widest font-bold mb-1">Estado de Mensualidad</p>
                <h2 className="text-2xl font-bold">Octubre 2024</h2>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-bold ${isOverdue ? 'bg-white text-accent' : 'bg-success text-white'}`}>
                {isOverdue ? 'PENDIENTE' : 'PAGADO'}
              </div>
            </div>
            <div className="flex items-end justify-between z-10 relative">
              <div>
                <p className="text-white/50 text-xs">Venció el: 05 Oct, 2024</p>
                <p className="text-3xl font-bebas mt-1">600 Bs.</p>
              </div>
              <button onClick={() => onNavigate('payments')} className="bg-secondary text-primary px-5 py-2.5 rounded-xl font-extrabold text-sm uppercase">Pagar</button>
            </div>
          </section>
        )}

        {isCoach && (
          <section className="bg-primary p-6 rounded-[2rem] text-white shadow-xl flex items-center gap-4 relative overflow-hidden">
             <div className="size-14 bg-secondary rounded-2xl flex items-center justify-center text-primary shadow-lg z-10">
               <span className="material-icons-round text-3xl">groups</span>
             </div>
             <div className="z-10">
               <h3 className="text-lg font-black uppercase leading-tight">Gestión de Alumnos</h3>
               <p className="text-xs text-white/60 font-medium">Revisa rendimiento y estadísticas.</p>
             </div>
             <button 
               onClick={() => onNavigate('stats')}
               className="ml-auto p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors z-10"
             >
               <span className="material-icons-round">arrow_forward</span>
             </button>
             <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
               <span className="material-icons-round text-[100px]">insights</span>
             </div>
          </section>
        )}

        <section className="grid grid-cols-2 gap-3">
          <button onClick={() => onNavigate('id-card')} className="flex flex-col items-center justify-center p-5 bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-2">
              <span className="material-icons-round">badge</span>
            </div>
            <span className="text-[11px] font-black uppercase tracking-tight">Mi Carnet</span>
          </button>
          <button onClick={() => onNavigate('qr-payment')} className="flex flex-col items-center justify-center p-5 bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="w-12 h-12 bg-secondary/20 rounded-2xl flex items-center justify-center text-amber-600 mb-2">
              <span className="material-icons-round">qr_code_2</span>
            </div>
            <span className="text-[11px] font-black uppercase tracking-tight">Pago QR</span>
          </button>
          <button onClick={() => onNavigate('schedule')} className="flex flex-col items-center justify-center p-5 bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-2">
              <span className="material-icons-round">calendar_today</span>
            </div>
            <span className="text-[11px] font-black uppercase tracking-tight">Horarios</span>
          </button>
          <button onClick={() => onNavigate('shop')} className="flex flex-col items-center justify-center p-5 bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-2">
              <span className="material-icons-round">shopping_bag</span>
            </div>
            <span className="text-[11px] font-black uppercase tracking-tight">Tienda</span>
          </button>
          <button onClick={() => onNavigate('rules')} className="flex flex-col items-center justify-center p-5 bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-2">
              <span className="material-icons-round">gavel</span>
            </div>
            <span className="text-[11px] font-black uppercase tracking-tight">Reglas</span>
          </button>
        </section>

        {/* Contact Us Card */}
        <button 
          onClick={() => setIsContactModalOpen(true)}
          className="w-full flex items-center gap-4 p-5 bg-white rounded-3xl shadow-sm border border-slate-100 group active:scale-[0.98] transition-all"
        >
          <div className="w-12 h-12 bg-success/10 rounded-2xl flex items-center justify-center text-success group-hover:bg-success group-hover:text-white transition-colors">
            <span className="material-icons-round">support_agent</span>
          </div>
          <div className="text-left">
            <h3 className="text-sm font-black uppercase text-primary leading-none mb-1">Contacto Directo</h3>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">¿Tienes dudas? Escríbenos</p>
          </div>
          <span className="material-icons-round text-slate-300 ml-auto">chevron_right</span>
        </button>

        {/* Contact Modal */}
        {isContactModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div 
              className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-500 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <span className="material-icons-round">headset_mic</span>
                  </div>
                  <h3 className="text-xl font-black text-primary uppercase tracking-tight">Contáctanos</h3>
                </div>
                <button 
                  onClick={() => setIsContactModalOpen(false)} 
                  className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors"
                >
                  <span className="material-icons-round">close</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-8">
                <a href="https://wa.me/59170000000" className="bg-[#25D366]/10 p-4 rounded-2xl flex flex-col items-center gap-1 border border-[#25D366]/20">
                  <span className="material-icons-round text-[#25D366]">chat</span>
                  <span className="text-[10px] font-black uppercase text-[#128C7E]">WhatsApp</span>
                </a>
                <a href="tel:+59170000000" className="bg-primary/10 p-4 rounded-2xl flex flex-col items-center gap-1 border border-primary/10">
                  <span className="material-icons-round text-primary">phone</span>
                  <span className="text-[10px] font-black uppercase text-primary">Llamar</span>
                </a>
              </div>

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nombre</label>
                  <input 
                    required
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                    placeholder="Tu nombre"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email</label>
                  <input 
                    required
                    type="email"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                    placeholder="tu@email.com"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Mensaje</label>
                  <textarea 
                    required
                    rows={3}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                    value={contactForm.message}
                    onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                    placeholder="¿En qué podemos ayudarte?"
                  />
                </div>

                <button 
                  disabled={isSending || sentSuccess}
                  type="submit" 
                  className={`w-full font-black py-4 rounded-2xl shadow-xl uppercase mt-4 transition-all flex items-center justify-center gap-2 ${
                    sentSuccess 
                    ? 'bg-success text-white' 
                    : 'bg-primary text-white hover:brightness-110 active:scale-95'
                  }`}
                >
                  {isSending ? (
                    <span className="material-icons-round animate-spin">sync</span>
                  ) : sentSuccess ? (
                    <>
                      <span className="material-icons-round">check_circle</span>
                      Enviado
                    </>
                  ) : (
                    'Enviar Mensaje'
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
