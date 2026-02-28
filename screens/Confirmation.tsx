
import React from 'react';
import { Screen } from '../types';

interface ConfirmationProps {
  onNavigate: (screen: Screen) => void;
}

const Confirmation: React.FC<ConfirmationProps> = ({ onNavigate }) => {
  const downloadCurrentReceipt = () => {
    const invoiceContent = `
========================================
       HOPE FC ACADEMY - BOLIVIA
           RECIBO OFICIAL
========================================
ID RECIBO: #HOPE-987654321
FECHA PAGO: 24 Oct 2024, 10:45 AM
ALUMNO: Mateo Villarroel
CATEGORIA: Sub-12
----------------------------------------
CONCEPTO: Mensualidad Octubre 2024
MONTO: 350 Bs.
METODO: Pago Simple QR
ESTADO: PAGADO
----------------------------------------
Gracias por ser parte de nuestra familia.
"Formando campeones para la vida"
========================================
    `;
    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Recibo_HOPEFC_Octubre_2024.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 bg-background-light min-h-screen flex flex-col">
      <header className="flex items-center p-4 justify-between bg-transparent">
        <button onClick={() => onNavigate('home')} className="text-primary p-2">
          <span className="material-icons-round">arrow_back_ios_new</span>
        </button>
        <h2 className="text-primary text-lg font-black flex-1 text-center pr-10 uppercase tracking-tighter">Confirmación</h2>
      </header>

      <main className="flex-1 flex flex-col items-center px-6 pt-10">
        <div className="mb-12 flex justify-center">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center border-2 border-secondary shadow-xl animate-bounce">
            <span className="material-icons-round text-primary text-5xl">sports_soccer</span>
          </div>
        </div>

        <div className="flex flex-col items-center mb-10">
          <div className="w-28 h-28 bg-success rounded-full flex items-center justify-center shadow-2xl shadow-success/30 mb-8 scale-110">
            <span className="material-icons-round text-white text-6xl">check_circle</span>
          </div>
          <h1 className="text-primary text-4xl font-black mb-3 text-center uppercase tracking-tighter">¡Pago Exitoso!</h1>
          <p className="text-slate-500 text-base text-center max-w-[280px] font-medium leading-tight">
            Tu mensualidad ha sido registrada correctamente.
          </p>
        </div>

        <div className="w-full bg-white rounded-[2.5rem] p-8 shadow-2xl mb-10 border border-slate-50">
          <div className="flex flex-col items-center border-b border-gray-100 pb-6 mb-6">
            <span className="text-slate-400 text-[10px] uppercase tracking-[0.3em] font-bold mb-1">Monto Total</span>
            <h2 className="text-primary text-5xl font-black tracking-tighter">350 Bs.</h2>
          </div>
          <div className="space-y-5">
            {[
              { label: 'Fecha', val: '24 Oct 2024, 10:45 AM' },
              { label: 'Referencia', val: '#HOPE-987654321' },
              { label: 'Concepto', val: 'Mensualidad Octubre' },
              { label: 'Método', val: 'Pago Simple QR' }
            ].map((row, i) => (
              <div key={i} className="flex justify-between items-center">
                <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">{row.label}</span>
                <span className="text-primary text-sm font-black tracking-tight">{row.val}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full h-24 bg-primary/5 rounded-3xl flex items-center justify-center mb-10 overflow-hidden relative">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-secondary via-transparent to-transparent"></div>
          <div className="flex gap-4 items-center">
            <span className="material-icons-round text-primary/40 text-4xl">receipt_long</span>
            <span className="text-primary/60 text-sm font-black italic tracking-widest uppercase">Formando Campeones</span>
          </div>
        </div>
      </main>

      <footer className="p-6 space-y-3 pb-12">
        <button 
          onClick={downloadCurrentReceipt}
          className="w-full bg-primary hover:bg-primary/90 text-white font-black py-5 rounded-[2rem] shadow-2xl flex items-center justify-center gap-3 transition-transform active:scale-95 uppercase text-sm tracking-widest"
        >
          <span className="material-icons-round">file_download</span>
          Descargar Recibo
        </button>
        <button 
          onClick={() => onNavigate('home')}
          className="w-full bg-white text-primary font-black py-5 rounded-[2rem] border-2 border-primary shadow-sm active:bg-gray-50 transition-transform uppercase text-sm tracking-widest"
        >
          Volver al Inicio
        </button>
      </footer>
    </div>
  );
};

export default Confirmation;
