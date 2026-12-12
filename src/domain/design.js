import {
    SCHEMA_VERSION,
    ORDER_STATUSES,
    THREAD_ROLES,
    CLASSIC_FRAMES,
    CLASSIC_LAYOUT,
    HOUSE_PALETTES,
    getPattern,
    getProportion,
    getNecklineShape,
    getStitch,
    getFrameType,
    getFrameAccent,
    getFabricMaterial,
    getThreadMaterial,
    getSlotDefinitions
} from "./catalog";
import {
    normalizeHex,
    suggestToneName,
    deltaE,
    contrastRatio
} from "./colors";

const DEFAULT_FABRIC = {
    hex: "#4b4a2b",
    name: "Verde olivo oscuro",
    reference: "Popelina olivo 24",
    materialId: "popelina"
};

const DEFAULT_THREADS = {
    base: { hex: "#c2186b", name: "Fucsia intenso", reference: "Nylon 802", materialId: "nylon" },
    contrast: { hex: "#f3a7c4", name: "Rosa pastel", reference: "Nylon 105", materialId: "nylon" },
    accent: { hex: "#f7f0dd", name: "Blanco crema", reference: "Nylon 005", materialId: "nylon" }
};

const PHOTO_PALETTE = HOUSE_PALETTES.find(palette => palette.id === "magenta-limon") || HOUSE_PALETTES[0];


