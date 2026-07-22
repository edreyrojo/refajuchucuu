import React, { useState, useRef } from 'react';
import { Download, Sparkles, Palette, User, Scissors, FileText } from 'lucide-react';
import { toPng } from 'html-to-image';

export default function App() {
  const [clientName, setClientName] = useState('');
  const [artisanName, setArtisanName] = useState('');
  const [notes, setNotes] = useState('');
  
  // Colores personalizables del Huipil (Estilo Istmeño / Oaxaca)
  const [baseColor, setBaseColor] = useState('#8B0000'); // Rojo Hermoso / Vino tradicional
  const [embroideryColor, setEmbroideryColor] = useState('#FFD700'); // Hilo Dorado / Amarillo
  const [accentColor, setAccentColor] = useState('#00CED1'); // Turquesa / Flores contrastantes
  const [ribbonColor, setRibbonColor] = useState('#FF69B4'); // Ribete / Listón

  const previewRef = useRef(null);

  // Función para descargar la plantilla como imagen
  const handleDownloadImage = () => {
    if (previewRef.current) {
      toPng(previewRef.current, { cacheBust: true })
        .then((dataUrl) => {
          const link = document.createElement('a');
          link.download = `Huipil_${clientName || 'RefajuChucu'}.png`;
          link.href = dataUrl;
          link.click();
        })
        .catch((err) => {
          console.error('Error al generar la imagen', err);
        });
    }
  };

  return (
    <div className="min-h-screen bg-amber-50 text-stone-800 pb-12">
      {/* Encabezado */}
      <header className="bg-rose-900 text-amber-100 py-4 px-6 shadow-md text-center">
        <h1 className="text-2xl font-bold tracking-wider font-serif">Refaju Chucu</h1>
        <p className="text-xs text-amber-200 mt-1">Generador de Plantillas y Diseños de Huipiles</p>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-6">
        
        {/* Vista Previa Visual del Huipil (SVG Reactivo) */}
        <div 
          ref={previewRef} 
          className="bg-white p-6 rounded-2xl shadow-xl border-2 border-amber-200 flex flex-col items-center relative overflow-hidden"
        >
          <div className="absolute top-2 right-2 bg-rose-900 text-amber-100 text-[10pxpx] px-2 py-0.5 rounded-full uppercase tracking-wider">
            Diseño Artesanal
          </div>

          <div className="text-center mb-2">
            <h2 className="font-bold text-stone-700 text-lg">Plantilla de Pedido</h2>
            <p className="text-xs text-stone-500">Istmo de Tehuantepec, Oaxaca</p>
          </div>

          {/* SVG Interactivo del Huipil */}
          <div className="w-64 h-64 my-2 flex items-center justify-center">
            <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-md">
              {/* Cuerpo del Huipil (Base) */}
              <path 
                d="M 50,40 L 150,40 L 170,160 L 130,190 L 70,190 L 30,160 Z" 
                fill={baseColor} 
                stroke="#333" 
                strokeWidth="1.5" 
              />
              {/* Cuello */}
              <ellipse cx="100" cy="40" rx="18" ry="12" fill="#fff" stroke="#333" strokeWidth="1" />

              {/* Cenefa de Bordado Superior (Pecho) */}
              <path d="M 45,65 Q 100,85 155,65" fill="none" stroke={embroideryColor} strokeWidth="6" strokeLinecap="round" />
              <path d="M 50,75 Q 100,95 150,75" fill="none" stroke={accentColor} strokeWidth="4" />

              {/* Grecas o Flores Tradicionales Centrales */}
              <circle cx="80" cy="120" r="10" fill={accentColor} opacity="0.9" />
              <circle cx="100" cy="115" r="12" fill={embroideryColor} opacity="0.9" />
              <circle cx="120" cy="120" r="10" fill={accentColor} opacity="0.9" />
              <path d="M 70,140 Q 100,120 130,140" fill="none" stroke={embroideryColor} strokeWidth="5" />

              {/* Ribetes de las mangas y base */}
              <line x1="38" y1="95" x2="30" y2="160" stroke={ribbonColor} strokeWidth="4" />
              <line x1="162" y1="95" x2="170" y2="160" stroke={ribbonColor} strokeWidth="4" />
              <line x1="70" y1="190" x2="130" y2="190" stroke={ribbonColor} strokeWidth="5" />
            </svg>
          </div>

          {/* Datos impresos en la tarjeta */}
          <div className="w-full bg-amber-50/80 p-3 rounded-xl border border-amber-100 text-xs space-y-1 mt-2">
            <div className="flex justify-between">
              <span className="font-semibold text-stone-600">Clienta:</span>
              <span className="text-stone-800 font-medium">{clientName || 'Sin especificar'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-stone-600">Artesana:</span>
              <span className="text-stone-800 font-medium">{artisanName || 'Sin asignar'}</span>
            </div>
            {notes && (
              <div className="pt-1 border-t border-amber-200">
                <span className="font-semibold text-stone-600 block">Notas:</span>
                <p className="text-stone-700 italic">{notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Botón de Descarga */}
        <button
          onClick={handleDownloadImage}
          className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-medium py-3 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-95"
        >
          <Download size={20} />
          Guardar Plantilla como Imagen
        </button>

        {/* Panel de Controles y Personalización */}
        <div className="bg-white p-5 rounded-2xl shadow-md space-y-4 border border-stone-200">
          <h3 className="font-bold text-stone-700 flex items-center gap-2 border-b pb-2">
            <Palette size={18} className="text-rose-800" />
            Personalizar Colores y Detalles
          </h3>

          {/* Selectores de Color */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-medium text-stone-600 mb-1">Color Base Tela</label>
              <input 
                type="color" 
                value={baseColor} 
                onChange={(e) => setBaseColor(e.target.value)} 
                className="w-full h-10 rounded cursor-pointer border border-stone-300 p-1 bg-white"
              />
            </div>
            <div>
              <label className="block font-medium text-stone-600 mb-1">Hilo Principal</label>
              <input 
                type="color" 
                value={embroideryColor} 
                onChange={(e) => setEmbroideryColor(e.target.value)} 
                className="w-full h-10 rounded cursor-pointer border border-stone-300 p-1 bg-white"
              />
            </div>
            <div>
              <label className="block font-medium text-stone-600 mb-1">Color Detalles/Flores</label>
              <input 
                type="color" 
                value={accentColor} 
                onChange={(e) => setAccentColor(e.target.value)} 
                className="w-full h-10 rounded cursor-pointer border border-stone-300 p-1 bg-white"
              />
            </div>
            <div>
              <label className="block font-medium text-stone-600 mb-1">Ribete / Acabado</label>
              <input 
                type="color" 
                value={ribbonColor} 
                onChange={(e) => setRibbonColor(e.target.value)} 
                className="w-full h-10 rounded cursor-pointer border border-stone-300 p-1 bg-white"
              />
            </div>
          </div>

          {/* Campos de Texto */}
          <div className="space-y-3 pt-2">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1 flex items-center gap-1">
                <User size={14} /> Nombre de la Clienta
              </label>
              <input 
                type="text" 
                placeholder="Ej. Doña Lupita" 
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full p-2 text-sm border rounded-lg border-stone-300 focus:outline-none focus:ring-2 focus:ring-rose-800"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1 flex items-center gap-1">
                <Scissors size={14} /> Artesana Asignada
              </label>
              <input 
                type="text" 
                placeholder="Ej. Maestra Rosa" 
                value={artisanName}
                onChange={(e) => setArtisanName(e.target.value)}
                className="w-full p-2 text-sm border rounded-lg border-stone-300 focus:outline-none focus:ring-2 focus:ring-rose-800"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1 flex items-center gap-1">
                <FileText size={14} /> Observaciones del Pedido
              </label>
              <textarea 
                rows="2"
                placeholder="Ej. Combinación exacta acordada, cambiar tono de verde..." 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-2 text-sm border rounded-lg border-stone-300 focus:outline-none focus:ring-2 focus:ring-rose-800 resize-none"
              />
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}