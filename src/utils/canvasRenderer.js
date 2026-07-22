// --- FUNCIONES AUXILIARES Y DE RENDERIZADO EN CANVAS ---

function hexToRgb(hex) {
    const value = hex.replace("#", "");
    return {
        r: parseInt(value.slice(0, 2), 16),
        g: parseInt(value.slice(2, 4), 16),
        b: parseInt(value.slice(4, 6), 16)
    };
}

function shade(hex, amount) {
    const rgb = hexToRgb(hex);
    const clamp = value => Math.max(0, Math.min(255, value));
    return `rgb(${clamp(rgb.r + amount)}, ${clamp(rgb.g + amount)}, ${clamp(rgb.b + amount)})`;
}

// 📐 MOLDE ESTANDARIZADO: Huipil Istmeño Tradicional (Cuadrado, ancho y corto)
function garmentPath(context, type) {
    const path = new Path2D();

    if (type === "square") {
        // Estilo cuadrado tradicional del Istmo
        path.moveTo(210, 160);
        path.lineTo(690, 160);
        path.lineTo(800, 280);
        path.lineTo(690, 360);
        path.lineTo(690, 720);
        path.quadraticCurveTo(450, 750, 210, 720);
        path.lineTo(210, 360);
        path.lineTo(100, 280);
        path.closePath();
    } else if (type === "gala") {
        // Versión de gala tradicional
        path.moveTo(230, 145);
        path.quadraticCurveTo(450, 110, 670, 145);
        path.lineTo(810, 280);
        path.lineTo(710, 365);
        path.lineTo(670, 725);
        path.quadraticCurveTo(450, 755, 230, 725);
        path.lineTo(190, 365);
        path.lineTo(90, 280);
        path.closePath();
    } else {
        // Estilo clásico tradicional del Istmo
        path.moveTo(220, 155);
        path.quadraticCurveTo(450, 120, 680, 155);
        path.lineTo(785, 280);
        path.lineTo(685, 360);
        path.lineTo(660, 715);
        path.quadraticCurveTo(450, 745, 240, 715);
        path.lineTo(215, 360);
        path.lineTo(115, 280);
        path.closePath();
    }

    return path;
}

function stitchLine(context, points, color, width) {
    context.save();
    context.strokeStyle = color;
    context.lineWidth = width;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.setLineDash([5, 4]);
    context.beginPath();
    points.forEach((point, index) => {
        if (index === 0) context.moveTo(point[0], point[1]);
        else context.lineTo(point[0], point[1]);
    });
    context.stroke();
    context.setLineDash([]);
    context.restore();
}

