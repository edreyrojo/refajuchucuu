import React, { useEffect, useRef, useState } from "react";
import { Check, Clipboard, RotateCcw, Trash2 } from "lucide-react";

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 1100;

export default function PathTracer() {
    const [points, setPoints] = useState([]);
    const [imageSrc, setImageSrc] = useState(null);
    const [layerName, setLayerName] = useState("garmentPath");
    const [isClosed, setIsClosed] = useState(true);
    const [copied, setCopied] = useState(false);
    const canvasRef = useRef(null);

    const handleImageUpload = event => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => setImageSrc(reader.result);
        reader.readAsDataURL(file);
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        const drawPath = () => {
            if (points.length === 0) return;

            ctx.save();
            ctx.strokeStyle = "#e11d48";
            ctx.lineWidth = 3;
            ctx.lineJoin = "round";
            ctx.beginPath();
            points.forEach(([x, y], index) => {
                if (index === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            if (isClosed && points.length > 2) ctx.closePath();
            ctx.stroke();

            points.forEach(([x, y], index) => {
                ctx.fillStyle = index === 0 ? "#16a34a" : "#2563eb";
                ctx.beginPath();
                ctx.arc(x, y, 7, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 2;
                ctx.stroke();
            });
            ctx.restore();
        };

        if (imageSrc) {
            const image = new Image();
            image.onload = () => {
                ctx.save();
                ctx.globalAlpha = 0.5;
                ctx.drawImage(image, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
                ctx.restore();
                drawPath();
            };
            image.src = imageSrc;
        } else {
            drawPath();
        }
    }, [points, imageSrc, isClosed]);

    const handleCanvasPointerDown = event => {
        event.preventDefault();
        const canvas = canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const scaleX = CANVAS_WIDTH / rect.width;
        const scaleY = CANVAS_HEIGHT / rect.height;
        const x = Math.round((event.clientX - rect.left) * scaleX);
        const y = Math.round((event.clientY - rect.top) * scaleY);

        setPoints(previous => [...previous, [x, y]]);
    };

    const safeLayerName = layerName.replace(/[^a-zA-Z0-9_$]/g, "") || "garmentPath";

    const generateCode = () => {
        if (points.length === 0) {
            return "// Agrega puntos sobre el lienzo para generar la ruta.";
        }

        let code = `function ${safeLayerName}(context) {\n  const path = new Path2D();\n`;
        points.forEach(([x, y], index) => {
            code += index === 0 ? `  path.moveTo(${x}, ${y});\n` : `  path.lineTo(${x}, ${y});\n`;
        });
        if (isClosed) code += "  path.closePath();\n";
        code += "  return path;\n}";
        return code;
    };

    const copyCode = async () => {
        try {
            await navigator.clipboard.writeText(generateCode());
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(false);
        }
    };

    return (
        <div className="mx-auto my-4 max-w-4xl rounded-2xl border-2 border-ink bg-white p-4 shadow-[5px_5px_0_rgba(33,27,24,0.12)] sm:p-6">
            <h2 className="font-display text-xl font-bold text-ink">Trazador de capas</h2>
            <p className="mt-1 max-w-2xl text-[12px] leading-relaxed text-muted">
                Sube la foto de un huipil real y marca sus bordes para extraer la geometría.
                En móvil, toca el lienzo para colocar cada punto; en computadora también puedes usar clic.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-ink/15 bg-cream p-3">
                <label className="text-[11px] font-bold text-ink">
                    Foto de referencia
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="mt-1 block w-full max-w-[220px] text-[11px] font-normal text-muted file:mr-2 file:rounded-lg file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-[11px] file:font-bold file:text-paper"
                    />
                </label>

                <label className="text-[11px] font-bold text-ink">
                    Nombre de la capa
                    <input
                        type="text"
                        value={layerName}
                        onChange={event => setLayerName(event.target.value)}
                        placeholder="garmentPath"
                        className="mt-1 block min-h-9 w-[200px] rounded-lg border border-ink/25 bg-white px-2 text-[12px] font-normal text-ink outline-none focus:border-wine focus:ring-2 focus:ring-wine/20"
                    />
                </label>

                <button
                    type="button"
                    onClick={() => setPoints(previous => previous.slice(0, -1))}
                    disabled={points.length === 0}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-ink/25 bg-white px-3 text-[11px] font-bold text-ink transition hover:bg-cream disabled:opacity-50"
                >
                    <RotateCcw size={14} />
                    Deshacer
                </button>

                <button
                    type="button"
                    onClick={() => setPoints([])}
                    disabled={points.length === 0}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-wine/30 bg-wine/5 px-3 text-[11px] font-bold text-wine transition hover:bg-wine/10 disabled:opacity-50"
                >
                    <Trash2 size={14} />
                    Limpiar
                </button>

                <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-ink">
                    <input
                        type="checkbox"
                        checked={isClosed}
                        onChange={event => setIsClosed(event.target.checked)}
                    />
                    Cerrar el trazo
                </label>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border-2 border-dashed border-ink/30 bg-[#f8f6f1]">
                <canvas
                    ref={canvasRef}
                    width={CANVAS_WIDTH}
                    height={CANVAS_HEIGHT}
                    onPointerDown={handleCanvasPointerDown}
                    className="mx-auto block h-auto w-full max-w-[520px] cursor-crosshair touch-none"
                    role="img"
                    aria-label="Lienzo para trazar la silueta del huipil"
                />
            </div>

            <p className="mt-2 text-[10px] text-muted">
                {points.length} punto(s) marcados. El primer punto se muestra en verde.
            </p>

            <div className="mt-4">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                        Código generado
                    </span>
                    <button
                        type="button"
                        onClick={copyCode}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-lg text-[10px] font-bold text-teal transition hover:underline"
                    >
                        {copied ? <Check size={13} /> : <Clipboard size={13} />}
                        {copied ? "Copiado" : "Copiar código"}
                    </button>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-ink p-4 font-mono text-[11px] leading-relaxed text-gold">
                    {generateCode()}
                </pre>
            </div>
        </div>
    );
}
