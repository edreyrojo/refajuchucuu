import React from "react";
import { ChevronRight } from "lucide-react";
import { getPattern, getProportion, getNecklineShape } from "../domain/catalog";
import { designColorEntries, frameCountLabel, statusLabel } from "../domain/design";
import { formatHex } from "../domain/colors";

export default function PaletteSummary({ design, onSelectColor }) {
    const entries = designColorEntries(design);
    const pattern = getPattern(design.patternId);
    const proportion = getProportion(design.proportion);
    const neckline = getNecklineShape(design.neckline.shape);

    return (
        <section className="mt-4 rounded-[22px] border-2 border-ink bg-paper p-3 shadow-[5px_5px_0_rgba(33,27,24,0.1)] sm:p-4">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-1">
                <h3 className="font-display text-sm font-bold text-ink">Paleta exacta</h3>
                <p className="text-[10px] text-muted">Toca un color para editarlo</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
                {entries.map(entry => (
                    <button
                        key={entry.key}
                        type="button"
                        onClick={() => onSelectColor?.(entry.key)}
                        className="flex min-w-0 items-center gap-2 rounded-xl border border-ink/15 bg-white/70 p-2 text-left transition hover:border-wine/45 hover:bg-white focus-visible:border-wine"
                        title={`Editar color de ${entry.fullLabel}`}
                        aria-label={`Editar color de ${entry.fullLabel}`}
                    >
                        <span
                            className="h-9 w-9 shrink-0 rounded-lg border border-ink/30"
                            style={{ backgroundColor: entry.color.hex }}
                            aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                            <span className="block text-[9px] font-bold uppercase tracking-wide text-muted">{entry.label}</span>
                            <span className="block truncate text-[11px] font-semibold text-ink" title={entry.color.name}>
                                {entry.color.name}
                            </span>
                            <span className="block font-mono text-[10px] font-bold text-wine">{formatHex(entry.color.hex)}</span>
                        </span>
                        <ChevronRight size={13} className="shrink-0 text-muted" />
                    </button>
                ))}
            </div>

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 border-t border-dashed border-ink/15 pt-2 text-[10px] text-muted">
                <span><strong className="text-ink">Patrón:</strong> {pattern.name}</span>
                <span><strong className="text-ink">Proporción:</strong> {proportion.name}</span>
                {design.patternId === "cadenilla" && (
                    <span><strong className="text-ink">Golpes:</strong> {frameCountLabel(design.frames.length)}</span>
                )}
                <span><strong className="text-ink">Cuello:</strong> {neckline.name}{design.neckline.slit ? " + abertura" : ""}</span>
                <span><strong className="text-ink">Falda:</strong> {design.includeSkirt ? "Coordinada" : "No incluida"}</span>
                <span><strong className="text-ink">Estado:</strong> {statusLabel(design.order.status)}</span>
            </div>
        </section>
    );
}
