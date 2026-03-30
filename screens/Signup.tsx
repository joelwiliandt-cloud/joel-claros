
import React, { useState, useRef } from 'react';
import { Screen, User, UserRole } from '../types';
import { getLogo, getCategories } from '../constants';
import { compressImage, safeLocalStorageSetItem } from '../utils';

interface SignupProps {
  onNavigate: (screen: Screen) => void;
  onRegisterSuccess: (role: UserRole) => void;
}

const Signup: React.FC<SignupProps> = ({ onNavigate, onRegisterSuccess }) => {
  const currentLogo = getLogo();
  const categories = getCategories();
  const [formData, setFormData] = useState({
    name: '',
    category: categories[0] || 'Sub-12',
    position: 'Delantero',
    role: 'PLAYER' as UserRole,
    password: '',
    confirmPassword: ''
  });
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          const compressed = await compressImage(base64, 300, 300, 0.6);
          setProfileImage(compressed);
        } catch (err) {
          console.error('Error compressing image:', err);
          setProfileImage(base64); // Fallback to original if compression fails
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsRegistering(true);

    if (!profileImage) {
      setError('Sube una foto de perfil oficial.');
      setIsRegistering(false);
      return;
    }
    if (!formData.password.trim()) {
      setError('La contraseña no puede estar vacía.');
      setIsRegistering(false);
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      setIsRegistering(false);
      return;
    }

    // Simulate a small delay for better feel
    setTimeout(() => {
      const existingUsers: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
      
      const newUser: User = {
        id: Date.now().toString(),
        name: formData.name,
        category: formData.role === 'PLAYER' ? formData.category : 'N/A',
        position: formData.role === 'PLAYER' ? formData.position : 'N/A',
        password: formData.password,
        profileImage: profileImage,
        status: 'active',
        role: formData.role
      };

      existingUsers.push(newUser);
      const success = safeLocalStorageSetItem('hope_fc_users_list', JSON.stringify(existingUsers));
      
      if (!success) {
        setError('Error de almacenamiento: El espacio está lleno. Por favor, contacta a soporte.');
        setIsRegistering(false);
        return;
      }
      
      localStorage.setItem('hope_fc_current_user_id', newUser.id);
      localStorage.setItem('hope_fc_user_data', JSON.stringify(newUser));
      localStorage.setItem('hope_fc_profile_image', profileImage);
      
      window.dispatchEvent(new Event('storage'));
      onRegisterSuccess(newUser.role);
    }, 1000);
  };

  return (
    <div className="flex-1 bg-background-dark flex flex-col p-8 overflow-y-auto pb-20">
      <header className="flex items-center mb-8 gap-3">
        <button onClick={() => onNavigate('login')} className="text-white p-2 -ml-2">
          <span className="material-icons-round">arrow_back</span>
        </button>
        <div className="size-10 bg-white rounded-lg p-1 flex items-center justify-center">
          <img src={currentLogo} alt="Shield" className="w-full h-full object-contain" />
        </div>
        <h1 className="text-white text-2xl font-black uppercase tracking-tight italic">HOPE FC</h1>
      </header>

      <form onSubmit={handleSignup} className="space-y-6">
        <div className="flex flex-col items-center gap-4 mb-4">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="w-32 h-32 rounded-full border-4 border-secondary bg-white/5 flex items-center justify-center overflow-hidden cursor-pointer relative group"
          >
            {profileImage ? (
              <img src={profileImage} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <span className="material-icons-round text-white/20 text-5xl">add_a_photo</span>
            )}
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
               <span className="material-icons-round text-white">photo_camera</span>
            </div>
          </div>
          <p className="text-secondary text-[10px] font-black uppercase tracking-widest">Foto de Identificación</p>
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
        </div>

        <div className="space-y-4">
          {/* Role Selection */}
          <div className="space-y-2">
            <label className="text-white/40 text-[10px] font-bold uppercase tracking-widest ml-1">Selecciona tu Rol</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'PLAYER', label: 'Jugador', icon: 'sports_soccer' },
                { id: 'COACH', label: 'Profe', icon: 'psychology' },
                { id: 'PARENT', label: 'Padre', icon: 'family_restroom' }
              ].map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setFormData({...formData, role: role.id as UserRole})}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${
                    formData.role === role.id 
                    ? 'bg-secondary border-secondary text-primary' 
                    : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'
                  }`}
                >
                  <span className="material-icons-round mb-1">{role.icon}</span>
                  <span className="text-[10px] font-black uppercase tracking-tighter">{role.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-white/40 text-[10px] font-bold uppercase tracking-widest ml-1">Nombre Completo</label>
            <input 
              type="text"
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white outline-none focus:ring-2 focus:ring-secondary transition-all text-sm"
              placeholder="Ej: Mateo Villarroel"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>

          {formData.role === 'PLAYER' && (
            <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top-2 duration-300">
              <div className="space-y-1">
                <label className="text-white/40 text-[10px] font-bold uppercase tracking-widest ml-1">Categoría</label>
                <select 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 text-white outline-none focus:ring-2 focus:ring-secondary transition-all text-xs appearance-none"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                >
                  {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-white/40 text-[10px] font-bold uppercase tracking-widest ml-1">Posición</label>
                <select 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 text-white outline-none focus:ring-2 focus:ring-secondary transition-all text-xs appearance-none"
                  value={formData.position}
                  onChange={(e) => setFormData({...formData, position: e.target.value})}
                >
                  {['Portero', 'Defensa', 'Mediocampista', 'Delantero'].map(pos => <option key={pos} value={pos}>{pos}</option>)}
                </select>
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-white/40 text-[10px] font-bold uppercase tracking-widest ml-1">Contraseña</label>
            <input 
              type="password"
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white outline-none focus:ring-2 focus:ring-secondary transition-all text-sm"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-white/40 text-[10px] font-bold uppercase tracking-widest ml-1">Confirmar</label>
            <input 
              type="password"
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white outline-none focus:ring-2 focus:ring-secondary transition-all text-sm"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              required
            />
          </div>
        </div>

        {error && <p className="text-accent text-xs font-bold text-center bg-accent/10 py-3 rounded-xl border border-accent/20">{error}</p>}

        <button 
          type="submit"
          disabled={isRegistering}
          className={`w-full bg-secondary text-primary font-black py-5 rounded-3xl shadow-xl hover:brightness-110 active:scale-95 transition-all uppercase tracking-widest flex items-center justify-center gap-2 ${isRegistering ? 'opacity-70 cursor-not-allowed' : ''}`}
        >
          {isRegistering ? (
            <>
              <span className="material-icons-round animate-spin">sync</span>
              Procesando...
            </>
          ) : (
            'Finalizar Registro'
          )}
        </button>
      </form>
    </div>
  );
};

export default Signup;
