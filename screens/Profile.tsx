
import React, { useState, useRef, useEffect } from 'react';
import { Screen, User } from '../types';
import { compressImage, safeLocalStorageSetItem } from '../utils';

interface ProfileProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

const DEFAULT_AVATAR = "https://lh3.googleusercontent.com/aida-public/AB6AXuD5LnPxEsOhIKPrg2_QHdorEpZF7MHpRPmRftQGXJfDwLxI7rou6M4XfkJw0wtITkJDnfjk-WUhT0wQlPzSBfrTqStI96Hnbp3MTKR3kQ-QuAr15w_jVanaqiUDqQV5k-CkbhvWw8kdC1bDHyLIA7NgoQeKpP680s1FkjUC4KpfR2eD_F0ULwnyUwURL-GZVShahcT_0s1isWdQmnt5Vs23Ahi_S-xX0EJ3HooHZ2lcCie5me54UMfibZsTUjyN4EE8GgesNk7toxmm";

const Profile: React.FC<ProfileProps> = ({ onNavigate, onLogout }) => {
  const [user, setUser] = useState<User | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState<'personal' | 'competitions' | 'settings'>('personal');

  // Mock stats matching the Stats screen
  const playerStats = {
    goals: 12,
    assists: 8,
    matches: 24,
    minutes: '1,080'
  };

  // Mock competitions
  const competitions = [
    { id: 1, name: 'Liga Municipal Sub-15', status: 'En curso', position: '3er Lugar', icon: 'emoji_events' },
    { id: 2, name: 'Copa Santa Cruz 2026', status: 'Próximamente', position: '-', icon: 'military_tech' },
    { id: 3, name: 'Torneo Relámpago Hope FC', status: 'Finalizado', position: 'Campeón', icon: 'workspace_premium' },
  ];

  useEffect(() => {
    const list: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
    const currentId = localStorage.getItem('hope_fc_current_user_id');
    const found = list.find(u => u.id === currentId);
    if (found) setUser(found);
  }, []);

  const updateGlobalUser = (updatedUser: User) => {
    setUser(updatedUser);
    const list: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
    const newList = list.map(u => u.id === updatedUser.id ? updatedUser : u);
    const success = safeLocalStorageSetItem('hope_fc_users_list', JSON.stringify(newList));
    if (!success) {
      alert("Error: No se pudo actualizar el perfil. El almacenamiento está lleno.");
      return;
    }
    localStorage.setItem('hope_fc_user_data', JSON.stringify(updatedUser));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && user) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        try {
          const compressed = await compressImage(base64String, 300, 300, 0.6);
          updateGlobalUser({ ...user, profileImage: compressed });
          localStorage.setItem('hope_fc_profile_image', compressed);
        } catch (err) {
          console.error('Error compressing profile image:', err);
          updateGlobalUser({ ...user, profileImage: base64String });
          localStorage.setItem('hope_fc_profile_image', base64String);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  if (!user) return null;

  return (
    <div className="flex-1 bg-background-light overflow-y-auto pb-32">
      <div className="flex items-center p-4 justify-between sticky top-0 z-50 bg-background-light/80 ios-blur">
        <button onClick={() => onNavigate('home')} className="text-[#0d101b] flex size-12 items-center">
          <span className="material-icons-round">arrow_back_ios_new</span>
        </button>
        <h2 className="text-[#0d101b] text-lg font-bold flex-1 text-center font-display">Mi Perfil</h2>
        <div className="size-12"></div>
      </div>

      <div className="flex p-6 flex-col items-center">
        <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
          <div 
            className="bg-center bg-no-repeat aspect-square bg-cover rounded-full min-h-32 w-32 border-4 border-primary ring-4 ring-secondary shadow-xl transition-all" 
            style={{ backgroundImage: `url("${user.profileImage || DEFAULT_AVATAR}")` }}
          />
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 rounded-full">
            <span className="material-icons-round text-white text-3xl">photo_camera</span>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center mt-4 text-center">
          <p className="text-[#0d101b] text-2xl font-bold leading-tight font-display">{user.name}</p>
          <div className="flex gap-2 mt-1">
            <span className="bg-primary/10 text-primary px-3 py-0.5 rounded-full text-xs font-bold uppercase">{user.category}</span>
            <span className="bg-secondary/20 text-yellow-700 px-3 py-0.5 rounded-full text-xs font-bold uppercase">{user.position}</span>
          </div>
        </div>
      </div>

      <div className="px-4">
        {/* Tab Navigation */}
        <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100 mb-6">
          <button 
            onClick={() => setActiveTab('personal')}
            className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'personal' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-400'}`}
          >
            Datos
          </button>
          {user.role === 'PLAYER' && (
            <button 
              onClick={() => setActiveTab('competitions')}
              className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'competitions' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-400'}`}
            >
              Competencias
            </button>
          )}
          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'settings' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-400'}`}
          >
            Ajustes
          </button>
        </div>

        {/* Tab Content */}
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === 'personal' && (
            <>
              {/* Statistics Section */}
              {user.role === 'PLAYER' && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[#0d101b] text-lg font-black uppercase tracking-tight font-display">Estadísticas</h3>
                    <button 
                      onClick={() => onNavigate('stats')}
                      className="text-primary text-[10px] font-black uppercase bg-primary/5 px-3 py-1 rounded-full flex items-center gap-1"
                    >
                      Ver Detalle
                      <span className="material-icons-round text-xs">analytics</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center">
                      <span className="material-icons-round text-secondary mb-1">sports_soccer</span>
                      <p className="text-xl font-black text-primary leading-none">{playerStats.goals}</p>
                      <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">Goles</p>
                    </div>
                    <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center">
                      <span className="material-icons-round text-success mb-1">stadium</span>
                      <p className="text-xl font-black text-primary leading-none">{playerStats.matches}</p>
                      <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">Partidos</p>
                    </div>
                    <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center">
                      <span className="material-icons-round text-accent mb-1">footprint</span>
                      <p className="text-xl font-black text-primary leading-none">{playerStats.assists}</p>
                      <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">Asistencias</p>
                    </div>
                  </div>
                </section>
              )}

              <section className="space-y-4">
                <h3 className="text-[#0d101b] text-lg font-bold font-display uppercase tracking-tight">Datos Personales</h3>
                <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
                  <div className="p-4 border-b border-slate-50 flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-primary">
                        <span className="material-icons-round">person</span>
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Nombre Completo</p>
                        <input 
                          className="w-full text-sm font-bold bg-transparent outline-none" 
                          value={user.name} 
                          onChange={(e) => updateGlobalUser({...user, name: e.target.value})}
                        />
                      </div>
                  </div>
                  <div className="p-4 border-b border-slate-50 flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-primary">
                        <span className="material-icons-round">sports_soccer</span>
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Categoría</p>
                        <p className="text-sm font-bold">{user.category}</p>
                      </div>
                  </div>
                  <div className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-primary">
                        <span className="material-icons-round">military_tech</span>
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Rol en Academia</p>
                        <p className="text-sm font-bold">{user.role}</p>
                      </div>
                  </div>
                </div>
              </section>
            </>
          )}

          {activeTab === 'competitions' && user.role === 'PLAYER' && (
            <section className="space-y-8">
              {/* Active Competitions */}
              <div className="space-y-4">
                <h3 className="text-[#0d101b] text-lg font-black uppercase tracking-tight font-display">Competencias Activas</h3>
                <div className="space-y-3">
                  {competitions.map((comp) => (
                    <div key={comp.id} className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 flex items-center justify-between group active:scale-[0.98] transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary/5 text-primary rounded-2xl flex items-center justify-center">
                          <span className="material-icons-round text-2xl">{comp.icon}</span>
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-primary uppercase tracking-tight">{comp.name}</h4>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                              comp.status === 'En curso' ? 'bg-success/10 text-success' : 
                              comp.status === 'Próximamente' ? 'bg-secondary/10 text-secondary' : 'bg-slate-100 text-slate-400'
                            }`}>
                              {comp.status}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Posición</p>
                        <p className="text-sm font-black text-primary">{comp.position}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Achievements Section */}
              <div className="space-y-4">
                <h3 className="text-[#0d101b] text-lg font-black uppercase tracking-tight font-display">Logros y Trofeos</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-yellow-500/10 text-yellow-600 rounded-full flex items-center justify-center mb-3">
                      <span className="material-icons-round text-2xl">workspace_premium</span>
                    </div>
                    <p className="text-[10px] font-black text-primary uppercase leading-tight">Goleador del Mes</p>
                    <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">Enero 2026</p>
                  </div>
                  <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-blue-500/10 text-blue-600 rounded-full flex items-center justify-center mb-3">
                      <span className="material-icons-round text-2xl">stars</span>
                    </div>
                    <p className="text-[10px] font-black text-primary uppercase leading-tight">Mejor Compañero</p>
                    <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">Temporada 2025</p>
                  </div>
                </div>
              </div>

              {/* Match History Section */}
              <div className="space-y-4">
                <h3 className="text-[#0d101b] text-lg font-black uppercase tracking-tight font-display">Últimos Partidos</h3>
                <div className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-slate-100">
                  {[
                    { opponent: 'Academia Tahuichi', result: '2 - 1', date: '15 Mar', outcome: 'W' },
                    { opponent: 'Blooming Jrs', result: '1 - 1', date: '08 Mar', outcome: 'D' },
                    { opponent: 'Oriente Petrolero', result: '0 - 2', date: '01 Mar', outcome: 'L' },
                  ].map((match, i) => (
                    <div key={i} className="p-4 border-b border-slate-50 flex items-center justify-between last:border-0">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black ${
                          match.outcome === 'W' ? 'bg-success/10 text-success' : 
                          match.outcome === 'D' ? 'bg-secondary/10 text-secondary' : 'bg-accent/10 text-accent'
                        }`}>
                          {match.outcome}
                        </div>
                        <div>
                          <p className="text-[11px] font-black text-primary uppercase">{match.opponent}</p>
                          <p className="text-[8px] font-bold text-slate-400 uppercase">{match.date}</p>
                        </div>
                      </div>
                      <p className="text-xs font-black text-primary tracking-widest">{match.result}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-primary/5 p-6 rounded-[2.5rem] border border-primary/10 mt-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="material-icons-round text-primary">emoji_events</span>
                  <h4 className="text-xs font-black text-primary uppercase tracking-widest">Próximos Desafíos</h4>
                </div>
                <p className="text-[10px] font-medium text-slate-500 leading-relaxed">
                  Participa en los entrenamientos para ser convocado a la <span className="font-black text-primary">Copa Nacional de Academias</span> en Mayo.
                </p>
              </div>
            </section>
          )}

          {activeTab === 'settings' && (
            <section className="space-y-4">
              <h3 className="text-[#0d101b] text-lg font-bold font-display uppercase tracking-tight">Configuración</h3>
              <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
                <div className="p-4 border-b border-slate-50 flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-primary">
                      <span className="material-icons-round">notifications</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Notificaciones Push</p>
                      <p className="text-sm font-bold">Activadas</p>
                    </div>
                    <button 
                      onClick={() => {
                        const event = new CustomEvent('hope_fc_trigger_push', {
                          detail: {
                            title: '¡Prueba Exitosa!',
                            message: 'Así recibirás avisos de pagos y entrenamientos.',
                            type: 'info',
                            icon: 'notifications_active'
                          }
                        });
                        window.dispatchEvent(event);
                      }}
                      className="bg-primary/10 text-primary px-3 py-1.5 rounded-xl text-[10px] font-black uppercase active:scale-95 transition-transform"
                    >
                      Probar
                    </button>
                </div>
                <div className="p-4 border-b border-slate-50 flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-primary">
                      <span className="material-icons-round">language</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Idioma</p>
                      <p className="text-sm font-bold">Español (Bolivia)</p>
                    </div>
                </div>
                <div className="p-4 flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-primary">
                      <span className="material-icons-round">security</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Privacidad</p>
                      <p className="text-sm font-bold">Perfil Público</p>
                    </div>
                </div>
              </div>
            </section>
          )}
        </div>

        <section className="mt-10 pb-10 space-y-3">
          <button 
            onClick={() => onNavigate('home')}
            className="w-full bg-slate-100 text-slate-600 font-black py-4 rounded-2xl uppercase tracking-widest text-xs active:scale-[0.98] transition-all"
          >
            Volver al Inicio
          </button>
          <button 
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full bg-accent/10 text-accent font-black py-4 rounded-2xl uppercase tracking-widest text-xs active:scale-[0.98] transition-all border border-accent/10"
          >
            Cerrar Sesión
          </button>
        </section>
      </div>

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
    </div>
  );
};

export default Profile;
