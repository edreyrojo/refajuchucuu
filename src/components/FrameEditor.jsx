import React, { useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import {
    FRAME_ACCENTS,
    FRAME_TYPES,
    FRAME_TOP_MODES,
    STITCHES,
    THREAD_ROLES
} from "../domain/catalog";

const selectClass =
    "min-h-10 w-full rounded-lg border border-ink/20 bg-white px-2 text-[11px] text-ink outline-none focus:border-wine focus:ring-2 focus:ring-wine/20";

const FRAME_COLOR_FIELDS = [
    { id: "outline", label: "Contorno" },
    { id: "fill", label: "Relleno" },
    { id: "accent", label: "Acento" }
];

function FrameCard({ frame, index, total, onChange, onRemove, threadColors }) {
    const [open, setOpen] = useState(index === 0);
    const typeName = FRAME_TYPES.find(type => type.id === frame.type)?.name || "Golpe";
    const stitchName = STITCHES.find(stitch => stitch.id === frame.stitch)?.name || "Cadenilla";
    const position = index === 0 ? "exterior" : index === total - 1 ? "interior" : "intermedio";
    const isPanel = frame.type === "panel";
    const isBorde = frame.type === "borde";
    const isBordado = frame.type === "bordado";
    const availableTypes = FRAME_TYPES.filter(type => type.id !== "panel" || total === 1 || isPanel);
    const detail = isPanel
        ? `${typeName} · ${stitchName} · área libre`
        : `${typeName} · ${stitchName} · ${frame.thickness} px`;

    const changeType = event => {
        const nextType = event.target.value;
        const patch = { type: nextType };

        if (nextType === "borde" && frame.thickness < 28) {
            patch.thickness = 42;
        } else if (nextType === "bordado" && frame.thickness < 18) {
            patch.thickness = 26;
        }

        update(patch);
    };

    const update = patch => onChange({ ...frame, ...patch });

    return (
        <div className="overflow-hidden rounded-xl border border-ink/15 bg-paper">
            <div className="flex items-center gap-1.5 p-2">
                <button
                    type="button"
                    onClick={() => setOpen(value => !value)}
                    aria-expanded={open}
                    className="flex min-h-10 flex-1 items-center gap-2 rounded-lg px-1 text-left transition hover:bg-cream/50"
                >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-bold text-paper">
                        {index + 1}
                    </span>
                    <span className="min-w-0">
                        <span className="block truncate text-[11px] font-bold text-ink">
                            Golpe {index + 1} · {position}
                        </span>
                        <span className="block truncate text-[10px] text-muted">
                            {detail}
                        </span>
                    </span>
                    <ChevronDown
                        size={15}
                        className={`ml-auto shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
                    />
                </button>

                <div className="flex shrink-0 gap-1">
                    {FRAME_COLOR_FIELDS.map(field => (
                        <span
                            key={field.id}
                            className="h-2.5 w-2.5 rounded-full border border-ink/25"
                            style={{ backgroundColor: threadColors[frame[field.id]] || "#cccccc" }}
                            title={`${field.label}: ${THREAD_ROLES.find(role => role.id === frame[field.id])?.name || frame[field.id]}`}
                        />
                    ))}
                    <button
                        type="button"
                        onClick={onRemove}
                        disabled={total <= 1}
                        className="ml-1 grid h-8 w-8 place-items-center rounded-lg border border-wine/25 bg-wine/5 text-wine transition hover:bg-wine/10 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label={`Eliminar golpe ${index + 1}`}
                        title="Eliminar este golpe"
                    >
                        <Trash2 size={13} />
                    </button>
                </div>
            </div>

            {open && (
                <div className="border-t border-dashed border-ink/15 p-2.5">
                    <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                            <span className="text-[10px] font-bold uppercase tracking-wide text-muted">Tipo</span>
                            <select
                                value={frame.type}
                                onChange={changeType}
                                className={`${selectClass} mt-1`}
                            >
                                {availableTypes.map(type => (
                                    <option key={type.id} value={type.id}>{type.name}</option>
                                ))}
                            </select>
                        </label>

                        <label className="block">
                            <span className="text-[10px] font-bold uppercase tracking-wide text-muted">Puntada</span>
                            <select
                                value={frame.stitch}
                                onChange={event => update({ stitch: event.target.value })}
                                className={`${selectClass} mt-1`}
                            >
                                {STITCHES.map(stitch => (
                                    <option key={stitch.id} value={stitch.id}>{stitch.name}</option>
                                ))}
                            </select>
                        </label>
                    </div>

                    {isPanel ? (
                        <p className="mt-2 rounded-lg border border-teal/25 bg-teal/10 p-2 text-[10px] leading-relaxed text-teal">
                            El panel llena toda la zona bordada y deja libre el rectángulo central.
                            Ajusta su tamaño y posición en los controles de área libre.
                            La parte superior siempre llega al hombro; para elegir entre abierta y cerrada,
                            usa un golpe concéntrico o una banda diagonal.
                        </p>
                    ) : (
                        <>
                            <div className="mt-2 grid grid-cols-2 gap-2">
                                <label className="block">
                                    <span className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wide text-muted">
                                        Grosor <span className="font-mono text-ink">{frame.thickness} px</span>
                                    </span>
                                    <input
                                        type="range"
                                        min="4"
                                        max="60"
                                        step="1"
                                        value={frame.thickness}
                                        onChange={event => update({ thickness: Number(event.target.value) })}
                                        className="mt-2 w-full accent-wine"
                                        aria-label={`Grosor del golpe ${index + 1}`}
                                    />
                                </label>

                                <label className="block">
                                    <span className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wide text-muted">
                                        Separación <span className="font-mono text-ink">{frame.gap} px</span>
                                    </span>
                                    <input
                                        type="range"
                                        min="0"
                                        max="20"
                                        step="1"
                                        value={frame.gap}
                                        onChange={event => update({ gap: Number(event.target.value) })}
                                        className="mt-2 w-full accent-wine"
                                        aria-label={`Separación del golpe ${index + 1}`}
                                    />
                                </label>
                            </div>

                            {isBorde && (
                                <p className="mt-2 rounded-lg border border-teal/25 bg-teal/10 p-2 text-[10px] leading-relaxed text-teal">
                                    Borde exterior calado: celosía de cadenilla en dos diagonales que deja ver la tela.
                                    El hilo de Relleno forma la celosía, el Contorno marca los bordes y el Acento remata los cruces.
                                </p>
                            )}

                            {isBordado && (
                                <p className="mt-2 rounded-lg border border-teal/25 bg-teal/10 p-2 text-[10px] leading-relaxed text-teal">
                                    Borde interior bordado: banda llena de cadenilla con rombos y centros repetidos en todo el contorno.
                                    El Relleno cubre la banda, el Contorno dibuja los rombos y el Acento marca los centros.
                                </p>
                            )}
                        </>
                    )}

                    <div className="mt-2 grid grid-cols-3 gap-2">
                        {FRAME_COLOR_FIELDS.map(field => (
                            <label key={field.id} className="block">
                                <span className="text-[9px] font-bold uppercase tracking-wide text-muted">
                                    {field.label}
                                </span>
                                <select
                                    value={frame[field.id]}
                                    onChange={event => update({ [field.id]: event.target.value })}
                                    className={`${selectClass} mt-1 px-1`}
                                    aria-label={`Color de ${field.label.toLowerCase()} del golpe ${index + 1}`}
                                >
                                    {THREAD_ROLES.map(option => (
                                        <option key={option.id} value={option.id}>{option.name}</option>
                                    ))}
                                </select>
                            </label>
                        ))}
                    </div>

                    <label className="mt-2 block">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-muted">Acentos</span>
                        <select
                            value={frame.accents}
                            onChange={event => update({ accents: event.target.value })}
                            className={`${selectClass} mt-1`}
                        >
                            {FRAME_ACCENTS.map(accent => (
                                <option key={accent.id} value={accent.id}>{accent.name}</option>
                            ))}
                        </select>
                    </label>

                    {!isPanel && (
                        <label className="mt-2 block">
                            <span className="text-[10px] font-bold uppercase tracking-wide text-muted">
                                Parte superior del golpe
                            </span>
                            <select
                                value={frame.topMode || "closed"}
                                onChange={event => update({ topMode: event.target.value })}
                                className={`${selectClass} mt-1`}
                            >
                                {FRAME_TOP_MODES.map(mode => (
                                    <option key={mode.id} value={mode.id}>{mode.name}</option>
                                ))}
                            </select>
                            <span className="mt-1 block text-[9px] leading-snug text-muted">
                                Abierta: las bandas suben hasta el hombro sin barra superior. Cerrada: el golpe se cierra arriba.
                            </span>
                        </label>
                    )}
                </div>
            )}
        </div>
    );
}

export default function FrameEditor({ frames, onChange, threadColors = {} }) {
    const hasPanel = frames.some(frame => frame.type === "panel");
    const addFrame = () => {
        if (frames.length >= 4 || hasPanel) return;

        onChange([
            ...frames,
            {
                id: `frame-${Date.now()}`,
                type: "concentric",
                stitch: "cadenilla",
                thickness: 10,
                gap: 8,
                outline: "base",
                fill: "contrast",
                accent: "accent",
                accents: "none",
                topMode: "open"
            }
        ]);
    };

    return (
        <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] leading-snug text-muted">
                    Del exterior al interior. Cada golpe puede tener su propio tipo, puntada, grosor y combinación de hilos.
                </p>
                <button
                    type="button"
                    onClick={addFrame}
                    disabled={frames.length >= 4 || hasPanel}
                    title={hasPanel ? "Quita el panel diagonal para usar varios golpes" : "Agregar otro golpe"}
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-ink/25 bg-white px-2 text-[10px] font-bold text-ink transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <Plus size={13} />
                    Agregar golpe
                </button>
            </div>

            <div className="grid gap-2">
                {frames.map((frame, index) => (
                    <FrameCard
                        key={frame.id}
                        frame={frame}
                        index={index}
                        total={frames.length}
                        threadColors={threadColors}
                        onChange={updated => {
                            onChange(frames.map((item, itemIndex) => (itemIndex === index ? updated : item)));
                        }}
                        onRemove={() => {
                            if (frames.length <= 1) return;
                            onChange(frames.filter((_, itemIndex) => itemIndex !== index));
                        }}
                    />
                ))}
            </div>
        </div>
    );
}
