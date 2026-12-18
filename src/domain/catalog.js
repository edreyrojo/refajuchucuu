// Catálogo central del taller.
// Aquí viven los materiales, las siluetas, los patrones y las paletas de casa.
// La geometría de cada silueta está en src/render/geometry.js y se enlaza por id.

export const SCHEMA_VERSION = 3;

export const FABRIC_MATERIALS = [
    {
        id: "popelina",
        name: "Popelina de algodón",
        note: "Tela ligera y firme. Es la base más común para huipiles de cadenilla.",
        care: "Lavar a mano con jabón neutro y secar a la sombra."
    },
    {
        id: "lino",
        name: "Lino",
        note: "Caída fresca y textura visible; hace que el bordado resalte.",
        care: "Lavar en frío y planchar húmedo."
    },
    {
        id: "manta",
        name: "Manta de algodón",
        note: "Tradicional, gruesa y resistente; ideal para piezas de uso diario.",
        care: "Lavar a mano y evitar la secadora."
    },
    {
        id: "terciopelo",
        name: "Terciopelo",
        note: "Acabado profundo para piezas de gala; absorbe mucha luz.",
        care: "Se recomienda limpieza en seco."
    },
    {
        id: "gasa",
        name: "Gasa de algodón",
        note: "Muy ligera y transparente; requiere forro y cuidado en el bordado.",
        care: "Lavar a mano sin exprimir."
    }
];

export const THREAD_MATERIALS = [
    {
        id: "nylon",
        name: "Hilo de nylon (cadenilla)",
        note: "Brillo alto y cuerpo. Es el acabado clásico de la cadenilla istmeña.",
        care: "Resiste el lavado; cuidar el contacto con calor."
    },
    {
        id: "algodon-perle",
        name: "Algodón perlé",
        note: "Mate, suave y con buen cuerpo; ideal para piezas de uso diario.",
        care: "Puede encoger; lavar en frío."
    },
    {
        id: "seda",
        name: "Seda",
        note: "Brillo fino y caída; para piezas de gala.",
        care: "Se recomienda limpieza en seco."
    },
    {
        id: "metalico",
        name: "Hilo metálico",
        note: "Acento brillante para centros y remates.",
        care: "Evitar la fricción y el lavado frecuente."
    }
];

export const PROPORTIONS = [
    {
        id: "square",
        name: "Cuadrada",
        description: "Ancho y alto casi iguales, con corte recto y ancho uniforme."
    },
    {
        id: "long",
        name: "Alargada",
        description: "Un poco más larga que ancha, manteniendo el corte rectangular."
    }
];

export const NECKLINE_SHAPES = [
    { id: "round", name: "Redondo" },
    { id: "square", name: "Cuadrado" }
];

export const STITCHES = [
    { id: "cadenilla", name: "Cadenilla" },
    { id: "zigzag", name: "Zigzag" },
    { id: "recto", name: "Recto" }
];

export const FRAME_TYPES = [
    { id: "concentric", name: "Golpe concéntrico" },
    { id: "diagonal", name: "Banda diagonal" },
    { id: "borde", name: "Borde exterior (celosía)" },
    { id: "bordado", name: "Borde interior (bordado)" },
    { id: "panel", name: "Panel diagonal (llenado)" }
];

export const FRAME_ACCENTS = [
    { id: "none", name: "Sin acentos" },
    { id: "corners", name: "Esquinas" },
    { id: "centers", name: "Centros" }
];

export const FRAME_TOP_MODES = [
    { id: "open", name: "Abierta al hombro" },
    { id: "closed", name: "Cerrada (golpe completo)" }
];

export const THREAD_ROLES = [
    { id: "base", name: "Base" },
    { id: "contrast", name: "Contraste" },
    { id: "accent", name: "Acento" }
];

