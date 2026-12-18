import { mix, withAlpha } from "../domain/colors";
import {
    cross,
    diamond,
    drawStitchPath,
    insetRect,
    rectPoints
} from "./stitches";

function edgeWidthFor(thickness) {
    return Math.max(2.2, Math.min(7, thickness * 0.18));
}

// Que el borde de cada golpe (incluido el zigzag y el brillo de la cadenilla)
// quede dentro de su banda. Así la separación entre golpes es tela limpia y
// no se cierra visualmente por los trazos de los golpes vecinos.
function edgeSpreadFor(width, stitch, detailed) {
    if (stitch === "zigzag") {
        return Math.max(3, width * 1.1) + width / 2 + 0.6;
    }

    if (stitch === "recto") {
        return width / 2 + 0.6;
    }

    return width / 2 + (detailed ? 1.2 : 0.6);
}

function openBandPath(rect, thickness, topY) {
    const { x, y, w, h } = rect;
    const t = Math.min(thickness, w / 2, h / 2);
    const bottom = y + h;
    const top = Math.min(topY, y);
    const path = new Path2D();

    path.moveTo(x, top);
    path.lineTo(x, bottom);
    path.lineTo(x + w, bottom);
    path.lineTo(x + w, top);
    path.lineTo(x + w - t, top);
    path.lineTo(x + w - t, bottom - t);
    path.lineTo(x + t, bottom - t);
    path.lineTo(x + t, top);
    path.closePath();

    return path;
}

function uLinePoints(rect, offset, topY) {
    const { x, y, w, h } = rect;
    const o = Math.min(offset, w / 2, h / 2);
    const bottom = y + h;

    return [
        [x + o, Math.min(topY, y)],
        [x + o, bottom - o],
        [x + w - o, bottom - o],
        [x + w - o, Math.min(topY, y)]
    ];
}

function drawBandEdges(ctx, frame, colors, detailed, topY) {
    const { outer, inner } = frame;
    const { outline } = colors;
    const thickness = frame.def.thickness;
    const stitch = frame.def.stitch;
    const open = frame.def.topMode === "open";
    const outerWidth = edgeWidthFor(thickness);
    const innerWidth = Math.max(1.8, outerWidth * 0.7);
    const safeThickness = Math.min(thickness, outer.w / 2, outer.h / 2);
    const outerOffset = Math.min(
        safeThickness / 2,
        edgeSpreadFor(outerWidth, stitch, detailed)
    );
    const innerOffset = safeThickness - Math.min(
        safeThickness / 2,
        edgeSpreadFor(innerWidth, stitch, detailed)
    );

    if (open) {
        drawStitchPath(
            ctx,
            uLinePoints(outer, outerOffset, topY),
            outline,
            outerWidth,
            stitch,
            false,
            detailed
        );
        drawStitchPath(
            ctx,
            uLinePoints(outer, innerOffset, topY),
            outline,
            innerWidth,
            stitch,
            false,
            detailed
        );
    } else {
        drawStitchPath(
            ctx,
            rectPoints(insetRect(outer, outerOffset)),
            outline,
            outerWidth,
            stitch,
            true,
            detailed
        );
        drawStitchPath(
            ctx,
            rectPoints(insetRect(inner, -Math.max(0, safeThickness - innerOffset))),
            outline,
            innerWidth,
            stitch,
            true,
            detailed
        );
    }
}

