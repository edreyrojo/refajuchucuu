import React from "react";
import {
    AlertTriangle,
    Check,
    ChevronLeft,
    ChevronRight,
    Circle,
    Download,
    FileText,
    Frame,
    Info,
    RectangleVertical,
    Save,
    Share2,
    Square
} from "lucide-react";
import ColorField from "./ColorField";
import FrameEditor from "./FrameEditor";
import {
    COLOR_PRESETS,
    FABRIC_MATERIALS,
    NECKLINE_SHAPES,
    ORDER_STATUSES,
    PROPORTIONS,
    STITCHES,
    THREAD_MATERIALS,
    getPresetsForSlot,
    getSlotDefinitions
} from "../domain/catalog";
import { designDiagnostics, frameCountLabel } from "../domain/design";

const PROPORTION_ICONS = { square: Square, long: RectangleVertical };
const NECKLINE_ICONS = { round: Circle, square: Square };
const STEPS = [
    { key: "forma", label: "Forma", full: "Forma y cuello", number: "1" },
    { key: "tela", label: "Tela", full: "Color base de la tela", number: "2" },
    { key: "hilos", label: "Hilos", full: "Colores de hilo", number: "3" },
    { key: "golpes", label: "Golpes", full: "Golpes de bordado", number: "4" },
    { key: "pedido", label: "Pedido", full: "Datos del pedido", number: "5" }
];

