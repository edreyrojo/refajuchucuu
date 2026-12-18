import React, { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, X } from "lucide-react";
import { getPattern } from "../domain/catalog";
import { designColorEntries } from "../domain/design";
import { formatHex } from "../domain/colors";
import { renderComposition } from "../render/composition";

function visualKeyFor(design) {
    return JSON.stringify({
        proportion: design.proportion,
        includeSkirt: design.includeSkirt,
        texture: design.texture,
        fabric: design.fabric.hex,
        threads: {
            base: design.threads.base.hex,
            contrast: design.threads.contrast.hex,
            accent: design.threads.accent.hex
        },
        neckline: {
            shape: design.neckline.shape,
            slit: design.neckline.slit,
            stitch: design.neckline.stitch,
            thickness: design.neckline.thickness,
            color: design.neckline.color.hex
        },
        frames: design.frames,
        layout: design.layout
    });
}

function LivePreviewCanvas({ design, scale, width, height, className = "" }) {
    const canvasRef = useRef(null);
    const designRef = useRef(design);
    const visualKey = visualKeyFor(design);

    designRef.current = design;

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;

        const frame = window.requestAnimationFrame(() => {
            const ctx = canvas.getContext("2d");
            const current = designRef.current;
            renderComposition(ctx, current, {
                scale,
                flat: current.texture !== true
            });
        });

        return () => window.cancelAnimationFrame(frame);
    }, [visualKey, scale]);

    return (
        <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className={className}
            aria-hidden="true"
        />
    );
}

function ExpandedPreview({ design, entries, onClose }) {
    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const handleKey = event => {
            if (event.key === "Escape") onClose();
        };

        window.addEventListener("keydown", handleKey);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKey);
        };
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/65 p-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] backdrop-blur-sm md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Vista ampliada del diseño"
            onClick={onClose}
        >
            <div
                className="w-full max-w-sm overflow-hidden rounded-[22px] border-2 border-ink bg-paper p-3 shadow-2xl"
                onClick={event => event.stopPropagation()}
            >
                <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-ink">
                            {design.name.trim() || "Huipil sin nombre"}
                        </p>
                        <p className="text-[10px] text-muted">
                            Vista en vivo · cierra para seguir ajustando
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-ink/25 bg-white text-ink transition hover:bg-cream"
                        aria-label="Cerrar vista ampliada"
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="aspect-[9/10] w-full overflow-hidden rounded-xl border border-ink/20 bg-[#f1eee7]">
                    <LivePreviewCanvas
                        design={design}
                        scale={0.6}
                        width={540}
                        height={600}
                        className="block h-full w-full"
                    />
                </div>

                <div className="mt-2 flex items-center gap-2">
                    <div className="flex min-w-0 flex-1 flex-wrap gap-1">
                        {entries.map(entry => (
                            <span
                                key={entry.key}
                                className="h-5 w-5 rounded-full border border-ink/25"
                                style={{ backgroundColor: entry.color.hex }}
                                title={`${entry.fullLabel}: ${entry.color.name} ${formatHex(entry.color.hex)}`}
                            />
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="min-h-10 shrink-0 rounded-lg border border-ink bg-ink px-3 text-[11px] font-bold text-paper"
                    >
                        Seguir ajustando
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function MobilePreviewDock({ design }) {
    const [expanded, setExpanded] = useState(false);
    const entries = designColorEntries(design);
    const threadCount = getPattern(design.patternId).slots.length;
    const openExpanded = useCallback(() => setExpanded(true), []);
    const closeExpanded = useCallback(() => setExpanded(false), []);

    return (
        <>
            <div
                className="fixed left-1/2 z-40 flex h-[var(--mobile-dock-height)] w-[min(calc(100%-1.5rem),30rem)] -translate-x-1/2 items-center gap-2.5 rounded-2xl border-2 border-ink bg-paper/95 px-2.5 shadow-[0_8px_24px_rgba(33,27,24,0.2)] backdrop-blur md:hidden"
                style={{ top: "calc(env(safe-area-inset-top) + 0.5rem)" }}
            >
                <button
                    type="button"
                    onClick={openExpanded}
                    className="aspect-[9/10] h-[4.25rem] shrink-0 overflow-hidden rounded-xl border border-ink/30 bg-[#f1eee7] transition active:scale-95"
                    aria-label="Ampliar vista del diseño"
                    title="Ampliar vista"
                >
                    <LivePreviewCanvas
                        design={design}
                        scale={0.2}
                        width={180}
                        height={200}
                        className="block h-full w-full"
                    />
                </button>

                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                        <div className="flex shrink-0 -space-x-1">
                            {entries.map(entry => (
                                <span
                                    key={entry.key}
                                    className="h-4 w-4 rounded-full border border-paper shadow-[0_0_0_1px_rgba(33,27,24,0.25)]"
                                    style={{ backgroundColor: entry.color.hex }}
                                    title={`${entry.fullLabel}: ${entry.color.name} ${formatHex(entry.color.hex)}`}
                                />
                            ))}
                        </div>
                        <p className="truncate text-[11px] font-bold text-ink">{design.fabric.name}</p>
                    </div>
                    <p className="mt-0.5 truncate font-mono text-[9px] text-muted">
                        {formatHex(design.fabric.hex)} · {threadCount} hilos + cuello
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openExpanded}
                    className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg border border-ink/25 bg-white px-2.5 text-[10px] font-bold text-ink transition hover:bg-cream"
                    aria-label="Ampliar vista del diseño"
                    title="Ampliar vista del diseño"
                >
                    <Maximize2 size={14} />
                    Ampliar
                </button>
            </div>

            {expanded && (
                <ExpandedPreview
                    design={design}
                    entries={entries}
                    onClose={closeExpanded}
                />
            )}
        </>
    );
}
