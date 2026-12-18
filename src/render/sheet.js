import { renderComposition } from "./composition";
import {
    THREAD_ROLES,
    getFabricMaterial,
    getFrameAccent,
    getFrameType,
    getNecklineShape,
    getPattern,
    getProportion,
    getStitch,
    getThreadMaterial
} from "../domain/catalog";
import { designColorEntries, frameCountLabel, statusLabel } from "../domain/design";
import { formatHex, formatRgb } from "../domain/colors";

const SHEET_WIDTH = 1240;
const SHEET_HEIGHT = 1754;

function roundRect(ctx, x, y, w, h, radius) {
    const r = Math.min(radius, w / 2, h / 2);
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
        ctx.roundRect(x, y, w, h, r);
    } else {
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
    }
    ctx.closePath();
}

function setFont(ctx, size, weight = "400", family = "DM Sans") {
    ctx.font = `${weight} ${size}px "${family}", sans-serif`;
}

function fitText(ctx, text, maxWidth) {
    const value = String(text ?? "");
    if (ctx.measureText(value).width <= maxWidth) return value;

    let result = value;
    while (result.length > 1 && ctx.measureText(`${result}…`).width > maxWidth) {
        result = result.slice(0, -1);
    }
    return `${result}…`;
}

function drawText(ctx, text, x, y, options = {}) {
    const {
        size = 16,
        weight = "400",
        family = "DM Sans",
        color = "#211b18",
        align = "left",
        maxWidth
    } = options;

    ctx.save();
    setFont(ctx, size, weight, family);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(maxWidth ? fitText(ctx, text, maxWidth) : String(text ?? ""), x, y);
    ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 5, options = {}) {
    const { size = 15, weight = "400", color = "#4a4039", family = "DM Sans" } = options;
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";

    ctx.save();
    setFont(ctx, size, weight, family);
    ctx.fillStyle = color;
    ctx.textAlign = "left";

    words.forEach(word => {
        const candidate = current ? `${current} ${word}` : word;
        if (ctx.measureText(candidate).width > maxWidth && current) {
            lines.push(current);
            current = word;
        } else {
            current = candidate;
        }
    });

    if (current) lines.push(current);
    if (lines.length === 0) lines.push("Sin notas.");

    const visible = lines.slice(0, maxLines);
    if (lines.length > maxLines) {
        visible[maxLines - 1] = fitText(ctx, `${visible[maxLines - 1]}…`, maxWidth);
    }

    visible.forEach((line, index) => {
        ctx.fillText(line, x, y + index * lineHeight);
    });

    ctx.restore();
    return y + visible.length * lineHeight;
}

function drawStripe(ctx) {
    const colors = ["#211b18", "#a52b32", "#d19a3e", "#1e6d68"];
    const width = SHEET_WIDTH / 48;
    for (let index = 0; index < 48; index += 1) {
        ctx.fillStyle = colors[index % colors.length];
        ctx.fillRect(index * width, 0, width + 1, 18);
    }
}

function drawDivider(ctx, y) {
    ctx.save();
    ctx.strokeStyle = "rgba(33, 27, 24, .18)";
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(70, y);
    ctx.lineTo(SHEET_WIDTH - 70, y);
    ctx.stroke();
    ctx.restore();
}

