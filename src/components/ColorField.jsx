import React, { useEffect, useState } from "react";
import { Copy } from "lucide-react";
import {
    deltaE,
    formatHex,
    formatRgb,
    normalizeHex,
    suggestToneName
} from "../domain/colors";

export default function ColorField({
    label,
    hint,
    color,
    onChange,
    presets = [],
    materials = null,
    materialLabel = "Material",
    compareWith = null,
    onCopy
}) {
    const [hexDraft, setHexDraft] = useState(color.hex);
    const [copied, setCopied] = useState(false);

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
        <div className="rounded-2xl border border-ink/15 bg-paper p-3">
            <div className="flex items-start gap-3">
                <label
                    className="relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 border-ink/70 focus-within:ring-2 focus-within:ring-wine focus-within:ring-offset-2"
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
                    <span className="absolute inset-x-0 bottom-0 bg-ink/75 py-0.5 text-center text-[9px] font-bold tracking-wide text-paper">
                        CAMBIAR
                    </span>
                </label>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <p className="text-xs font-bold text-ink">{label}</p>
                        {distance !== null && (
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${distanceTone}`}>
                                ΔE {distance.toFixed(0)} vs tela
                            </span>
                        )}
                    </div>
                    {hint && <p className="mt-0.5 text-[11px] leading-snug text-muted">{hint}</p>}

                    <div className="mt-2 grid grid-cols-2 gap-2">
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
                            className="min-h-10 w-full rounded-lg border border-ink/25 bg-white px-2 font-mono text-[12px] font-bold uppercase text-ink outline-none focus:border-wine focus:ring-2 focus:ring-wine/20"
                        />
                        <input
                            value={color.name}
                            onChange={event => update({ name: event.target.value })}
                            placeholder="Nombre del tono"
                            aria-label={`Nombre del tono de ${label}`}
                            className="min-h-10 w-full rounded-lg border border-ink/25 bg-white px-2 text-[12px] font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted/70 focus:border-wine focus:ring-2 focus:ring-wine/20"
                        />
                    </div>

                    <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
                        <input
                            value={color.reference}
                            onChange={event => update({ reference: event.target.value })}
                            placeholder="Referencia de tela o hilo"
                            aria-label={`Referencia de ${label}`}
                            className="min-h-10 w-full rounded-lg border border-ink/20 bg-white px-2 text-[11px] text-ink outline-none placeholder:text-muted/70 focus:border-wine focus:ring-2 focus:ring-wine/20"
                        />
                        <button
                            type="button"
                            onClick={copyColor}
                            className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-ink/20 bg-white px-2 text-[10px] font-bold text-ink transition hover:bg-cream"
                            title="Copiar HEX, nombre y referencia"
                        >
                            <Copy size={12} />
                            {copied ? "Copiado" : "Copiar"}
                        </button>
                    </div>

                    {materials && (
                        <div className="mt-2">
                            <label className="text-[10px] font-bold uppercase tracking-wide text-muted" htmlFor={`material-${label}`}>
                                {materialLabel}
                            </label>
                            <select
                                id={`material-${label}`}
                                value={color.materialId}
                                onChange={event => update({ materialId: event.target.value })}
                                className="mt-1 min-h-10 w-full rounded-lg border border-ink/20 bg-white px-2 text-[11px] text-ink outline-none focus:border-wine focus:ring-2 focus:ring-wine/20"
                            >
                                {materials.map(material => (
                                    <option key={material.id} value={material.id}>
                                        {material.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                <p className="font-mono text-[10px] text-muted">
                    {formatRgb(color.hex)} · Tono {suggestToneName(color.hex).toLowerCase()}
                </p>
                <p className="font-mono text-[10px] font-bold uppercase text-ink">
                    {formatHex(color.hex)}
                </p>
            </div>

            {presets.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {presets.map(preset => (
                        <button
                            key={`${preset.name}-${preset.hex}`}
                            type="button"
                            onClick={() => update({
                                hex: preset.hex,
                                name: preset.name,
                                reference: preset.reference
                            })}
                            className={`grid h-8 w-8 place-items-center rounded-full border-2 transition hover:scale-110 ${
                                color.hex.toLowerCase() === preset.hex.toLowerCase()
                                    ? "border-ink ring-2 ring-gold"
                                    : "border-white shadow-[0_0_0_1px_rgba(33,27,24,.25)]"
                            }`}
                            style={{ backgroundColor: preset.hex }}
                            title={`${preset.name} · ${preset.hex} · ${preset.reference}`}
                            aria-label={`Usar ${preset.name} (${preset.hex})`}
                        >
                            {color.hex.toLowerCase() === preset.hex.toLowerCase() && (
                                <span className="h-1.5 w-1.5 rounded-full bg-white/90" />
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