function drawDiagonalBand(ctx, frame, colors, detailed, topY) {
    const { outer, inner } = frame;
    const { outline, fill, accent } = colors;
    const thickness = frame.def.thickness;
    const open = frame.def.topMode === "open";

    if (outer.w <= 0 || outer.h <= 0 || inner.w <= 0 || inner.h <= 0) return;

    const band = open
        ? openBandPath(outer, thickness, topY)
        : (() => {
            const path = new Path2D();
            path.rect(outer.x, outer.y, outer.w, outer.h);
            path.rect(inner.x, inner.y, inner.w, inner.h);
            return path;
        })();
    const lattice = open
        ? { ...outer, y: Math.min(topY, outer.y), h: outer.y + outer.h - Math.min(topY, outer.y) }
        : outer;

    ctx.save();
    if (open) ctx.clip(band);
    else ctx.clip(band, "evenodd");
    ctx.fillStyle = withAlpha(fill, 0.1);
    ctx.fillRect(lattice.x, lattice.y, lattice.w, lattice.h);

    const spacing = Math.max(8, thickness * 0.3);
    const lineWidth = Math.max(1.6, Math.min(3.2, thickness * 0.075));

    ctx.save();
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";

    ctx.strokeStyle = outline;
    for (let start = lattice.x - lattice.h; start <= lattice.x + lattice.w + lattice.h; start += spacing) {
        ctx.beginPath();
        ctx.moveTo(start, lattice.y);
        ctx.lineTo(start + lattice.h, lattice.y + lattice.h);
        ctx.stroke();
    }

    ctx.strokeStyle = fill;
    for (let start = lattice.x - lattice.h; start <= lattice.x + lattice.w + lattice.h; start += spacing) {
        ctx.beginPath();
        ctx.moveTo(start + lattice.h, lattice.y);
        ctx.lineTo(start, lattice.y + lattice.h);
        ctx.stroke();
    }

    const accentStep = spacing * 1.7;
    ctx.fillStyle = accent;
    for (let x = lattice.x + spacing * 0.5; x <= lattice.x + lattice.w; x += accentStep) {
        for (let y = lattice.y + spacing * 0.5; y <= lattice.y + lattice.h; y += accentStep) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(Math.PI / 4);
            const size = Math.max(1.6, spacing * 0.12);
            ctx.fillRect(-size / 2, -size / 2, size, size);
            ctx.restore();
        }
    }
    ctx.restore();
    ctx.restore();

    drawBandEdges(ctx, frame, colors, detailed, topY);
}

function drawConcentricBand(ctx, frame, colors, detailed, topY) {
    const { outer, inner } = frame;
    const { outline, fill } = colors;
    const thickness = frame.def.thickness;
    const stitch = frame.def.stitch;
    const open = frame.def.topMode === "open";

    if (outer.w <= 0 || outer.h <= 0 || inner.w <= 0 || inner.h <= 0) return;

    const band = open
        ? openBandPath(outer, thickness, topY)
        : (() => {
            const path = new Path2D();
            path.rect(outer.x, outer.y, outer.w, outer.h);
            path.rect(inner.x, inner.y, inner.w, inner.h);
            return path;
        })();
    const fillTop = open ? Math.min(topY, outer.y) : outer.y;

    ctx.save();
    if (open) ctx.clip(band);
    else ctx.clip(band, "evenodd");
    ctx.fillStyle = withAlpha(fill, 0.09);
    ctx.fillRect(outer.x, fillTop, outer.w, outer.y + outer.h - fillTop);

    const lineCount = Math.max(1, Math.round(thickness / 9));
    const lineWidth = Math.max(1.7, Math.min(5, thickness * 0.14));

    for (let index = 0; index < lineCount; index += 1) {
        const offset = ((index + 0.5) / lineCount) * thickness;
        const points = open
            ? uLinePoints(outer, offset, topY)
            : rectPoints(insetRect(outer, offset));
        drawStitchPath(
            ctx,
            points,
            index % 2 === 0 ? outline : fill,
            lineWidth,
            stitch,
            !open,
            detailed
        );
    }

    ctx.restore();

    drawBandEdges(ctx, frame, colors, detailed, topY);
}

const TAU = Math.PI * 2;

function clipToBand(ctx, frame, topY) {
    const { outer, inner } = frame;
    const thickness = frame.def.thickness;
    const open = frame.def.topMode === "open";

    if (open) {
        const bandTop = Math.min(topY, outer.y);
        ctx.clip(openBandPath(outer, thickness, topY));
        return bandTop;
    }

    const path = new Path2D();
    path.rect(outer.x, outer.y, outer.w, outer.h);
    path.rect(inner.x, inner.y, inner.w, inner.h);
    ctx.clip(path, "evenodd");
    return outer.y;
}