function formatDate(value) {
    if (!value) return "Sin fecha";

    const date = value.includes("T") ? new Date(value) : new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) return "Sin fecha";

    return date.toLocaleDateString("es-MX", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

function drawSwatch(ctx, x, y, size, color, radius = 10) {
    ctx.save();
    roundRect(ctx, x, y, size, size, radius);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "rgba(33, 27, 24, .35)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
}

function drawSectionLabel(ctx, text, x, y, color = "#a52b32") {
    drawText(ctx, text.toUpperCase(), x, y, {
        size: 13,
        weight: "700",
        color,
        family: "DM Sans"
    });
}

function drawPreview(ctx, design) {
    const preview = document.createElement("canvas");
    preview.width = 900;
    preview.height = 1000;
    renderComposition(preview.getContext("2d"), design, {
        scale: 1,
        flat: true,
        transparent: false
    });

    ctx.save();
    roundRect(ctx, 70, 245, 600, 667, 18);
    ctx.fillStyle = "#f1eee7";
    ctx.fill();
    ctx.strokeStyle = "rgba(33, 27, 24, .3)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.clip();
    ctx.drawImage(preview, 70, 245, 600, 667);
    ctx.restore();
}

function drawOrderColumn(ctx, design) {
    const x = 710;
    const maxWidth = 460;
    const proportion = getProportion(design.proportion);
    const necklineShape = getNecklineShape(design.neckline.shape);
    const necklineStitch = getStitch(design.neckline.stitch);
    const necklineMaterial = getThreadMaterial(design.neckline.color.materialId);

    drawSectionLabel(ctx, "Pedido", x, 225);

    const rows = [
        ["Diseño", design.name],
        ["Clienta", design.order.customer || "Sin asignar"],
        ["Contacto", design.order.contact || "Sin contacto"],
        ["Entrega", formatDate(design.order.dueDate)],
        ["Estado", statusLabel(design.order.status)]
    ];

    rows.forEach(([label, value], index) => {
        const y = 254 + index * 42;
        drawText(ctx, label, x, y, { size: 12, weight: "600", color: "#766a60" });
        drawText(ctx, value, x, y + 20, { size: 19, weight: "600", maxWidth });
    });

    drawSectionLabel(ctx, "Patrón y configuración", x, 490);
    drawText(ctx, getPattern(design.patternId).name, x, 516, { size: 18, weight: "600", maxWidth });
    const configuration = design.patternId === "cadenilla"
        ? `${proportion.name} · ${frameCountLabel(design.frames.length)} · Cuello ${necklineShape.name.toLowerCase()}${design.neckline.slit ? " + abertura" : ""}${design.includeSkirt ? " · Falda coordinada" : ""}`
        : `${proportion.name} · Cuello ${necklineShape.name.toLowerCase()}${design.neckline.slit ? " + abertura" : ""}${design.includeSkirt ? " · Falda coordinada" : ""}`;
    drawText(ctx, configuration, x, 541, { size: 14, color: "#766a60", maxWidth });

    drawSectionLabel(ctx, "Cuello", x, 575);
    drawSwatch(ctx, x, 589, 50, design.neckline.color.hex, 11);
    drawText(ctx, design.neckline.color.name, x + 64, 607, { size: 17, weight: "600", maxWidth: maxWidth - 64 });
    drawText(
        ctx,
        `${formatHex(design.neckline.color.hex)} · ${necklineStitch.name} · ${design.neckline.thickness} px`,
        x + 64,
        628,
        { size: 13, color: "#766a60", maxWidth: maxWidth - 64 }
    );
    drawText(
        ctx,
        `${necklineShape.name}${design.neckline.slit ? " con abertura" : ""} · ${necklineMaterial.name}`,
        x + 64,
        646,
        { size: 12, color: "#4a4039", maxWidth: maxWidth - 64 }
    );

    drawSectionLabel(ctx, "Tela", x, 690);
    drawSwatch(ctx, x, 704, 56, design.fabric.hex, 12);
    drawText(ctx, design.fabric.name, x + 72, 722, { size: 20, weight: "700", maxWidth: maxWidth - 72 });
    drawText(ctx, `${formatHex(design.fabric.hex)} · ${formatRgb(design.fabric.hex)}`, x + 72, 745, {
        size: 14,
        color: "#766a60"
    });
    drawText(
        ctx,
        `${getFabricMaterial(design.fabric.materialId).name}${design.fabric.reference ? ` · ${design.fabric.reference}` : ""}`,
        x + 72,
        766,
        { size: 14, color: "#4a4039", maxWidth: maxWidth - 72 }
    );

    drawSectionLabel(ctx, "Hilos", x, 798);

    const entries = designColorEntries(design).filter(
        entry => entry.key !== "fabric" && entry.key !== "neckline"
    );

    entries.forEach((entry, index) => {
        const y = 814 + index * 60;
        const color = entry.color;
        const material = getThreadMaterial(color.materialId);

        drawSwatch(ctx, x, y, 44, color.hex, 10);
        drawText(ctx, entry.fullLabel || entry.label, x + 58, y + 12, { size: 11, weight: "700", color: "#a52b32" });
        drawText(ctx, color.name, x + 58, y + 30, { size: 16, weight: "600", maxWidth: maxWidth - 58 });
        drawText(ctx, `${formatHex(color.hex)} · ${material.name}`, x + 58, y + 46, {
            size: 12,
            color: "#766a60",
            maxWidth: maxWidth - 58
        });
        if (color.reference) {
            drawText(ctx, `Ref. ${color.reference}`, x + 58, y + 58, {
                size: 11,
                color: "#4a4039",
                maxWidth: maxWidth - 58
            });
        }
    });
}

function drawPaletteStrip(ctx, design) {
    const entries = designColorEntries(design);
    const gap = 18;
    const width = (SHEET_WIDTH - 140 - gap * (entries.length - 1)) / entries.length;
    const y = 1032;

    drawSectionLabel(ctx, "Paleta en conjunto", 70, 1010);

    entries.forEach((entry, index) => {
        const x = 70 + index * (width + gap);
        ctx.save();
        roundRect(ctx, x, y, width, 86, 12);
        ctx.fillStyle = entry.color.hex;
        ctx.fill();
        ctx.restore();

        drawText(ctx, entry.label, x, y + 108, { size: 12, weight: "700", color: "#766a60" });
        drawText(ctx, entry.color.name, x, y + 127, { size: 15, weight: "600", maxWidth: width });
        drawText(ctx, formatHex(entry.color.hex), x, y + 146, { size: 14, weight: "700", color: "#a52b32" });
    });
}

function drawNotesAndFrames(ctx, design) {
    drawSectionLabel(ctx, "Notas del pedido", 70, 1215);
    wrapText(ctx, design.order.notes || "Sin notas.", 70, 1241, 520, 25, 5, {
        size: 15,
        color: "#4a4039"
    });

    const usesFrames = design.patternId === "cadenilla";
    drawSectionLabel(ctx, usesFrames ? "Golpes de bordado" : "Materiales y cuidado", 650, 1215);

    if (!usesFrames) {
        const fabricMaterial = getFabricMaterial(design.fabric.materialId);
        const threadMaterials = [...new Set(
            designColorEntries(design)
                .filter(entry => entry.key !== "fabric" && entry.key !== "neckline")
                .map(entry => getThreadMaterial(entry.color.materialId).name)
        )];

        let y = 1242;
        y = wrapText(ctx, fabricMaterial.name, 650, y, 520, 23, 1, {
            size: 16,
            weight: "600",
            color: "#211b18"
        });
        y = wrapText(ctx, fabricMaterial.care, 650, y + 4, 520, 22, 1, {
            size: 14,
            color: "#4a4039"
        });
        wrapText(ctx, `Hilos: ${threadMaterials.join(", ")}.`, 650, y + 10, 520, 22, 1, {
            size: 14,
            color: "#4a4039"
        });
        return;
    }

    const roleName = id => THREAD_ROLES.find(role => role.id === id)?.name || id;
    const roleColor = id => design.threads[id]?.hex || "#cccccc";

    design.frames.slice(0, 4).forEach((frame, index) => {
        const y = 1242 + index * 26;
        const isPanel = frame.type === "panel";
        const type = isPanel ? "Panel diagonal" : getFrameType(frame.type).name;
        const stitch = getStitch(frame.stitch).name;
        const accent = getFrameAccent(frame.accents).name;

        drawSwatch(ctx, 650, y - 9, 12, roleColor(frame.outline), 3);
        drawSwatch(ctx, 666, y - 9, 12, roleColor(frame.fill), 3);
        drawSwatch(ctx, 682, y - 9, 12, roleColor(frame.accent), 3);

        const hasNextFrame = index < design.frames.length - 1;
        const detail = isPanel
            ? `Golpe ${index + 1} · ${type} · ${stitch} · área libre ${Math.round(design.layout.clearWidth * 100)}% × ${Math.round(design.layout.clearHeight * 100)}%`
            : `Golpe ${index + 1} · ${type} · ${stitch} · ${frame.thickness} px${hasNextFrame ? ` · sep. ${frame.gap} px` : ""} · sup. ${frame.topMode === "open" ? "abierta" : "cerrada"}`;

        drawText(ctx, detail, 704, y, { size: 12, weight: "600", maxWidth: 466 });
        drawText(
            ctx,
            `${roleName(frame.outline)} / ${roleName(frame.fill)} / ${roleName(frame.accent)} · ${accent}`,
            704,
            y + 12,
            { size: 10, color: "#766a60", maxWidth: 466 }
        );
    });
}

function drawApproval(ctx, design) {
    const line = (x, y, width) => {
        ctx.save();
        ctx.strokeStyle = "rgba(33, 27, 24, .35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + width, y);
        ctx.stroke();
        ctx.restore();
    };

    drawSectionLabel(ctx, "Aprobación de la clienta", 70, 1360);

    drawText(ctx, "Nombre y firma", 70, 1398, { size: 12, color: "#766a60" });
    line(70, 1426, 430);

    drawText(ctx, "Fecha", 620, 1398, { size: 12, color: "#766a60" });
    line(620, 1426, 220);

    drawText(ctx, "Sello del taller", 900, 1398, { size: 12, color: "#766a60" });
    line(900, 1426, 270);

    ctx.save();
    ctx.strokeStyle = "#211b18";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(70, 1458, 16, 16);
    ctx.restore();

    drawText(
        ctx,
        "Recibí la muestra física de tela e hilo y apruebo los tonos de esta ficha.",
        96,
        1471,
        { size: 13, color: "#4a4039" }
    );

    drawText(
        ctx,
        `Folio ${design.folio} · ${formatDate(design.updatedAt)}`,
        1170,
        1471,
        { size: 11, color: "#766a60", align: "right" }
    );
}

function drawFidelityNote(ctx) {
    ctx.save();
    roundRect(ctx, 70, 1500, SHEET_WIDTH - 140, 96, 16);
    ctx.fillStyle = "rgba(209, 154, 62, .13)";
    ctx.fill();
    ctx.strokeStyle = "rgba(165, 43, 50, .25)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    drawText(ctx, "Fidelidad de color", 92, 1530, {
        size: 14,
        weight: "700",
        color: "#a52b32"
    });
    wrapText(
        ctx,
        "Los valores HEX son la referencia exacta de esta ficha. La pantalla puede variar según su calibración y la luz del lugar: confirma siempre con la carta física de tela e hilo antes de bordar.",
        92,
        1554,
        SHEET_WIDTH - 184,
        24,
        2,
        { size: 14, color: "#4a4039" }
    );
}

