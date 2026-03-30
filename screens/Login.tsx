
import React, { useState } from 'react';
import { UserRole, Screen, User } from '../types';
import { getLogo } from '../constants';

interface LoginProps {
  onLogin: (role: UserRole) => void;
  onNavigate: (screen: Screen) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onNavigate }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const currentLogo = getLogo();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!password.trim()) {
      setError('Por favor, ingresa tu contraseña.');
      return;
    }

    if (password === 'hope.84') {
      onLogin('ADMIN');
      return;
    }

    const users: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
    const foundUser = users.find(u => u.password === password);

    if (foundUser) {
      if (foundUser.status === 'blocked') {
        setError('Tu cuenta ha sido bloqueada. Contacta con administración.');
        return;
      }
      localStorage.setItem('hope_fc_current_user_id', foundUser.id);
      localStorage.setItem('hope_fc_user_data', JSON.stringify(foundUser));
      localStorage.setItem('hope_fc_profile_image', foundUser.profileImage);
      onLogin(foundUser.role);
    } else {
      setError('Contraseña incorrecta.');
    }
  };

  return (
    <div className="flex-1 bg-background-dark flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-12">
          <div className="w-32 h-32 bg-white p-3 rounded-[2rem] shadow-2xl mb-6 flex items-center justify-center overflow-hidden">
            <img src={currentLogo} alt="Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-white text-4xl font-bebas tracking-[0.1em] uppercase text-center italic">Hope FC Academy</h1>
          <p className="text-secondary text-[10px] font-black tracking-[0.4em] uppercase mt-2">Formando Campeones</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-white/40 text-[10px] font-bold uppercase tracking-widest ml-1">Contraseña de Acceso</label>
            <div className="relative">
              <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-white/20">lock</span>
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 text-white outline-none focus:ring-2 focus:ring-secondary"
                required
              />
            </div>
            {error && <p className="text-accent text-[11px] font-bold ml-1">{error}</p>}
          </div>

          <button type="submit" className="w-full bg-secondary text-primary font-black py-4 rounded-2xl shadow-xl hover:brightness-110 active:scale-95 transition-all uppercase">Entrar</button>
        </form>

        <div className="mt-10 flex flex-col items-center gap-4">
           <button onClick={() => onNavigate('signup')} className="text-secondary font-black text-sm uppercase tracking-widest border-b-2 border-secondary/30 pb-1">Crear Cuenta de Alumno / Profe</button>
        </div>
      </div>
    </div>
  );
};

export default Login;
