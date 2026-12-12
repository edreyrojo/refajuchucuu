import React from "react";
import { Pencil } from "lucide-react";

export default function Footer({ onOpenTracer }) {
    return (
        <footer className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-8 md:pb-6">
            <div className="border-t border-ink/15 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="max-w-2xl text-[10px] leading-relaxed text-muted">
                        Refaju Chucuu · Herramienta para el taller de huipiles de cadenilla del Istmo de Tehuantepec, Oaxaca.
                        Los diseños se guardan en este navegador; exporta un respaldo con frecuencia.
                    </p>
                    <button
                        type="button"
                        onClick={onOpenTracer}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-ink/20 bg-white/70 px-2.5 text-[10px] font-bold text-ink transition hover:bg-cream"
                    >
                        <Pencil size={12} />
                        Modo diseñador
                    </button>
                </div>
            </div>
        </footer>
    );
}
