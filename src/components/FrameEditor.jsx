import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Plus, Trash2 } from "lucide-react";
import {
    FRAME_ACCENTS,
    FRAME_TYPES,
    STITCHES,
    THREAD_ROLES
} from "../domain/catalog";
import PatternIcon from "./PatternIcons";

const FRAME_COLOR_FIELDS = [
    { id: "outline", label: "Contorno" },
    { id: "fill", label: "Relleno" },
    { id: "accent", label: "Acento" }
];

const ACCENT_CHOICES = FRAME_ACCENTS.filter(accent => accent.id !== "none");

function ColorRolePicker({ label, value, onChange, threadColors, ariaLabel, align = "left" }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const selected = THREAD_ROLES.find(role => role.id === value) || THREAD_ROLES[0];
    const selectedHex = threadColors[selected.id] || "#cccccc";

    useEffect(() => {
        if (!open) return undefined;

        const handlePointerDown = event => {
            if (!rootRef.current?.contains(event.target)) setOpen(false);
        };
        const handleKeyDown = event => {
            if (event.key === "Escape") setOpen(false);
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    return (
        <div ref={rootRef} className="relative min-w-0 @md:flex @md:items-center @md:gap-1.5">
            <span className="block shrink-0 text-[9px] font-bold uppercase tracking-wide text-muted @md:whitespace-nowrap">
                {label}
            </span>
            <button
                type="button"
                onClick={() => setOpen(current => !current)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={ariaLabel}
                className="mt-1 flex min-h-10 w-full min-w-0 items-center justify-between gap-1 rounded-lg border border-ink/20 bg-white px-1.5 text-left text-[11px] text-ink outline-none focus:border-wine focus:ring-2 focus:ring-wine/20 @md:mt-0 @md:w-auto @md:flex-1"
            >
                <span className="flex min-w-0 items-center gap-1">
                    <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-ink/30"
                        style={{ backgroundColor: selectedHex }}
                    />
                    <span className="truncate text-[10px] font-bold">{selected.name}</span>
                </span>
                <ChevronDown
                    size={12}
                    className={`shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
                />
            </button>

            {open && (
                <ul
                    role="listbox"
                    aria-label={ariaLabel}
                    className={`absolute top-full z-40 mt-1 w-40 overflow-hidden rounded-xl border-2 border-ink bg-paper p-1 shadow-lg ${
                        align === "right" ? "right-0" : "left-0"
                    }`}
                >
                    {THREAD_ROLES.map(option => {
                        const hex = threadColors[option.id] || "#cccccc";
                        const active = option.id === value;

                        return (
                            <li key={option.id} role="option" aria-selected={active}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onChange(option.id);
                                        setOpen(false);
                                    }}
                                    className={`flex min-h-9 w-full items-center gap-2 rounded-lg px-2 text-left transition ${
                                        active ? "bg-ink text-paper" : "text-ink hover:bg-cream"
                                    }`}
                                >
                                    <span
                                        className="h-4 w-4 shrink-0 rounded-full border border-ink/30"
                                        style={{ backgroundColor: hex }}
                                    />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-[11px] font-bold">
                                            {option.name}
                                        </span>
                                        <span
                                            className={`block font-mono text-[9px] ${
                                                active ? "text-paper/70" : "text-muted"
                                            }`}
                                        >
                                            {hex.toUpperCase()}
                                        </span>
                                    </span>
                                    {active && <Check size={13} className="shrink-0" />}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

function IconSelect({ value, options, onChange, ariaLabel, align = "left" }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const selected = options.find(option => option.value === value) || options[0];

    useEffect(() => {
        if (!open) return undefined;

        const handlePointerDown = event => {
            if (!rootRef.current?.contains(event.target)) setOpen(false);
        };
        const handleKeyDown = event => {
            if (event.key === "Escape") setOpen(false);
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    return (
        <div ref={rootRef} className="relative min-w-0">
            <button
                type="button"
                onClick={() => setOpen(current => !current)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={ariaLabel}
                className="mt-1 flex min-h-10 w-full items-center justify-between gap-1.5 rounded-lg border border-ink/20 bg-white px-2 text-left text-[11px] text-ink outline-none focus:border-wine focus:ring-2 focus:ring-wine/20"
            >
                <span className="flex min-w-0 items-center gap-1.5">
                    {selected?.icon && (
                        <PatternIcon name={selected.icon} className="h-4 w-4 shrink-0 text-wine" />
                    )}
                    <span className="truncate text-[10px] font-bold">{selected?.label}</span>
                </span>
                <ChevronDown
                    size={12}
                    className={`shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
                />
            </button>

            {open && (
                <ul
                    role="listbox"
                    aria-label={ariaLabel}
                    className={`absolute top-full z-40 mt-1 w-52 overflow-hidden rounded-xl border-2 border-ink bg-paper p-1 shadow-lg ${
                        align === "right" ? "right-0" : "left-0"
                    }`}
                >
                    {options.map(option => {
                        const active = option.value === value;

                        return (
                            <li key={option.value} role="option" aria-selected={active}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onChange(option.value);
                                        setOpen(false);
                                    }}
                                    className={`flex min-h-9 w-full items-center gap-2 rounded-lg px-2 text-left transition ${
                                        active ? "bg-ink text-paper" : "text-ink hover:bg-cream"
                                    }`}
                                >
                                    {option.icon && (
                                        <PatternIcon
                                            name={option.icon}
                                            className={`h-4 w-4 shrink-0 ${active ? "text-gold" : "text-wine"}`}
                                        />
                                    )}
                                    <span className="min-w-0 flex-1 truncate text-[11px] font-bold">
                                        {option.label}
                                    </span>
                                    {active && <Check size={13} className="shrink-0" />}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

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
    const typeOptions = availableTypes.map(type => ({
        value: type.id,
        label: type.name,
        icon: type.id
    }));
    const stitchOptions = STITCHES.map(stitch => ({
        value: stitch.id,
        label: stitch.name,
        icon: stitch.id
    }));

    const update = patch => onChange({ ...frame, ...patch });

    const changeType = nextType => {
        const patch = { type: nextType };

        if (nextType === "borde" && frame.thickness < 28) {
            patch.thickness = 42;
        } else if (nextType === "bordado" && frame.thickness < 18) {
            patch.thickness = 26;
        }

        update(patch);
    };

    return (
        <div className="@container rounded-xl border border-ink/15 bg-paper">
            <div className="flex items-center gap-1.5 p-2">
                <button
                    type="button"
                    onClick={() => setOpen(value => !value)}
                    aria-expanded={open}
                    className="flex min-h-10 flex-1 items-center gap-2 rounded-lg px-1 text-left transition hover:bg-cream/50"
                >
                    <span className="min-w-0">
                        <span className="block truncate text-[11px] font-bold text-ink">
                            {index + 1} - {position}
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
                        <div className="min-w-0">
                            <span className="text-[10px] font-bold uppercase tracking-wide text-muted">Tipo</span>
                            <IconSelect
                                value={frame.type}
                                options={typeOptions}
                                onChange={changeType}
                                ariaLabel={`Tipo de golpe ${index + 1}`}
                            />
                        </div>

                        <div className="min-w-0">
                            <span className="text-[10px] font-bold uppercase tracking-wide text-muted">Puntada</span>
                            <IconSelect
                                value={frame.stitch}
                                options={stitchOptions}
                                onChange={stitch => update({ stitch })}
                                ariaLabel={`Puntada del golpe ${index + 1}`}
                                align="right"
                            />
                        </div>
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
                            <div className={`mt-2 grid gap-2 ${index < total - 1 ? "grid-cols-2" : "grid-cols-1"}`}>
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

                                {index < total - 1 && (
                                    <label
                                        className="block"
                                        title={`Separación entre el golpe ${index + 1} y el golpe ${index + 2}`}
                                    >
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
                                            aria-label={`Separación entre el golpe ${index + 1} y el golpe ${index + 2}`}
                                        />
                                    </label>
                                )}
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
                        {FRAME_COLOR_FIELDS.map((field, fieldIndex) => (
                            <ColorRolePicker
                                key={field.id}
                                label={field.label}
                                value={frame[field.id]}
                                onChange={role => update({ [field.id]: role })}
                                threadColors={threadColors}
                                ariaLabel={`Color de ${field.label.toLowerCase()} del golpe ${index + 1}`}
                                align={fieldIndex === FRAME_COLOR_FIELDS.length - 1 ? "right" : "left"}
                            />
                        ))}
                    </div>

                    <div className="mt-2 grid grid-cols-2 items-start gap-2">
                        <div className="min-w-0 @md:flex @md:flex-wrap @md:items-center @md:gap-1.5">
                            <label className="inline-flex min-h-9 w-full cursor-pointer items-center gap-1.5 rounded-lg border border-ink/15 bg-white px-1.5 text-ink @md:w-auto @md:px-2">
                                <input
                                    type="checkbox"
                                    checked={frame.accents !== "none"}
                                    onChange={event => update({
                                        accents: event.target.checked
                                            ? (frame.accents === "centers" ? "centers" : "corners")
                                            : "none"
                                    })}
                                    className="h-4 w-4 shrink-0 accent-wine"
                                />
                                <span className="whitespace-nowrap text-[9px] font-bold @md:text-[10px]">Acentos</span>
                            </label>

                            {frame.accents !== "none" && (
                                <div className="mt-1 inline-flex overflow-hidden rounded-lg border border-ink/20 bg-white p-0.5 @md:mt-0">
                                    {ACCENT_CHOICES.map(accent => (
                                        <button
                                            key={accent.id}
                                            type="button"
                                            onClick={() => update({ accents: accent.id })}
                                            aria-pressed={frame.accents === accent.id}
                                            className={`min-h-7 rounded-md px-1.5 text-[9px] font-bold transition @md:px-2 @md:text-[10px] ${
                                                frame.accents === accent.id
                                                    ? "bg-ink text-paper"
                                                    : "text-ink hover:bg-cream"
                                            }`}
                                        >
                                            {accent.name}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {!isPanel && (
                            <label
                                title="Sin barra superior: las bandas suben hasta el hombro. Desmarca para cerrar el golpe arriba."
                                className="inline-flex min-h-9 w-full cursor-pointer items-center gap-1.5 rounded-lg border border-ink/15 bg-white px-1.5 text-ink @md:px-2"
                            >
                                <input
                                    type="checkbox"
                                    checked={(frame.topMode || "closed") === "open"}
                                    onChange={event => update({ topMode: event.target.checked ? "open" : "closed" })}
                                    className="h-4 w-4 shrink-0 accent-wine"
                                />
                                <span className="text-[9px] font-bold leading-tight @md:whitespace-nowrap @md:text-[10px]">
                                    Abierto al hombro
                                </span>
                            </label>
                        )}
                    </div>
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
                    Cada golpe puede tener su propio tipo, puntada, grosor y combinación de hilos.
                </p>
                <button
                    type="button"
                    onClick={addFrame}
                    disabled={frames.length >= 4 || hasPanel}
                    title={hasPanel ? "Quita el panel diagonal para usar varios golpes" : "Agregar otro golpe"}
                    aria-label="Agregar golpe"
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-ink/25 bg-white px-2.5 text-[10px] font-bold text-ink transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <Plus size={13} />
                    Golpe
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
