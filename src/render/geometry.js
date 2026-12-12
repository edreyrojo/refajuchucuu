// Geometría del huipil rectangular del Istmo.
// Todas las coordenadas viven en un lienzo lógico de 900 x 1000.
// El cuello es una muesca abierta en el borde superior, con abertura vertical opcional.

export const LOGICAL_WIDTH = 900;
export const LOGICAL_HEIGHT = 1000;

const PROPORTION_BODY = {
    square: { x: 190, y: 150, w: 520, h: 540 },
    long: { x: 190, y: 130, w: 520, h: 650 }
};

const NECKLINE = {
    halfWidth: 70,
    roundDepth: 100,
    squareDepth: 92,
    slitWidth: 12,
    slitLength: 48
};

const pathCache = new Map();

function inset(rect, amount) {
    return {
        x: rect.x + amount,
        y: rect.y + amount,
        w: Math.max(0, rect.w - amount * 2),
        h: Math.max(0, rect.h - amount * 2)
    };
}

function roundNecklinePoints(cx, top, depth, slit) {
    const count = 48;
    const arc = [];

    for (let index = 0; index <= count; index += 1) {
        const angle = Math.PI - (Math.PI * index) / count;
        arc.push([
            cx + Math.cos(angle) * NECKLINE.halfWidth,
            top + Math.sin(angle) * depth
        ]);
    }

    if (!slit) return arc;

    const centerIndex = count / 2;
    const left = arc.slice(0, centerIndex);
    const right = arc.slice(centerIndex + 1);
    const slitTop = top + depth - 4;
    const slitBottom = top + depth + NECKLINE.slitLength;
    const halfSlit = NECKLINE.slitWidth / 2;

    return [
        ...left,
        [cx - halfSlit, slitTop],
        [cx - halfSlit, slitBottom],
        [cx + halfSlit, slitBottom],
        [cx + halfSlit, slitTop],
        ...right
    ];
}

function squareNecklinePoints(cx, top, depth, slit) {
    const halfWidth = NECKLINE.halfWidth;
    const halfSlit = NECKLINE.slitWidth / 2;
    const bottom = top + depth;

    if (!slit) {
        return [
            [cx - halfWidth, top],
            [cx - halfWidth, bottom],
            [cx + halfWidth, bottom],
            [cx + halfWidth, top]
        ];
    }

    return [
        [cx - halfWidth, top],
        [cx - halfWidth, bottom],
        [cx - halfSlit, bottom],
        [cx - halfSlit, bottom + NECKLINE.slitLength],
        [cx + halfSlit, bottom + NECKLINE.slitLength],
        [cx + halfSlit, bottom],
        [cx + halfWidth, bottom],
        [cx + halfWidth, top]
    ];
}

export function getNecklineGeometry(design, body) {
    const cx = body.x + body.w / 2;
    const shape = design.neckline.shape === "square" ? "square" : "round";
    const depth = shape === "square" ? NECKLINE.squareDepth : NECKLINE.roundDepth;
    const slit = design.neckline.slit === true;
    const points = shape === "square"
        ? squareNecklinePoints(cx, body.y, depth, slit)
        : roundNecklinePoints(cx, body.y, depth, slit);
    const slitLength = slit ? NECKLINE.slitLength : 0;

    return {
        shape,
        slit,
        points,
        cx,
        top: body.y,
        depth,
        slitLength,
        halfWidth: NECKLINE.halfWidth,
        opening: {
            x: cx - NECKLINE.halfWidth,
            y: body.y,
            w: NECKLINE.halfWidth * 2,
            h: depth + slitLength
        },
        stitch: design.neckline.stitch,
        thickness: design.neckline.thickness,
        color: design.neckline.color.hex
    };
}

function buildGarmentPath(body, neckline) {
    const path = new Path2D();
    path.moveTo(body.x, body.y);
    path.lineTo(neckline.points[0][0], neckline.points[0][1]);

    for (let index = 1; index < neckline.points.length; index += 1) {
        path.lineTo(neckline.points[index][0], neckline.points[index][1]);
    }

    path.lineTo(body.x + body.w, body.y);
    path.lineTo(body.x + body.w, body.y + body.h);
    path.lineTo(body.x, body.y + body.h);
    path.closePath();
    return path;
}

