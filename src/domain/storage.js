import { SCHEMA_VERSION } from "./catalog";
import { sanitizeDesign } from "./design";

const STORAGE_KEY = "refaju-chucuu.v3";
const LEGACY_KEYS = ["refaju-chucuu.v2"];

function emptyWorkspace() {
    return {
        version: SCHEMA_VERSION,
        designs: [],
        draft: null
    };
}

function parseWorkspace(raw) {
    const parsed = JSON.parse(raw);
    const designs = Array.isArray(parsed.designs)
        ? parsed.designs.map(sanitizeDesign)
        : [];
    const draft = parsed.draft ? sanitizeDesign(parsed.draft) : null;

    return {
        version: SCHEMA_VERSION,
        designs,
        draft
    };
}

export function loadWorkspace() {
    if (typeof window === "undefined") return emptyWorkspace();

    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) return parseWorkspace(raw);

        for (const legacyKey of LEGACY_KEYS) {
            const legacyRaw = window.localStorage.getItem(legacyKey);
            if (!legacyRaw) continue;

            const migrated = parseWorkspace(legacyRaw);
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
                version: SCHEMA_VERSION,
                savedAt: new Date().toISOString(),
                designs: migrated.designs,
                draft: migrated.draft
            }));
            return migrated;
        }

        return emptyWorkspace();
    } catch {
        return emptyWorkspace();
    }
}

export function saveWorkspace(workspace) {
    if (typeof window === "undefined") return false;

    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
            version: SCHEMA_VERSION,
            savedAt: new Date().toISOString(),
            designs: workspace.designs,
            draft: workspace.draft
        }));
        return true;
    } catch {
        return false;
    }
}

export function workspaceToJson(workspace) {
    return JSON.stringify({
        app: "refaju-chucuu",
        version: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        designs: workspace.designs,
        draft: workspace.draft
    }, null, 2);
}

export function parseWorkspaceFile(text) {
    const parsed = JSON.parse(text);

    if (!parsed || typeof parsed !== "object") {
        throw new Error("El archivo no tiene el formato esperado.");
    }

    const designs = Array.isArray(parsed.designs)
        ? parsed.designs.map(sanitizeDesign)
        : [];
    const draft = parsed.draft ? sanitizeDesign(parsed.draft) : null;

    if (designs.length === 0 && !draft) {
        throw new Error("El archivo no contiene diseños.");
    }

    return { designs, draft };
}

export { STORAGE_KEY, LEGACY_KEYS };
