import { mix } from "../domain/colors";

const TAU = Math.PI * 2;

export function detailedFor(flat) {
    return !flat;
}

export function rectPoints(rect) {
    const { x, y, w, h } = rect;
    return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
}

export function insetRect(rect, amount) {
    return {
        x: rect.x + amount,
        y: rect.y + amount,
        w: Math.max(0, rect.w - amount * 2),
        h: Math.max(0, rect.h - amount * 2)
    };
}

function strokePolyline(ctx, points, color, width, closed = false) {
    const pathPoints = closed ? [...points, points[0]] : points;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = mix(color, "#000000", 0.22);
    ctx.lineWidth = width + 1.2;
    ctx.beginPath();
    pathPoints.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.restore();
}

export function polylineChain(ctx, points, color, width, closed = false, detailed = false) {
    if (!points || points.length < 2) return;

    const pathPoints = closed ? [...points, points[0]] : points;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.strokeStyle = mix(color, "#000000", detailed ? 0.3 : 0.18);
    ctx.lineWidth = width + (detailed ? 2.4 : 1.2);
    ctx.beginPath();
    pathPoints.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();

    if (detailed) {
        const step = Math.max(4.5, width * 1.15);
        let carry = step * 0.5;

        for (let index = 0; index < pathPoints.length - 1; index += 1) {
            const [x1, y1] = pathPoints[index];
            const [x2, y2] = pathPoints[index + 1];
            const dx = x2 - x1;
            const dy = y2 - y1;
            const length = Math.hypot(dx, dy);
            if (length < 0.01) continue;

            const angle = Math.atan2(dy, dx);
            let distance = carry;

            while (distance < length) {
                const px = x1 + (dx / length) * distance;
                const py = y1 + (dy / length) * distance;

                ctx.save();
                ctx.translate(px, py);
                ctx.rotate(angle);
                ctx.beginPath();
                ctx.ellipse(0, 0, step * 0.34, width * 0.34, 0, 0, TAU);
                ctx.fillStyle = mix(color, "#ffffff", 0.24);
                ctx.fill();
                ctx.strokeStyle = mix(color, "#000000", 0.28);
                ctx.lineWidth = Math.max(0.7, width * 0.08);
                ctx.stroke();
                ctx.restore();

                distance += step;
            }

            carry = distance - length;
        }
    }

    ctx.restore();
}

export function zigzagPolyline(ctx, points, color, width, amplitude = 6, closed = false) {
    if (!points || points.length < 2) return;

    const pathPoints = closed ? [...points, points[0]] : points;
    const zigzag = [];
    let flip = 1;

    for (let index = 0; index < pathPoints.length - 1; index += 1) {
        const [x1, y1] = pathPoints[index];
        const [x2, y2] = pathPoints[index + 1];
        const dx = x2 - x1;
        const dy = y2 - y1;
        const length = Math.hypot(dx, dy);
        if (length < 0.01) continue;

        const nx = -dy / length;
        const ny = dx / length;
        const steps = Math.max(2, Math.round(length / 9));

        for (let step = 0; step < steps; step += 1) {
            const t = step / steps;
            zigzag.push([
                x1 + dx * t + nx * amplitude * flip,
                y1 + dy * t + ny * amplitude * flip
            ]);
            flip *= -1;
        }
    }

    zigzag.push(pathPoints[pathPoints.length - 1]);
    strokePolyline(ctx, zigzag, color, width, false);
}

export function drawStitchPath(ctx, points, color, width, stitch, closed = false, detailed = false) {
    if (!points || points.length < 2) return;

    if (stitch === "zigzag") {
        zigzagPolyline(ctx, points, color, width, Math.max(3, width * 1.1), closed);
    } else if (stitch === "recto") {
        strokePolyline(ctx, points, color, width, closed);
    } else {
        polylineChain(ctx, points, color, width, closed, detailed);
    }
}

export function diamond(ctx, cx, cy, halfWidth, halfHeight, outline, fill, center, width, detailed) {
    const points = [
        [cx, cy - halfHeight],
        [cx + halfWidth, cy],
        [cx, cy + halfHeight],
        [cx - halfWidth, cy]
    ];

    if (fill) {
        ctx.save();
        ctx.beginPath();
        points.forEach(([x, y], index) => {
            if (index === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.restore();
    }

    polylineChain(ctx, points, outline, width, true, detailed);

    if (center) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(2.2, halfWidth * 0.17), 0, TAU);
        ctx.fillStyle = center;
        ctx.fill();
        ctx.restore();
    }
}

export function cross(ctx, cx, cy, size, color, width, detailed) {
    polylineChain(ctx, [[cx - size, cy], [cx + size, cy]], color, width, false, detailed);
    polylineChain(ctx, [[cx, cy - size], [cx, cy + size]], color, width, false, detailed);
}

export function dentado(ctx, x1, x2, y, step, amplitude, color, width, detailed) {
    const points = [];
    let direction = 1;

    for (let x = x1; x <= x2; x += step / 2) {
        points.push([x, y + (direction > 0 ? 0 : amplitude)]);
        direction *= -1;
    }

    polylineChain(ctx, points, color, width, false, detailed);
}