function drawOuterBorderBand(ctx, frame, colors, detailed, topY) {
    const { outer, inner } = frame;
    const { fill, accent } = colors;
    const thickness = frame.def.thickness;
    const open = frame.def.topMode === "open";

    if (outer.w <= 0 || outer.h <= 0 || inner.w <= 0 || inner.h <= 0) return;

    ctx.save();
    const bandTop = clipToBand(ctx, frame, topY);
    const lattice = open
        ? { ...outer, y: bandTop, h: outer.y + outer.h - bandTop }
        : outer;

    ctx.fillStyle = withAlpha(fill, 0.1);
    ctx.fillRect(lattice.x, lattice.y, lattice.w, lattice.h);

    const spacing = Math.max(10, thickness * 0.36);
    const lineWidth = Math.max(2.1, Math.min(6.2, thickness * 0.13));
    const start = lattice.x - lattice.h;
    const end = lattice.x + lattice.w + lattice.h;

    const strokeLattice = (color, width, dashed = false) => {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        if (dashed) {
            ctx.setLineDash([Math.max(2.2, lineWidth * 0.55), Math.max(3, lineWidth * 0.95)]);
        }
        for (let x = start; x <= end; x += spacing) {
            ctx.beginPath();
            ctx.moveTo(x, lattice.y);
            ctx.lineTo(x + lattice.h, lattice.y + lattice.h);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(x + lattice.h, lattice.y);
            ctx.lineTo(x, lattice.y + lattice.h);
            ctx.stroke();
        }
        ctx.restore();
    };

    strokeLattice(mix(fill, "#000000", 0.34), lineWidth + 2.4);
    strokeLattice(fill, lineWidth);
    if (detailed) {
        strokeLattice(mix(fill, "#ffffff", 0.34), Math.max(1, lineWidth * 0.36), true);
    }

    const knotSize = Math.max(1.5, lineWidth * 0.42);
    const gridX = lattice.x - lattice.h / 2;
    const gridY = lattice.y + lattice.h / 2;
    const bottom = outer.y + outer.h;
    const right = outer.x + outer.w;

    const insideBand = (px, py) => {
        if (px < outer.x || px > right || py < bandTop || py > bottom) return false;
        if (!open) {
            return !(px > inner.x && px < inner.x + inner.w && py > inner.y && py < inner.y + inner.h);
        }
        return !(px > inner.x && px < inner.x + inner.w && py > bandTop && py < bottom - thickness);
    };

    ctx.fillStyle = accent;
    for (let gy = Math.floor((bandTop - gridY) / spacing) - 1; gy <= Math.ceil((bottom - gridY) / spacing) + 1; gy += 1) {
        for (let gx = Math.floor((outer.x - gridX) / spacing) - 1; gx <= Math.ceil((right - gridX) / spacing) + 1; gx += 1) {
            const px = gridX + gx * spacing;
            const py = gridY + gy * spacing;
            if (!insideBand(px, py)) continue;

            ctx.beginPath();
            ctx.moveTo(px, py - knotSize);
            ctx.lineTo(px + knotSize, py);
            ctx.lineTo(px, py + knotSize);
            ctx.lineTo(px - knotSize, py);
            ctx.closePath();
            ctx.fill();
        }
    }

    ctx.restore();
    drawBandEdges(ctx, frame, colors, detailed, topY);
}

function distributeCenters(start, length, spacing) {
    if (length <= 0) return [];

    const count = Math.max(1, Math.floor(length / spacing));
    const step = length / count;
    const centers = [];

    for (let index = 0; index < count; index += 1) {
        centers.push(start + step * (index + 0.5));
    }

    return centers;
}

function drawRhombusPath(ctx, cx, cy, radius) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx + radius, cy);
    ctx.lineTo(cx, cy + radius);
    ctx.lineTo(cx - radius, cy);
    ctx.closePath();
}