function StepBar({ activeStep, onStepChange }) {
    return (
        <div className="sticky top-[calc(env(safe-area-inset-top)_+_var(--mobile-dock-offset))] z-20 border-y border-ink/15 bg-paper/95 px-4 py-2.5 backdrop-blur sm:px-5 md:top-0">
            <div className="flex items-center justify-between gap-2">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-muted">
                    Paso {activeStep + 1} de {STEPS.length}
                </p>
                <p className="truncate text-[10px] font-bold text-ink">{STEPS[activeStep].full}</p>
            </div>

            <nav className="mt-2 grid grid-cols-5 gap-1" aria-label="Pasos del diseño">
                {STEPS.map((step, index) => {
                    const active = index === activeStep;
                    const done = index < activeStep;

                    return (
                        <button
                            key={step.key}
                            type="button"
                            aria-current={active ? "step" : undefined}
                            title={step.full}
                            onClick={() => onStepChange(index)}
                            className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg border px-0.5 text-center transition ${
                                active
                                    ? "border-ink bg-ink text-paper shadow-sm"
                                    : done
                                        ? "border-teal/40 bg-teal/10 text-teal"
                                        : "border-ink/15 bg-white/70 text-muted hover:bg-cream"
                            }`}
                        >
                            <span className={`grid h-4 w-4 place-items-center rounded-full text-[8px] font-bold ${
                                active ? "bg-paper text-ink" : done ? "bg-teal text-paper" : "bg-cream text-ink"
                            }`}>
                                {done ? <Check size={9} /> : index + 1}
                            </span>
                            <span className="truncate text-[8px] font-bold leading-none sm:text-[9px]">
                                {step.label}
                            </span>
                        </button>
                    );
                })}
            </nav>

            <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink/10">
                <div
                    className="h-full rounded-full bg-wine transition-all"
                    style={{ width: `${((activeStep + 1) / STEPS.length) * 100}%` }}
                />
            </div>
        </div>
    );
}

function StepNav({ activeStep, onStepChange }) {
    const isFirst = activeStep === 0;
    const isLast = activeStep === STEPS.length - 1;

    return (
        <div className="flex items-center justify-between gap-2 border-t border-dashed border-ink/15 px-4 py-3 sm:px-5">
            <button
                type="button"
                onClick={() => onStepChange(activeStep - 1)}
                disabled={isFirst}
                aria-label="Paso anterior"
                title="Paso anterior"
                className="grid min-h-10 min-w-10 place-items-center rounded-lg border border-ink/25 bg-white px-2.5 text-ink transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-35"
            >
                <ChevronLeft size={16} />
            </button>

            <span className="text-[9px] font-semibold text-muted">
                {activeStep + 1} / {STEPS.length}
            </span>

            <button
                type="button"
                onClick={() => onStepChange(activeStep + 1)}
                disabled={isLast}
                aria-label={isLast ? "Fin del flujo" : "Siguiente paso"}
                title={isLast ? "Fin del flujo" : "Siguiente paso"}
                className="grid min-h-10 min-w-10 place-items-center rounded-lg border border-ink bg-ink px-2.5 text-paper transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-35"
            >
                {isLast ? <Check size={16} /> : <ChevronRight size={16} />}
            </button>
        </div>
    );
}

function Section({ id, active, number, title, badge = null, children }) {
    if (!active) return null;

    return (
        <section id={id} className="scroll-mt-24 border-t border-dashed border-ink/25">
            <div className="flex min-h-14 items-center gap-2 px-4 py-3 sm:px-5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-bold text-paper">
                    {number}
                </span>
                <h3 className="font-display text-sm font-bold text-ink">{title}</h3>
                {badge}
            </div>
            <div className="@container px-4 pb-4 sm:px-5 sm:pb-5">{children}</div>
        </section>
    );
}

function ChoiceButton({ active, onClick, icon: Icon, title, subtitle }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={`flex min-h-12 w-full items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left transition ${
                active
                    ? "border-ink bg-ink text-paper shadow-[2px_2px_0_#d19a3e]"
                    : "border-ink/25 bg-white text-ink hover:border-ink/45 hover:bg-cream/40"
            }`}
        >
            <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-md ${
                    active ? "bg-paper/15 text-paper" : "bg-cream text-wine"
                }`}
            >
                <Icon size={12} />
            </span>
            <span className="min-w-0">
                <span className="block whitespace-nowrap text-[10px] font-bold leading-tight">{title}</span>
                {subtitle && (
                    <span className={`block whitespace-nowrap text-[8px] leading-tight ${active ? "text-paper/70" : "text-muted"}`}>
                        {subtitle}
                    </span>
                )}
            </span>
        </button>
    );
}

function SwitchRow({ checked, onChange, title, description, className = "" }) {
    return (
        <button
            type="button"
            onClick={() => onChange(!checked)}
            aria-pressed={checked}
            className={`${className} flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border border-ink/20 bg-white px-2.5 py-2 text-left transition hover:bg-cream/40`}
        >
            <span className="min-w-0">
                <span className="block text-[10px] font-bold leading-tight text-ink">{title}</span>
                {description && (
                    <span className="mt-0.5 block text-[9px] leading-snug text-muted">{description}</span>
                )}
            </span>
            <span
                className={`relative h-5 w-9 shrink-0 rounded-full border border-ink/40 transition ${
                    checked ? "bg-teal" : "bg-ink/15"
                }`}
            >
                <span
                    className={`absolute top-[2px] rounded-full bg-white shadow transition ${
                        checked ? "left-[18px]" : "left-[2px]"
                    }`}
                    style={{ height: 14, width: 14 }}
                />
            </span>
        </button>
    );
}

function Field({ label, children, hint }) {
    return (
        <label className="block">
            <span className="text-[10px] font-bold uppercase tracking-wide text-muted">{label}</span>
            <div className="mt-1">{children}</div>
            {hint && <span className="mt-1 block text-[10px] leading-snug text-muted">{hint}</span>}
        </label>
    );
}

const inputClass =
    "min-h-10 w-full rounded-lg border border-ink/20 bg-white px-2.5 text-[12px] text-ink outline-none placeholder:text-muted/70 focus:border-wine focus:ring-2 focus:ring-wine/20";

function SaveBadge({ status }) {
    if (status === "saving") {
        return (
            <span className="inline-flex items-center gap-1 rounded-full border border-gold/50 bg-gold/15 px-2.5 py-1 text-[10px] font-bold text-[#7a5412]">
                Guardando…
            </span>
        );
    }

    if (status === "error") {
        return (
            <span className="inline-flex items-center gap-1 rounded-full border border-wine/40 bg-wine/10 px-2.5 py-1 text-[10px] font-bold text-wine">
                <AlertTriangle size={11} /> No se pudo guardar
            </span>
        );
    }

    if (status === "saved") {
        return (
            <span className="inline-flex items-center gap-1 rounded-full border border-teal/30 bg-teal/10 px-2.5 py-1 text-[10px] font-bold text-teal">
                <Check size={11} /> Guardado aquí
            </span>
        );
    }

    return null;
}

export default function ControlPanel({
    design,
    updateDesign,
    onSave,
    onExportSheet,
    onExportDesign,
    onShare,
    busy,
    saveStatus,
    onCopyColor,
    activeStep,
    onStepChange
}) {
    const slots = getSlotDefinitions(design.patternId);
    const diagnostics = designDiagnostics(design);
    const selectedProportion = PROPORTIONS.find(item => item.id === design.proportion) || PROPORTIONS[1];
    const hasPanel = design.frames.some(frame => frame.type === "panel");
    const threadColors = {
        base: design.threads.base.hex,
        contrast: design.threads.contrast.hex,
        accent: design.threads.accent.hex
    };

    const updateOrder = patch => {
        updateDesign(previous => ({
            ...previous,
            order: { ...previous.order, ...patch }
        }));
    };

    const updateNeckline = patch => {
        updateDesign(previous => ({
            ...previous,
            neckline: { ...previous.neckline, ...patch }
        }));
    };

    const updateLayout = patch => {
        updateDesign(previous => ({
            ...previous,
            layout: { ...previous.layout, ...patch }
        }));
    };

    return (
        <aside
            id="panel-diseno"
            className="scroll-mt-24 overflow-clip rounded-[22px] border-2 border-ink bg-white/95 shadow-[6px_6px_0_rgba(165,43,50,0.16)] backdrop-blur"
        >            <div className="p-4 sm:p-5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-wine">Diseño actual</p>
                        <p className="font-mono text-[11px] font-bold text-muted">{design.folio}</p>
                    </div>
                    <SaveBadge status={saveStatus} />
                </div>

                <Field label="Nombre del diseño">
                    <input
                        value={design.name}
                        onChange={event => updateDesign({ name: event.target.value })}
                        placeholder="Ej. Huipil de cadenilla para Fernanda"
                        className={inputClass}
                    />
                </Field>
            </div>

            <StepBar activeStep={activeStep} onStepChange={onStepChange} />

            <Section
                id="seccion-proporcion"
                active={activeStep === 0}
                number="1"
                title="Forma y cuello"
            >
                <div className="grid gap-2 @md:grid-cols-2">
                    <div className="rounded-2xl border border-ink/15 bg-paper p-2.5">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Proporción</p>
                        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                            {PROPORTIONS.map(proportion => (
                                <ChoiceButton
                                    key={proportion.id}
                                    active={design.proportion === proportion.id}
                                    onClick={() => updateDesign({ proportion: proportion.id })}
                                    icon={PROPORTION_ICONS[proportion.id] || RectangleVertical}
                                    title={proportion.name}
                                    subtitle={proportion.id === "square" ? "Ancho y alto" : "Más larga"}
                                />
                            ))}
                        </div>
                        <p className="mt-2 text-[10px] leading-snug text-muted">
                            <strong className="text-ink">{selectedProportion.name}:</strong> {selectedProportion.description}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-ink/15 bg-paper p-2.5">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Escote</p>
                        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                            {NECKLINE_SHAPES.map(shape => (
                                <ChoiceButton
                                    key={shape.id}
                                    active={design.neckline.shape === shape.id}
                                    onClick={() => updateNeckline({ shape: shape.id })}
                                    icon={NECKLINE_ICONS[shape.id] || Circle}
                                    title={shape.name}
                                />
                            ))}
                        </div>
                        <SwitchRow
                            className="mt-2"
                            checked={design.neckline.slit}
                            onChange={value => updateNeckline({ slit: value })}
                            title="Abertura vertical corta"
                            description="Ranura breve bajo el cuello, como en el huipil tradicional."
                        />
                    </div>
                </div>

                <div className="mt-3 border-t border-dashed border-ink/15 pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Borda del cuello</p>
                    <div className="mt-2">
                        <ColorField
                            slotKey="neckline"
                            label="Hilo del cuello"
                            hint="Contorno del escote y de la abertura. Es una zona con color propio."
                            color={design.neckline.color}
                            onChange={color => updateNeckline({ color })}
                            presets={COLOR_PRESETS.accent}
                            materials={THREAD_MATERIALS}
                            materialLabel="Tipo de hilo"
                            compareWith={design.fabric.hex}
                            onCopy={onCopyColor}
                        />
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-2 @sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] @sm:items-end">
                        <Field label="Puntada">
                            <select
                                value={design.neckline.stitch}
                                onChange={event => updateNeckline({ stitch: event.target.value })}
                                className={inputClass}
                            >
                                {STITCHES.map(stitch => (
                                    <option key={stitch.id} value={stitch.id}>{stitch.name}</option>
                                ))}
                            </select>
                        </Field>
                        <Field label={`Grosor: ${design.neckline.thickness} px`}>
                            <input
                                type="range"
                                min="4"
                                max="24"
                                step="1"
                                value={design.neckline.thickness}
                                onChange={event => updateNeckline({ thickness: Number(event.target.value) })}
                                className="mt-2 w-full accent-wine"
                                aria-label="Grosor del cuello"
                            />
                        </Field>
                    </div>

                    <p className="mt-2 rounded-lg border border-teal/20 bg-teal/10 px-2.5 py-1.5 text-[9px] leading-snug text-teal">
                        El cuello no depende de los golpes: tiene su propia puntada, grosor y color.
                    </p>
                </div>

                <SwitchRow
                    className="mt-3 @md:max-w-md"
                    checked={design.includeSkirt}
                    onChange={value => updateDesign({ includeSkirt: value })}
                    title="Incluir falda coordinada"
                    description="Se deja para una etapa posterior; no afecta el huipil."
                />
            </Section>

            <Section
                id="seccion-tela"
                active={activeStep === 1}
                number="2"
                title="Color base de la tela"
            >
                <ColorField
                    slotKey="fabric"
                    label="Tela del huipil"
                    hint="Base del huipil. Se guarda con HEX, nombre y referencia."
                    color={design.fabric}
                    onChange={fabric => updateDesign({ fabric })}
                    presets={COLOR_PRESETS.fabric}
                    materials={FABRIC_MATERIALS}
                    materialLabel="Tipo de tela"
                    onCopy={onCopyColor}
                />
            </Section>

            <Section
                id="seccion-golpes"
                active={activeStep === 3}
                number="4"
                title="Golpes de bordado"
                badge={
                    <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[9px] font-bold text-[#7a5412]">
                        {frameCountLabel(design.frames.length)}
                    </span>
                }
            >
                    <FrameEditor
                        frames={design.frames}
                        threadColors={threadColors}
                        onChange={frames => updateDesign({ frames })}
                    />

                    {hasPanel && (
                        <div className="mt-3 rounded-xl border border-ink/15 bg-paper p-2.5">
                            <p className="text-[10px] font-bold uppercase tracking-wide text-muted">
                                Área libre del panel
                            </p>

                            <label className="mt-2 block">
                                <span className="flex items-center justify-between text-[10px] font-semibold text-muted">
                                    Ancho{" "}
                                    <span className="font-mono text-ink">
                                        {Math.round(design.layout.clearWidth * 100)}%
                                    </span>
                                </span>
                                <input
                                    type="range"
                                    min="15"
                                    max="60"
                                    step="1"
                                    value={Math.round(design.layout.clearWidth * 100)}
                                    onChange={event => updateLayout({ clearWidth: Number(event.target.value) / 100 })}
                                    className="mt-1 w-full accent-wine"
                                    aria-label="Ancho del área libre del panel"
                                />
                            </label>

                            <label className="mt-1 block">
                                <span className="flex items-center justify-between text-[10px] font-semibold text-muted">
                                    Alto{" "}
                                    <span className="font-mono text-ink">
                                        {Math.round(design.layout.clearHeight * 100)}%
                                    </span>
                                </span>
                                <input
                                    type="range"
                                    min="15"
                                    max="60"
                                    step="1"
                                    value={Math.round(design.layout.clearHeight * 100)}
                                    onChange={event => updateLayout({ clearHeight: Number(event.target.value) / 100 })}
                                    className="mt-1 w-full accent-wine"
                                    aria-label="Alto del área libre del panel"
                                />
                            </label>

                            <label className="mt-1 block">
                                <span className="flex items-center justify-between text-[10px] font-semibold text-muted">
                                    Posición vertical{" "}
                                    <span className="font-mono text-ink">
                                        {Math.round(design.layout.clearOffsetY * 100)}%
                                    </span>
                                </span>
                                <input
                                    type="range"
                                    min="-30"
                                    max="30"
                                    step="1"
                                    value={Math.round(design.layout.clearOffsetY * 100)}
                                    onChange={event => updateLayout({ clearOffsetY: Number(event.target.value) / 100 })}
                                    className="mt-1 w-full accent-wine"
                                    aria-label="Posición vertical del área libre"
                                />
                            </label>
                        </div>
                    )}

                    <div className="mt-3 rounded-xl border border-ink/15 bg-paper p-2.5">
                        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-muted">
                            <Frame size={13} /> Márgenes limpios
                        </p>

                        <label className="mt-2 block">
                            <span className="flex items-center justify-between text-[10px] font-semibold text-muted">
                                Costados <span className="font-mono text-ink">{design.layout.sideMargin} px</span>
                            </span>
                            <input
                                type="range"
                                min="10"
                                max="60"
                                step="1"
                                value={design.layout.sideMargin}
                                onChange={event => updateLayout({ sideMargin: Number(event.target.value) })}
                                className="mt-1 w-full accent-wine"
                                aria-label="Margen limpio de los costados"
                            />
                        </label>

                        <label className="mt-1 block">
                            <span className="flex items-center justify-between text-[10px] font-semibold text-muted">
                                Inferior <span className="font-mono text-ink">{design.layout.bottomMargin} px</span>
                            </span>
                            <input
                                type="range"
                                min="10"
                                max="100"
                                step="1"
                                value={design.layout.bottomMargin}
                                onChange={event => updateLayout({ bottomMargin: Number(event.target.value) })}
                                className="mt-1 w-full accent-wine"
                                aria-label="Margen limpio inferior"
                            />
                        </label>
                    </div>
                </Section>

            <Section
                id="seccion-hilos"
                active={activeStep === 2}
                number="3"
                title="Colores de hilo"
                defaultOpen={false}
                badge={
                    <span className="rounded-full bg-teal/10 px-2 py-0.5 text-[9px] font-bold text-teal">
                        {slots.length} hilos
                    </span>
                }
            >
                <div className="grid gap-2.5">
                    {slots.map(slot => (
                        <ColorField
                            key={slot.key}
                            slotKey={slot.key}
                            label={slot.label}
                            hint={slot.hint}
                            color={design.threads[slot.key]}
                            onChange={color => updateDesign(previous => ({
                                ...previous,
                                threads: { ...previous.threads, [slot.key]: color }
                            }))}
                            presets={getPresetsForSlot(slot.key)}
                            materials={THREAD_MATERIALS}
                            materialLabel="Tipo de hilo"
                            compareWith={design.fabric.hex}
                            onCopy={onCopyColor}
                        />
                    ))}
                </div>

                <div className="mt-2.5">
                    {diagnostics.length === 0 ? (
                        <p className="flex items-start gap-2 rounded-xl border border-teal/30 bg-teal/10 p-2.5 text-[11px] leading-relaxed text-teal">
                            <Check size={14} className="mt-0.5 shrink-0" />
                            La paleta tiene contraste suficiente entre tela, hilos y cuello. Confirma de todos modos con la muestra física.
                        </p>
                    ) : (
                        <ul className="grid gap-1.5">
                            {diagnostics.map((message, index) => (
                                <li
                                    key={`${message.text}-${index}`}
                                    className={`flex items-start gap-2 rounded-xl border p-2.5 text-[11px] leading-relaxed ${
                                        message.level === "warn"
                                            ? "border-gold/50 bg-gold/15 text-[#7a5412]"
                                            : "border-teal/25 bg-teal/10 text-teal"
                                    }`}
                                >
                                    {message.level === "warn" ? (
                                        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                                    ) : (
                                        <Info size={14} className="mt-0.5 shrink-0" />
                                    )}
                                    {message.text}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </Section>

            <Section
                id="seccion-pedido"
                active={activeStep === 4}
                number="5"
                title="Datos del pedido"
            >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Clienta">
                        <input
                            value={design.order.customer}
                            onChange={event => updateOrder({ customer: event.target.value })}
                            placeholder="Nombre de la clienta"
                            className={inputClass}
                        />
                    </Field>
                    <Field label="Contacto">
                        <input
                            value={design.order.contact}
                            onChange={event => updateOrder({ contact: event.target.value })}
                            placeholder="WhatsApp o teléfono"
                            className={inputClass}
                        />
                    </Field>
                    <Field label="Fecha de entrega">
                        <input
                            type="date"
                            value={design.order.dueDate}
                            onChange={event => updateOrder({ dueDate: event.target.value })}
                            className={inputClass}
                        />
                    </Field>
                    <Field label="Estado">
                        <select
                            value={design.order.status}
                            onChange={event => updateOrder({ status: event.target.value })}
                            className={inputClass}
                        >
                            {ORDER_STATUSES.map(status => (
                                <option key={status.id} value={status.id}>{status.label}</option>
                            ))}
                        </select>
                    </Field>
                </div>
                <div className="mt-3">
                    <Field label="Notas para la bordadora" hint="Medidas, adaptaciones, tipo de manga o cualquier acuerdo con la clienta.">
                        <textarea
                            value={design.order.notes}
                            onChange={event => updateOrder({ notes: event.target.value })}
                            rows={3}
                            placeholder="Ej. Manga tres cuartos, largo 60 cm, entregar antes del 20 de mayo."
                            className={`${inputClass} min-h-[84px] resize-y py-2`}
                        />
                    </Field>
                </div>
            </Section>

            <StepNav activeStep={activeStep} onStepChange={onStepChange} />

            <div className="border-t border-dashed border-ink/25 p-4 sm:p-5">
                <div className="grid grid-cols-4 gap-2">
                    <button
                        type="button"
                        onClick={onSave}
                        aria-label="Guardar diseño en este dispositivo"
                        title="Guardar diseño en este dispositivo"
                        className="grid min-h-12 place-items-center rounded-xl border-2 border-ink bg-ink text-paper shadow-[3px_3px_0_#211b18] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0_#211b18] active:translate-x-1 active:translate-y-1 active:shadow-none"
                    >
                        <Save size={18} />
                    </button>
                    <button
                        type="button"
                        onClick={onExportSheet}
                        disabled={busy}
                        aria-label="Descargar ficha PNG"
                        title="Descargar ficha PNG"
                        className="grid min-h-12 place-items-center rounded-xl border border-ink/35 bg-white text-ink transition hover:bg-cream disabled:cursor-wait disabled:opacity-60"
                    >
                        <FileText size={17} />
                    </button>
                    <button
                        type="button"
                        onClick={onShare}
                        disabled={busy}
                        aria-label="Compartir ficha"
                        title="Compartir ficha"
                        className="grid min-h-12 place-items-center rounded-xl border border-ink/35 bg-white text-ink transition hover:bg-cream disabled:cursor-wait disabled:opacity-60"
                    >
                        <Share2 size={17} />
                    </button>
                    <button
                        type="button"
                        onClick={onExportDesign}
                        disabled={busy}
                        aria-label="Descargar solo el huipil (PNG)"
                        title="Descargar solo el huipil (PNG)"
                        className="grid min-h-12 place-items-center rounded-xl border border-ink/20 bg-paper text-ink transition hover:bg-cream disabled:cursor-wait disabled:opacity-60"
                    >
                        <Download size={17} />
                    </button>
                </div>
            </div>
        </aside>
    );
}
