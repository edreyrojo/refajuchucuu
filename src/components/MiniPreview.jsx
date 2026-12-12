import React, { useEffect, useRef } from "react";
import { renderComposition } from "../render/composition";

const WIDTH = 480;
const HEIGHT = 320;

export default function MiniPreview({ design, className = "" }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        const source = document.createElement("canvas");
        source.width = 900;
        source.height = 1000;
        renderComposition(source.getContext("2d"), design, {
            scale: 1,
            flat: design.texture !== true
        });

        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = "#f1eee7";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        const scale = Math.min(WIDTH / 900, HEIGHT / 1000);
        const drawWidth = 900 * scale;
        const drawHeight = 1000 * scale;
        ctx.drawImage(source, (WIDTH - drawWidth) / 2, (HEIGHT - drawHeight) / 2, drawWidth, drawHeight);
    }, [design]);

    return (
        <canvas
            ref={canvasRef}
            width={WIDTH}
            height={HEIGHT}
            className={`block aspect-[3/2] w-full ${className}`}
            aria-hidden="true"
        />
    );
}