export const CLASSIC_FRAMES = [
    {
        id: "frame-1",
        type: "diagonal",
        stitch: "cadenilla",
        thickness: 48,
        gap: 12,
        outline: "base",
        fill: "contrast",
        accent: "accent",
        accents: "corners",
        topMode: "closed"
    },
    {
        id: "frame-2",
        type: "concentric",
        stitch: "cadenilla",
        thickness: 12,
        gap: 8,
        outline: "base",
        fill: "contrast",
        accent: "accent",
        accents: "centers",
        topMode: "closed"
    },
    {
        id: "frame-3",
        type: "concentric",
        stitch: "zigzag",
        thickness: 8,
        gap: 0,
        outline: "contrast",
        fill: "base",
        accent: "accent",
        accents: "none",
        topMode: "closed"
    }
];

export const CLASSIC_LAYOUT = {
    topMargin: 0,
    sideMargin: 30,
    bottomMargin: 42,
    clearPadding: 16,
    clearWidth: 0.3,
    clearHeight: 0.3,
    clearOffsetY: 0
};

export const PATTERNS = [
    {
        id: "cadenilla",
        name: "Cadenilla",
        card: "Cadenilla",
        icon: "link",
        description: "Golpes concéntricos, bandas diagonales o panel de cuerpo completo. Cuello y área central libre con color propio.",
        slots: [
            {
                key: "base",
                label: "Hilo base y contorno",
                short: "Base",
                hint: "Contorno, rombos y bordes",
                defaultName: "Hilo base"
            },
            {
                key: "contrast",
                label: "Contraste y relleno",
                short: "Contraste",
                hint: "Relleno y bandas",
                defaultName: "Hilo de contraste"
            },
            {
                key: "accent",
                label: "Dientes y centros",
                short: "Acento",
                hint: "Acentos, centros y detalles",
                defaultName: "Hilo de acento"
            }
        ]
    }
];

export const ORDER_STATUSES = [
    { id: "borrador", label: "Borrador" },
    { id: "confirmado", label: "Confirmado" },
    { id: "en-bordado", label: "En bordado" },
    { id: "entregado", label: "Entregado" }
];

// Presets de color con nombre y referencia de trabajo. La referencia es un
// texto libre: puede ser el número del proveedor, el nombre de la carta de
// hilos o una nota para la persona que borda.
export const COLOR_PRESETS = {
    fabric: [
        { name: "Verde olivo oscuro", hex: "#4b4a2b", reference: "Popelina olivo 24" },
        { name: "Rojo cochinilla", hex: "#7c1f2d", reference: "Popelina vino 12" },
        { name: "Azul marino", hex: "#1f2e4d", reference: "Popelina marino 08" },
        { name: "Negro", hex: "#1d1c1a", reference: "Popelina negra 01" },
        { name: "Crudo", hex: "#e8dcc3", reference: "Manta cruda 03" },
        { name: "Verde jade", hex: "#1f5b4e", reference: "Popelina jade 31" }
    ],
    base: [
        { name: "Fucsia intenso", hex: "#c2186b", reference: "Nylon 802" },
        { name: "Magenta", hex: "#d81b7a", reference: "Nylon 815" },
        { name: "Rojo carmesí", hex: "#a5122f", reference: "Nylon 204" },
        { name: "Azul rey", hex: "#1746a2", reference: "Nylon 410" },
        { name: "Verde esmeralda", hex: "#0f7a5a", reference: "Nylon 523" },
        { name: "Naranja", hex: "#e0641c", reference: "Nylon 610" },
        { name: "Morado", hex: "#6b2d8b", reference: "Nylon 703" },
        { name: "Negro", hex: "#1d1c1a", reference: "Nylon 001" }
    ],
    contrast: [
        { name: "Rosa pastel", hex: "#f3a7c4", reference: "Nylon 105" },
        { name: "Rosa palo", hex: "#e8b4b8", reference: "Nylon 108" },
        { name: "Coral", hex: "#f08a6a", reference: "Nylon 620" },
        { name: "Amarillo mantequilla", hex: "#f2d27a", reference: "Nylon 302" },
        { name: "Verde menta", hex: "#a8d5ba", reference: "Nylon 531" },
        { name: "Azul cielo", hex: "#a9c8e8", reference: "Nylon 420" },
        { name: "Lila", hex: "#c9b3e0", reference: "Nylon 712" },
        { name: "Blanco hueso", hex: "#f7f0dd", reference: "Nylon 005" }
    ],
    accent: [
        { name: "Blanco crema", hex: "#f7f0dd", reference: "Nylon 005" },
        { name: "Blanco puro", hex: "#ffffff", reference: "Nylon 000" },
        { name: "Amarillo oro", hex: "#e8b33a", reference: "Nylon 305" },
        { name: "Negro", hex: "#1d1c1a", reference: "Nylon 001" },
        { name: "Verde olivo", hex: "#8a8b4f", reference: "Nylon 540" },
        { name: "Rosa fuerte", hex: "#ef5da8", reference: "Nylon 110" }
    ]
};

