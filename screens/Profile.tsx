
import React, { useState, useRef, useEffect } from 'react';
import { Screen, User } from '../types';

interface ProfileProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

const DEFAULT_AVATAR = "https://lh3.googleusercontent.com/aida-public/AB6AXuD5LnPxEsOhIKPrg2_QHdorEpZF7MHpRPmRftQGXJfDwLxI7rou6M4XfkJw0wtITkJDnfjk-WUhT0wQlPzSBfrTqStI96Hnbp3MTKR3kQ-QuAr15w_jVanaqiUDqQV5k-CkbhvWw8kdC1bDHyLIA7NgoQeKpP680s1FkjUC4KpfR2eD_F0ULwnyUwURL-GZVShahcT_0s1isWdQmnt5Vs23Ahi_S-xX0EJ3HooHZ2lcCie5me54UMfibZsTUjyN4EE8GgesNk7toxmm";

const Profile: React.FC<ProfileProps> = ({ onNavigate, onLogout }) => {
  const [user, setUser] = useState<User | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mock stats matching the Stats screen
  const playerStats = {
    goals: 12,
    assists: 8,
    matches: 24,
    minutes: '1,080'
  };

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
    localStorage.setItem('hope_fc_users_list', JSON.stringify(newList));
    localStorage.setItem('hope_fc_user_data', JSON.stringify(updatedUser));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && user) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        updateGlobalUser({ ...user, profileImage: base64String });
        localStorage.setItem('hope_fc_profile_image', base64String);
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

      <div className="px-4 space-y-6">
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

        <section className="pb-10 space-y-3">
          <button 
            onClick={() => onNavigate('home')}
            className="w-full bg-slate-100 text-slate-600 font-black py-4 rounded-2xl uppercase tracking-widest text-xs active:scale-[0.98] transition-all"
          >
            Volver al Inicio
          </button>
          <button 
            onClick={onLogout}
            className="w-full bg-accent/10 text-accent font-black py-4 rounded-2xl uppercase tracking-widest text-xs active:scale-[0.98] transition-all border border-accent/10"
          >
            Cerrar Sesión
          </button>
        </section>
      </div>
    </div>
  );
};

export default Profile;