function drawFooter(ctx, design) {
    drawDivider(ctx, 1650);
    drawText(ctx, "Refaju Chucuu · Taller de huipiles de cadenilla del Istmo de Tehuantepec", 70, 1682, {
        size: 13,
        color: "#766a60"
    });
    drawText(ctx, `Folio ${design.folio} · ${formatDate(design.updatedAt)}`, SHEET_WIDTH - 70, 1682, {
        size: 13,
        color: "#766a60",
        align: "right"
    });
}

export function buildSheetCanvas(design) {
    const canvas = document.createElement("canvas");
    canvas.width = SHEET_WIDTH;
    canvas.height = SHEET_HEIGHT;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#fffdf7";
    ctx.fillRect(0, 0, SHEET_WIDTH, SHEET_HEIGHT);

    drawStripe(ctx);
    drawText(ctx, "REFAJU CHUCUU", 70, 86, {
        size: 17,
        weight: "700",
        color: "#a52b32"
    });
    drawText(ctx, "Ficha de color y pedido", 70, 134, {
        size: 44,
        weight: "700",
        family: "Fraunces",
        maxWidth: 760
    });
    drawText(ctx, "Taller de huipiles de cadenilla · Istmo de Tehuantepec, Oaxaca", 70, 162, {
        size: 16,
        color: "#766a60"
    });

    drawText(ctx, `Folio ${design.folio}`, SHEET_WIDTH - 70, 104, {
        size: 20,
        weight: "700",
        align: "right"
    });
    drawText(ctx, `Actualizada ${formatDate(design.updatedAt)}`, SHEET_WIDTH - 70, 128, {
        size: 14,
        color: "#766a60",
        align: "right"
    });

    drawDivider(ctx, 188);
    drawPreview(ctx, design);
    drawOrderColumn(ctx, design);
    drawPaletteStrip(ctx, design);
    drawNotesAndFrames(ctx, design);
    drawApproval(ctx, design);
    drawFidelityNote(ctx);
    drawFooter(ctx, design);

    return canvas;
}

function canvasToBlob(canvas) {
    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
            if (blob) resolve(blob);
            else reject(new Error("No se pudo generar la imagen."));
        }, "image/png");
    });
}

export async function buildSheetBlob(design) {
    if (document.fonts?.ready) {
        await document.fonts.ready;
    }
    return canvasToBlob(buildSheetCanvas(design));
}

export async function buildDesignBlob(design) {
    const canvas = document.createElement("canvas");
    canvas.width = 1800;
    canvas.height = 2000;
    renderComposition(canvas.getContext("2d"), design, {
        scale: 2,
        flat: design.texture !== true,
        transparent: false
    });
    return canvasToBlob(canvas);
}

export function slugify(value) {
    return String(value || "huipil")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60) || "huipil";
}

export function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

export function designFilename(design, kind = "ficha") {
    return `${kind}-${slugify(design.name)}-${design.folio.toLowerCase()}.png`;
}
