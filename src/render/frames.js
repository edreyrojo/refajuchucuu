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

    if (open) {
        drawStitchPath(
            ctx,
            uLinePoints(outer, 0, topY),
            outline,
            edgeWidthFor(thickness),
            stitch,
            false,
            detailed
        );
        drawStitchPath(
            ctx,
            uLinePoints(outer, thickness, topY),
            outline,
            Math.max(1.8, edgeWidthFor(thickness) * 0.7),
            stitch,
            false,
            detailed
        );
    } else {
        drawStitchPath(ctx, rectPoints(outer), outline, edgeWidthFor(thickness), stitch, true, detailed);
        drawStitchPath(
            ctx,
            rectPoints(inner),
            outline,
            Math.max(1.8, edgeWidthFor(thickness) * 0.7),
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
