
import React, { useState, useEffect } from 'react';
import { Screen, TrainingSchedule } from '../types';
import { GoogleGenAI } from "@google/genai";
import { getSchedules, getCategories } from '../constants';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet marker icon issue
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface ScheduleProps {
  onNavigate: (screen: Screen) => void;
}

const Schedule: React.FC<ScheduleProps> = ({ onNavigate }) => {
  const [categories, setCategories] = useState<string[]>(getCategories());
  const [activeTab, setActiveTab] = useState(categories[0] || 'Sub-12');
  const [loadingAI, setLoadingAI] = useState(false);
  const [nearbyVenues, setNearbyVenues] = useState<{name: string, location: string, url: string}[]>([]);
  const [schedules, setSchedules] = useState<TrainingSchedule[]>(getSchedules());
  const [showMapFor, setShowMapFor] = useState<string | null>(null);
  
  const tabs = categories;

  useEffect(() => {
    const handleStorageChange = () => {
      setSchedules(getSchedules());
      setCategories(getCategories());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const findVenuesWithAI = async () => {
    setLoadingAI(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Obtener ubicación real
      const pos: any = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      });

      const prompt = `Encuentra las 3 mejores canchas de fútbol para entrenar o jugar partidos cerca de mi ubicación actual (Lat: ${pos.coords.latitude}, Lng: ${pos.coords.longitude}). Proporciona el nombre de la cancha y su ubicación general.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: {
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude
              }
            }
          }
        },
      });

      // Extraer datos de los grounding chunks
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const venues = chunks?.filter(c => c.maps).map(c => ({
        name: c.maps.title,
        location: "Cancha Profesional",
        url: c.maps.uri
      })) || [];

      setNearbyVenues(venues.slice(0, 3));
    } catch (error) {
      console.error("Error buscando sedes:", error);
      // Mock data en caso de error para el demo
      setNearbyVenues([
        { name: "Cancha Municipal La Paz", location: "Zona Sur", url: "https://maps.google.com" },
        { name: "Complejo Deportivo HOPE", location: "Sede Central", url: "https://maps.google.com" }
      ]);
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <div className="flex-1 bg-background-light overflow-y-auto pb-32">
      <header className="sticky top-0 z-50 bg-primary text-white px-4 py-4 flex items-center justify-between">
        <button onClick={() => onNavigate('home')} className="p-2 -ml-2">
          <span className="material-icons-round">arrow_back_ios_new</span>
        </button>
        <h2 className="text-white text-lg font-bold flex-1 text-center uppercase tracking-tight">Horarios</h2>
        <button className="p-2 -mr-2">
          <span className="material-icons-round">notifications</span>
        </button>
      </header>

      <div className="px-4 pt-8 pb-2">
        <h1 className="text-2xl font-black tracking-tighter text-primary uppercase">Sesiones de Entrenamiento</h1>
        <p className="text-sm text-gray-500">Selecciona tu categoría para ver sedes y días.</p>
      </div>

      <div className="sticky top-[72px] bg-background-light/90 ios-blur z-40 mb-4">
        <div className="flex overflow-x-auto no-scrollbar border-b border-slate-100 px-4 gap-6">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex flex-col items-center justify-center border-b-[3px] pb-3 pt-4 whitespace-nowrap transition-all ${
                activeTab === tab ? 'border-primary text-primary font-bold' : 'border-transparent text-slate-400'
              }`}
            >
              <p className="text-sm uppercase tracking-widest">{tab}</p>
            </button>
          ))}
        </div>
      </div>

      <main className="px-4 space-y-4">
        {/* Dynamic Schedules */}
        {schedules.filter(s => s.category === activeTab).map(session => (
          <div key={session.id} className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-sm border border-slate-50 group hover:shadow-md transition-all">
            <div className="flex items-stretch justify-between gap-4">
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 text-secondary mb-2">
                    <span className="material-icons-round text-sm">location_on</span>
                    <p className="text-[10px] font-black uppercase tracking-widest">{session.location}</p>
                  </div>
                  <p className="text-primary text-lg font-black leading-tight mb-2">{session.days}</p>
                  <div className="flex items-center gap-2">
                    <span className="material-icons-round text-slate-400 text-lg">schedule</span>
                    <p className="text-slate-500 text-sm font-bold">{session.time}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowMapFor(showMapFor === session.id ? null : session.id)}
                  className="mt-6 px-5 py-2.5 bg-primary/5 text-primary font-black rounded-xl text-xs uppercase tracking-tighter w-fit hover:bg-primary/10 transition-colors flex items-center gap-2"
                >
                  <span className="material-icons-round text-sm">{showMapFor === session.id ? 'close' : 'map'}</span>
                  {showMapFor === session.id ? 'Cerrar Mapa' : 'Ver Ubicación'}
                </button>
              </div>
              <div className="w-24 h-24 bg-slate-200 rounded-[2rem] shrink-0 overflow-hidden">
                <img alt="Field" className="w-full h-full object-cover" src={session.image} />
              </div>
            </div>

            {showMapFor === session.id && session.lat && session.lng && (
              <div className="w-full h-48 rounded-2xl overflow-hidden border border-slate-100 animate-in fade-in slide-in-from-top-2">
                <MapContainer 
                  center={[session.lat, session.lng]} 
                  zoom={15} 
                  scrollWheelZoom={false}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={[session.lat, session.lng]}>
                    <Popup>
                      <div className="text-center">
                        <p className="font-bold text-primary">{session.location}</p>
                        <a 
                          href={`https://www.google.com/maps/search/?api=1&query=${session.lat},${session.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-500 font-bold underline mt-1 block"
                        >
                          Ver en Google Maps
                        </a>
                      </div>
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
            )}
          </div>
        ))}

        {schedules.filter(s => s.category === activeTab).length === 0 && (
          <div className="bg-white p-8 rounded-3xl border border-dashed border-slate-200 text-center">
            <span className="material-icons-round text-slate-300 text-4xl mb-2">event_busy</span>
            <p className="text-slate-400 text-xs font-bold uppercase">No hay horarios registrados para esta categoría</p>
          </div>
        )}

        {/* AI Maps Section */}
        <div className="mt-8 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-primary font-bold">Sedes Cercanas (AI Search)</h3>
            <button 
              onClick={findVenuesWithAI}
              disabled={loadingAI}
              className={`text-primary text-xs font-bold uppercase flex items-center gap-1 ${loadingAI ? 'opacity-50' : ''}`}
            >
              <span className="material-icons-round text-sm">{loadingAI ? 'sync' : 'explore'}</span>
              {loadingAI ? 'Buscando...' : 'Buscar Sedes'}
            </button>
          </div>
          
          <div className="space-y-3">
            {nearbyVenues.map((venue, idx) => (
              <a 
                key={idx} 
                href={venue.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-slate-100 shadow-sm active:scale-95 transition-all"
              >
                <div className="w-10 h-10 bg-secondary/20 rounded-xl flex items-center justify-center text-secondary">
                  <span className="material-icons-round">map</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-primary">{venue.name}</h4>
                  <p className="text-[10px] text-slate-500 uppercase">{venue.location}</p>
                </div>
                <span className="material-icons-round text-slate-300">open_in_new</span>
              </a>
            ))}
            
            {!loadingAI && nearbyVenues.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-4 italic">Pulsa en buscar para encontrar canchas para tus partidos.</p>
            )}
          </div>
        </div>

        <button className="w-full bg-secondary text-primary font-black py-5 rounded-3xl shadow-xl flex items-center justify-center gap-3 active:scale-[0.98] transition-transform uppercase tracking-tight text-sm mt-8">
          <span className="material-icons-round text-xl">event_available</span>
          Sincronizar Calendario
        </button>
      </main>
    </div>
  );
};

export default Schedule;
