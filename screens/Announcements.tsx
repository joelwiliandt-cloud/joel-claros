
import React, { useState, useEffect } from 'react';
import { Screen, Announcement, User, Comment } from '../types';
import { getLogo } from '../constants';

interface AnnouncementsProps {
  onNavigate: (screen: Screen) => void;
  user: User | null;
}

const Announcements: React.FC<AnnouncementsProps> = ({ onNavigate, user }) => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '' });
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [newComment, setNewComment] = useState('');
  const LOGO_URL = getLogo();

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('hope_fc_announcements') || '[]');
    setAnnouncements(saved);
  }, []);

  const saveAnnouncements = (list: Announcement[]) => {
    setAnnouncements(list);
    localStorage.setItem('hope_fc_announcements', JSON.stringify(list));
    window.dispatchEvent(new Event('storage'));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const announcement: Announcement = {
      id: Date.now().toString(),
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role,
      title: newAnnouncement.title,
      content: newAnnouncement.content,
      timestamp: new Date().toLocaleString(),
      status: user.role === 'ADMIN' ? 'approved' : 'pending',
      comments: []
    };

    const newList = [announcement, ...announcements];
    saveAnnouncements(newList);
    setNewAnnouncement({ title: '', content: '' });
    setIsModalOpen(false);
    
    if (user.role !== 'ADMIN') {
      alert("Tu comunicado ha sido enviado para aprobación del administrador.");
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedAnnouncement || !newComment.trim()) return;

    const comment: Comment = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      userProfileImage: user.profileImage,
      text: newComment,
      timestamp: new Date().toLocaleString()
    };

    const updatedAnnouncement = {
      ...selectedAnnouncement,
      comments: [...selectedAnnouncement.comments, comment]
    };

    const newList = announcements.map(a => a.id === selectedAnnouncement.id ? updatedAnnouncement : a);
    saveAnnouncements(newList);
    setSelectedAnnouncement(updatedAnnouncement);
    setNewComment('');
  };

  const canCreate = user?.role === 'ADMIN' || user?.role === 'COACH' || user?.role === 'PARENT';
  const approvedAnnouncements = announcements.filter(a => a.status === 'approved');

  return (
    <div className="flex-1 bg-background-light overflow-y-auto pb-32">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg px-4 pt-12 pb-4 border-b border-gray-100 flex flex-col gap-4">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <img alt="Logo" className="size-12 object-contain" src={LOGO_URL} />
            <div>
              <h1 className="text-[#0d101b] text-2xl font-black tracking-tight leading-none uppercase">Comunicados</h1>
              <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">HOPE FC Bolivia</p>
            </div>
          </div>
          {canCreate && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="size-10 flex items-center justify-center rounded-full bg-primary text-white shadow-lg active:scale-90 transition-transform"
            >
              <span className="material-icons-round">add</span>
            </button>
          )}
        </div>
      </header>

      <main className="px-4 py-6 space-y-6">
        {approvedAnnouncements.length > 0 ? approvedAnnouncements.map((ann) => (
          <div 
            key={ann.id} 
            className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden"
          >
            <div className="p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-black text-xs">
                  {ann.authorName.charAt(0)}
                </div>
                <div>
                  <h4 className="text-sm font-black text-primary leading-none mb-1">{ann.authorName}</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{ann.authorRole} • {ann.timestamp}</p>
                </div>
              </div>
              <h3 className="text-lg font-black text-slate-900 mb-2">{ann.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{ann.content}</p>
              
              <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
                <button 
                  onClick={() => setSelectedAnnouncement(ann)}
                  className="flex items-center gap-2 text-primary font-black text-xs uppercase tracking-widest"
                >
                  <span className="material-icons-round text-lg">chat_bubble_outline</span>
                  {ann.comments.length} Comentarios
                </button>
                <button className="text-slate-300">
                  <span className="material-icons-round">share</span>
                </button>
              </div>
            </div>
          </div>
        )) : (
          <div className="text-center py-20">
            <span className="material-icons-round text-slate-200 text-6xl mb-4">campaign</span>
            <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">No hay comunicados aprobados</p>
          </div>
        )}
      </main>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-primary uppercase">Nuevo Comunicado</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-100 rounded-full">
                <span className="material-icons-round">close</span>
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Título</label>
                <input 
                  required
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold"
                  value={newAnnouncement.title}
                  onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})}
                  placeholder="Título del comunicado"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Contenido</label>
                <textarea 
                  required
                  rows={4}
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold resize-none"
                  value={newAnnouncement.content}
                  onChange={(e) => setNewAnnouncement({...newAnnouncement, content: e.target.value})}
                  placeholder="Escribe aquí el mensaje..."
                />
              </div>
              <button type="submit" className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-xl uppercase mt-4 active:scale-95 transition-transform">
                Enviar Comunicado
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Chat Modal */}
      {selectedAnnouncement && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-white animate-in slide-in-from-right">
          <header className="p-4 flex items-center border-b border-slate-100">
            <button onClick={() => setSelectedAnnouncement(null)} className="p-2 text-primary">
              <span className="material-icons-round">arrow_back_ios_new</span>
            </button>
            <div className="flex-1 text-center pr-10">
              <h3 className="text-sm font-black text-primary uppercase tracking-tight">Chat del Comunicado</h3>
            </div>
          </header>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100">
              <h4 className="text-primary font-black text-sm mb-2">{selectedAnnouncement.title}</h4>
              <p className="text-slate-600 text-xs leading-relaxed">{selectedAnnouncement.content}</p>
            </div>

            <div className="space-y-4">
              {selectedAnnouncement.comments.map(comment => (
                <div key={comment.id} className="flex gap-3">
                  <img src={comment.userProfileImage} className="w-8 h-8 rounded-full object-cover border border-slate-200" alt="" />
                  <div className="flex-1">
                    <div className="bg-white border border-slate-100 p-3 rounded-2xl rounded-tl-none shadow-sm">
                      <p className="text-[10px] font-black text-primary mb-1">{comment.userName}</p>
                      <p className="text-xs text-slate-700">{comment.text}</p>
                    </div>
                    <p className="text-[8px] text-slate-400 font-bold uppercase mt-1 ml-1">{comment.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 border-t border-slate-100 pb-10">
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input 
                className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Escribe un comentario..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              <button type="submit" className="bg-primary text-white size-12 rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-transform">
                <span className="material-icons-round">send</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcements;