export function newId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }

    return `dis-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function nowIso() {
    return new Date().toISOString();
}

function folioFrom(id) {
    return `RC-${String(id).replace(/[^a-z0-9]/gi, "").slice(0, 6).toUpperCase()}`;
}

function cleanText(value, fallback = "") {
    return typeof value === "string" ? value : fallback;
}

function clampNumber(value, min, max, fallback) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.max(min, Math.min(max, number));
}

function sanitizeColor(raw, fallback, kind) {
    const source = raw && typeof raw === "object" ? raw : {};
    const hex = normalizeHex(source.hex) || fallback.hex;
    const name = cleanText(source.name, "").trim()
        || (hex === fallback.hex ? fallback.name : suggestToneName(hex));
    const reference = typeof source.reference === "string" ? source.reference : fallback.reference;
    const allowedMaterial = kind === "fabric" ? getFabricMaterial(source.materialId) : getThreadMaterial(source.materialId);
    const fallbackMaterial = kind === "fabric" ? getFabricMaterial(fallback.materialId) : getThreadMaterial(fallback.materialId);

    return {
        hex,
        name,
        reference,
        materialId: allowedMaterial.id || fallbackMaterial.id
    };
}

function sanitizeOrder(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    const statusId = ORDER_STATUSES.some(status => status.id === source.status)
        ? source.status
        : "borrador";

    return {
        customer: cleanText(source.customer),
        contact: cleanText(source.contact),
        dueDate: cleanText(source.dueDate),
        status: statusId,
        notes: cleanText(source.notes)
    };
}

function legacyProportion(source) {
    if (source.proportion) return source.proportion;
    return source.templateId === "square" ? "square" : "long";
}

function sanitizeFrame(raw, index) {
    const source = raw && typeof raw === "object" ? raw : {};
    const roleIds = THREAD_ROLES.map(role => role.id);

    return {
        id: cleanText(source.id).trim() || `frame-${index + 1}`,
        type: getFrameType(source.type).id,
        stitch: getStitch(source.stitch).id,
        thickness: clampNumber(source.thickness, 4, 60, index === 0 ? 48 : 12),
        gap: clampNumber(source.gap, 0, 20, index === 0 ? 10 : 8),
        outline: roleIds.includes(source.outline) ? source.outline : "base",
        fill: roleIds.includes(source.fill) ? source.fill : "contrast",
        accent: roleIds.includes(source.accent) ? source.accent : "accent",
        accents: getFrameAccent(source.accents).id,
        topMode: source.topMode === "open" ? "open" : "closed"
    };
}

function sanitizeFrames(raw) {
    const source = Array.isArray(raw) ? raw.slice(0, 4) : [];
    const frames = source.map(sanitizeFrame);

    if (frames.length === 0) {
        return CLASSIC_FRAMES.map(frame => ({ ...frame }));
    }

    const panel = frames.find(frame => frame.type === "panel");
    if (panel) return [panel];

    return frames;
}

function sanitizeNeckline(raw, threads) {
    const source = raw && typeof raw === "object" ? raw : {};
    const fallbackColor = threads.accent || DEFAULT_THREADS.accent;

    return {
        shape: getNecklineShape(source.shape).id,
        slit: source.slit === true,
        stitch: getStitch(source.stitch).id,
        thickness: clampNumber(source.thickness, 4, 24, 10),
        color: sanitizeColor(source.color, fallbackColor, "thread")
    };
}

function sanitizeLayout(raw) {
    const source = raw && typeof raw === "object" ? raw : {};

    return {
        topMargin: clampNumber(source.topMargin, 0, 60, CLASSIC_LAYOUT.topMargin),
        sideMargin: clampNumber(source.sideMargin, 10, 80, CLASSIC_LAYOUT.sideMargin),
        bottomMargin: clampNumber(source.bottomMargin, 10, 120, CLASSIC_LAYOUT.bottomMargin),
        clearPadding: clampNumber(source.clearPadding, 0, 40, CLASSIC_LAYOUT.clearPadding),
        clearWidth: clampNumber(source.clearWidth, 0.15, 0.6, CLASSIC_LAYOUT.clearWidth),
        clearHeight: clampNumber(source.clearHeight, 0.15, 0.6, CLASSIC_LAYOUT.clearHeight),
        clearOffsetY: clampNumber(source.clearOffsetY, -0.3, 0.3, CLASSIC_LAYOUT.clearOffsetY)
    };
}

export function sanitizeDesign(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    const id = cleanText(source.id).trim() || newId();
    const pattern = getPattern(source.patternId);
    const proportion = getProportion(legacyProportion(source));
    const threads = {};

    ["base", "contrast", "accent"].forEach(key => {
        threads[key] = sanitizeColor(source.threads?.[key], DEFAULT_THREADS[key], "thread");
    });

    const createdAt = cleanText(source.createdAt).trim() || nowIso();
    const updatedAt = cleanText(source.updatedAt).trim() || createdAt;

    return {
        version: SCHEMA_VERSION,
        id,
        folio: cleanText(source.folio).trim() || folioFrom(id),
        name: cleanText(source.name).trim() || "Huipil de cadenilla",
        proportion: proportion.id,
        patternId: pattern.id,
        includeSkirt: source.includeSkirt === true,
        texture: source.texture === true,
        fabric: sanitizeColor(source.fabric, DEFAULT_FABRIC, "fabric"),
        threads,
        neckline: sanitizeNeckline(source.neckline, threads),
        frames: sanitizeFrames(source.frames),
        layout: sanitizeLayout(source.layout),
        order: sanitizeOrder(source.order),
        createdAt,
        updatedAt
    };
}

export function createDesign(overrides = {}) {
    const id = newId();
    const now = nowIso();
    const baseThreads = {
        base: { ...PHOTO_PALETTE.threads.base, materialId: "nylon" },
        contrast: { ...PHOTO_PALETTE.threads.contrast, materialId: "nylon" },
        accent: { ...PHOTO_PALETTE.threads.accent, materialId: "nylon" }
    };

    const base = {
        version: SCHEMA_VERSION,
        id,
        folio: folioFrom(id),
        name: `Huipil ${PHOTO_PALETTE.name}`,
        proportion: PHOTO_PALETTE.proportion || "square",
        patternId: PHOTO_PALETTE.patternId || "cadenilla",
        includeSkirt: PHOTO_PALETTE.includeSkirt === true,
        texture: false,
        fabric: { ...PHOTO_PALETTE.fabric, materialId: "popelina" },
        threads: baseThreads,
        neckline: {
            ...PHOTO_PALETTE.neckline,
            color: { ...PHOTO_PALETTE.neckline.color, materialId: "nylon" }
        },
        frames: PHOTO_PALETTE.frames.map(frame => ({ ...frame })),
        layout: { ...PHOTO_PALETTE.layout },
        order: {
            customer: "",
            contact: "",
            dueDate: "",
            status: "borrador",
            notes: ""
        },
        createdAt: now,
        updatedAt: now
    };

    const merged = {
        ...base,
        ...overrides,
        threads: {
            ...baseThreads,
            ...(overrides.threads || {})
        },
        neckline: {
            ...base.neckline,
            ...(overrides.neckline || {}),
            color: {
                ...base.neckline.color,
                ...(overrides.neckline?.color || {})
            }
        },
        frames: overrides.frames || base.frames,
        layout: {
            ...base.layout,
            ...(overrides.layout || {})
        },
        order: {
            ...base.order,
            ...(overrides.order || {})
        }
    };

    return sanitizeDesign(merged);
}

export function designColorEntries(design) {
    const slots = getSlotDefinitions(design.patternId);
    const entries = [{ key: "fabric", label: "Tela", fullLabel: "Tela", color: design.fabric }];

    slots.forEach(slot => {
        entries.push({
            key: slot.key,
            label: slot.short,
            fullLabel: slot.label,
            color: design.threads[slot.key] || DEFAULT_THREADS[slot.key]
        });
    });

    entries.push({
        key: "neckline",
        label: "Cuello",
        fullLabel: "Contorno del cuello",
        color: design.neckline.color
    });

    return entries;
}

export function designDiagnostics(design) {
    const slots = getSlotDefinitions(design.patternId);
    const messages = [];

    for (let index = 0; index < slots.length; index += 1) {
        for (let next = index + 1; next < slots.length; next += 1) {
            const first = design.threads[slots[index].key];
            const second = design.threads[slots[next].key];
            const distance = deltaE(first.hex, second.hex);

            if (distance < 10) {
                messages.push({
                    level: "warn",
                    text: `${slots[index].short} y ${slots[next].short} son muy parecidos (ΔE ${distance.toFixed(1)}).`
                });
            }
        }
    }

    slots.forEach(slot => {
        const color = design.threads[slot.key];
        const distance = deltaE(color.hex, design.fabric.hex);
        const contrast = contrastRatio(color.hex, design.fabric.hex);

        if (distance < 22) {
            messages.push({
                level: "warn",
                text: `${slot.short} se parece mucho al color de la tela (ΔE ${distance.toFixed(1)}).`
            });
        } else if (contrast < 1.35) {
            messages.push({
                level: "info",
                text: `${slot.short} tiene poco contraste de luminosidad sobre la tela; revisa la muestra física.`
            });
        }
    });

    const necklineDistance = deltaE(design.neckline.color.hex, design.fabric.hex);
    if (necklineDistance < 22) {
        messages.push({
            level: "warn",
            text: `El color del cuello se parece mucho al color de la tela (ΔE ${necklineDistance.toFixed(1)}).`
        });
    }

    return messages;
}

export function frameCountLabel(count) {
    return `${count} ${count === 1 ? "marco" : "marcos"}`;
}

export function statusLabel(statusId) {
    return ORDER_STATUSES.find(status => status.id === statusId)?.label || "Borrador";
}

export function statusTone(statusId) {
    switch (statusId) {
        case "confirmado":
            return "border-teal/40 bg-teal/10 text-teal";
        case "en-bordado":
            return "border-gold/60 bg-gold/15 text-[#7a5412]";
        case "entregado":
            return "border-ink/25 bg-ink/10 text-ink";
        default:
            return "border-wine/30 bg-wine/10 text-wine";
    }
}