function drawEmbroideredMotif(ctx, cx, cy, radius, colors, corner = false) {
    const { outline, fill, accent } = colors;

    ctx.save();

    drawRhombusPath(ctx, cx, cy, radius);
    ctx.fillStyle = outline;
    ctx.fill();

    drawRhombusPath(ctx, cx, cy, radius * 0.62);
    ctx.strokeStyle = fill;
    ctx.lineWidth = Math.max(1.1, radius * 0.18);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1.1, radius * 0.22), 0, TAU);
    ctx.fillStyle = accent;
    ctx.fill();

    if (corner) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(1, radius * 0.14);
        const distance = radius * 0.86;
        ctx.beginPath();
        ctx.moveTo(cx - distance, cy);
        ctx.lineTo(cx - distance * 0.55, cy);
        ctx.moveTo(cx + distance, cy);
        ctx.lineTo(cx + distance * 0.55, cy);
        ctx.moveTo(cx, cy - distance);
        ctx.lineTo(cx, cy - distance * 0.55);
        ctx.moveTo(cx, cy + distance);
        ctx.lineTo(cx, cy + distance * 0.55);
        ctx.stroke();
    }

    ctx.restore();
}

function drawMotifDot(ctx, cx, cy, radius, color) {
    ctx.save();
    drawRhombusPath(ctx, cx, cy, radius);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
}

function drawEmbroideredBand(ctx, frame, colors, detailed, topY) {
    const { outer, inner } = frame;
    const { fill, accent } = colors;
    const thickness = frame.def.thickness;
    const open = frame.def.topMode === "open";

    if (outer.w <= 0 || outer.h <= 0 || inner.w <= 0 || inner.h <= 0) return;

    ctx.save();
    const bandTop = clipToBand(ctx, frame, topY);
    const bottom = outer.y + outer.h;
    const right = outer.x + outer.w;

    ctx.fillStyle = fill;
    ctx.fillRect(outer.x, bandTop, outer.w, bottom - bandTop);

    if (detailed) {
        const hatchStep = Math.max(6, thickness * 0.3);
        ctx.save();
        ctx.lineWidth = Math.max(0.8, thickness * 0.04);
        ctx.strokeStyle = mix(fill, "#ffffff", 0.22);
        for (let x = outer.x - outer.h; x <= right + outer.h; x += hatchStep) {
            ctx.beginPath();
            ctx.moveTo(x, bandTop);
            ctx.lineTo(x + (bottom - bandTop), bottom);
            ctx.stroke();
        }
        ctx.strokeStyle = mix(fill, "#000000", 0.16);
        for (let x = outer.x - outer.h; x <= right + outer.h; x += hatchStep) {
            ctx.beginPath();
            ctx.moveTo(x + (bottom - bandTop), bandTop);
            ctx.lineTo(x, bottom);
            ctx.stroke();
        }
        ctx.restore();
    }

    const spacing = Math.max(14, thickness * 1.04);
    const motifRadius = Math.max(4.2, Math.min(thickness * 0.34, spacing * 0.34));
    const t = Math.min(thickness, outer.w / 2, outer.h / 2);

    const drawHorizontalSide = (y, xs) => {
        xs.forEach((x, index) => {
            drawEmbroideredMotif(ctx, x, y, motifRadius, colors);
            if (index < xs.length - 1) {
                drawMotifDot(ctx, (x + xs[index + 1]) / 2, y, motifRadius * 0.22, accent);
            }
        });
    };

    const drawVerticalSide = (x, ys) => {
        ys.forEach((y, index) => {
            drawEmbroideredMotif(ctx, x, y, motifRadius, colors);
            if (index < ys.length - 1) {
                drawMotifDot(ctx, x, (y + ys[index + 1]) / 2, motifRadius * 0.22, accent);
            }
        });
    };

    const horizontalStart = outer.x + t;
    const horizontalLength = outer.w - t * 2;
    const horizontalCenters = distributeCenters(horizontalStart, horizontalLength, spacing);
    drawHorizontalSide(bottom - t / 2, horizontalCenters);
    if (!open) drawHorizontalSide(outer.y + t / 2, horizontalCenters);

    const verticalStart = (open ? bandTop : outer.y) + (open ? t * 0.6 : t);
    const verticalEnd = bottom - t;
    const verticalCenters = distributeCenters(verticalStart, verticalEnd - verticalStart, spacing);
    drawVerticalSide(outer.x + t / 2, verticalCenters);
    drawVerticalSide(right - t / 2, verticalCenters);

    const cornerRadius = motifRadius * 1.08;
    drawEmbroideredMotif(ctx, outer.x + t / 2, bottom - t / 2, cornerRadius, colors, true);
    drawEmbroideredMotif(ctx, right - t / 2, bottom - t / 2, cornerRadius, colors, true);
    if (!open) {
        drawEmbroideredMotif(ctx, outer.x + t / 2, outer.y + t / 2, cornerRadius, colors, true);
        drawEmbroideredMotif(ctx, right - t / 2, outer.y + t / 2, cornerRadius, colors, true);
    }

    ctx.restore();
    drawBandEdges(ctx, frame, colors, detailed, topY);
}

