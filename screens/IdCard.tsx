
import React, { useState, useEffect } from 'react';
import { Screen, User } from '../types';
import { getLogo } from '../constants';

interface IdCardProps {
  onNavigate: (screen: Screen) => void;
  isOverdue: boolean;
}

const IdCard: React.FC<IdCardProps> = ({ onNavigate, isOverdue }) => {
  const currentLogo = getLogo();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('hope_fc_user_data') || 'null');
    setUser(userData);
  }, []);

  if (!user) return null;

  return (
    <div className="flex-1 bg-background-light min-h-screen flex flex-col overflow-y-auto">
      <div className="flex items-center p-4 justify-between sticky top-0 z-50 bg-background-light/80 ios-blur">
        <button onClick={() => onNavigate('home')} className="text-primary flex size-12 items-center">
          <span className="material-icons-round">arrow_back_ios_new</span>
        </button>
        <h2 className="text-primary text-lg font-black flex-1 text-center font-display tracking-tight">Carnet Digital</h2>
        <div className="size-12"></div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-start p-6">
        {/* Card Body */}
        <div className={`w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 flex flex-col items-center text-white border-4 border-secondary/30 relative overflow-hidden transition-all duration-500 ${isOverdue ? 'grayscale-[0.4] opacity-80' : 'bg-gradient-to-br from-primary to-[#0A1A5E]'}`}>
          {!isOverdue && (
             <div className="absolute inset-0 opacity-10 pointer-events-none flex items-center justify-center">
                <span className="material-icons-round text-[300px] text-white">sports_soccer</span>
             </div>
          )}

          <div className="w-full flex justify-between items-start mb-8 z-10">
            <div className="flex flex-col">
              <span className="text-xs font-bold uppercase tracking-[0.3em] text-secondary">Bolivia</span>
              <h1 className="text-2xl font-black italic tracking-tighter">HOPE FC</h1>
            </div>
            <div className="bg-white p-2 rounded-2xl shadow-inner flex items-center justify-center overflow-hidden w-12 h-12">
              <img alt="Shield" className="w-full h-full object-contain" src={currentLogo} />
            </div>
          </div>

          <div className="relative z-10 mb-6">
            <div 
              className="h-44 w-44 rounded-3xl border-4 border-secondary bg-cover bg-center overflow-hidden shadow-2xl" 
              style={{ backgroundImage: `url("${user.profileImage}")` }}
            />
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-accent px-6 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg border border-white/20">
              {user.role === 'PLAYER' ? 'JUGADOR' : user.role === 'COACH' ? 'PROFESOR' : 'ADMIN'}
            </div>
          </div>

          <div className="z-10 text-center w-full mt-4">
            <h2 className="text-3xl font-black leading-tight mb-2 tracking-tighter uppercase">{user.name}</h2>
            <div className="h-1.5 w-20 bg-secondary mx-auto mb-6 rounded-full"></div>
          </div>

          <div className="z-10 grid grid-cols-2 gap-4 w-full mb-8">
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl text-center border border-white/10">
              <p className="text-[10px] uppercase text-white/60 font-bold tracking-widest">Categoría</p>
              <p className="font-black text-secondary text-lg uppercase">{user.category}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl text-center border border-white/10">
              <p className="text-[10px] uppercase text-white/60 font-bold tracking-widest">Posición</p>
              <p className="font-black text-secondary text-lg uppercase">{user.position}</p>
            </div>
          </div>

          <div className="z-10 flex flex-col items-center gap-3 mb-8">
            <p className="text-sm font-mono tracking-[0.2em] opacity-80">ID: #2026-001</p>
            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border shadow-sm ${isOverdue ? 'bg-accent/20 text-accent border-accent/30' : 'bg-success/20 text-success border-success/30'}`}>
              <span className={`size-2.5 rounded-full ${isOverdue ? 'bg-accent' : 'bg-success animate-pulse'}`}></span>
              <span className="text-[10px] font-black uppercase tracking-tighter">Estado: {isOverdue ? 'Atrasado' : 'Vigente'}</span>
            </div>
          </div>

          <div className="z-10 bg-white p-4 rounded-[2rem] shadow-inner w-36 h-36 flex items-center justify-center relative group cursor-pointer transition-all hover:scale-105">
            {isOverdue ? (
              <>
                <img alt="QR Blocked" className="w-full h-full opacity-20 blur-sm" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBVG39lwe4JbBq7Yhr0Mb42F2_P8cUELj8genYmc8TMYnHQ322hUWfCs2RiUwQZWEKwTkKW-ZkA2rhIdrBH6hgoPruA1Ss-DlFPWW8YyY36J4PTEBHZZKxFe0hYyeTxyaEMTOLQ4ry7sfDRAw1ZhJhcwNqyXJhWNdAsAgrDYzMFuZ6J9RIVv_T_6Q-xOC1fXF0FvQ3nHHtIx06kFKUGbX_crcUau7pxO_wAqA08JW1CrCd-EUqn5datqUMfof4ZRzLC4m0dwy9eM0Du" />
                <span className="material-icons-round absolute text-primary text-5xl">lock</span>
              </>
            ) : (
              <img alt="Verification QR" className="w-full h-full" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBVG39lwe4JbBq7Yhr0Mb42F2_P8cUELj8genYmc8TMYnHQ322hUWfCs2RiUwQZWEKwTkKW-ZkA2rhIdrBH6hgoPruA1Ss-DlFPWW8YyY36J4PTEBHZZKxFe0hYyeTxyaEMTOLQ4ry7sfDRAw1ZhJhcwNqyXJhWNdAsAgrDYzMFuZ6J9RIVv_T_6Q-xOC1fXF0FvQ3nHHtIx06kFKUGbX_crcUau7pxO_wAqA08JW1CrCd-EUqn5datqUMfof4ZRzLC4m0dwy9eM0Du" />
            )}
          </div>
          <p className="mt-6 text-[9px] opacity-60 text-center uppercase tracking-[0.2em] font-bold">Escuela de Fútbol HOPE FC - Bolivia</p>
        </div>

        {/* Action Buttons */}
        <div className="w-full max-w-sm mt-8 space-y-4 mb-10">
          {isOverdue ? (
            <div className="bg-accent/10 border border-accent/20 p-6 rounded-3xl text-center space-y-4">
              <p className="text-accent font-black uppercase tracking-tight text-lg">Descarga Bloqueada</p>
              <p className="text-slate-500 text-xs">Regulariza tu estado de cuenta para habilitar las funciones de descarga y uso oficial.</p>
              <button 
                onClick={() => onNavigate('payments')}
                className="w-full bg-primary text-white font-black py-4 rounded-2xl active:scale-95 transition-transform uppercase text-sm shadow-xl"
              >
                Ir a Pagos
              </button>
            </div>
          ) : (
            <button className="w-full bg-secondary hover:brightness-110 text-primary font-black py-5 rounded-3xl flex items-center justify-center gap-3 transition-all shadow-xl active:scale-[0.98]">
              <span className="material-icons-round text-2xl">file_download</span>
              <span className="text-lg uppercase tracking-tight">Descargar Carnet</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button className={`bg-white border border-gray-200 text-gray-700 py-3 rounded-2xl flex items-center justify-center gap-2 font-bold ${isOverdue ? 'opacity-50' : 'active:bg-gray-50'}`}>
              <span className="material-icons-round text-lg">share</span>
              <span className="text-xs uppercase">Compartir</span>
            </button>
            <button className={`bg-white border border-gray-200 text-gray-700 py-3 rounded-2xl flex items-center justify-center gap-2 font-bold ${isOverdue ? 'opacity-50' : 'active:bg-gray-50'}`}>
              <span className="material-icons-round text-lg">qr_code_scanner</span>
              <span className="text-xs uppercase">Escanear</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IdCard;
