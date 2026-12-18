import React, { useEffect, useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
import {
    deltaE,
    formatRgb,
    normalizeHex,
    suggestToneName
} from "../domain/colors";

const fieldLabelClass = "text-[9px] font-bold uppercase tracking-wide text-muted";

export default function ColorField({
    label,
    hint,
    color,
    onChange,
    presets = [],
    materials = null,
    materialLabel = "Material",
    compareWith = null,
    onCopy,
    slotKey = undefined
}) {
    const [hexDraft, setHexDraft] = useState(color.hex);
    const [copied, setCopied] = useState(false);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        setHexDraft(color.hex);
    }, [color.hex]);

    const update = patch => onChange({ ...color, ...patch });

    const patchForHex = value => {
        const normalized = normalizeHex(value);
        if (!normalized) return null;

        const match = presets.find(preset => preset.hex.toLowerCase() === normalized.toLowerCase());
        if (match) {
            return { hex: normalized, name: match.name, reference: match.reference };
        }

        const nameWasPreset = presets.some(preset => preset.name === color.name);
        const nameWasSuggested = color.name === suggestToneName(color.hex);
        const referenceWasPreset = presets.some(preset => preset.reference === color.reference);

        if (!color.name?.trim() || nameWasPreset || nameWasSuggested) {
            return {
                hex: normalized,
                name: suggestToneName(normalized),
                reference: referenceWasPreset ? "" : color.reference
            };
        }

        return { hex: normalized };
    };

    const applyHex = (value, commit = false) => {
        setHexDraft(value);
        const patch = patchForHex(value);

        if (patch) {
            update(patch);
        } else if (commit) {
            setHexDraft(color.hex);
        }
    };

    const copyColor = async () => {
        if (!onCopy) return;
        await onCopy(color);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
    };

    const distance = compareWith ? deltaE(color.hex, compareWith) : null;
    const distanceTone = distance !== null
        ? distance < 22
            ? "border-gold/50 bg-gold/15 text-[#7a5412]"
            : "border-teal/30 bg-teal/10 text-teal"
        : "";

    return (
        <div
            data-color-slot={slotKey}
            className="@container rounded-2xl border border-ink/15 bg-paper p-2.5 sm:p-3"
        >
            <div className="flex flex-wrap items-start justify-between gap-1.5">
                <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-ink sm:text-xs">{label}</p>
                    {hint && (
                        <p className="mt-0.5 text-[10px] leading-snug text-muted">{hint}</p>
                    )}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                    {distance !== null && (
                        <span className={`rounded-full border px-2 py-0.5 text-[9px] font-bold ${distanceTone}`}>
                            ΔE {distance.toFixed(0)} vs tela
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={() => setExpanded(value => !value)}
                        aria-expanded={expanded}
                        className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-ink/15 bg-white px-2 text-[9px] font-bold text-ink transition hover:bg-cream"
                    >
                        {expanded ? "Ocultar" : "Detalles"}
                        <ChevronDown
                            size={12}
                            className={`text-muted transition-transform ${expanded ? "rotate-180" : ""}`}
                        />
                    </button>
                </div>
            </div>

            <div className="mt-2 flex items-center gap-2.5">
                <label
                    className="relative h-14 w-14 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 border-ink/70 focus-within:ring-2 focus-within:ring-wine focus-within:ring-offset-2"
                    style={{ backgroundColor: color.hex }}
                    title="Abrir selector de color"
                >
                    <input
                        type="color"
                        value={color.hex}
                        onChange={event => {
                            const patch = patchForHex(event.target.value);
                            if (patch) update(patch);
                        }}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        aria-label={`Elegir color para ${label}`}
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-ink/75 py-0.5 text-center text-[8px] font-bold tracking-wide text-paper">
                        CAMBIAR
                    </span>
                </label>

                {presets.length > 0 && (
                    <div className="flex min-w-0 flex-1 flex-wrap content-center gap-1.5">
                        {presets.map(preset => {
                            const selected = color.hex.toLowerCase() === preset.hex.toLowerCase();

                            return (
                                <button
                                    key={`${preset.name}-${preset.hex}`}
                                    type="button"
                                    onClick={() => update({
                                        hex: preset.hex,
                                        name: preset.name,
                                        reference: preset.reference
                                    })}
                                    aria-pressed={selected}
                                    className={`grid h-7 w-7 place-items-center rounded-full border-2 transition hover:scale-110 ${
                                        selected
                                            ? "border-ink ring-2 ring-gold"
                                            : "border-white shadow-[0_0_0_1px_rgba(33,27,24,.25)]"
                                    }`}
                                    style={{ backgroundColor: preset.hex }}
                                    title={`${preset.name} · ${preset.hex} · ${preset.reference}`}
                                    aria-label={`Usar ${preset.name} (${preset.hex})`}
                                >
                                    {selected && (
                                        <span className="h-1.5 w-1.5 rounded-full bg-white/90" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {expanded && (
                <div className="mt-2.5 border-t border-dashed border-ink/15 pt-2.5">
                    <div className="grid grid-cols-2 gap-2 @md:grid-cols-[7.25rem_minmax(0,1fr)_minmax(0,1fr)]">
                        <label className="block min-w-0">
                            <span className={`block ${fieldLabelClass}`}>HEX</span>
                            <input
                                value={hexDraft}
                                onChange={event => applyHex(event.target.value)}
                                onBlur={() => applyHex(hexDraft, true)}
                                onKeyDown={event => {
                                    if (event.key === "Enter") {
                                        event.preventDefault();
                                        applyHex(hexDraft, true);
                                        event.currentTarget.blur();
                                    }
                                }}
                                inputMode="text"
                                autoCapitalize="characters"
                                spellCheck={false}
                                aria-label={`Código HEX de ${label}`}
                                className="mt-0.5 min-h-9 w-full rounded-lg border border-ink/25 bg-white px-2 font-mono text-[11px] font-bold uppercase text-ink outline-none focus:border-wine focus:ring-2 focus:ring-wine/20"
                            />
                        </label>

                        <label className="block min-w-0">
                            <span className={`block ${fieldLabelClass}`}>Nombre del tono</span>
                            <input
                                value={color.name}
                                onChange={event => update({ name: event.target.value })}
                                placeholder="Nombre del tono"
                                aria-label={`Nombre del tono de ${label}`}
                                className="mt-0.5 min-h-9 w-full rounded-lg border border-ink/25 bg-white px-2 text-[11px] font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted/70 focus:border-wine focus:ring-2 focus:ring-wine/20"
                            />
                        </label>

                        <div className="col-span-2 min-w-0 @md:col-span-1">
                            <span className={`block ${fieldLabelClass}`}>Referencia</span>
                            <div className="mt-0.5 flex">
                                <input
                                    value={color.reference}
                                    onChange={event => update({ reference: event.target.value })}
                                    placeholder="Tela o hilo"
                                    aria-label={`Referencia de ${label}`}
                                    className="min-h-9 min-w-0 flex-1 rounded-l-lg border border-r-0 border-ink/20 bg-white px-2 text-[11px] text-ink outline-none placeholder:text-muted/70 focus:border-wine focus:ring-2 focus:ring-wine/20"
                                />
                                <button
                                    type="button"
                                    onClick={copyColor}
                                    className="grid min-h-9 w-9 shrink-0 place-items-center rounded-r-lg border border-ink/20 bg-white text-ink transition hover:bg-cream"
                                    title="Copiar HEX, nombre y referencia"
                                    aria-label={copied ? "Color copiado" : "Copiar color"}
                                >
                                    {copied ? <Check size={13} className="text-teal" /> : <Copy size={13} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="mt-2 grid gap-2 @sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] @sm:items-end">
                        {materials && (
                            <label className="block min-w-0">
                                <span className={`block ${fieldLabelClass}`}>{materialLabel}</span>
                                <select
                                    id={`material-${label}`}
                                    value={color.materialId}
                                    onChange={event => update({ materialId: event.target.value })}
                                    className="mt-0.5 min-h-9 w-full rounded-lg border border-ink/20 bg-white px-2 text-[11px] text-ink outline-none focus:border-wine focus:ring-2 focus:ring-wine/20"
                                >
                                    {materials.map(material => (
                                        <option key={material.id} value={material.id}>
                                            {material.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        )}

                        <p className="font-mono text-[9px] leading-tight text-muted @sm:pb-2 @sm:text-right">
                            {formatRgb(color.hex)} · Tono {suggestToneName(color.hex).toLowerCase()}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