function drawFrameAccents(ctx, frame, colors, detailed) {
    const { outer } = frame;
    const { outline, fill, accent } = colors;
    const thickness = frame.def.thickness;
    const accents = frame.def.accents;

    if (accents === "none" || thickness < 8 || outer.w <= 0 || outer.h <= 0) return;

    if (accents === "corners") {
        const inset = thickness / 2;
        const size = Math.max(4, Math.min(11, thickness * 0.3));
        const points = [
            [outer.x + inset, outer.y + inset],
            [outer.x + outer.w - inset, outer.y + inset],
            [outer.x + outer.w - inset, outer.y + outer.h - inset],
            [outer.x + inset, outer.y + outer.h - inset]
        ];

        points.forEach(([x, y]) => {
            diamond(ctx, x, y, size, size, outline, accent, fill, 2.2, detailed);
        });
    }

    if (accents === "centers") {
        const inset = thickness / 2;
        const size = Math.max(3, Math.min(7, thickness * 0.2));
        const points = [
            [outer.x + outer.w / 2, outer.y + inset],
            [outer.x + outer.w - inset, outer.y + outer.h / 2],
            [outer.x + outer.w / 2, outer.y + outer.h - inset],
            [outer.x + inset, outer.y + outer.h / 2]
        ];
        const visiblePoints = frame.def.topMode === "open" ? points.slice(1) : points;

        visiblePoints.forEach(([x, y]) => {
            cross(ctx, x, y, size, accent, 2.2, detailed);
        });
    }
}

function drawDiamondCell(ctx, cx, cy, size, mode, colors, detailed) {
    const { outline, fill } = colors;
    const points = [
        [cx, cy - size],
        [cx + size, cy],
        [cx, cy + size],
        [cx - size, cy]
    ];

    ctx.save();
    ctx.beginPath();
    points.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.clip();

    if (mode === "navy") {
        ctx.fillStyle = outline;
        ctx.fillRect(cx - size, cy - size, size * 2, size * 2);
    } else {
        ctx.fillStyle = fill;
        ctx.fillRect(cx - size, cy - size, size * 2, size * 2);

        if (mode === "checker") {
            const square = Math.max(4, size * 0.28);
            const startX = cx - size;
            const startY = cy - size;
            let column = 0;

            for (let x = startX; x <= cx + size; x += square) {
                let row = 0;
                for (let y = startY; y <= cy + size; y += square) {
                    if ((column + row) % 2 === 0) {
                        ctx.fillStyle = outline;
                        ctx.fillRect(x, y, square, square);
                    }
                    row += 1;
                }
                column += 1;
            }
        }
    }

    ctx.restore();

    ctx.save();
    ctx.strokeStyle = mix(outline, "#000000", 0.22);
    ctx.lineWidth = detailed ? 1.6 : 1.2;
    ctx.beginPath();
    points.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
}

