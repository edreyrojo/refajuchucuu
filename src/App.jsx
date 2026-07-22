import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import CanvasPreview from './components/CanvasPreview';
import ControlPanel from './components/ControlPanel';
import Footer from './components/Footer';
import PathTracer from './components/PathTracer'; // 1. Importar el componente
import { renderCanvas } from './utils/canvasRenderer';

export default function App() {
  const [template, setTemplate] = useState('classic');
  const [fabric, setFabric] = useState('#7d2029');
  const [embroidery, setEmbroidery] = useState('floral');
  const [primary, setPrimary] = useState('#f2b84b');
  const [secondary, setSecondary] = useState('#f4e7c8');
  const [success, setSuccess] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  
  // Estado para alternar entre la app normal y el trazador
  const [showTracer, setShowTracer] = useState(false);

  const canvasRef = useRef(null);
  const state = { template, fabric, embroidery, primary, secondary };

  useEffect(() => {
    if (!showTracer && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      renderCanvas(ctx, state, 1, false);
    }
  }, [template, fabric, embroidery, primary, secondary, showTracer]);

  const handleExport = () => {
    setIsExporting(true);
    setSuccess(false);

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = 1800;
    exportCanvas.height = 1800; 
    const exportContext = exportCanvas.getContext("2d");
    
    renderCanvas(exportContext, state, 2, true);

    exportCanvas.toBlob(blob => {
      if (!blob) {
        setIsExporting(false);
        return;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `huipil-refajuchucu-${template}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      setIsExporting(false);
      setSuccess(true);

      setTimeout(() => {
        setSuccess(false);
      }, 3500);
    }, "image/png");
  };

  return (
    <div className="min-h-screen relative isolation-auto overflow-x-hidden text-[#211b18]" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      
      {/* Patrón de fondo artesanal sutil */}
      <div className="fixed inset-0 pointer-events-none -z-10 opacity-13 bg-[linear-gradient(45deg,transparent_45%,#7c2d2d_45%,#7c2d2d_48%,transparent_48%),linear-gradient(-45deg,transparent_45%,#d19a3e_45%,#d19a3e_48%,transparent_48%)] bg-[length:38px_38px]"></div>

      {/* Franja superior decorativa */}
      <div className="h-2 bg-[repeating-linear-gradient(90deg,#211b18_0_18px,#a52b32_18px_36px,#d19a3e_36px_54px,#1e6d68_54px_72px)] w-full"></div>

      {/* Encabezado Principal */}
      <Header />

      {/* 🎛️ BOTÓN DE ACCESO AL MODO DISEÑADOR (PathTracer) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-4 flex justify-end">
        <button
          onClick={() => setShowTracer(!showTracer)}
          className="px-4 py-2 bg-[#211b18] text-amber-300 rounded-xl text-xs font-bold shadow-md hover:bg-black transition-all flex items-center gap-2"
        >
          {showTracer ? '🎨 Volver al Simulador de Huipiles' : '✏️ Abrir Trazador de Vectores (Modo Diseñador)'}
        </button>
      </div>

      {/* CONTENIDO CONDICIONAL */}
      {showTracer ? (
        // Si está activo el modo diseñador, mostramos el PathTracer
        <div className="px-4 sm:px-6 md:px-8 py-6">
          <PathTracer />
        </div>
      ) : (
        // Si no, mostramos la interfaz normal de tu mamá
        <main className="w-full px-4 sm:px-6 md:px-8 py-6 pb-16">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            <div className="w-full md:col-span-5 md:sticky md:top-6">
              <CanvasPreview canvasRef={canvasRef} />
            </div>

            <div className="w-full md:col-span-7">
              <ControlPanel 
                template={template} setTemplate={setTemplate}
                fabric={fabric} setFabric={setFabric}
                embroidery={embroidery} setEmbroidery={setEmbroidery}
                primary={primary} setPrimary={setPrimary}
                secondary={secondary} setSecondary={setSecondary}
                isExporting={isExporting}
                success={success}
                handleExport={handleExport}
              />
            </div>

          </div>
        </main>
      )}

      {/* Pie de página */}
      <Footer />

    </div>
  );
}