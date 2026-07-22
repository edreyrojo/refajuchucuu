import React from 'react';
import { Shirt, Square, Crown, Flower2, Gem, Waves, Download, Check } from 'lucide-react';

export default function ControlPanel({
    template, setTemplate,
    fabric, setFabric,
    embroidery, setEmbroidery,
    primary, setPrimary,
    secondary, setSecondary,
    isExporting, success, handleExport
}) {
    return (
        <aside className="border-2 border-[#211b18] shadow-[6px_6px_0_rgba(165,43,50,0.18)] bg-white/95 backdrop-blur rounded-[22px] lg:sticky lg:top-6">

            {/* 1. Selección de Modelo */}
            <div className="p-4 sm:p-5">
                <div className="mb-2.5 flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-[#211b18] text-[11px] font-bold text-white">1</span>
                    <h3 className="font-['Fraunces',serif] font-bold text-sm">Silueta de Huipil</h3>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    <button
                        type="button"
                        onClick={() => setTemplate('classic')}
                        aria-pressed={template === 'classic'}
                        className="min-h-[64px] border border-[#211b18]/45 rounded-xl p-2 bg-white/55 text-[#211b18] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-all hover:-translate-y-0.5 aria-pressed:bg-[#211b18] aria-pressed:text-white aria-pressed:shadow-[3px_3px_0px_#d19a3e]"
                    >
                        <Shirt size={18} />
                        <span>Clásico</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setTemplate('square')}
                        aria-pressed={template === 'square'}
                        className="min-h-[64px] border border-[#211b18]/45 rounded-xl p-2 bg-white/55 text-[#211b18] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-all hover:-translate-y-0.5 aria-pressed:bg-[#211b18] aria-pressed:text-white aria-pressed:shadow-[3px_3px_0px_#d19a3e]"
                    >
                        <Square size={18} />
                        <span>Cuadrado</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setTemplate('gala')}
                        aria-pressed={template === 'gala'}
                        className="min-h-[64px] border border-[#211b18]/45 rounded-xl p-2 bg-white/55 text-[#211b18] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-all hover:-translate-y-0.5 aria-pressed:bg-[#211b18] aria-pressed:text-white aria-pressed:shadow-[3px_3px_0px_#d19a3e]"
                    >
                        <Crown size={18} />
                        <span>Gala</span>
                    </button>
                </div>
            </div>

            {/* 2. Color Base de la Tela */}
            <div className="p-4 sm:p-5 border-t border-dashed border-[#211b18]/30">
                <div className="mb-2.5 flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-[#a52b32] text-[11px] font-bold text-white">2</span>
                    <h3 className="font-['Fraunces',serif] font-bold text-sm">Color Base de Tela</h3>
                </div>
                <div className="flex items-center justify-between gap-3 p-2.5 border border-[#211b18]/25 rounded-xl bg-white/50">
                    <span className="text-xs font-semibold">Tono Principal</span>
                    <input
                        type="color"
                        value={fabric}
                        onChange={(e) => setFabric(e.target.value)}
                        className="w-[48px] h-[34px] p-0.5 border-2 border-[#211b18] rounded-lg bg-white cursor-pointer"
                    />
                </div>
            </div>

            {/* 3. Patrón de Bordado */}
            <div className="p-4 sm:p-5 border-t border-dashed border-[#211b18]/30">
                <div className="mb-2.5 flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-[#d19a3e] text-[11px] font-bold text-[#211b18]">3</span>
                    <h3 className="font-['Fraunces',serif] font-bold text-sm">Patrón de Bordado</h3>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    <button
                        type="button"
                        onClick={() => setEmbroidery('floral')}
                        aria-pressed={embroidery === 'floral'}
                        className="min-h-[64px] border border-[#211b18]/45 rounded-xl p-2 bg-white/55 text-[#211b18] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-all hover:-translate-y-0.5 aria-pressed:bg-[#211b18] aria-pressed:text-white aria-pressed:shadow-[3px_3px_0px_#d19a3e]"
                    >
                        <Flower2 size={18} />
                        <span>Floral</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setEmbroidery('geometric')}
                        aria-pressed={embroidery === 'geometric'}
                        className="min-h-[64px] border border-[#211b18]/45 rounded-xl p-2 bg-white/55 text-[#211b18] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-all hover:-translate-y-0.5 aria-pressed:bg-[#211b18] aria-pressed:text-white aria-pressed:shadow-[3px_3px_0px_#d19a3e]"
                    >
                        <Gem size={18} />
                        <span>Geométrico</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setEmbroidery('waves')}
                        aria-pressed={embroidery === 'waves'}
                        className="min-h-[64px] border border-[#211b18]/45 rounded-xl p-2 bg-white/55 text-[#211b18] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-all hover:-translate-y-0.5 aria-pressed:bg-[#211b18] aria-pressed:text-white aria-pressed:shadow-[3px_3px_0px_#d19a3e]"
                    >
                        <Waves size={18} />
                        <span>Olas</span>
                    </button>
                </div>
            </div>

            {/* 4. Colores de Hilos */}
            <div className="p-4 sm:p-5 border-t border-dashed border-[#211b18]/30">
                <div className="mb-2.5 flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-[#1e6d68] text-[11px] font-bold text-white">4</span>
                    <h3 className="font-['Fraunces',serif] font-bold text-sm">Colores de Hilo</h3>
                </div>
                <div className="grid gap-2">
                    <div className="flex items-center justify-between gap-3 p-2.5 border border-[#211b18]/25 rounded-xl bg-white/50">
                        <span className="text-xs font-semibold">Hilo Principal</span>
                        <input
                            type="color"
                            value={primary}
                            onChange={(e) => setPrimary(e.target.value)}
                            className="w-[48px] h-[34px] p-0.5 border-2 border-[#211b18] rounded-lg bg-white cursor-pointer"
                        />
                    </div>
                    <div className="flex items-center justify-between gap-3 p-2.5 border border-[#211b18]/25 rounded-xl bg-white/50">
                        <span className="text-xs font-semibold">Hilo Secundario</span>
                        <input
                            type="color"
                            value={secondary}
                            onChange={(e) => setSecondary(e.target.value)}
                            className="w-[48px] h-[34px] p-0.5 border-2 border-[#211b18] rounded-lg bg-white cursor-pointer"
                        />
                    </div>
                </div>
            </div>

            {/* Botón de Exportar / Descargar */}
            <div className="p-4 sm:p-5 border-t border-dashed border-[#211b18]/30">
                <button
                    type="button"
                    onClick={handleExport}
                    disabled={isExporting}
                    className="w-full min-h-[50px] border-2 border-[#211b18] rounded-xl bg-[#211b18] text-[#fffaf0] shadow-[4px_4px_0_#211b18] flex items-center justify-center gap-2 font-bold text-xs sm:text-sm transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#211b18] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-70 disabled:cursor-wait"
                >
                    <Download size={18} />
                    <span>{isExporting ? 'Generando Imagen...' : 'Guardar Plantilla como Imagen'}</span>
                </button>

                {success && (
                    <div className="mt-2.5 border border-[#1e6d68] bg-[#1e6d68]/10 rounded-xl p-2.5 text-center text-xs font-semibold text-[#1e6d68] flex items-center justify-center gap-1.5" role="status">
                        <Check size={15} /> ¡Plantilla guardada con éxito en tu dispositivo!
                    </div>
                )}

                <p className="mt-2.5 text-center text-[11px] text-[#766a60] leading-relaxed">
                    Envía esta imagen a tus artesanas para asegurar los tonos exactos del bordado.
                </p>
            </div>

        </aside>
    );
}