import { getGeometry, LOGICAL_HEIGHT, LOGICAL_WIDTH } from "./geometry";
import { drawCadenillaFrames, drawNecklineBand } from "./frames";
import { drawSkirt } from "./patterns";
import { getPattern } from "../domain/catalog";
import { mix, withAlpha } from "../domain/colors";

function resolvePalette(design) {
    const pattern = getPattern(design.patternId);
    const palette = {
        fabric: design.fabric.hex,
        neckline: design.neckline.color.hex
    };

    pattern.slots.forEach(slot => {
        palette[slot.key] = design.threads[slot.key]?.hex || "#c2186b";
    });

    if (!palette.contrast) palette.contrast = palette.base;
    if (!palette.accent) palette.accent = palette.contrast;

    return palette;
}

function drawBackground(ctx, flat) {
    ctx.save();
    ctx.fillStyle = flat ? "#f1eee7" : "#f7efe0";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    if (!flat) {
        const gradient = ctx.createRadialGradient(
            LOGICAL_WIDTH * 0.5,
            LOGICAL_HEIGHT * 0.38,
            40,
            LOGICAL_WIDTH * 0.5,
            LOGICAL_HEIGHT * 0.5,
            LOGICAL_WIDTH * 0.72
        );
        gradient.addColorStop(0, "#fffdf7");
        gradient.addColorStop(1, "#e9ddc7");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

        ctx.globalAlpha = 0.055;
        ctx.strokeStyle = "#211b18";
        ctx.lineWidth = 1;
        for (let x = -LOGICAL_HEIGHT; x < LOGICAL_WIDTH + LOGICAL_HEIGHT; x += 34) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x + LOGICAL_HEIGHT, LOGICAL_HEIGHT);
            ctx.stroke();
        }
    }

    ctx.restore();
}

function drawFabric(ctx, design, geometry, palette, flat, transparent) {
    ctx.save();

    if (!flat && !transparent) {
        ctx.shadowColor = "rgba(33, 27, 24, .22)";
        ctx.shadowBlur = 25;
        ctx.shadowOffsetY = 16;
    }

    ctx.fillStyle = palette.fabric;
    ctx.fill(geometry.path);
    ctx.restore();

    if (flat) return;

    ctx.save();
    ctx.clip(geometry.path);

    const fabricGradient = ctx.createLinearGradient(120, 150, 760, 780);
    fabricGradient.addColorStop(0, "rgba(255,255,255,.17)");
    fabricGradient.addColorStop(0.45, "rgba(255,255,255,0)");
    fabricGradient.addColorStop(1, "rgba(0,0,0,.17)");
    ctx.fillStyle = fabricGradient;
    ctx.fillRect(80, 100, 740, 720);

    ctx.globalAlpha = 0.09;
    ctx.strokeStyle = mix(palette.fabric, "#ffffff", 0.45);
    ctx.lineWidth = 2;
    for (let y = 150; y < 800; y += 15) {
        ctx.beginPath();
        ctx.moveTo(130, y);
        ctx.quadraticCurveTo(450, y + 8, 770, y);
        ctx.stroke();
    }

    ctx.restore();
}

function drawOutline(ctx, geometry, palette, flat) {
    ctx.save();
    ctx.lineJoin = "round";

    ctx.strokeStyle = mix(palette.fabric, "#000000", flat ? 0.36 : 0.45);
    ctx.lineWidth = flat ? 5.5 : 7;
    ctx.stroke(geometry.path);

    ctx.strokeStyle = withAlpha(mix(palette.fabric, "#ffffff", 0.45), flat ? 0.32 : 0.45);
    ctx.lineWidth = 1.6;
    ctx.stroke(geometry.path);

    ctx.restore();
}

function drawClearGuide(ctx, geometry) {
    const clear = geometry.layout.clear;
    if (clear.w <= 0 || clear.h <= 0) return;

    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = "rgba(165, 43, 50, .65)";
    ctx.lineWidth = 2;
    ctx.strokeRect(clear.x, clear.y, clear.w, clear.h);

    ctx.setLineDash([]);
    ctx.font = "600 14px 'DM Sans', sans-serif";
    const label = "Área libre";
    const metrics = ctx.measureText(label);
    ctx.fillStyle = "rgba(255, 253, 247, .9)";
    ctx.fillRect(clear.x + 6, clear.y + 6, metrics.width + 12, 23);
    ctx.fillStyle = "#a52b32";
    ctx.textBaseline = "middle";
    ctx.fillText(label, clear.x + 12, clear.y + 18);
    ctx.restore();
}

export function renderComposition(ctx, design, options = {}) {
    const scale = options.scale || 1;
    const transparent = options.transparent === true;
    const flat = options.flat ?? design.texture !== true;
    const showGuides = options.showGuides === true;
    const geometry = getGeometry(design);
    const palette = resolvePalette(design);

    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    if (!transparent) {
        drawBackground(ctx, flat);
    }

    if (design.includeSkirt) {
        drawSkirt(ctx, geometry, palette, flat);
    }

    drawFabric(ctx, design, geometry, palette, flat, transparent);

    ctx.save();
    ctx.clip(geometry.path);
    drawCadenillaFrames(ctx, { design, geometry, palette, flat });
    ctx.restore();

    drawOutline(ctx, geometry, palette, flat);
    drawNecklineBand(ctx, geometry, palette, flat);

    if (showGuides) {
        drawClearGuide(ctx, geometry);
    }

    ctx.restore();
}

export { resolvePalette };
