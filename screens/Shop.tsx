
import React from 'react';
import { Screen } from '../types';
import { MOCK_PRODUCTS, getLogo } from '../constants';

interface ShopProps {
  onNavigate: (screen: Screen) => void;
}

const Shop: React.FC<ShopProps> = ({ onNavigate }) => {
  const LOGO_URL = getLogo();
  const categories = ['Todo', 'Uniformes', 'Entrenamiento', 'Accesorios'];

  return (
    <div className="flex-1 bg-background-light overflow-y-auto pb-32">
      <header className="sticky top-0 z-50 bg-background-light/80 ios-blur px-4 py-4 border-b border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <img alt="HOPE FC Logo" className="w-10 h-10 object-contain" src={LOGO_URL} />
            <div>
              <h1 className="text-xl font-black text-primary uppercase leading-none tracking-tighter">HOPE FC</h1>
              <span className="text-[10px] font-bold text-accent uppercase tracking-widest">Tienda Oficial</span>
            </div>
          </div>
          <button className="p-2 rounded-full bg-slate-100 relative active:scale-95 transition-transform">
            <span className="material-icons-round text-slate-600">shopping_cart</span>
            <span className="absolute -top-1 -right-1 bg-accent text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">2</span>
          </button>
        </div>
        <div className="relative">
          <span className="material-icons-round absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
          <input className="w-full pl-10 pr-4 py-3 bg-white border-none rounded-2xl shadow-sm focus:ring-2 focus:ring-primary transition-all text-sm outline-none" placeholder="Buscar productos..." type="text" />
        </div>
      </header>

      <main className="px-4 pt-4">
        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-lg">Categorías</h2>
            <button className="text-primary text-sm font-semibold">Ver Todo</button>
          </div>
          <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2">
            {categories.map((cat, idx) => (
              <button 
                key={idx}
                className={`flex-shrink-0 px-6 py-2.5 rounded-full font-semibold text-sm transition-all ${
                  idx === 0 ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white text-slate-600 border border-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        <section className="mb-8">
          <div className="relative w-full h-48 rounded-[2rem] overflow-hidden bg-primary shadow-xl border-b-4 border-success">
            <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/80 to-transparent z-10 p-6 flex flex-col justify-center">
              <span className="text-secondary font-bold text-xs uppercase tracking-widest mb-1">Nueva Temporada</span>
              <h3 className="text-white text-3xl font-black italic uppercase leading-none mb-3">Camiseta Local<br/>Oficial 2024</h3>
              <button className="bg-secondary text-primary font-black px-6 py-2.5 rounded-xl text-xs w-fit shadow-lg active:scale-95 transition-transform uppercase">Comprar Ahora</button>
            </div>
            <img alt="Banner" className="absolute right-0 top-0 h-full w-2/3 object-cover opacity-60" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDj5p2cdkdkgqZCrdEcCZWe5gCbk20EBKEQPtZqD0LU-qdxDjx-zpogNxFSMHkUQyy1hXCP0lX37ArKrXLp0Ld4mz6KP6bO9Ewgui9jnSFgpqkf3T6XJGBm2za-DfFBxsEHK24HTR15Dekv_lGgxb7JnUBM9ogDMl0aRZTtjUuK0W5QO0dNXY4EehhWHurcXI_URK4pLM4rgceNTL_VZZeZGSkvp7j0CUNRdeP-2aeBv8YO8sWOkxF01cB7HnLziczEMtQ6PIOpUlxL" />
          </div>
        </section>

        <section className="grid grid-cols-2 gap-4">
          {MOCK_PRODUCTS.map((product) => (
            <div key={product.id} className="bg-white rounded-3xl overflow-hidden border border-slate-50 shadow-sm transition-all active:shadow-md">
              <div className="aspect-square bg-slate-50 relative p-4 flex items-center justify-center overflow-hidden">
                <img alt={product.name} className="w-full h-full object-contain scale-110" src={product.image} />
                <button className="absolute top-3 right-3 p-2 bg-white/80 rounded-full ios-blur shadow-sm active:scale-90 transition-transform">
                  <span className="material-icons-round text-slate-300 text-lg hover:text-accent transition-colors">favorite</span>
                </button>
              </div>
              <div className="p-4">
                <span className="text-[10px] font-bold text-success uppercase tracking-widest">{product.category}</span>
                <h4 className="font-bold text-sm line-clamp-1 mb-2 text-slate-800">{product.name}</h4>
                <div className="flex items-center justify-between">
                  <span className="font-black text-primary text-base">{product.price}</span>
                  <button className="bg-primary text-white w-9 h-9 rounded-xl flex items-center justify-center active:scale-95 transition-transform shadow-lg shadow-primary/10">
                    <span className="material-icons-round text-lg">add_shopping_cart</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="mt-8 p-6 rounded-3xl bg-secondary/10 border border-secondary/20 flex items-center gap-4 mb-20">
          <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-primary shadow-sm">
            <span className="material-icons-round text-2xl">credit_card</span>
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-sm text-primary uppercase">Mensualidades</h4>
            <p className="text-[10px] text-slate-500 font-medium">Paga tu colegiatura de forma segura</p>
          </div>
          <span onClick={() => onNavigate('payments')} className="material-icons-round text-slate-400 cursor-pointer">chevron_right</span>
        </section>
      </main>
    </div>
  );
};

export default Shop;
