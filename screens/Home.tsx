
import React, { useState, useEffect } from 'react';
import { Screen, User, Achievement } from '../types';
import { getLogo, getMonthlyFee, getWhatsAppNumber, getContacts, getCategories, getAchievements, getSchedules } from '../constants';
import { motion, AnimatePresence } from 'motion/react';
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

interface HomeProps {
  onNavigate: (screen: Screen) => void;
  isOverdue: boolean;
  isAdmin: boolean;
  onLogout: () => void;
}

const Home: React.FC<HomeProps> = ({ onNavigate, isOverdue, isAdmin, onLogout }) => {
  const currentLogo = getLogo();
  const [monthlyFee, setMonthlyFee] = useState(getMonthlyFee());
  const [whatsAppNumber, setWhatsAppNumber] = useState(getWhatsAppNumber());
  const [contacts, setContacts] = useState(getContacts());
  const [categories, setCategories] = useState<string[]>(getCategories());
  const [achievements, setAchievements] = useState<Achievement[]>(getAchievements());
  const [carouselImages, setCarouselImages] = useState<string[]>(() => {
    return JSON.parse(localStorage.getItem('hope_fc_carousel_images') || '[]');
  });
  const [user, setUser] = useState<User | null>(null);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showBanner, setShowBanner] = useState(isOverdue);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);

  useEffect(() => {
    const handleStorageChange = () => {
      setMonthlyFee(getMonthlyFee());
      setWhatsAppNumber(getWhatsAppNumber());
      setContacts(getContacts());
      setCategories(getCategories());
      setAchievements(getAchievements());
      setCarouselImages(JSON.parse(localStorage.getItem('hope_fc_carousel_images') || '[]'));
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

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
  const isStaff = isAdmin || isCoach;
  const showPaymentCard = !isStaff;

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

  const [isCreateUserModalOpen, setIsCreateUserModalOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({ name: '', role: 'PLAYER' as any, category: getCategories()[0] || 'Sub-12' });

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    const list: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
    const newUser: User = {
      id: Date.now().toString(),
      name: newUserForm.name,
      role: newUserForm.role,
      category: newUserForm.role === 'PLAYER' ? newUserForm.category : 'N/A',
      position: newUserForm.role === 'PLAYER' ? 'Delantero' : 'N/A',
      status: 'active',
      profileImage: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newUserForm.name}`,
      password: '123' // Default password
    };
    localStorage.setItem('hope_fc_users_list', JSON.stringify([...list, newUser]));
    window.dispatchEvent(new Event('storage'));
    alert(`Usuario ${newUser.name} creado con éxito. Contraseña por defecto: 123`);
    setIsCreateUserModalOpen(false);
    setNewUserForm({ name: '', role: 'PLAYER', category: categories[0] || 'Sub-12' });
  };

  const canCreateUser = user?.role === 'COACH' || user?.role === 'PARENT';

  const carouselSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: false,
    appendDots: (dots: any) => (
      <div style={{ bottom: "15px" }}>
        <ul className="m-0 flex justify-center gap-1"> {dots} </ul>
      </div>
    ),
    customPaging: () => (
      <div className="w-2 h-2 bg-white/30 rounded-full transition-all slick-active:bg-white slick-active:w-4" />
    )
  };

  return (
    <div className="flex-1 bg-background-light overflow-y-auto pb-32">
      <AnimatePresence>
        {showBanner && (
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="fixed top-4 left-4 right-4 z-[100] bg-accent text-white p-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-white/20"
          >
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
              <span className="material-icons-round text-white">warning</span>
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-black uppercase tracking-widest leading-none mb-1">Pago Pendiente</h4>
              <p className="text-[10px] font-bold text-white/80 leading-tight">
                Tu mensualidad de {monthlyFee} Bs. venció el 05 Mar. Evita recargos.
              </p>
            </div>
            <button onClick={() => setShowBanner(false)} className="p-1 text-white/50 hover:text-white">
              <span className="material-icons-round text-sm">close</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="pt-14 pb-4 px-6 flex flex-col items-center relative">
        <button 
          onClick={() => setShowLogoutConfirm(true)}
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

        {!isAdmin && (
          <button 
            onClick={() => setIsNotifModalOpen(true)}
            className="absolute top-10 right-4 p-2 bg-slate-200/50 rounded-full text-slate-600 relative"
          >
            <span className="material-icons-round">notifications</span>
            {(user?.notifications || []).length > 0 && (
              <span className="absolute top-0 right-0 w-3 h-3 bg-accent rounded-full border-2 border-white"></span>
            )}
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
                <h2 className="text-2xl font-bold">Marzo 2026</h2>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-bold ${isOverdue ? 'bg-white text-accent' : 'bg-success text-white'}`}>
                {isOverdue ? 'PENDIENTE' : 'PAGADO'}
              </div>
            </div>
            <div className="flex items-end justify-between z-10 relative">
              <div>
                <p className="text-white/50 text-xs">Venció el: 05 Mar, 2026</p>
                <p className="text-3xl font-bebas mt-1">{monthlyFee} Bs.</p>
              </div>
              <button onClick={() => onNavigate('payments')} className="bg-secondary text-primary px-5 py-2.5 rounded-xl font-extrabold text-sm uppercase">Pagar</button>
            </div>
          </section>
        )}

        {/* Achievements Carousel */}
        <section className="relative rounded-[2.5rem] overflow-hidden shadow-xl bg-slate-200 aspect-[16/10]">
          <Slider {...carouselSettings}>
            {carouselImages.map((img, index) => (
              <div key={`carousel-${index}`} className="relative aspect-[16/10]">
                <img 
                  src={img} 
                  alt={`Carousel ${index}`}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            ))}
            {achievements.map((item) => (
              <div key={item.id} className="relative aspect-[16/10]">
                <img 
                  src={item.image} 
                  alt={item.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8">
                  <h3 className="text-white font-bebas text-3xl tracking-wide leading-none mb-1">{item.title}</h3>
                  <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest">{item.description}</p>
                </div>
              </div>
            ))}
          </Slider>
        </section>

        {/* Staff specific sections removed as per request */}

        {canCreateUser && (
          <button 
            onClick={() => setIsCreateUserModalOpen(true)}
            className="w-full flex items-center gap-4 p-5 bg-primary text-white rounded-3xl shadow-xl active:scale-[0.98] transition-all"
          >
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white">
              <span className="material-icons-round">person_add</span>
            </div>
            <div className="text-left">
              <h3 className="text-sm font-black uppercase leading-none mb-1">Registrar Alumno</h3>
              <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest">Añade un nuevo integrante</p>
            </div>
            <span className="material-icons-round text-white/30 ml-auto">add_circle</span>
          </button>
        )}

        {/* Pending Tasks Section */}
        {!isStaff && user && (
          <section className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-icons-round text-primary">assignment</span>
              <h3 className="text-lg font-black text-primary uppercase tracking-tight">Tareas Pendientes</h3>
            </div>
            
            <div className="space-y-3">
              {/* Payment Tasks */}
              {(user.payments || []).filter(p => p.status !== 'PAGADO').map(payment => (
                <div key={payment.id} className={`flex items-center gap-3 p-4 rounded-2xl border ${payment.status === 'ATRASADO' ? 'bg-red-50 border-red-100' : 'bg-amber-50 border-amber-100'}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${payment.status === 'ATRASADO' ? 'bg-accent text-white' : 'bg-amber-500 text-white'}`}>
                    <span className="material-icons-round">payments</span>
                  </div>
                  <div className="flex-1">
                    <h4 className={`text-xs font-black uppercase ${payment.status === 'ATRASADO' ? 'text-accent' : 'text-amber-700'}`}>
                      Pago {payment.status === 'ATRASADO' ? 'Atrasado' : 'Pendiente'}
                    </h4>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Mensualidad: {payment.month}</p>
                  </div>
                  <button 
                    onClick={() => onNavigate('payments')}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase ${payment.status === 'ATRASADO' ? 'bg-accent text-white' : 'bg-amber-500 text-white'}`}
                  >
                    Pagar
                  </button>
                </div>
              ))}

              {/* Schedule Tasks */}
              {getSchedules().filter(s => s.category === user.category).map(schedule => (
                <div key={schedule.id} className="flex items-center gap-3 p-4 bg-blue-50 rounded-2xl border border-blue-100">
                  <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white">
                    <span className="material-icons-round">event</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-xs font-black text-primary uppercase">Próximo Entrenamiento</h4>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">{schedule.days} | {schedule.time}</p>
                  </div>
                  <button 
                    onClick={() => onNavigate('schedule')}
                    className="px-3 py-1.5 bg-primary text-white rounded-lg text-[9px] font-black uppercase"
                  >
                    Ver
                  </button>
                </div>
              ))}

              {(!(user.payments || []).some(p => p.status !== 'PAGADO') && getSchedules().filter(s => s.category === user.category).length === 0) && (
                <div className="text-center py-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  <p className="text-slate-400 text-[10px] font-bold uppercase italic">No tienes tareas pendientes</p>
                </div>
              )}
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
          {!isStaff && (
            <button onClick={() => onNavigate('qr-payment')} className="flex flex-col items-center justify-center p-5 bg-white rounded-3xl shadow-sm border border-slate-100">
              <div className="w-12 h-12 bg-secondary/20 rounded-2xl flex items-center justify-center text-amber-600 mb-2">
                <span className="material-icons-round">qr_code_2</span>
              </div>
              <span className="text-[11px] font-black uppercase tracking-tight">Pago QR</span>
            </button>
          )}
          <button onClick={() => onNavigate('schedule')} className="flex flex-col items-center justify-center p-5 bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-2">
              <span className="material-icons-round">calendar_today</span>
            </div>
            <span className="text-[11px] font-black uppercase tracking-tight">Horarios</span>
          </button>
          {!isStaff && (
            <button onClick={() => onNavigate('shop')} className="flex flex-col items-center justify-center p-5 bg-white rounded-3xl shadow-sm border border-slate-100">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-2">
                <span className="material-icons-round">shopping_bag</span>
              </div>
              <span className="text-[11px] font-black uppercase tracking-tight">Tienda</span>
            </button>
          )}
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

        {/* Create User Modal */}
        {isCreateUserModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-500">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-primary uppercase tracking-tight">Nuevo Registro</h3>
                <button onClick={() => setIsCreateUserModalOpen(false)} className="p-2 bg-slate-100 rounded-full">
                  <span className="material-icons-round">close</span>
                </button>
              </div>
              <form onSubmit={handleCreateUser} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nombre Completo</label>
                  <input 
                    required
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold"
                    value={newUserForm.name}
                    onChange={(e) => setNewUserForm({...newUserForm, name: e.target.value})}
                    placeholder="Nombre del alumno"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Rol</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold"
                    value={newUserForm.role}
                    onChange={(e) => setNewUserForm({...newUserForm, role: e.target.value as any})}
                  >
                    <option value="PLAYER">Jugador</option>
                    <option value="USER">Usuario Estándar</option>
                  </select>
                </div>
                {newUserForm.role === 'PLAYER' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Categoría</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold"
                      value={newUserForm.category}
                      onChange={(e) => setNewUserForm({...newUserForm, category: e.target.value})}
                    >
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                )}
                <button type="submit" className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-xl uppercase mt-4 active:scale-95 transition-transform">
                  Registrar Ahora
                </button>
              </form>
            </div>
          </div>
        )}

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

              <div className="grid grid-cols-1 gap-3 mb-8">
                {contacts.map((contact: any) => (
                  <a 
                    key={contact.id}
                    href={contact.type === 'WhatsApp' 
                      ? `https://wa.me/${contact.phone.replace(/\D/g, '')}` 
                      : `tel:${contact.phone}`}
                    target={contact.type === 'WhatsApp' ? "_blank" : undefined}
                    rel={contact.type === 'WhatsApp' ? "noreferrer" : undefined}
                    className={`p-4 rounded-2xl flex items-center justify-between border transition-all active:scale-95 ${
                      contact.type === 'WhatsApp' 
                      ? 'bg-[#25D366]/10 border-[#25D366]/20 text-[#128C7E]' 
                      : 'bg-primary/10 border-primary/10 text-primary'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        contact.type === 'WhatsApp' ? 'bg-[#25D366]/20' : 'bg-primary/20'
                      }`}>
                        <span className="material-icons-round">
                          {contact.type === 'WhatsApp' ? 'chat' : 'phone'}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase leading-none mb-1">{contact.name}</h4>
                        <p className="text-[10px] font-bold opacity-70">{contact.phone}</p>
                      </div>
                    </div>
                    <span className="material-icons-round text-sm opacity-30">open_in_new</span>
                  </a>
                ))}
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

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-xs rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200 text-center">
            <div className="w-16 h-16 bg-accent/10 text-accent rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-icons-round text-3xl">logout</span>
            </div>
            <h3 className="text-xl font-black text-primary uppercase tracking-tight mb-2">¿Cerrar Sesión?</h3>
            <p className="text-slate-500 text-xs font-bold leading-relaxed mb-8">
              ¿Estás seguro de que deseas salir de tu cuenta? Tendrás que ingresar tus credenciales nuevamente.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={onLogout}
                className="w-full bg-accent text-white font-black py-4 rounded-2xl shadow-lg shadow-accent/20 uppercase text-xs active:scale-95 transition-transform"
              >
                Cerrar Sesión
              </button>
              <button 
                onClick={() => setShowLogoutConfirm(false)}
                className="w-full bg-slate-100 text-slate-500 font-black py-4 rounded-2xl uppercase text-xs active:scale-95 transition-transform"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {isNotifModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                  <span className="material-icons-round text-2xl">notifications_active</span>
                </div>
                <div>
                  <h3 className="text-xl font-black text-primary uppercase tracking-tight">Notificaciones</h3>
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Tus avisos recientes</p>
                </div>
              </div>
              <button 
                onClick={() => setIsNotifModalOpen(false)}
                className="w-10 h-10 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center active:scale-90 transition-transform"
              >
                <span className="material-icons-round">close</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
              {(user?.notifications || []).length === 0 ? (
                <div className="py-12 text-center">
                  <div className="w-16 h-16 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="material-icons-round text-4xl">notifications_off</span>
                  </div>
                  <p className="text-slate-400 font-bold text-sm">No tienes notificaciones aún</p>
                </div>
              ) : (
                (user?.notifications || []).map((notif) => (
                  <div key={notif.id} className="p-5 bg-slate-50 rounded-3xl border border-slate-100 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
                    <div className="flex justify-between items-start mb-2">
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        notif.type === 'payment' ? 'bg-accent/10 text-accent' : 'bg-primary/10 text-primary'
                      }`}>
                        {notif.type === 'payment' ? 'Pago' : 'Aviso'}
                      </span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{notif.time}</span>
                    </div>
                    <h4 className="text-sm font-black text-primary uppercase mb-1">{notif.title}</h4>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">{notif.message}</p>
                  </div>
                ))
              )}
            </div>

            <button 
              onClick={() => setIsNotifModalOpen(false)}
              className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-lg shadow-primary/20 uppercase text-xs mt-6 active:scale-95 transition-transform"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
