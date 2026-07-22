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

function garmentPath(context, type) {
    const path = new Path2D();

    if (type === "square") {
        path.moveTo(245, 170);
        path.lineTo(655, 170);
        path.lineTo(790, 305);
        path.lineTo(690, 420);
        path.lineTo(690, 975);
        path.quadraticCurveTo(450, 1025, 210, 975);
        path.lineTo(210, 420);
        path.lineTo(110, 305);
        path.closePath();
    } else if (type === "gala") {
        path.moveTo(300, 155);
        path.quadraticCurveTo(450, 105, 600, 155);
        path.lineTo(810, 300);
        path.lineTo(710, 445);
        path.lineTo(670, 980);
        path.quadraticCurveTo(450, 1045, 230, 980);
        path.lineTo(190, 445);
        path.lineTo(90, 300);
        path.closePath();
    } else {
        path.moveTo(285, 165);
        path.quadraticCurveTo(450, 125, 615, 165);
        path.lineTo(770, 300);
        path.lineTo(670, 415);
        path.lineTo(655, 970);
        path.quadraticCurveTo(450, 1020, 245, 970);
        path.lineTo(230, 415);
        path.lineTo(130, 300);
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
        context.lineWidth = 8 * scale;
        context.setLineDash([4 * scale, 3 * scale]);
        context.beginPath();
        context.ellipse(0, -20 * scale, 11 * scale, 23 * scale, 0, 0, Math.PI * 2);
        context.stroke();
        context.restore();
    }

    context.fillStyle = colorB;
    context.beginPath();
    context.arc(0, 0, 9 * scale, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = colorB;
    context.lineWidth = 5 * scale;
    context.setLineDash([3 * scale, 3 * scale]);
    context.beginPath();
    context.arc(0, 0, 15 * scale, 0, Math.PI * 2);
    context.stroke();
    context.restore();
}

function drawFloral(context, state) {
    const rows = [
        { y: 420, xs: [285, 395, 505, 615], scale: .75 },
        { y: 535, xs: [330, 450, 570], scale: .9 },
        { y: 665, xs: [275, 390, 510, 625], scale: .78 },
        { y: 795, xs: [335, 450, 565], scale: .86 }
    ];

    rows.forEach((row, rowIndex) => {
        row.xs.forEach((x, index) => {
            drawFlower(
                context,
                x,
                row.y + (index % 2) * 12,
                row.scale,
                rowIndex % 2 ? state.secondary : state.primary,
                rowIndex % 2 ? state.primary : state.secondary
            );
        });
    });

    stitchLine(context, [[265, 900], [360, 870], [450, 905], [540, 870], [635, 900]], state.primary, 9);
    stitchLine(context, [[270, 925], [360, 895], [450, 930], [540, 895], [630, 925]], state.secondary, 6);
}

function drawGeometric(context, state) {
    context.save();
    context.lineJoin = "round";

    for (let row = 0; row < 6; row++) {
        const y = 395 + row * 92;
        const offset = row % 2 ? 45 : 0;

        for (let x = 285 + offset; x <= 615; x += 90) {
            context.strokeStyle = row % 2 ? state.secondary : state.primary;
            context.lineWidth = 8;
            context.setLineDash([5, 4]);
            context.beginPath();
            context.moveTo(x, y - 28);
            context.lineTo(x + 30, y);
            context.lineTo(x, y + 28);
            context.lineTo(x - 30, y);
            context.closePath();
            context.stroke();

            context.fillStyle = row % 2 ? state.primary : state.secondary;
            context.beginPath();
            context.arc(x, y, 7, 0, Math.PI * 2);
            context.fill();
        }
    }

    stitchLine(context, [[260, 930], [300, 895], [340, 930], [380, 895], [420, 930], [460, 895], [500, 930], [540, 895], [580, 930], [620, 895], [655, 930]], state.primary, 9);
    context.restore();
}

function drawWaves(context, state) {
    context.save();
    context.lineCap = "round";
    context.lineJoin = "round";

    for (let row = 0; row < 8; row++) {
        const y = 380 + row * 76;
        context.strokeStyle = row % 2 ? state.secondary : state.primary;
        context.lineWidth = row % 3 === 0 ? 10 : 7;
        context.setLineDash([7, 5]);
        context.beginPath();
        context.moveTo(270, y);

        for (let x = 270; x < 640; x += 60) {
            context.quadraticCurveTo(x + 30, y - 28, x + 60, y);
            context.quadraticCurveTo(x + 90, y + 28, x + 120, y);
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
    context.lineWidth = isGala ? 20 : 16;
    context.setLineDash([8, 5]);
    context.beginPath();

    if (isSquare) {
        if (typeof context.roundRect === 'function') {
            context.roundRect(370, 150, 160, 140, 26);
        } else {
            context.rect(370, 150, 160, 140);
        }
    } else {
        context.arc(450, 205, isGala ? 88 : 74, 0, Math.PI * 2);
    }

    context.stroke();

    context.strokeStyle = state.secondary;
    context.lineWidth = 7;
    context.setLineDash([4, 4]);
    context.beginPath();

    if (isSquare) {
        if (typeof context.roundRect === 'function') {
            context.roundRect(387, 167, 126, 106, 18);
        } else {
            context.rect(387, 167, 126, 106);
        }
    } else {
        context.arc(450, 205, isGala ? 62 : 52, 0, Math.PI * 2);
    }

    context.stroke();
    context.restore();
}

function drawSleeveBands(context, state) {
    context.save();
    context.strokeStyle = state.primary;
    context.lineWidth = 10;
    context.setLineDash([6, 5]);

    context.beginPath();
    context.moveTo(142, 292);
    context.lineTo(242, 405);
    context.stroke();

    context.beginPath();
    context.moveTo(758, 292);
    context.lineTo(658, 405);
    context.stroke();

    context.strokeStyle = state.secondary;
    context.lineWidth = 5;

    context.beginPath();
    context.moveTo(157, 275);
    context.lineTo(256, 390);
    context.stroke();

    context.beginPath();
    context.moveTo(743, 275);
    context.lineTo(644, 390);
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

    const fabricGradient = targetContext.createLinearGradient(120, 200, 760, 900);
    fabricGradient.addColorStop(0, "rgba(255,255,255,.17)");
    fabricGradient.addColorStop(.45, "rgba(255,255,255,0)");
    fabricGradient.addColorStop(1, "rgba(0,0,0,.17)");
    targetContext.fillStyle = fabricGradient;
    targetContext.fillRect(80, 100, 740, 950);

    targetContext.globalAlpha = .09;
    targetContext.strokeStyle = shade(state.fabric, 65);
    targetContext.lineWidth = 2;
    for (let y = 180; y < 1000; y += 15) {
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