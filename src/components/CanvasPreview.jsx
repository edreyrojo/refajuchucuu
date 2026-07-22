import React from 'react';

export default function CanvasPreview({ canvasRef }) {
    return (
        <section className="min-w-0">
            <div className="mb-2.5 flex items-end justify-between gap-4">
                <div>
                    <h2 className="font-['Fraunces',serif] font-bold text-base sm:text-lg">Vista Previa del Diseño</h2>
                    <p className="text-[11px] text-[#766a60] leading-tight mt-0.5">Listo para exportar y compartir por WhatsApp</p>
                </div>
                <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
                    <span className="inline-block h-2.5 w-2.5 rotate-45 bg-[#a52b32]"></span>
                    <span className="inline-block h-2.5 w-2.5 rotate-45 bg-[#d19a3e]"></span>
                    <span className="inline-block h-2.5 w-2.5 rotate-45 bg-[#1e6d68]"></span>
                </div>
            </div>

            <div className="border-2 border-[#211b18] shadow-[8px_8px_0_rgba(33,27,24,0.14)] rounded-[24px] p-3 sm:p-5 bg-white relative overflow-hidden">
                <div className="absolute inset-3 border border-[#211b18]/12 pointer-events-none rounded-xl"></div>
                <canvas
                    ref={canvasRef}
                    width="900"
                    height="1100"
                    className="w-full h-auto aspect-[9/11] block touch-manipulation"
                    role="img"
                    aria-label="Vista previa del huipil personalizado"
                ></canvas>
            </div>
        </section>
    );
}