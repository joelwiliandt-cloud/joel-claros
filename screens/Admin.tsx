
import React, { useState, useRef, useEffect } from 'react';
import { Screen, User, UserRole } from '../types';
import { getLogo, DEFAULT_LOGO, getPaymentQR, DEFAULT_QR } from '../constants';

interface AdminProps {
  onNavigate: (screen: Screen) => void;
}

const Admin: React.FC<AdminProps> = ({ onNavigate }) => {
  const [logo, setLogo] = useState(getLogo());
  const [paymentQR, setPaymentQR] = useState(getPaymentQR());
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  const logoInputRef = useRef<HTMLInputElement>(null);
  const qrInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const list = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
    setUsers(list);
  }, []);

  const saveUsersList = (newList: User[]) => {
    setUsers(newList);
    localStorage.setItem('hope_fc_users_list', JSON.stringify(newList));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        localStorage.setItem('hope_fc_custom_logo', base64);
        setLogo(base64);
        // Dispatch a custom event to notify other components if needed, 
        // though state change here is enough for this view.
        window.dispatchEvent(new Event('storage'));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleQRUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        localStorage.setItem('hope_fc_payment_qr', base64);
        setPaymentQR(base64);
        window.dispatchEvent(new Event('storage'));
      };
      reader.readAsDataURL(file);
    }
  };

  const resetBranding = () => {
    if (confirm("¿Restablecer logo y QR a los valores por defecto?")) {
      localStorage.removeItem('hope_fc_custom_logo');
      localStorage.removeItem('hope_fc_payment_qr');
      setLogo(DEFAULT_LOGO);
      setPaymentQR(DEFAULT_QR);
      window.dispatchEvent(new Event('storage'));
    }
  };

  const handleToggleBlock = (userId: string) => {
    const newList: User[] = users.map(u => u.id === userId ? { ...u, status: u.status === 'active' ? 'blocked' : 'active' } : u);
    saveUsersList(newList);
  };

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    const newList: User[] = users.map(u => {
      if (u.id === userId) {
        return { 
          ...u, 
          role: newRole,
          category: newRole === 'PLAYER' ? (u.category === 'N/A' ? 'Sub-12' : u.category) : 'N/A',
          position: newRole === 'PLAYER' ? (u.position === 'N/A' ? 'Delantero' : u.position) : 'N/A'
        };
      }
      return u;
    });
    saveUsersList(newList);
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm("¿Estás seguro de eliminar permanentemente a este usuario?")) {
      const newList = users.filter(u => u.id !== userId);
      saveUsersList(newList);
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
  };

  const saveEditedUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    const newList = users.map(u => u.id === editingUser.id ? editingUser : u);
    saveUsersList(newList);
    setEditingUser(null);
  };

  const getRoleLabel = (role: UserRole) => {
    switch(role) {
      case 'PLAYER': return { label: 'Jugador', color: 'bg-blue-100 text-blue-700' };
      case 'COACH': return { label: 'Profesor', color: 'bg-green-100 text-green-700' };
      case 'PARENT': return { label: 'Padre', color: 'bg-purple-100 text-purple-700' };
      case 'ADMIN': return { label: 'Admin', color: 'bg-slate-100 text-slate-700' };
      case 'USER': return { label: 'Usuario', color: 'bg-slate-50 text-slate-500' };
      default: return { label: 'N/A', color: 'bg-slate-50 text-slate-400' };
    }
  };

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex-1 bg-background-light overflow-y-auto pb-32">
      <header className="bg-primary text-white px-6 pt-12 pb-8 rounded-b-[2.5rem] shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => onNavigate('home')} className="p-2 -ml-2">
            <span className="material-icons-round">arrow_back_ios_new</span>
          </button>
          <h1 className="text-xl font-black uppercase tracking-widest italic">Admin Panel</h1>
          <button onClick={resetBranding} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center border border-white/20 active:scale-95 transition-transform">
            <span className="material-icons-round text-sm">restart_alt</span>
          </button>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center p-2 shadow-lg overflow-hidden">
            <img src={logo} alt="Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <p className="text-white/60 text-xs font-bold uppercase tracking-widest">Configuración Institucional</p>
            <h2 className="text-2xl font-black tracking-tight leading-none mt-1">Gestión de Branding</h2>
          </div>
        </div>
      </header>

      <main className="p-6 space-y-6">
        <section className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100">
           <h3 className="text-lg font-black text-primary uppercase mb-4 tracking-tight">Configuración Global</h3>
           <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => logoInputRef.current?.click()}
                className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex flex-col items-center gap-2 active:scale-95 transition-transform relative overflow-hidden"
              >
                <span className="material-icons-round text-secondary">image</span>
                <span className="text-[10px] font-black uppercase text-slate-500">Cambiar Logo</span>
                <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
              </button>
              <button 
                onClick={() => qrInputRef.current?.click()}
                className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex flex-col items-center gap-2 active:scale-95 transition-transform relative overflow-hidden"
              >
                <span className="material-icons-round text-secondary">qr_code_2</span>
                <span className="text-[10px] font-black uppercase text-slate-500">Cambiar QR</span>
                <input type="file" ref={qrInputRef} className="hidden" accept="image/*" onChange={handleQRUpload} />
              </button>
           </div>
           <p className="mt-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest text-center italic">
             * Estos cambios afectarán a todos los usuarios de la App.
           </p>
        </section>

        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-black text-primary uppercase tracking-tight">Control de Usuarios</h3>
            <span className="material-icons-round text-secondary">people</span>
          </div>

          <div className="relative">
            <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
            <input 
              type="text"
              placeholder="Buscar por nombre..."
              className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-12 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary shadow-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            {filteredUsers.length > 0 ? filteredUsers.map(user => {
              const roleInfo = getRoleLabel(user.role);
              return (
                <div key={user.id} className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col gap-3 group">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-slate-100 bg-slate-50">
                        <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                      </div>
                      <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${user.status === 'active' ? 'bg-success' : 'bg-accent'}`}></div>
                    </div>
                    
                    <div className="flex-1">
                      <h4 className="font-bold text-slate-900 leading-none mb-1">{user.name}</h4>
                      <div className="flex gap-1 items-center mb-1">
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${roleInfo.color}`}>
                          {roleInfo.label}
                        </span>
                        {user.role === 'PLAYER' && (
                          <span className="text-[8px] text-slate-400 font-bold uppercase">{user.category}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <button onClick={() => handleEditUser(user)} className="p-2 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-100 transition-colors">
                        <span className="material-icons-round text-lg">edit</span>
                      </button>
                      <button onClick={() => handleToggleBlock(user.id)} className={`p-2 rounded-xl transition-colors ${user.status === 'active' ? 'bg-amber-50 text-amber-500' : 'bg-success/10 text-success'}`}>
                        <span className="material-icons-round text-lg">{user.status === 'active' ? 'block' : 'lock_open'}</span>
                      </button>
                      <button onClick={() => handleDeleteUser(user.id)} className="p-2 bg-red-50 text-accent rounded-xl hover:bg-red-100 transition-colors">
                        <span className="material-icons-round text-lg">delete</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 px-1">
                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Cambiar Rol:</span>
                    <select 
                      value={user.role || ''}
                      onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                      className="flex-1 bg-slate-50 border border-slate-100 rounded-xl py-2 px-3 text-[11px] font-bold text-slate-600 outline-none focus:ring-1 focus:ring-primary/30 transition-all appearance-none cursor-pointer"
                    >
                      <option value="PLAYER">Jugador</option>
                      <option value="COACH">Profesor</option>
                      <option value="PARENT">Padre / Tutor</option>
                      <option value="ADMIN">Administrador</option>
                      <option value="USER">Usuario Estándar</option>
                    </select>
                  </div>
                </div>
              );
            }) : (
              <div className="text-center py-10 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                <span className="material-icons-round text-slate-300 text-4xl mb-2">person_search</span>
                <p className="text-slate-400 text-xs font-bold uppercase">No hay resultados</p>
              </div>
            )}
          </div>
        </section>

        {editingUser && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-primary uppercase">Editar Usuario</h3>
                <button onClick={() => setEditingUser(null)} className="p-2 bg-slate-100 rounded-full">
                  <span className="material-icons-round">close</span>
                </button>
              </div>
              
              <form onSubmit={saveEditedUser} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Nombre</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                    value={editingUser.name}
                    onChange={(e) => setEditingUser({...editingUser, name: e.target.value})}
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Rol en la Academia</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                    value={editingUser.role || ''}
                    onChange={(e) => setEditingUser({...editingUser, role: e.target.value as UserRole})}
                  >
                    <option value="PLAYER">Jugador</option>
                    <option value="COACH">Profesor</option>
                    <option value="PARENT">Padre / Tutor</option>
                    <option value="ADMIN">Administrador</option>
                    <option value="USER">Usuario Estándar</option>
                  </select>
                </div>

                {editingUser.role === 'PLAYER' && (
                  <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top-2">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase ml-1">Categoría</label>
                      <select 
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                        value={editingUser.category}
                        onChange={(e) => setEditingUser({...editingUser, category: e.target.value})}
                      >
                        {['Sub-8', 'Sub-10', 'Sub-12', 'Sub-15', 'Sub-17'].map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase ml-1">Posición</label>
                      <select 
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                        value={editingUser.position}
                        onChange={(e) => setEditingUser({...editingUser, position: e.target.value})}
                      >
                        {['Portero', 'Defensa', 'Mediocampista', 'Delantero'].map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                  </div>
                )}
                <button type="submit" className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-xl uppercase mt-4">Guardar Cambios</button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;
