import { mix, withAlpha } from "../domain/colors";
import {
    detailedFor,
    diamond,
    dentado,
    polylineChain,
    rectPoints
} from "./stitches";

export function drawSkirt(ctx, geometry, palette, flat) {
    const skirt = geometry.skirt;
    const detailed = detailedFor(flat);
    const path = new Path2D();

    path.moveTo(skirt.topX0, skirt.topY);
    path.lineTo(skirt.topX1, skirt.topY);
    path.lineTo(skirt.bottomX1, skirt.bottomY);
    path.lineTo(skirt.bottomX0, skirt.bottomY);
    path.closePath();

    ctx.save();
    if (detailed) {
        ctx.shadowColor = "rgba(33, 27, 24, .18)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 10;
    }
    ctx.fillStyle = palette.fabric;
    ctx.fill(path);
    ctx.restore();

    ctx.save();
    ctx.clip(path);

    if (detailed) {
        const gradient = ctx.createLinearGradient(skirt.bottomX0, skirt.topY, skirt.bottomX1, skirt.bottomY);
        gradient.addColorStop(0, "rgba(255,255,255,.14)");
        gradient.addColorStop(0.5, "rgba(255,255,255,0)");
        gradient.addColorStop(1, "rgba(0,0,0,.16)");
        ctx.fillStyle = gradient;
        ctx.fillRect(skirt.bottomX0, skirt.topY, skirt.bottomX1 - skirt.bottomX0, skirt.bottomY - skirt.topY);

        ctx.globalAlpha = 0.28;
        for (let index = 1; index < 5; index += 1) {
            const topX = skirt.topX0 + ((skirt.topX1 - skirt.topX0) * index) / 5;
            const bottomX = skirt.bottomX0 + ((skirt.bottomX1 - skirt.bottomX0) * index) / 5;
            ctx.strokeStyle = mix(palette.fabric, "#000000", 0.28);
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(topX, skirt.topY + 18);
            ctx.lineTo(bottomX, skirt.bottomY - 76);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }

    const waistY = skirt.topY + 16;
    const hemTop = skirt.bottomY - 76;
    const topInset = 18;
    const bottomInset = 26;

    polylineChain(
        ctx,
        [[skirt.topX0 + topInset, waistY], [skirt.topX1 - topInset, waistY]],
        palette.base,
        detailed ? 5 : 4.2,
        false,
        detailed
    );

    const hemRect = {
        x: skirt.bottomX0 + bottomInset,
        y: hemTop,
        w: (skirt.bottomX1 - skirt.bottomX0) - bottomInset * 2,
        h: 76
    };

    polylineChain(ctx, rectPoints(hemRect), palette.base, detailed ? 5.5 : 4.8, true, detailed);
    dentado(
        ctx,
        hemRect.x + 12,
        hemRect.x + hemRect.w - 12,
        hemRect.y + 7,
        13,
        6,
        palette.accent,
        2.2,
        detailed
    );

    for (let row = 0; row < 2; row += 1) {
        const centerY = hemRect.y + 27 + row * 24;
        for (let index = 0; index < 7; index += 1) {
            const cx = hemRect.x + 22 + ((hemRect.w - 44) * index) / 6;
            diamond(ctx, cx, centerY, 12, 13, palette.base, palette.contrast, palette.accent, 3, detailed);
        }
    }

    ctx.restore();

    ctx.save();
    ctx.strokeStyle = mix(palette.fabric, "#000000", 0.45);
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.stroke(path);
    ctx.strokeStyle = withAlpha(mix(palette.fabric, "#ffffff", 0.45), 0.45);
    ctx.lineWidth = 1.4;
    ctx.stroke(path);
    ctx.restore();
}