COLOR_PRESETS.generic = COLOR_PRESETS.base;

function classicConfig(necklineColor) {
    return {
        proportion: "long",
        includeSkirt: false,
        neckline: {
            shape: "round",
            slit: false,
            stitch: "cadenilla",
            thickness: 10,
            color: necklineColor
        },
        frames: CLASSIC_FRAMES.map(frame => ({ ...frame })),
        layout: { ...CLASSIC_LAYOUT }
    };
}

const CREAM = { name: "Blanco crema", hex: "#f7f0dd", reference: "Nylon 005" };
const WHITE = { name: "Blanco puro", hex: "#ffffff", reference: "Nylon 000" };

export const HOUSE_PALETTES = [
    {
        id: "magenta-limon",
        name: "Magenta y limón",
        subtitle: "Tela magenta, panel de celosía limón y azul marino",
        patternId: "cadenilla",
        proportion: "square",
        includeSkirt: false,
        fabric: { name: "Magenta profundo", hex: "#8a073d", reference: "Tela magenta 01" },
        threads: {
            base: { name: "Azul marino profundo", hex: "#0d1b3a", reference: "Hilo navy 01" },
            contrast: { name: "Verde limón", hex: "#c9d94a", reference: "Hilo limón 02" },
            accent: { name: "Limón claro", hex: "#e6f07a", reference: "Hilo limón 03" }
        },
        neckline: {
            shape: "round",
            slit: false,
            stitch: "cadenilla",
            thickness: 12,
            color: { name: "Verde limón", hex: "#c9d94a", reference: "Hilo limón 02" }
        },
        frames: [
            {
                id: "frame-1",
                type: "panel",
                stitch: "cadenilla",
                thickness: 60,
                gap: 0,
                outline: "base",
                fill: "contrast",
                accent: "accent",
                accents: "corners",
                topMode: "open"
            }
        ],
        layout: {
            topMargin: 0,
            sideMargin: 70,
            bottomMargin: 85,
            clearPadding: 0,
            clearWidth: 0.36,
            clearHeight: 0.31,
            clearOffsetY: -0.1
        }
    },
    {
        id: "refaju-olivo",
        name: "Refaju Chucuu",
        subtitle: "Olivo oscuro, fucsia, rosa y crema",
        patternId: "cadenilla",
        fabric: { name: "Verde olivo oscuro", hex: "#4b4a2b", reference: "Popelina olivo 24" },
        threads: {
            base: { name: "Fucsia intenso", hex: "#c2186b", reference: "Nylon 802" },
            contrast: { name: "Rosa pastel", hex: "#f3a7c4", reference: "Nylon 105" },
            accent: CREAM
        },
        ...classicConfig(CREAM)
    },
    {
        id: "cochinilla-oro",
        name: "Cochinilla y oro",
        subtitle: "Rojo profundo con hilos dorados",
        patternId: "cadenilla",
        fabric: { name: "Rojo cochinilla", hex: "#7c1f2d", reference: "Popelina vino 12" },
        threads: {
            base: { name: "Amarillo oro", hex: "#e8b33a", reference: "Nylon 305" },
            contrast: { name: "Amarillo mantequilla", hex: "#f2d27a", reference: "Nylon 302" },
            accent: CREAM
        },
        ...classicConfig(CREAM)
    },
    {
        id: "noche-juchitan",
        name: "Noche de Juchitán",
        subtitle: "Azul marino con rosa y crema",
        patternId: "cadenilla",
        fabric: { name: "Azul marino", hex: "#1f2e4d", reference: "Popelina marino 08" },
        threads: {
            base: { name: "Magenta", hex: "#d81b7a", reference: "Nylon 815" },
            contrast: { name: "Rosa pastel", hex: "#f3a7c4", reference: "Nylon 105" },
            accent: CREAM
        },
        ...classicConfig(CREAM)
    },
    {
        id: "crudo-jade",
        name: "Crudo y jade",
        subtitle: "Tela natural con verdes frescos",
        patternId: "cadenilla",
        fabric: { name: "Crudo", hex: "#e8dcc3", reference: "Manta cruda 03" },
        threads: {
            base: { name: "Verde esmeralda", hex: "#0f7a5a", reference: "Nylon 523" },
            contrast: { name: "Verde menta", hex: "#a8d5ba", reference: "Nylon 531" },
            accent: WHITE
        },
        ...classicConfig(WHITE)
    },
    {
        id: "oro-negro-calado",
        name: "Oro viejo sobre negro",
        subtitle: "Borde exterior calado y borde interior bordado en hilos dorados",
        patternId: "cadenilla",
        proportion: "long",
        includeSkirt: false,
        fabric: { name: "Negro", hex: "#1d1c1a", reference: "Popelina negra 01" },
        threads: {
            base: { name: "Oro viejo", hex: "#9c6b18", reference: "Nylon 309" },
            contrast: { name: "Amarillo oro", hex: "#e8b33a", reference: "Nylon 305" },
            accent: CREAM
        },
        neckline: {
            shape: "round",
            slit: false,
            stitch: "cadenilla",
            thickness: 12,
            color: { name: "Amarillo oro", hex: "#e8b33a", reference: "Nylon 305" }
        },
        frames: [
            {
                id: "frame-1",
                type: "borde",
                stitch: "cadenilla",
                thickness: 42,
                gap: 14,
                outline: "base",
                fill: "contrast",
                accent: "accent",
                accents: "none",
                topMode: "closed"
            },
            {
                id: "frame-2",
                type: "bordado",
                stitch: "cadenilla",
                thickness: 26,
                gap: 0,
                outline: "base",
                fill: "contrast",
                accent: "accent",
                accents: "none",
                topMode: "closed"
            }
        ],
        layout: { ...CLASSIC_LAYOUT }
    }
];