function computeClearRect(panel, layout, neckline) {
    const clearWidth = Math.max(24, panel.w * layout.clearWidth);
    const clearHeight = Math.max(24, panel.h * layout.clearHeight);
    const centeredX = panel.x + (panel.w - clearWidth) / 2;
    const centeredY = panel.y + (panel.h - clearHeight) / 2;
    const offsetY = panel.h * layout.clearOffsetY;
    const computedY = Math.max(
        panel.y,
        Math.min(panel.y + panel.h - clearHeight, centeredY + offsetY)
    );
    const necklineClearance = neckline
        ? neckline.top + neckline.depth + (neckline.slit ? neckline.slitLength : 0) + 8
        : panel.y;
    const clearY = Math.max(
        panel.y,
        Math.min(panel.y + panel.h - clearHeight, Math.max(computedY, necklineClearance))
    );

    return {
        x: centeredX,
        y: clearY,
        w: clearWidth,
        h: clearHeight
    };
}

export function computeFrameLayout(design, body, neckline = null) {
    const { topMargin, sideMargin, bottomMargin, clearPadding } = design.layout;
    const panel = {
        x: body.x + sideMargin,
        y: body.y + topMargin,
        w: Math.max(0, body.w - sideMargin * 2),
        h: Math.max(0, body.h - topMargin - bottomMargin)
    };
    const panelFrame = design.frames.find(frame => frame.type === "panel");

    if (panelFrame) {
        const clear = computeClearRect(panel, design.layout, neckline);

        return {
            outer: panel,
            panel,
            frames: [{
                index: 0,
                def: panelFrame,
                outer: panel,
                inner: clear,
                isPanel: true
            }],
            clear,
            margins: {
                top: topMargin,
                side: sideMargin,
                bottom: bottomMargin
            }
        };
    }

    let cursor = { ...panel };
    const frames = design.frames.map((frame, index) => {
        const outer = { ...cursor };
        const inner = inset(outer, frame.thickness);
        cursor = inset(inner, frame.gap);

        return {
            index,
            def: frame,
            outer,
            inner,
            isPanel: false
        };
    });

    return {
        outer: frames[0]?.outer || cursor,
        panel,
        frames,
        clear: inset(cursor, clearPadding),
        margins: {
            top: topMargin,
            side: sideMargin,
            bottom: bottomMargin
        }
    };
}

export function getGeometry(design) {
    const baseBody = PROPORTION_BODY[design.proportion] || PROPORTION_BODY.long;
    const body = design.includeSkirt
        ? baseBody
        : { ...baseBody, y: Math.round((LOGICAL_HEIGHT - baseBody.h) / 2) };
    const neckline = getNecklineGeometry(design, body);
    const cacheKey = `${design.proportion}|${neckline.shape}|${neckline.slit}|${design.includeSkirt}`;

    if (!pathCache.has(cacheKey)) {
        pathCache.set(cacheKey, buildGarmentPath(body, neckline));
    }

    const layout = computeFrameLayout(design, body, neckline);
    const bodyRegion = {
        x: body.x + 36,
        y: body.y + 140,
        w: body.w - 72,
        h: body.h - 230
    };
    const hemRegion = {
        x: body.x + 30,
        y: body.y + body.h - 95,
        w: body.w - 60,
        h: 70
    };

    return {
        body,
        neckline,
        path: pathCache.get(cacheKey),
        layout,
        regions: {
            body: bodyRegion,
            hem: hemRegion
        },
        skirt: {
            topY: body.y + body.h + 60,
            bottomY: 960,
            topX0: body.x + 110,
            topX1: body.x + body.w - 110,
            bottomX0: body.x + 70,
            bottomX1: body.x + body.w - 70
        }
    };
}

export { inset };
