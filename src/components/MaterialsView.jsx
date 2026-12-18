import React from "react";
import { AlertTriangle, Check, Info, Layers, Palette, Sparkles } from "lucide-react";
import { FABRIC_MATERIALS, HOUSE_PALETTES, THREAD_MATERIALS, getProportion } from "../domain/catalog";
import { formatHex, readableInk } from "../domain/colors";

function PaletteCard({ palette, onApply }) {
    const swatches = [palette.fabric, palette.threads.base, palette.threads.contrast, palette.threads.accent];
    const proportion = getProportion(palette.proportion);
    const frameNames = {
        borde: "borde calado",
        bordado: "borde interior bordado"
    };
    const customFrames = (palette.frames || []).filter(frame => frameNames[frame.type]);
    const frameSummary = palette.frames?.[0]?.type === "panel"
        ? "Panel diagonal"
        : customFrames.length === (palette.frames || []).length && customFrames.length > 0
            ? customFrames.map(frame => frameNames[frame.type]).join(" + ")
            : `${palette.frames?.length || 0} golpes`;

    return (
        <article className="rounded-[20px] border-2 border-ink bg-paper p-3 shadow-[5px_5px_0_rgba(33,27,24,0.1)]">
            <div className="flex h-16 overflow-hidden rounded-xl border border-ink/20">
                {swatches.map((color, index) => (
                    <span
                        key={`${palette.id}-${index}`}
                        className="flex flex-1 items-end justify-center pb-1"
                        style={{ backgroundColor: color.hex, color: readableInk(color.hex) }}
                        title={`${color.name} · ${formatHex(color.hex)}`}
                    >
                        <span className="font-mono text-[8px] font-bold">{formatHex(color.hex)}</span>
                    </span>
                ))}
            </div>

            <h3 className="mt-2 font-display text-base font-bold text-ink">{palette.name}</h3>
            <p className="text-[11px] leading-snug text-muted">{palette.subtitle}</p>

            <div className="mt-2 grid gap-0.5 text-[10px] text-muted">
                <span>Tela: {palette.fabric.name}</span>
                <span>Hilos: {palette.threads.base.name} · {palette.threads.contrast.name} · {palette.threads.accent.name}</span>
                <span>Bordado: {proportion.name} · {frameSummary}</span>
            </div>

            <button
                type="button"
                onClick={() => onApply(palette)}
                className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-ink bg-ink px-2 text-[10px] font-bold text-paper transition hover:bg-black"
            >
                <Palette size={13} />
                Aplicar al diseño actual
            </button>
        </article>
    );
}

export default function MaterialsView({ onApplyPalette }) {
    return (
        <div>
            <div className="mb-4">
                <h2 className="font-display text-2xl font-bold text-ink">Materiales y color</h2>
                <p className="mt-1 max-w-3xl text-[12px] leading-relaxed text-muted">
                    Este catálogo alimenta los selectores del diseño. La tela y el hilo se guardan por tipo, no por marca:
                    así puedes cambiar de proveedor sin romper los pedidos ya guardados.
                </p>
            </div>

            <section className="rounded-[22px] border-2 border-ink bg-white/85 p-4 shadow-[5px_5px_0_rgba(33,27,24,0.1)] sm:p-5">
                <div className="flex items-start gap-2">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold/20 text-[#7a5412]">
                        <Info size={16} />
                    </span>
                    <div>
                        <h3 className="font-display text-base font-bold text-ink">Cómo leer el color en esta app</h3>
                        <p className="mt-1 text-[11px] leading-relaxed text-muted">
                            El color se guarda como HEX sRGB de seis dígitos. Ese valor es el mismo que se imprime en la ficha
                            y el que debe compararse contra la carta física de tela e hilo.
                        </p>
                    </div>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <div className="rounded-xl border border-teal/25 bg-teal/10 p-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold text-teal">
                            <Check size={14} /> Modo color plano
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-ink/80">
                            En la vista previa puedes quitar sombras y textura. Así el área de tela y de hilo muestra el HEX
                            sin mezclas. La ficha siempre se genera en color plano.
                        </p>
                    </div>
                    <div className="rounded-xl border border-gold/50 bg-gold/15 p-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#7a5412]">
                            <AlertTriangle size={14} /> La pantalla no es la tela
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-ink/80">
                            El brillo, la calibración del teléfono y la luz del taller cambian la percepción. Usa la ficha
                            como referencia y confirma con una muestra física antes de bordar.
                        </p>
                    </div>
                    <div className="rounded-xl border border-ink/15 bg-paper p-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold text-ink">
                            <Sparkles size={14} className="text-wine" /> ΔE
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-ink/80">
                            Es una medida de distancia entre dos colores. En la app, un ΔE menor a 22 frente a la tela
                            enciende una advertencia: el hilo podría perderse o confundirse.
                        </p>
                    </div>
                    <div className="rounded-xl border border-ink/15 bg-paper p-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold text-ink">
                            <Layers size={14} className="text-teal" /> Materiales por tipo
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-ink/80">
                            Popelina, lino, manta o terciopelo; nylon, algodón perlé, seda o metálico. El pedido conserva
                            el tipo elegido aunque después cambie el proveedor.
                        </p>
                    </div>
                </div>
            </section>

            <section className="mt-6">
                <div className="mb-2 flex items-end justify-between gap-2">
                    <div>
                        <h3 className="font-display text-lg font-bold text-ink">Paletas de la casa</h3>
                        <p className="text-[11px] text-muted">Combinaciones probadas para empezar sin adivinar.</p>
                    </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {HOUSE_PALETTES.map(palette => (
                        <PaletteCard key={palette.id} palette={palette} onApply={onApplyPalette} />
                    ))}
                </div>
            </section>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
                <section className="rounded-[22px] border border-ink/20 bg-white/80 p-4">
                    <h3 className="font-display text-lg font-bold text-ink">Tipos de tela</h3>
                    <p className="mb-3 text-[11px] text-muted">La base cambia la caída, el brillo y el cuidado de la pieza.</p>
                    <div className="grid gap-2">
                        {FABRIC_MATERIALS.map(material => (
                            <article key={material.id} className="rounded-xl border border-ink/15 bg-paper p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <h4 className="text-[12px] font-bold text-ink">{material.name}</h4>
                                    <span className="h-3 w-3 shrink-0 rounded-full border border-ink/20 bg-cream" />
                                </div>
                                <p className="mt-1 text-[11px] leading-relaxed text-ink/80">{material.note}</p>
                                <p className="mt-1 text-[10px] leading-relaxed text-muted">Cuidado: {material.care}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="rounded-[22px] border border-ink/20 bg-white/80 p-4">
                    <h3 className="font-display text-lg font-bold text-ink">Tipos de hilo</h3>
                    <p className="mb-3 text-[11px] text-muted">El hilo define el brillo y el cuerpo de la cadenilla.</p>
                    <div className="grid gap-2">
                        {THREAD_MATERIALS.map(material => (
                            <article key={material.id} className="rounded-xl border border-ink/15 bg-paper p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <h4 className="text-[12px] font-bold text-ink">{material.name}</h4>
                                    <span className="h-3 w-3 shrink-0 rounded-full border border-ink/20 bg-gold" />
                                </div>
                                <p className="mt-1 text-[11px] leading-relaxed text-ink/80">{material.note}</p>
                                <p className="mt-1 text-[10px] leading-relaxed text-muted">Cuidado: {material.care}</p>
                            </article>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