export function getPattern(id) {
    return PATTERNS.find(pattern => pattern.id === id) || PATTERNS[0];
}

export function getProportion(id) {
    return PROPORTIONS.find(proportion => proportion.id === id) || PROPORTIONS[1];
}

export function getNecklineShape(id) {
    return NECKLINE_SHAPES.find(shape => shape.id === id) || NECKLINE_SHAPES[0];
}

export function getStitch(id) {
    return STITCHES.find(stitch => stitch.id === id) || STITCHES[0];
}

export function getFrameType(id) {
    return FRAME_TYPES.find(type => type.id === id) || FRAME_TYPES[0];
}

export function getFrameAccent(id) {
    return FRAME_ACCENTS.find(accent => accent.id === id) || FRAME_ACCENTS[0];
}

export function getFabricMaterial(id) {
    return FABRIC_MATERIALS.find(material => material.id === id) || FABRIC_MATERIALS[0];
}

export function getThreadMaterial(id) {
    return THREAD_MATERIALS.find(material => material.id === id) || THREAD_MATERIALS[0];
}

export function getSlotDefinitions(patternId) {
    return getPattern(patternId).slots;
}

export function getPresetsForSlot(slotKey) {
    return COLOR_PRESETS[slotKey] || COLOR_PRESETS.generic;
}
