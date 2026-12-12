import React from "react";
import { Eye } from "lucide-react";
import { getPattern } from "../domain/catalog";
import { designColorEntries } from "../domain/design";
import { formatHex } from "../domain/colors";

export default function MobilePaletteBar({ design }) {
    const entries = designColorEntries(design);
    const threadCount = getPattern(design.patternId).slots.length;

    return (
        <div
            className="sticky z-30 mb-3 flex items-center gap-2 rounded-xl border-2 border-ink bg-paper/95 px-2 py-1.5 shadow-[3px_3px_0_rgba(33,27,24,0.12)] backdrop-blur md:hidden"
            style={{ top: "env(safe-area-inset-top)" }}
        >
            <div className="flex -space-x-1">
                {entries.map(entry => (
                    <span
                        key={entry.key}
                        className="h-7 w-7 rounded-full border-2 border-paper shadow-[0_0_0_1px_rgba(33,27,24,0.25)]"
                        style={{ backgroundColor: entry.color.hex }}
                        title={`${entry.label}: ${entry.color.name} ${formatHex(entry.color.hex)}`}
                    />
                ))}
            </div>

            <div className="min-w-0">
                <p className="truncate text-[10px] font-bold text-ink">{design.fabric.name}</p>
                <p className="font-mono text-[9px] text-muted">
                    {formatHex(design.fabric.hex)} · {threadCount} hilos + cuello
                </p>
            </div>

            <button
                type="button"
                onClick={() => document.getElementById("vista-previa")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className="ml-auto inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-ink/25 bg-white px-2 text-[10px] font-bold text-ink transition hover:bg-cream"
            >
                <Eye size={13} />
                Ver vista
            </button>
        </div>
    );
}
