import React from 'react';
import { Sparkles } from 'lucide-react';

export default function Header() {
    return (
        <header className="w-full px-5 sm:px-8 pt-5 pb-3 max-w-6xl mx-auto">
            {/* Contenedor estilo tarjeta artesanal */}
            <div className="bg-white/80 backdrop-blur-md border-2 border-[#211b18] rounded-[24px] p-5 sm:p-7 shadow-[6px_6px_0_rgba(33,27,24,0.12)] relative overflow-hidden">
                
                {/* Elemento decorativo sutil en la esquina */}
                <div className="absolute -right-6 -top-6 w-28 h-28 bg-[#a52b32]/10 rounded-full pointer-events-none blur-xl"></div>

                <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
                    
                    {/* Título principal de la tienda mucho más grande */}
                    <div>
                        <span className="font-bold uppercase tracking-[0.25em] text-xs sm:text-sm text-[#a52b32] block mb-1">
                            Artesanía Textil del Istmo 🌸
                        </span>
                        <h1 className="font-['Fraunces',serif] text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#211b18]">
                            Refaju Chucuu
                        </h1>
                    </div>

                    {/* Insignia de Ubicación */}
                    <span className="inline-flex items-center gap-1.5 border border-[#211b18]/25 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold bg-white/90 shadow-xs text-[#211b18]">
                        <Sparkles size={16} className="text-[#d19a3e]" /> Oaxaca, México
                    </span>

                </div>

                {/* Subtítulo descriptivo y separador */}
                <div className="mt-4 pt-3.5 border-t border-dashed border-[#211b18]/20">
                    <p className="font-['Fraunces',serif] italic text-base sm:text-lg text-[#a52b32] font-semibold mb-1">
                        Generador de Huipiles Personalizados
                    </p>
                    <p className="text-xs sm:text-sm text-[#766a60] leading-relaxed">
                        Crea plantillas interactivas y evita confusiones de color con tus clientas y artesanas.
                    </p>
                </div>

            </div>
        </header>
    );
}