function drawPanelBand(ctx, frame, colors, detailed) {
    const { outer, inner } = frame;
    const { outline, fill, accent } = colors;
    const stitch = frame.def.stitch;

    if (outer.w <= 0 || outer.h <= 0 || inner.w <= 0 || inner.h <= 0) return;

    const band = new Path2D();
    band.rect(outer.x, outer.y, outer.w, outer.h);
    band.rect(inner.x, inner.y, inner.w, inner.h);

    ctx.save();
    ctx.clip(band, "evenodd");
    ctx.fillStyle = fill;
    ctx.fillRect(outer.x, outer.y, outer.w, outer.h);

    const cell = Math.max(44, Math.min(72, outer.w / 6));
    const halfCell = cell / 2;

    for (let row = -2; row <= outer.h / cell + 2; row += 1) {
        for (let column = -2; column <= outer.w / cell + 2; column += 1) {
            const cx = outer.x + column * cell + halfCell;
            const cy = outer.y + row * cell + halfCell;
            const bandIndex = ((row + column) % 6 + 6) % 6;
            const mode = bandIndex === 0 || bandIndex === 3
                ? "checker"
                : bandIndex === 1 || bandIndex === 4
                    ? "lime"
                    : "navy";

            drawDiamondCell(ctx, cx, cy, halfCell, mode, colors, detailed);
        }
    }

    ctx.restore();

    drawStitchPath(ctx, rectPoints(outer), outline, 6, stitch, true, detailed);
    drawStitchPath(ctx, rectPoints(inner), outline, 6, stitch, true, detailed);
    drawStitchPath(ctx, rectPoints(insetRect(inner, -5)), accent, 2.2, "recto", true, detailed);

    if (frame.def.accents === "corners") {
        const size = Math.max(4, Math.min(8, inner.w * 0.04));
        [
            [inner.x, inner.y],
            [inner.x + inner.w, inner.y],
            [inner.x + inner.w, inner.y + inner.h],
            [inner.x, inner.y + inner.h]
        ].forEach(([x, y]) => {
            diamond(ctx, x, y, size, size, outline, accent, fill, 2, detailed);
        });
    }

    if (frame.def.accents === "centers") {
        const size = Math.max(3, Math.min(6, inner.w * 0.03));
        [
            [inner.x + inner.w / 2, inner.y],
            [inner.x + inner.w, inner.y + inner.h / 2],
            [inner.x + inner.w / 2, inner.y + inner.h],
            [inner.x, inner.y + inner.h / 2]
        ].forEach(([x, y]) => {
            cross(ctx, x, y, size, accent, 2, detailed);
        });
    }
}

export function drawCadenillaFrames(ctx, { geometry, palette, flat }) {
    const detailed = !flat;
    const topY = geometry.body.y;

    geometry.layout.frames.forEach(frame => {
        const colors = {
            outline: palette[frame.def.outline] || palette.base,
            fill: palette[frame.def.fill] || palette.contrast,
            accent: palette[frame.def.accent] || palette.accent
        };

        if (frame.def.type === "panel") {
            drawPanelBand(ctx, frame, colors, detailed);
        } else if (frame.def.type === "diagonal") {
            drawDiagonalBand(ctx, frame, colors, detailed, topY);
        } else if (frame.def.type === "borde") {
            drawOuterBorderBand(ctx, frame, colors, detailed, topY);
        } else if (frame.def.type === "bordado") {
            drawEmbroideredBand(ctx, frame, colors, detailed, topY);
        } else {
            drawConcentricBand(ctx, frame, colors, detailed, topY);
        }

        if (frame.def.type !== "panel") {
            drawFrameAccents(ctx, frame, colors, detailed);
        }
    });
}

export function drawNecklineBand(ctx, geometry, palette, flat) {
    const neckline = geometry.neckline;
    const color = palette.neckline || neckline.color || palette.accent;

    drawStitchPath(
        ctx,
        neckline.points,
        color,
        neckline.thickness,
        neckline.stitch,
        false,
        !flat
    );
}
