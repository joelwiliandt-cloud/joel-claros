
import React from 'react';
import { Screen } from '../types';
import { getPaymentQR, getLogo } from '../constants';

interface QRPaymentProps {
  onNavigate: (screen: Screen) => void;
}

const QRPayment: React.FC<QRPaymentProps> = ({ onNavigate }) => {
  const currentQR = getPaymentQR();
  const currentLogo = getLogo();

  return (
    <div className="flex-1 bg-background-light flex flex-col min-h-screen">
      <div className="flex items-center p-4 justify-between sticky top-0 z-10 bg-background-light/80 ios-blur">
        <button onClick={() => onNavigate('payments')} className="text-primary flex size-10 items-center justify-center rounded-full hover:bg-gray-200 transition-colors">
          <span className="material-icons-round">arrow_back_ios_new</span>
        </button>
        <h2 className="text-[#0d121b] text-lg font-black flex-1 text-center pr-10 uppercase tracking-tighter">Pago con QR</h2>
      </div>

      <div className="flex-1 flex flex-col items-center px-6 pb-10">
        <div className="mt-8 mb-4">
          <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center shadow-2xl border-4 border-secondary overflow-hidden p-3">
            <img src={currentLogo} alt="Hope FC Logo" className="w-full h-full object-contain" />
          </div>
        </div>

        <div className="text-center mb-8">
          <p className="text-gray-500 text-xs uppercase tracking-[0.2em] font-bold mb-2">Monto Mensualidad</p>
          <h1 className="text-primary tracking-tighter text-[40px] font-black leading-tight">Total: 350 Bs.</h1>
        </div>

        <div className="w-full max-w-[320px] bg-white p-6 rounded-[2.5rem] shadow-2xl relative border-t-8 border-primary">
          <div className="absolute -top-2 -right-2 w-10 h-10 bg-secondary rounded-tr-3xl rounded-bl-3xl"></div>
          <div className="aspect-square bg-white rounded-3xl p-6 border-4 border-dashed border-gray-100 flex items-center justify-center overflow-hidden">
            <img 
              alt="QR Code Institucional" 
              className="w-full h-full object-contain" 
              src={currentQR} 
            />
          </div>
          <div className="mt-6 flex flex-col items-center">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-1.5 w-12 bg-primary rounded-full"></div>
              <span className="text-xs font-black text-primary tracking-[0.3em] uppercase italic">Pago Seguro</span>
              <div className="h-1.5 w-12 bg-secondary rounded-full"></div>
            </div>
          </div>
        </div>

        <p className="mt-10 text-center max-w-xs text-slate-500 text-sm font-medium leading-relaxed">
          Escanea el código QR oficial de la academia para realizar tu pago. Asegúrate de que el destinatario sea <b>HOPE FC</b> antes de confirmar.
        </p>

        <div className="grid grid-cols-2 gap-4 w-full max-w-sm mt-10">
          <button className="flex items-center justify-center gap-2 bg-white border border-gray-200 py-4 rounded-2xl shadow-sm active:bg-gray-50 transition-colors font-bold uppercase text-xs">
            <span className="material-icons-round text-primary">download</span>
            Guardar
          </button>
          <button className="flex items-center justify-center gap-2 bg-white border border-gray-200 py-4 rounded-2xl shadow-sm active:bg-gray-50 transition-colors font-bold uppercase text-xs">
            <span className="material-icons-round text-primary">share</span>
            Compartir
          </button>
        </div>
      </div>

      <div className="p-6 bg-white border-t border-gray-100 pb-10">
        <button 
          onClick={() => onNavigate('confirmation')}
          className="w-full bg-primary text-white font-black py-5 rounded-3xl shadow-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all uppercase tracking-tight text-lg"
        >
          <span>Ya realicé el pago</span>
          <span className="material-icons-round">check_circle</span>
        </button>
      </div>
    </div>
  );
};

export default QRPayment;
