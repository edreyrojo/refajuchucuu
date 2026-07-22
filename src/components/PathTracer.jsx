import React, { useState, useRef, useEffect } from 'react';

export default function PathTracer({ onSavePath }) {
    const [points, setPoints] = useState([]);
    const [imageSrc, setImageSrc] = useState(null);
    const [layerName, setLayerName] = useState('garmentPath');
    const [isClosed, setIsClosed] = useState(true);
    const canvasRef = useRef(null);

    const CANVAS_WIDTH = 900;
    const CANVAS_HEIGHT = 1100;

    // Cargar imagen de referencia
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setImageSrc(url);
        }
    };

    // Renderizar la imagen y los puntos trazados
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // 1. Dibujar Imagen de Fondo
        if (imageSrc) {
            const img = new Image();
            img.src = imageSrc;
            img.onload = () => {
                ctx.globalAlpha = 0.5; // Transparencia para ver el trazado sobre la foto
                ctx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
                ctx.globalAlpha = 1.0;
                drawPath(ctx);
            };
        } else {
            drawPath(ctx);
        }
    }, [points, imageSrc, isClosed]);

    const drawPath = (ctx) => {
        if (points.length === 0) return;

        // Dibujar líneas del vector
        ctx.strokeStyle = '#e11d48'; // Rojo brillante
        ctx.lineWidth = 3;
        ctx.beginPath();
        points.forEach(([x, y], i) => {
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        if (isClosed && points.length > 2) ctx.closePath();
        ctx.stroke();

        // Dibujar nodos (puntos clicados)
        points.forEach(([x, y], i) => {
            ctx.fillStyle = i === 0 ? '#16a34a' : '#2563eb'; // Verde el primero, azul los demás
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
        });
    };

    // Registrar clic y obtener coordenadas exactas escaladas
    const handleCanvasClick = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const scaleX = CANVAS_WIDTH / rect.width;
        const scaleY = CANVAS_HEIGHT / rect.height;

        const x = Math.round((e.clientX - rect.left) * scaleX);
        const y = Math.round((e.clientY - rect.top) * scaleY);

        setPoints([...points, [x, y]]);
    };

    const handleUndo = () => setPoints(points.slice(0, -1));
    const handleClear = () => setPoints([]);

    // Generar código JavaScript para copiar y pegar
    const generateCode = () => {
        if (points.length === 0) return '// Haz clics sobre el lienzo para generar puntos';

        let code = `function ${layerName}(context) {\n  const path = new Path2D();\n`;
        points.forEach(([x, y], i) => {
            if (i === 0) code += `  path.moveTo(${x}, ${y});\n`;
            else code += `  path.lineTo(${x}, ${y});\n`;
        });
        if (isClosed) code += `  path.closePath();\n`;
        code += `  return path;\n}`;
        return code;
    };

    return (
        <div className="bg-white p-6 rounded-2xl border-2 border-[#211b18] shadow-lg max-w-4xl mx-auto my-6">
            <h2 className="font-bold text-xl mb-2 text-[#211b18]">✏️ Trazador de Capas (Modo Diseñador)</h2>
            <p className="text-sm text-gray-600 mb-4">
                Sube la foto de un huipil real y da clics sobre sus bordes o bordados para extraer el código geométrico exacto.
            </p>

            {/* Controles de Capa e Imagen */}
            <div className="flex flex-wrap gap-4 mb-4 items-center bg-[#f4ead7] p-3 rounded-xl">
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="text-xs text-gray-700 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-[#211b18] file:text-white file:text-xs"
                />

                <input
                    type="text"
                    value={layerName}
                    onChange={(e) => setLayerName(e.target.value)}
                    placeholder="Nombre de la capa (ej. garmentPath)"
                    className="px-3 py-1 text-xs border rounded-lg bg-white"
                />

                <button onClick={handleUndo} className="px-3 py-1 bg-amber-600 text-white text-xs rounded-lg font-medium hover:bg-amber-700">
                    ↩️ Deshacer Último Punto
                </button>

                <button onClick={handleClear} className="px-3 py-1 bg-rose-600 text-white text-xs rounded-lg font-medium hover:bg-rose-700">
                    🗑️ Limpiar
                </button>

                <label className="text-xs flex items-center gap-1 cursor-pointer font-medium">
                    <input
                        type="checkbox"
                        checked={isClosed}
                        onChange={(e) => setIsClosed(e.target.checked)}
                    />
                    Cerrar Trazado (closePath)
                </label>
            </div>

            {/* Lienzo Interactivo */}
            <div className="relative border-2 border-dashed border-gray-400 rounded-xl overflow-hidden bg-gray-50 flex justify-center">
                <canvas
                    ref={canvasRef}
                    width={CANVAS_WIDTH}
                    height={CANVAS_HEIGHT}
                    onClick={handleCanvasClick}
                    className="w-full max-w-[450px] h-auto cursor-crosshair touch-none"
                />
            </div>

            {/* Código Generado Automáticamente */}
            <div className="mt-4">
                <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-600">Código JavaScript Generado:</span>
                    <button
                        onClick={() => navigator.clipboard.writeText(generateCode())}
                        className="text-xs text-emerald-700 font-bold hover:underline"
                    >
                        📋 Copiar Código al Portapapeles
                    </button>
                </div>
                <pre className="bg-[#211b18] text-amber-300 p-4 rounded-xl text-xs overflow-x-auto font-mono">
                    {generateCode()}
                </pre>
            </div>
        </div>
    );
}