import React, { useRef } from "react";
import {
    CalendarDays,
    Copy,
    Download,
    FileText,
    FolderOpen,
    Palette,
    Plus,
    Trash2,
    Upload,
    User
} from "lucide-react";
import MiniPreview from "./MiniPreview";
import { getPattern } from "../domain/catalog";
import { designColorEntries, statusLabel, statusTone } from "../domain/design";
import { formatHex } from "../domain/colors";

function shortDate(value) {
    if (!value) return "Sin fecha";
    const date = value.includes("T") ? new Date(value) : new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) return "Sin fecha";
    return date.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
}

export default function DesignLibrary({
    designs,
    onOpen,
    onDuplicate,
    onDelete,
    onNew,
    onExportAll,
    onImport,
    onExportSheet,
    busy
}) {
    const fileRef = useRef(null);

    const handleFile = async event => {
        const file = event.target.files?.[0];
        if (!file) return;

        try {
            const text = await file.text();
            await onImport(text);
        } finally {
            event.target.value = "";
        }
    };

    return (
        <div>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h2 className="font-display text-2xl font-bold text-ink">Mis diseños</h2>
                    <p className="mt-1 max-w-2xl text-[12px] leading-relaxed text-muted">
                        Cada diseño guarda colores, materiales, datos del pedido y su ficha. Todo vive en este navegador;
                        exporta un respaldo para no perderlo.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={onNew}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border-2 border-ink bg-ink px-3 text-[11px] font-bold text-paper shadow-[3px_3px_0_#211b18] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0_#211b18]"
                    >
                        <Plus size={15} />
                        Nuevo diseño
                    </button>
                    <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-ink/25 bg-white px-3 text-[11px] font-bold text-ink transition hover:bg-cream"
                    >
                        <Upload size={15} />
                        Importar respaldo
                    </button>
                    <button
                        type="button"
                        onClick={onExportAll}
                        disabled={designs.length === 0}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-ink/25 bg-white px-3 text-[11px] font-bold text-ink transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Download size={15} />
                        Exportar respaldo
                    </button>
                </div>

                <input
                    ref={fileRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFile}
                    className="hidden"
                />
            </div>

            {designs.length === 0 ? (
                <div className="rounded-[24px] border-2 border-dashed border-ink/25 bg-white/60 p-8 text-center sm:p-12">
                    <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-cream text-wine">
                        <FolderOpen size={28} />
                    </span>
                    <h3 className="mt-4 font-display text-xl font-bold text-ink">Todavía no hay diseños guardados</h3>
                    <p className="mx-auto mt-2 max-w-md text-[12px] leading-relaxed text-muted">
                        Crea el primer huipil, ajusta la tela y los tres hilos de cadenilla, y guarda el pedido.
                        Después podrás recuperarlo desde cualquier visita en este mismo navegador.
                    </p>
                    <button
                        type="button"
                        onClick={onNew}
                        className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-ink bg-ink px-4 text-xs font-bold text-paper shadow-[4px_4px_0_#211b18] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#211b18]"
                    >
                        <Plus size={16} />
                        Crear el primer diseño
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {designs.map(design => {
                        const pattern = getPattern(design.patternId);
                        const entries = designColorEntries(design);

                        return (
                            <article
                                key={design.id}
                                className="overflow-hidden rounded-[20px] border-2 border-ink bg-paper shadow-[5px_5px_0_rgba(33,27,24,0.1)]"
                            >
                                <div className="border-b border-ink/15 bg-white p-2">
                                    <div className="overflow-hidden rounded-xl border border-ink/10">
                                        <MiniPreview design={design} />
                                    </div>
                                </div>

                                <div className="p-3.5">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <h3 className="truncate font-display text-sm font-bold text-ink" title={design.name}>
                                                {design.name}
                                            </h3>
                                            <p className="font-mono text-[10px] font-bold text-muted">{design.folio}</p>
                                        </div>
                                        <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-bold ${statusTone(design.order.status)}`}>
                                            {statusLabel(design.order.status)}
                                        </span>
                                    </div>

                                    <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-muted">
                                        <span className="flex min-w-0 items-center gap-1">
                                            <User size={11} className="shrink-0" />
                                            <span className="truncate">{design.order.customer || "Sin clienta"}</span>
                                        </span>
                                        <span className="flex min-w-0 items-center gap-1">
                                            <CalendarDays size={11} className="shrink-0" />
                                            <span className="truncate">{shortDate(design.order.dueDate)}</span>
                                        </span>
                                        <span className="flex min-w-0 items-center gap-1">
                                            <Palette size={11} className="shrink-0" />
                                            <span className="truncate">{pattern.name}</span>
                                        </span>
                                        <span className="truncate">
                                            {design.patternId === "cadenilla" ? `${design.frames.length} golpes · ` : ""}
                                            {pattern.slots.length} hilos
                                        </span>
                                    </div>

                                    <div className="mt-2 flex flex-wrap gap-1">
                                        {entries.map(entry => (
                                            <span
                                                key={entry.key}
                                                className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-white/80 px-1.5 py-0.5"
                                                title={`${entry.color.name} · ${formatHex(entry.color.hex)}`}
                                            >
                                                <span
                                                    className="h-3 w-3 rounded-full border border-ink/20"
                                                    style={{ backgroundColor: entry.color.hex }}
                                                />
                                                <span className="font-mono text-[9px] font-bold text-ink">
                                                    {formatHex(entry.color.hex)}
                                                </span>
                                            </span>
                                        ))}
                                    </div>

                                    <div className="mt-3 grid grid-cols-2 gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => onOpen(design)}
                                            className="min-h-10 rounded-lg border border-ink bg-ink px-2 text-[10px] font-bold text-paper transition hover:bg-black"
                                        >
                                            Abrir
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onExportSheet(design)}
                                            disabled={busy}
                                            className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-ink/25 bg-white px-2 text-[10px] font-bold text-ink transition hover:bg-cream disabled:opacity-60"
                                        >
                                            <FileText size={12} /> Ficha
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onDuplicate(design)}
                                            className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-ink/25 bg-white px-2 text-[10px] font-bold text-ink transition hover:bg-cream"
                                        >
                                            <Copy size={12} /> Duplicar
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (window.confirm(`¿Eliminar "${design.name}"? Esta acción no se puede deshacer.`)) {
                                                    onDelete(design.id);
                                                }
                                            }}
                                            className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-wine/30 bg-wine/5 px-2 text-[10px] font-bold text-wine transition hover:bg-wine/10"
                                        >
                                            <Trash2 size={12} /> Eliminar
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
