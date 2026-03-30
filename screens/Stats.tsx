
import React, { useState, useEffect } from 'react';
import { Screen, User } from '../types';
import { getLogo } from '../constants';
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell } from 'recharts';

interface StatsProps {
  onNavigate: (screen: Screen) => void;
}

const mockChartData = [
  { name: 'Nov', val: 4 },
  { name: 'Dic', val: 7 },
  { name: 'Ene', val: 12 },
  { name: 'Feb', val: 8 },
  { name: 'Mar', val: 5 },
];

const Stats: React.FC<StatsProps> = ({ onNavigate }) => {
  const LOGO_URL = getLogo();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    // Load current user
    const currentId = localStorage.getItem('hope_fc_current_user_id');
    const users: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
    setAllUsers(users);
    
    const found = users.find(u => u.id === currentId);
    if (found) {
      setCurrentUser(found);
      if (found.role === 'PLAYER') {
        setSelectedPlayer(found);
      } else {
        // If coach/admin, show first player by default or prompt search
        const firstPlayer = users.find(u => u.role === 'PLAYER');
        if (firstPlayer) setSelectedPlayer(firstPlayer);
      }
    }
  }, []);

  const isStaff = currentUser?.role === 'COACH' || currentUser?.role === 'ADMIN';

  const filteredPlayers = allUsers.filter(u => 
    u.role === 'PLAYER' && 
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 bg-background-dark text-white overflow-y-auto pb-32">
      <header className="sticky top-0 z-50 bg-background-dark/80 ios-blur p-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate('home')} className="p-2 -ml-2">
            <span className="material-icons-round">arrow_back_ios_new</span>
          </button>
          <div className="size-10 bg-white rounded-full flex items-center justify-center overflow-hidden border-2 border-secondary/50">
            <img alt="Logo" className="w-full h-full object-contain" src={LOGO_URL} />
          </div>
          <h1 className="text-xl font-black uppercase tracking-tight">Rendimiento</h1>
        </div>
        {isStaff && (
          <button 
            onClick={() => setIsSearching(!isSearching)}
            className={`size-10 flex items-center justify-center rounded-full transition-colors ${isSearching ? 'bg-secondary text-primary' : 'bg-white/5 border border-white/10'}`}
          >
            <span className="material-icons-round">{isSearching ? 'close' : 'person_search'}</span>
          </button>
        )}
      </header>

      <main className="p-4">
        {isSearching && isStaff && (
          <section className="mb-6 animate-in slide-in-from-top-2">
            <div className="relative mb-4">
              <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-white/30">search</span>
              <input 
                type="text"
                placeholder="Buscar Alumno..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-white outline-none focus:ring-2 focus:ring-secondary"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
              {filteredPlayers.map(p => (
                <button 
                  key={p.id}
                  onClick={() => {
                    setSelectedPlayer(p);
                    setIsSearching(false);
                    setSearch('');
                  }}
                  className={`flex items-center gap-3 p-3 rounded-2xl border shrink-0 transition-all ${selectedPlayer?.id === p.id ? 'bg-secondary border-secondary text-primary' : 'bg-white/5 border-white/10 text-white'}`}
                >
                  <img src={p.profileImage} className="size-8 rounded-full object-cover" alt="" />
                  <span className="text-xs font-black uppercase tracking-tight whitespace-nowrap">{p.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {selectedPlayer ? (
          <>
            <section className="bg-white/5 p-5 rounded-[2rem] border border-white/10 flex items-center gap-5 mb-8 animate-in fade-in duration-500">
              <div className="relative">
                <div className="size-24 rounded-full border-2 border-secondary overflow-hidden shadow-2xl bg-white/10">
                  <img alt="Player" className="w-full h-full object-cover" src={selectedPlayer.profileImage} />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-secondary text-primary text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">{selectedPlayer.category}</div>
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-black tracking-tight leading-none mb-1">{selectedPlayer.name}</h2>
                <p className="text-white/40 text-xs font-bold uppercase tracking-widest">{selectedPlayer.position}</p>
                <div className="flex items-center gap-1.5 text-secondary text-sm mt-3 font-black uppercase tracking-tight">
                  <span className="material-icons-round text-xs">verified</span>
                  Alumno HOPE FC
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h3 className="text-lg font-black uppercase tracking-tight mb-4 flex items-center gap-2">
                <span className="material-icons-round text-secondary">analytics</span>
                Estadísticas de Temporada
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Goles', val: '12', icon: 'sports_soccer' },
                  { label: 'Partidos', val: '24', icon: 'stadium' },
                  { label: 'Asistencias', val: '8', icon: 'footprint' },
                  { label: 'Minutos', val: '1,080', icon: 'schedule' }
                ].map((stat, i) => (
                  <div key={i} className="bg-white/5 border border-white/5 p-5 rounded-3xl flex flex-col gap-3">
                    <div className="size-10 rounded-2xl bg-secondary/20 flex items-center justify-center text-secondary">
                      <span className="material-icons-round">{stat.icon}</span>
                    </div>
                    <div>
                      <p className="text-3xl font-black leading-none mb-1">{stat.val}</p>
                      <p className="text-[10px] uppercase font-bold tracking-widest text-white/40">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white/5 border border-white/5 p-6 rounded-[2.5rem] mb-8">
              <div className="flex justify-between items-center mb-8">
                <h3 className="font-black uppercase tracking-tight">Rendimiento Mensual</h3>
                <span className="text-[10px] font-bold text-white/40 uppercase">Metas Alcanzadas</span>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockChartData}>
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#ffffff66', fontSize: 10, fontWeight: 'bold' }} 
                    />
                    <Bar dataKey="val" radius={[8, 8, 0, 0]}>
                      {mockChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.name === 'Mar' ? '#FCD116' : '#ffffff22'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-secondary"></span>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">Tendencia Positiva</p>
                </div>
                <p className="text-secondary font-black tracking-tight text-sm">Nivel Competitivo</p>
              </div>
            </section>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
             <span className="material-icons-round text-6xl mb-4">search_off</span>
             <p className="font-black uppercase tracking-widest text-sm">No se ha seleccionado alumno</p>
             <p className="text-xs mt-2">Utiliza el buscador para ver estadísticas.</p>
          </div>
        )}

        <section className="p-5 rounded-3xl bg-gradient-to-r from-[#16163a] to-[#20204d] border border-secondary/20 flex items-center gap-5">
          <div className="text-4xl shadow-xl drop-shadow-lg">🏆</div>
          <div className="flex-1">
            <h4 className="text-secondary font-black uppercase text-sm mb-1 tracking-tight">Evaluación Técnica</h4>
            <p className="text-[11px] text-white/60 leading-tight">Consistencia táctica y mejora en control de balón destacada por el profesor.</p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Stats;