function drawFlower(context, x, y, scale, colorA, colorB) {
    context.save();
    context.translate(x, y);
    context.lineCap = "round";
    context.lineJoin = "round";

    for (let i = 0; i < 6; i++) {
        context.save();
        context.rotate((Math.PI * 2 * i) / 6);
        context.strokeStyle = colorA;
        context.lineWidth = 7 * scale;
        context.setLineDash([4 * scale, 3 * scale]);
        context.beginPath();
        context.ellipse(0, -18 * scale, 10 * scale, 20 * scale, 0, 0, Math.PI * 2);
        context.stroke();
        context.restore();
    }

    context.fillStyle = colorB;
    context.beginPath();
    context.arc(0, 0, 8 * scale, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = colorB;
    context.lineWidth = 4 * scale;
    context.setLineDash([3 * scale, 3 * scale]);
    context.beginPath();
    context.arc(0, 0, 13 * scale, 0, Math.PI * 2);
    context.stroke();
    context.restore();
}

function drawFloral(context, state) {
    const rows = [
        { y: 390, xs: [285, 395, 505, 615], scale: .72 },
        { y: 475, xs: [330, 450, 570], scale: .85 },
        { y: 565, xs: [275, 390, 510, 625], scale: .75 },
        { y: 650, xs: [335, 450, 565], scale: .82 }
    ];

    rows.forEach((row, rowIndex) => {
        row.xs.forEach((x, index) => {
            drawFlower(
                context,
                x,
                row.y + (index % 2) * 10,
                row.scale,
                rowIndex % 2 ? state.secondary : state.primary,
                rowIndex % 2 ? state.primary : state.secondary
            );
        });
    });

    stitchLine(context, [[265, 680], [360, 655], [450, 685], [540, 655], [635, 680]], state.primary, 8);
    stitchLine(context, [[270, 700], [360, 675], [450, 705], [540, 675], [630, 700]], state.secondary, 5);
}

function drawGeometric(context, state) {
    context.save();
    context.lineJoin = "round";

    for (let row = 0; row < 4; row++) {
        const y = 390 + row * 72;
        const offset = row % 2 ? 45 : 0;

        for (let x = 285 + offset; x <= 615; x += 90) {
            context.strokeStyle = row % 2 ? state.secondary : state.primary;
            context.lineWidth = 7;
            context.setLineDash([5, 4]);
            context.beginPath();
            context.moveTo(x, y - 24);
            context.lineTo(x + 26, y);
            context.lineTo(x, y + 24);
            context.lineTo(x - 26, y);
            context.closePath();
            context.stroke();

            context.fillStyle = row % 2 ? state.primary : state.secondary;
            context.beginPath();
            context.arc(x, y, 6, 0, Math.PI * 2);
            context.fill();
        }
    }

    stitchLine(context, [[260, 685], [300, 655], [340, 685], [380, 655], [420, 685], [460, 655], [500, 685], [540, 655], [580, 685], [620, 655], [655, 685]], state.primary, 8);
    context.restore();
}

function drawWaves(context, state) {
    context.save();
    context.lineCap = "round";
    context.lineJoin = "round";

    for (let row = 0; row < 6; row++) {
        const y = 380 + row * 58;
        context.strokeStyle = row % 2 ? state.secondary : state.primary;
        context.lineWidth = row % 3 === 0 ? 9 : 6;
        context.setLineDash([6, 4]);
        context.beginPath();
        context.moveTo(270, y);

        for (let x = 270; x < 640; x += 60) {
            context.quadraticCurveTo(x + 30, y - 22, x + 60, y);
            context.quadraticCurveTo(x + 90, y + 22, x + 120, y);
        }

        context.stroke();
    }

    context.restore();
}

function drawNeckline(context, state) {
    const isSquare = state.template === "square";
    const isGala = state.template === "gala";

    context.save();
    context.strokeStyle = state.primary;
    context.lineWidth = isGala ? 18 : 14;
    context.setLineDash([7, 4]);
    context.beginPath();

    if (isSquare) {
        if (typeof context.roundRect === 'function') {
            context.roundRect(380, 145, 140, 120, 22);
        } else {
            context.rect(380, 145, 140, 120);
        }
    } else {
        context.arc(450, 195, isGala ? 80 : 66, 0, Math.PI * 2);
    }

    context.stroke();

    context.strokeStyle = state.secondary;
    context.lineWidth = 6;
    context.setLineDash([4, 4]);
    context.beginPath();

    if (isSquare) {
        if (typeof context.roundRect === 'function') {
            context.roundRect(395, 160, 110, 90, 15);
        } else {
            context.rect(395, 160, 110, 90);
        }
    } else {
        context.arc(450, 195, isGala ? 56 : 46, 0, Math.PI * 2);
    }

    context.stroke();
    context.restore();
}

function drawSleeveBands(context, state) {
    context.save();
    context.strokeStyle = state.primary;
    context.lineWidth = 9;
    context.setLineDash([5, 4]);

    context.beginPath();
    context.moveTo(135, 270);
    context.lineTo(235, 365);
    context.stroke();

    context.beginPath();
    context.moveTo(765, 270);
    context.lineTo(665, 365);
    context.stroke();

    context.strokeStyle = state.secondary;
    context.lineWidth = 5;

    context.beginPath();
    context.moveTo(148, 255);
    context.lineTo(248, 350);
    context.stroke();

    context.beginPath();
    context.moveTo(752, 255);
    context.lineTo(652, 350);
    context.stroke();
    context.restore();
}

function drawCanvasBackground(context, width, height, transparent) {
    context.clearRect(0, 0, width, height);
    if (transparent) return;

    const gradient = context.createRadialGradient(width * .5, height * .42, 40, width * .5, height * .5, width * .7);
    gradient.addColorStop(0, "#fffdf7");
    gradient.addColorStop(1, "#eadfc9");
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    context.save();
    context.globalAlpha = .08;
    context.strokeStyle = "#211b18";
    context.lineWidth = 1;
    for (let x = -height; x < width + height; x += 34) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x + height, height);
        context.stroke();
    }
    context.restore();
}

export function renderCanvas(targetContext, state, scale = 1, transparent = false) {
    const targetCanvas = targetContext.canvas;
    const width = targetCanvas.width;
    const height = targetCanvas.height;

    targetContext.save();
    targetContext.setTransform(scale, 0, 0, scale, 0, 0);
    drawCanvasBackground(targetContext, width / scale, height / scale, transparent);

    const path = garmentPath(targetContext, state.template);

    targetContext.save();
    targetContext.shadowColor = transparent ? "transparent" : "rgba(33, 27, 24, .22)";
    targetContext.shadowBlur = 25;
    targetContext.shadowOffsetY = 16;
    targetContext.fillStyle = state.fabric;
    targetContext.fill(path);
    targetContext.restore();

    targetContext.save();
    targetContext.clip(path);

    const fabricGradient = targetContext.createLinearGradient(120, 150, 760, 750);
    fabricGradient.addColorStop(0, "rgba(255,255,255,.17)");
    fabricGradient.addColorStop(.45, "rgba(255,255,255,0)");
    fabricGradient.addColorStop(1, "rgba(0,0,0,.17)");
    targetContext.fillStyle = fabricGradient;
    targetContext.fillRect(80, 100, 740, 680);

    targetContext.globalAlpha = .09;
    targetContext.strokeStyle = shade(state.fabric, 65);
    targetContext.lineWidth = 2;
    for (let y = 150; y < 750; y += 15) {
        targetContext.beginPath();
        targetContext.moveTo(130, y);
        targetContext.quadraticCurveTo(450, y + 8, 770, y);
        targetContext.stroke();
    }
    targetContext.globalAlpha = 1;

    if (state.embroidery === "geometric") drawGeometric(targetContext, state);
    else if (state.embroidery === "waves") drawWaves(targetContext, state);
    else drawFloral(targetContext, state);

    drawSleeveBands(targetContext, state);
    drawNeckline(targetContext, state);
    targetContext.restore();

    targetContext.strokeStyle = shade(state.fabric, -55);
    targetContext.lineWidth = 9;
    targetContext.lineJoin = "round";
    targetContext.stroke(path);

    targetContext.strokeStyle = "rgba(255,255,255,.28)";
    targetContext.lineWidth = 3;
    targetContext.stroke(path);

    targetContext.restore();
}