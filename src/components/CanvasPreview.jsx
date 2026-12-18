import React, { useEffect, useRef, useState } from "react";
import { Eye, Palette, RotateCcw, Scan, ZoomIn, ZoomOut } from "lucide-react";
import { renderComposition } from "../render/composition";
import { getGeometry } from "../render/geometry";
import PaletteSummary from "./PaletteSummary";

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const CANVAS_WIDTH = 1800;
const CANVAS_HEIGHT = 2000;

function clampZoom(value) {
    return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
}

function clampPan(x, y, zoom, width, height) {
    return {
        x: Math.min(0, Math.max(width - width * zoom, x)),
        y: Math.min(0, Math.max(height - height * zoom, y))
    };
}

function inside(point, rect) {
    return point.x >= rect.x
        && point.x <= rect.x + rect.w
        && point.y >= rect.y
        && point.y <= rect.y + rect.h;
}

export default function CanvasPreview({ design, onToggleTexture, onSelectZone, onSelectColor, split = false }) {
    const canvasRef = useRef(null);
    const wrapperRef = useRef(null);
    const [showGuides, setShowGuides] = useState(false);
    const [view, setView] = useState({ zoom: 1, x: 0, y: 0 });
    const designRef = useRef(design);
    const viewRef = useRef(view);
    const pointersRef = useRef(new Map());
    const gestureRef = useRef(null);
    const movedRef = useRef(false);
    const pinchingRef = useRef(false);

    designRef.current = design;
    viewRef.current = view;

    const visualKey = JSON.stringify({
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

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        const current = designRef.current;
        renderComposition(ctx, current, {
            scale: 2,
            flat: current.texture !== true,
            showGuides
        });
    }, [visualKey, showGuides]);

    useEffect(() => {
        const wrapper = wrapperRef.current;
        if (!wrapper) return undefined;

        const handleWheel = event => {
            if (!(event.ctrlKey || event.metaKey)) return;
            event.preventDefault();

            const rect = wrapper.getBoundingClientRect();
            const px = event.clientX - rect.left;
            const py = event.clientY - rect.top;

            setView(previous => {
                const direction = event.deltaY < 0 ? 1 : -1;
                const nextZoom = clampZoom(previous.zoom + direction * 0.5);
                if (nextZoom === previous.zoom) return previous;

                const factor = nextZoom / previous.zoom;
                const pan = clampPan(
                    px - (px - previous.x) * factor,
                    py - (py - previous.y) * factor,
                    nextZoom,
                    rect.width,
                    rect.height
                );

                return { zoom: nextZoom, ...pan };
            });
        };

        wrapper.addEventListener("wheel", handleWheel, { passive: false });
        return () => wrapper.removeEventListener("wheel", handleWheel);
    }, []);

    const zoomAtCenter = direction => {
        const wrapper = wrapperRef.current;
        if (!wrapper) return;
        const rect = wrapper.getBoundingClientRect();
        const px = rect.width / 2;
        const py = rect.height / 2;

        setView(previous => {
            const nextZoom = clampZoom(previous.zoom + direction * 0.5);
            if (nextZoom === previous.zoom) return previous;
            const factor = nextZoom / previous.zoom;
            const pan = clampPan(
                px - (px - previous.x) * factor,
                py - (py - previous.y) * factor,
                nextZoom,
                rect.width,
                rect.height
            );
            return { zoom: nextZoom, ...pan };
        });
    };

    const resetView = () => setView({ zoom: 1, x: 0, y: 0 });

    const pointerPoint = event => {
        const rect = wrapperRef.current.getBoundingClientRect();
        return {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
            rect
        };
    };

    const startPinch = () => {
        const points = [...pointersRef.current.values()];
        if (points.length < 2) return;
        const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) || 1;
        const current = viewRef.current;

        gestureRef.current = {
            type: "pinch",
            initialDistance: distance,
            initialZoom: current.zoom,
            initialCenter: {
                x: (points[0].x + points[1].x) / 2,
                y: (points[0].y + points[1].y) / 2
            },
            initialViewX: current.x,
            initialViewY: current.y
        };
        pinchingRef.current = true;
    };

    const handlePointerDown = event => {
        event.preventDefault();
        const wrapper = wrapperRef.current;
        if (!wrapper) return;

        const point = pointerPoint(event);
        pointersRef.current.set(event.pointerId, point);
        try {
            wrapper.setPointerCapture(event.pointerId);
        } catch {
            // El navegador puede rechazar la captura si el puntero ya se liberó.
        }

        movedRef.current = false;

        if (pointersRef.current.size === 1) {
            const current = viewRef.current;
            gestureRef.current = {
                type: "pan",
                pointerId: event.pointerId,
                startX: point.x,
                startY: point.y,
                viewX: current.x,
                viewY: current.y
            };
        } else if (pointersRef.current.size === 2) {
            startPinch();
        }
    };

    const handlePointerMove = event => {
        if (!pointersRef.current.has(event.pointerId)) return;
        event.preventDefault();

        const point = pointerPoint(event);
        pointersRef.current.set(event.pointerId, point);
        const current = viewRef.current;
        const gesture = gestureRef.current;
        if (!gesture) return;

        if (gesture.type === "pan" && pointersRef.current.size === 1) {
            const dx = point.x - gesture.startX;
            const dy = point.y - gesture.startY;
            if (Math.abs(dx) + Math.abs(dy) > 5) movedRef.current = true;

            if (current.zoom > 1) {
                const pan = clampPan(
                    gesture.viewX + dx,
                    gesture.viewY + dy,
                    current.zoom,
                    point.rect.width,
                    point.rect.height
                );
                setView(previous => ({ ...previous, ...pan }));
            }
        } else if (gesture.type === "pinch" && pointersRef.current.size >= 2) {
            movedRef.current = true;
            const points = [...pointersRef.current.values()].slice(0, 2);
            const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) || 1;
            const center = {
                x: (points[0].x + points[1].x) / 2,
                y: (points[0].y + points[1].y) / 2
            };
            const nextZoom = clampZoom(gesture.initialZoom * (distance / gesture.initialDistance));
            const factor = nextZoom / gesture.initialZoom;
            const pan = clampPan(
                center.x - (gesture.initialCenter.x - gesture.initialViewX) * factor,
                center.y - (gesture.initialCenter.y - gesture.initialViewY) * factor,
                nextZoom,
                point.rect.width,
                point.rect.height
            );
            setView({ zoom: nextZoom, ...pan });
        }
    };

    const selectZone = event => {
        if (!onSelectZone) return;
        const wrapper = wrapperRef.current;
        if (!wrapper) return;

        const rect = wrapper.getBoundingClientRect();
        const current = viewRef.current;
        const cssX = (event.clientX - rect.left - current.x) / current.zoom;
        const cssY = (event.clientY - rect.top - current.y) / current.zoom;
        const logicalX = (cssX / rect.width) * 900;
        const logicalY = (cssY / rect.height) * 1000;

        if (logicalX < 0 || logicalX > 900 || logicalY < 0 || logicalY > 1000) return;

        const geometry = getGeometry(designRef.current);
        const opening = geometry.neckline.opening;
        const padding = 14;

        if (
            logicalX >= opening.x - padding
            && logicalX <= opening.x + opening.w + padding
            && logicalY >= opening.y - padding
            && logicalY <= opening.y + opening.h + padding
        ) {
            onSelectZone("forma");
            return;
        }

        const point = { x: logicalX, y: logicalY };
        const layout = geometry.layout;

        if (inside(point, geometry.body)) {
            if (inside(point, layout.panel)) {
                onSelectZone("golpes");
                return;
            }

            onSelectZone("tela");
        }
    };

    const finishPointer = event => {
        const wrapper = wrapperRef.current;
        const wasPinching = pinchingRef.current || pointersRef.current.size > 1;
        pointersRef.current.delete(event.pointerId);

        if (wrapper) {
            try {
                wrapper.releasePointerCapture(event.pointerId);
            } catch {
                // La captura pudo haberse liberado automáticamente.
            }
        }

        if (pointersRef.current.size === 0) {
            if (!movedRef.current && !wasPinching) selectZone(event);
            gestureRef.current = null;
            pinchingRef.current = false;
        } else if (pointersRef.current.size === 1) {
            const remaining = [...pointersRef.current.entries()][0];
            const current = viewRef.current;
            gestureRef.current = {
                type: "pan",
                pointerId: remaining[0],
                startX: remaining[1].x,
                startY: remaining[1].y,
                viewX: current.x,
                viewY: current.y
            };
            pinchingRef.current = false;
        }
    };

    const texture = design.texture === true;
    const garmentLabel = `Vista previa del huipil ${design.name}. Tela ${design.fabric.name}, ${design.fabric.hex}.`;
    const zoomPercent = Math.round(view.zoom * 100);

    return (
        <section
            id="vista-previa"
            className={split ? "flex h-full min-h-0 min-w-0 flex-col" : "min-w-0 scroll-mt-16"}
        >
            {!split && (
                <div className="mb-2.5 flex items-end justify-between gap-3">
                    <div>
                        <h2 className="font-display text-base font-bold text-ink sm:text-lg">Vista del diseño</h2>
                        <p className="mt-0.5 text-[11px] leading-tight text-muted">
                            Toca el cuello, la tela o un golpe para editar esa parte.
                        </p>
                    </div>
                </div>
            )}

            <div
                className={
                    split
                        ? "mobile-preview-stage relative flex h-full min-h-0 items-center justify-center overflow-hidden rounded-[20px] border-2 border-ink bg-white p-1.5 shadow-[4px_4px_0_rgba(33,27,24,0.12)]"
                        : "relative overflow-hidden rounded-[24px] border-2 border-ink bg-white p-2 shadow-[8px_8px_0_rgba(33,27,24,0.14)] sm:p-4"
                }
            >
                <div
                    className={
                        split
                            ? "pointer-events-none absolute inset-1.5 rounded-[15px] border border-ink/10"
                            : "pointer-events-none absolute inset-2 rounded-[18px] border border-ink/10 sm:inset-3"
                    }
                />

                <div
                    className={`absolute z-20 flex overflow-hidden rounded-full border border-ink/30 bg-paper/90 text-[10px] font-bold shadow-sm backdrop-blur ${
                        split ? "right-2 top-2" : "right-4 top-4 sm:right-6 sm:top-6"
                    }`}
                >
                    <button
                        type="button"
                        onClick={() => texture && onToggleTexture(false)}
                        aria-pressed={!texture}
                        aria-label="Color plano"
                        className={`inline-flex min-h-8 items-center gap-1 px-2.5 transition ${
                            !texture ? "bg-ink text-paper" : "text-ink hover:bg-cream"
                        }`}
                        title="Muestra los colores planos, sin sombras ni textura"
                    >
                        <Palette size={13} />
                        <span className={split ? "sr-only" : ""}>Color plano</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => !texture && onToggleTexture(true)}
                        aria-pressed={texture}
                        aria-label="Con textura"
                        className={`inline-flex min-h-8 items-center gap-1 px-2.5 transition ${
                            texture ? "bg-ink text-paper" : "text-ink hover:bg-cream"
                        }`}
                        title="Simula la caída de la tela y el brillo del hilo"
                    >
                        <Eye size={13} />
                        <span className={split ? "sr-only" : ""}>Con textura</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setShowGuides(value => !value)}
                        aria-pressed={showGuides}
                        aria-label="Área libre"
                        className={`inline-flex min-h-8 items-center gap-1 px-2.5 transition ${
                            showGuides ? "bg-wine text-paper" : "text-ink hover:bg-cream"
                        }`}
                        title="Muestra el rectángulo central libre de bordado"
                    >
                        <Scan size={13} />
                        <span className={split ? "sr-only" : ""}>Área libre</span>
                    </button>
                </div>

                <div
                    ref={wrapperRef}
                    className={
                        split
                            ? `mobile-preview-canvas relative touch-none overflow-hidden rounded-[14px] bg-[#f1eee7] ${
                                view.zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-default"
                            }`
                            : `relative aspect-[9/10] w-full touch-none overflow-hidden rounded-[16px] bg-[#f1eee7] ${
                                view.zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-default"
                            }`
                    }
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={finishPointer}
                    onPointerCancel={finishPointer}
                >
                    <canvas
                        ref={canvasRef}
                        width={CANVAS_WIDTH}
                        height={CANVAS_HEIGHT}
                        className="absolute inset-0 h-full w-full origin-top-left"
                        style={{
                            transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`
                        }}
                        role="img"
                        aria-label={garmentLabel}
                    />
                </div>

                <div
                    className={`absolute z-20 flex items-center gap-0.5 rounded-full border border-ink/30 bg-paper/95 px-1 py-0.5 text-[10px] font-bold shadow-sm backdrop-blur ${
                        split ? "bottom-2 right-2" : "bottom-4 right-4 sm:bottom-6 sm:right-6"
                    }`}
                >
                    <button
                        type="button"
                        onClick={() => zoomAtCenter(-1)}
                        disabled={view.zoom <= MIN_ZOOM}
                        className="grid h-7 w-7 place-items-center rounded-full text-ink transition hover:bg-cream disabled:opacity-35"
                        aria-label="Alejar la vista"
                    >
                        <ZoomOut size={13} />
                    </button>
                    <span className="min-w-9 text-center font-mono text-[9px]">{zoomPercent}%</span>
                    <button
                        type="button"
                        onClick={() => zoomAtCenter(1)}
                        disabled={view.zoom >= MAX_ZOOM}
                        className="grid h-7 w-7 place-items-center rounded-full text-ink transition hover:bg-cream disabled:opacity-35"
                        aria-label="Acercar la vista"
                    >
                        <ZoomIn size={13} />
                    </button>
                    {view.zoom > 1 && (
                        <button
                            type="button"
                            onClick={resetView}
                            className="grid h-7 w-7 place-items-center rounded-full border-l border-ink/15 text-ink transition hover:bg-cream"
                            aria-label="Restablecer el zoom"
                        >
                            <RotateCcw size={12} />
                        </button>
                    )}
                </div>
            </div>

            {!split && (
                <>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 px-1 text-[10px] text-muted">
                        <span>
                            {showGuides
                                ? "Área libre marcada; no se imprime en la ficha."
                                : texture
                                    ? "Textura simulada. Arrastra para mover y pellizca o usa los botones para acercar."
                                    : "Color plano. Arrastra para mover y pellizca o usa los botones para acercar."}
                        </span>
                        <span className="font-mono font-bold text-ink">{design.fabric.hex.toUpperCase()}</span>
                    </div>

                    <PaletteSummary design={design} onSelectColor={onSelectColor} />
                </>
            )}
        </section>
    );
}
