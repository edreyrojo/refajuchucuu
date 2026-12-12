// Utilidades de color en sRGB.
// Todo el proyecto trabaja con HEX de 6 dígitos para que lo que se ve en
// pantalla, lo que se guarda y lo que se exporta sea exactamente el mismo valor.

export function normalizeHex(value) {
    if (typeof value !== "string") return null;
    let hex = value.trim().replace(/^#/, "");

    if (/^[0-9a-f]{3}$/i.test(hex)) {
        hex = hex.split("").map(char => char + char).join("");
    }

    if (/^[0-9a-f]{6}$/i.test(hex)) {
        return `#${hex.toLowerCase()}`;
    }

    return null;
}

export function hexToRgb(value) {
    const hex = normalizeHex(value) || "#000000";
    return {
        r: parseInt(hex.slice(1, 3), 16),
        g: parseInt(hex.slice(3, 5), 16),
        b: parseInt(hex.slice(5, 7), 16)
    };
}

export function rgbToHex({ r, g, b }) {
    const clamp = channel => Math.max(0, Math.min(255, Math.round(channel)));
    return `#${[r, g, b].map(channel => clamp(channel).toString(16).padStart(2, "0")).join("")}`;
}

export function mix(value, target, amount) {
    const from = hexToRgb(value);
    const to = hexToRgb(target);
    const weight = Math.max(0, Math.min(1, amount));

    return rgbToHex({
        r: from.r + (to.r - from.r) * weight,
        g: from.g + (to.g - from.g) * weight,
        b: from.b + (to.b - from.b) * weight
    });
}

export function withAlpha(value, alpha) {
    const { r, g, b } = hexToRgb(value);
    return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

export function rgbToHsl(value) {
    const { r, g, b } = hexToRgb(value);
    const red = r / 255;
    const green = g / 255;
    const blue = b / 255;
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const delta = max - min;
    let hue = 0;

    if (delta !== 0) {
        if (max === red) hue = ((green - blue) / delta) % 6;
        else if (max === green) hue = (blue - red) / delta + 2;
        else hue = (red - green) / delta + 4;
        hue *= 60;
        if (hue < 0) hue += 360;
    }

    const lightness = (max + min) / 2;
    const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));

    return { h: hue, s: saturation, l: lightness };
}

export function suggestToneName(value) {
    const { h, s, l } = rgbToHsl(value);

    if (l < 0.075) return "Negro";
    if (l > 0.955) return "Blanco";
    if (s < 0.1) {
        if (l < 0.3) return "Gris oscuro";
        if (l > 0.7) return "Gris claro";
        return "Gris";
    }

    let family;

    if (h < 15 || h >= 345) family = "Rojo";
    else if (h < 40) family = "Naranja";
    else if (h < 65) family = "Amarillo";
    else if (h < 150) family = "Verde";
    else if (h < 190) family = "Turquesa";
    else if (h < 240) family = "Azul";
    else if (h < 290) family = "Morado";
    else family = "Rosa";

    if (h >= 290 && h < 345 && l > 0.72) return "Rosa pastel";
    if (h >= 290 && h < 345 && s > 0.6) return "Magenta";
    if (h >= 45 && h < 100 && l < 0.45 && s < 0.6) return "Verde olivo";
    if (h >= 65 && h < 100 && l < 0.38) return "Verde olivo";
    if (h >= 150 && h < 190 && l < 0.42) return "Verde jade";
    if (l < 0.28) return `${family} oscuro`;
    if (l > 0.82) return `${family} claro`;

    return family;
}

export function relativeLuminance(value) {
    const { r, g, b } = hexToRgb(value);
    const channels = [r, g, b].map(channel => {
        const normalized = channel / 255;
        return normalized <= 0.03928
            ? normalized / 12.92
            : Math.pow((normalized + 0.055) / 1.055, 2.4);
    });

    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function contrastRatio(first, second) {
    const a = relativeLuminance(first);
    const b = relativeLuminance(second);
    const lighter = Math.max(a, b);
    const darker = Math.min(a, b);
    return (lighter + 0.05) / (darker + 0.05);
}

export function readableInk(value) {
    return contrastRatio(value, "#211b18") >= contrastRatio(value, "#fffaf0")
        ? "#211b18"
        : "#fffaf0";
}

export function rgbToLab(value) {
    const { r, g, b } = hexToRgb(value);
    const channels = [r, g, b].map(channel => {
        const normalized = channel / 255;
        return normalized > 0.04045
            ? Math.pow((normalized + 0.055) / 1.055, 2.4)
            : normalized / 12.92;
    });

    const x = (channels[0] * 0.4124 + channels[1] * 0.3576 + channels[2] * 0.1805) / 0.95047;
    const y = (channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722) / 1;
    const z = (channels[0] * 0.0193 + channels[1] * 0.1192 + channels[2] * 0.9505) / 1.08883;

    const pivot = channel => channel > 0.008856
        ? Math.cbrt(channel)
        : 7.787 * channel + 16 / 116;

    const fx = pivot(x);
    const fy = pivot(y);
    const fz = pivot(z);

    return {
        l: 116 * fy - 16,
        a: 500 * (fx - fy),
        b: 200 * (fy - fz)
    };
}

// Distancia perceptual CIE76. Es suficiente para avisar cuando dos tonos
// se van a confundir; no pretende sustituir una carta física de hilos.
export function deltaE(first, second) {
    const a = rgbToLab(first);
    const b = rgbToLab(second);
    return Math.sqrt(
        Math.pow(a.l - b.l, 2) +
        Math.pow(a.a - b.a, 2) +
        Math.pow(a.b - b.b, 2)
    );
}

export function formatHex(value) {
    return (normalizeHex(value) || "#000000").toUpperCase();
}

export function formatRgb(value) {
    const { r, g, b } = hexToRgb(value);
    return `rgb(${r}, ${g}, ${b})`;
}
