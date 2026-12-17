import React, { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, FileText, Save, Share2, X } from "lucide-react";
import Header from "./components/Header";
import CanvasPreview from "./components/CanvasPreview";
import ControlPanel from "./components/ControlPanel";
import DesignLibrary from "./components/DesignLibrary";
import MaterialsView from "./components/MaterialsView";
import MobilePreviewDock from "./components/MobilePreviewDock";
import Footer from "./components/Footer";
import PathTracer from "./components/PathTracer";
import { createDesign, newId, nowIso, sanitizeDesign } from "./domain/design";
import { HOUSE_PALETTES } from "./domain/catalog";
import {
    loadWorkspace,
    parseWorkspaceFile,
    saveWorkspace,
    workspaceToJson
} from "./domain/storage";
import { formatHex } from "./domain/colors";
import {
    buildDesignBlob,
    buildSheetBlob,
    designFilename,
    downloadBlob
} from "./render/sheet";

export default function App() {
    const [workspace, setWorkspace] = useState(loadWorkspace);
    const [design, setDesign] = useState(() => workspace.draft || createDesign());
    const [tab, setTab] = useState("design");
    const [saveStatus, setSaveStatus] = useState("idle");
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState(null);
    const [showTracer, setShowTracer] = useState(false);
    const [activeStep, setActiveStep] = useState(0);

    const workspaceRef = useRef(workspace);
    const touchedRef = useRef(false);

    const persist = useCallback(next => {
        const ok = saveWorkspace(next);
        workspaceRef.current = next;
        setWorkspace(next);
        setSaveStatus(ok ? "saved" : "error");
        return ok;
    }, []);

    useEffect(() => {
        setSaveStatus("saving");
        const timeout = window.setTimeout(() => {
            const next = { ...workspaceRef.current, draft: design };
            const ok = saveWorkspace(next);
            workspaceRef.current = next;
            setWorkspace(next);
            setSaveStatus(ok ? "saved" : "error");
        }, 450);

        return () => window.clearTimeout(timeout);
    }, [design]);

    useEffect(() => {
        if (!notice) return undefined;
        const timeout = window.setTimeout(() => setNotice(null), 4600);
        return () => window.clearTimeout(timeout);
    }, [notice]);

    const notify = (text, tone = "success") => setNotice({ text, tone });

    const updateDesign = useCallback(patch => {
        touchedRef.current = true;
        setDesign(previous => {
            const next = typeof patch === "function" ? patch(previous) : { ...previous, ...patch };
            return { ...next, updatedAt: nowIso() };
        });
    }, []);

    const guardUnsaved = () => {
        if (!touchedRef.current) return true;

        return window.confirm(
            "El diseño actual tiene cambios que no están guardados en Mis diseños. Si continúas se descartarán. ¿Continuar?"
        );
    };

    const saveDesign = () => {
        const snapshot = {
            ...design,
            name: design.name.trim() || "Huipil sin nombre",
            updatedAt: nowIso()
        };
        const exists = workspaceRef.current.designs.some(item => item.id === snapshot.id);
        const next = {
            ...workspaceRef.current,
            draft: snapshot,
            designs: exists
                ? workspaceRef.current.designs.map(item => (item.id === snapshot.id ? snapshot : item))
                : [snapshot, ...workspaceRef.current.designs]
        };

        const ok = persist(next);
        setDesign(snapshot);
        touchedRef.current = false;
        notify(
            ok
                ? "Diseño guardado en este dispositivo."
                : "No se pudo guardar. Revisa el espacio disponible del navegador.",
            ok ? "success" : "error"
        );
    };

    const createFreshDesign = () => {
        if (!guardUnsaved()) return;

        const fresh = createDesign();
        persist({ ...workspaceRef.current, draft: fresh });
        setDesign(fresh);
        touchedRef.current = false;
        setTab("design");
        setShowTracer(false);
        setActiveStep(0);
        notify("Diseño nuevo listo para trabajar.");
    };

    const openDesign = saved => {
        if (!guardUnsaved()) return;

        const next = sanitizeDesign(saved);
        persist({ ...workspaceRef.current, draft: next });
        setDesign(next);
        touchedRef.current = false;
        setTab("design");
        setShowTracer(false);
        setActiveStep(0);
        notify(`Diseño "${saved.name}" abierto.`);
    };

    const duplicateDesign = saved => {
        if (!guardUnsaved()) return;

        const copy = sanitizeDesign({
            ...saved,
            id: newId(),
            folio: "",
            name: `${saved.name} (copia)`,
            createdAt: nowIso(),
            updatedAt: nowIso()
        });

        const next = {
            ...workspaceRef.current,
            designs: [copy, ...workspaceRef.current.designs],
            draft: copy
        };

        persist(next);
        setDesign(copy);
        touchedRef.current = false;
        setTab("design");
        setActiveStep(0);
        notify("Copia creada y abierta.");
    };

    const deleteDesign = id => {
        const next = {
            ...workspaceRef.current,
            designs: workspaceRef.current.designs.filter(item => item.id !== id)
        };

        if (design.id === id) {
            const fresh = createDesign();
            next.draft = fresh;
            setDesign(fresh);
            touchedRef.current = false;
            setActiveStep(0);
        }

        persist(next);
        notify("Diseño eliminado.");
    };

    const applyPalette = palette => {
        updateDesign(previous => {
            const nameIsPalette = HOUSE_PALETTES.some(item => previous.name === `Huipil ${item.name}`);
            const nextNeckline = palette.neckline
                ? {
                    ...previous.neckline,
                    ...palette.neckline,
                    color: {
                        ...palette.neckline.color,
                        materialId: previous.neckline.color.materialId || "nylon"
                    }
                }
                : previous.neckline;

            return {
                ...previous,
                name: previous.name === "Huipil de cadenilla" || nameIsPalette
                    ? `Huipil ${palette.name}`
                    : previous.name,
                patternId: palette.patternId || previous.patternId,
                proportion: palette.proportion || previous.proportion,
                includeSkirt: typeof palette.includeSkirt === "boolean"
                    ? palette.includeSkirt
                    : previous.includeSkirt,
                fabric: {
                    ...palette.fabric,
                    materialId: previous.fabric.materialId || "popelina"
                },
                threads: {
                    ...previous.threads,
                    base: { ...palette.threads.base, materialId: previous.threads.base.materialId || "nylon" },
                    contrast: { ...palette.threads.contrast, materialId: previous.threads.contrast.materialId || "nylon" },
                    accent: { ...palette.threads.accent, materialId: previous.threads.accent.materialId || "nylon" }
                },
                neckline: nextNeckline,
                frames: palette.frames
                    ? palette.frames.map(frame => ({ ...frame }))
                    : previous.frames,
                layout: palette.layout
                    ? { ...previous.layout, ...palette.layout }
                    : previous.layout
            };
        });

        setTab("design");
        setShowTracer(false);
        setActiveStep(0);
        notify(`Paleta "${palette.name}" aplicada al diseño actual.`);
    };

    const exportSheet = async target => {
        setBusy(true);
        try {
            const blob = await buildSheetBlob(target);
            downloadBlob(blob, designFilename(target, "ficha"));
            notify(`Ficha de "${target.name}" descargada.`);
        } catch (error) {
            console.error(error);
            notify("No se pudo generar la ficha. Intenta de nuevo.", "error");
        } finally {
            setBusy(false);
        }
    };

    const exportDesign = async target => {
        setBusy(true);
        try {
            const blob = await buildDesignBlob(target);
            downloadBlob(blob, designFilename(target, "huipil"));
            notify(`Imagen del huipil "${target.name}" descargada.`);
        } catch (error) {
            console.error(error);
            notify("No se pudo generar la imagen del huipil.", "error");
        } finally {
            setBusy(false);
        }
    };

    const shareDesign = async target => {
        setBusy(true);
        try {
            const blob = await buildSheetBlob(target);
            const filename = designFilename(target, "ficha");
            const file = new File([blob], filename, { type: "image/png" });

            if (navigator.canShare?.({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: target.name,
                    text: `Ficha de color ${target.folio} · ${target.name}. Refaju Chucuu.`
                });
                notify("Ficha compartida.");
            } else {
                downloadBlob(blob, filename);
                notify("Este navegador no permite compartir directo; se descargó la ficha.");
            }
        } catch (error) {
            if (error?.name !== "AbortError") {
                console.error(error);
                notify("No se pudo compartir la ficha.", "error");
            }
        } finally {
            setBusy(false);
        }
    };

    const exportBackup = () => {
        const json = workspaceToJson({
            designs: workspaceRef.current.designs,
            draft: design
        });
        downloadBlob(
            new Blob([json], { type: "application/json" }),
            `respaldo-refaju-chucuu-${new Date().toISOString().slice(0, 10)}.json`
        );
        notify("Respaldo descargado.");
    };

    const importBackup = async text => {
        try {
            const imported = parseWorkspaceFile(text);
            const merged = new Map(workspaceRef.current.designs.map(item => [item.id, item]));
            imported.designs.forEach(item => merged.set(item.id, item));

            const designs = [...merged.values()].sort(
                (first, second) => new Date(second.updatedAt).getTime() - new Date(first.updatedAt).getTime()
            );

            const useImportedDraft = imported.draft
                ? (!touchedRef.current || window.confirm(
                    "El respaldo incluye un borrador y reemplazará el diseño que tienes abierto. ¿Usar el borrador del respaldo?"
                ))
                : false;

            const next = {
                ...workspaceRef.current,
                designs,
                draft: useImportedDraft ? imported.draft : workspaceRef.current.draft
            };

            persist(next);

            if (useImportedDraft) {
                setDesign(imported.draft);
                touchedRef.current = false;
                setActiveStep(0);
            }

            notify(`Respaldo importado: ${imported.designs.length} diseño(s).`);
        } catch (error) {
            console.error(error);
            notify(error.message || "El archivo no se pudo importar.", "error");
        }
    };

    const copyColor = async color => {
        const text = `${formatHex(color.hex)} · ${color.name}${color.reference ? ` · ${color.reference}` : ""}`;

        try {
            await navigator.clipboard.writeText(text);
            notify("Color copiado al portapapeles.");
        } catch {
            notify("No se pudo copiar. Selecciona el HEX manualmente.", "error");
        }
    };

    const changeTab = nextTab => {
        setShowTracer(false);
        setTab(nextTab);
    };

    const focusStep = useCallback(index => {
        setTab("design");
        setShowTracer(false);
        setActiveStep(index);

        window.setTimeout(() => {
            document.getElementById("panel-diseno")?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }, 90);
    }, []);

    const focusZone = useCallback(zone => {
        const steps = { forma: 0, tela: 1, hilos: 2, marcos: 3, pedido: 4 };
        focusStep(steps[zone] ?? 0);
    }, [focusStep]);

    const openTracer = () => {
        setShowTracer(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div
            className="relative isolate min-h-screen overflow-x-clip text-ink"
            style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
            <div className="pointer-events-none fixed inset-0 -z-10 bg-[linear-gradient(45deg,transparent_45%,#7c2d2d_45%,#7c2d2d_48%,transparent_48%),linear-gradient(-45deg,transparent_45%,#d19a3e_45%,#d19a3e_48%,transparent_48%)] bg-[length:38px_38px] opacity-[0.07]" />

            <div className="h-2 w-full bg-[repeating-linear-gradient(90deg,#211b18_0_18px,#a52b32_18px_36px,#d19a3e_36px_54px,#1e6d68_54px_72px)]" />

            <Header tab={tab} onTabChange={changeTab} />

            {showTracer ? (
                <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-2 sm:px-8">
                    <button
                        type="button"
                        onClick={() => setShowTracer(false)}
                        className="mb-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-ink/25 bg-white px-3 text-[11px] font-bold text-ink transition hover:bg-cream"
                    >
                        <X size={14} />
                        Volver al diseñador
                    </button>
                    <PathTracer />
                </main>
            ) : (
                <main className="mx-auto w-full max-w-7xl px-4 pb-28 pt-2 sm:px-8 md:pb-16">
                    {tab === "design" && (
                        <>
                            <MobilePreviewDock design={design} />
                            <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
                                <div className="w-full md:col-span-5 md:sticky md:top-4">
                                    <CanvasPreview
                                        design={design}
                                        onToggleTexture={value => updateDesign({ texture: value })}
                                        onSelectZone={focusZone}
                                    />
                                </div>

                                <div className="w-full md:col-span-7">
                                    <ControlPanel
                                        design={design}
                                        updateDesign={updateDesign}
                                        onSave={saveDesign}
                                        onExportSheet={() => exportSheet(design)}
                                        onExportDesign={() => exportDesign(design)}
                                        onShare={() => shareDesign(design)}
                                        busy={busy}
                                        saveStatus={saveStatus}
                                        onCopyColor={copyColor}
                                        activeStep={activeStep}
                                        onStepChange={focusStep}
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    {tab === "library" && (
                        <DesignLibrary
                            designs={workspace.designs}
                            onOpen={openDesign}
                            onDuplicate={duplicateDesign}
                            onDelete={deleteDesign}
                            onNew={createFreshDesign}
                            onExportAll={exportBackup}
                            onImport={importBackup}
                            onExportSheet={target => exportSheet(target)}
                            busy={busy}
                        />
                    )}

                    {tab === "materials" && <MaterialsView onApplyPalette={applyPalette} />}
                </main>
            )}

            <Footer onOpenTracer={openTracer} />

            {tab === "design" && !showTracer && (
                <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-paper/95 px-3 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 shadow-[0_-6px_22px_rgba(0,0,0,0.14)] backdrop-blur md:hidden">
                    <div className="mx-auto flex max-w-lg gap-2">
                        <button
                            type="button"
                            onClick={saveDesign}
                            className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-ink bg-ink px-2 text-[11px] font-bold text-paper"
                        >
                            <Save size={15} />
                            Guardar
                        </button>
                        <button
                            type="button"
                            onClick={() => exportSheet(design)}
                            disabled={busy}
                            className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl border border-ink/30 bg-white px-2 text-[11px] font-bold text-ink disabled:opacity-60"
                        >
                            <FileText size={15} />
                            Ficha
                        </button>
                        <button
                            type="button"
                            onClick={() => shareDesign(design)}
                            disabled={busy}
                            className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl border border-ink/30 bg-white px-2 text-[11px] font-bold text-ink disabled:opacity-60"
                        >
                            <Share2 size={15} />
                            Compartir
                        </button>
                    </div>
                </div>
            )}

            {notice && (
                <div
                    role="status"
                    className={`fixed bottom-24 left-1/2 z-50 flex w-[min(92vw,28rem)] -translate-x-1/2 items-start gap-2 rounded-xl border-2 px-3 py-2.5 text-[11px] font-semibold shadow-lg md:bottom-6 ${
                        notice.tone === "error"
                            ? "border-wine bg-[#fff5f5] text-wine"
                            : "border-teal bg-[#f1fbf8] text-teal"
                    }`}
                >
                    {notice.tone === "error" ? (
                        <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                    ) : (
                        <Check size={15} className="mt-0.5 shrink-0" />
                    )}
                    <span className="flex-1 leading-snug">{notice.text}</span>
                    <button
                        type="button"
                        onClick={() => setNotice(null)}
                        className="shrink-0 rounded p-0.5 hover:bg-black/5"
                        aria-label="Cerrar aviso"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}
        </div>
    );
}
