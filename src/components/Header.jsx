import React from "react";
import { FolderOpen, Layers, Palette, Sparkles } from "lucide-react";

const TABS = [
    { id: "design", label: "Diseñar", icon: Palette },
    { id: "library", label: "Mis diseños", icon: FolderOpen },
    { id: "materials", label: "Materiales", icon: Layers }
];

export default function Header({ tab, onTabChange }) {
    return (
        <header className="mx-auto w-full max-w-6xl px-4 pb-3 pt-4 sm:px-8 sm:pt-5">
            <div className="relative overflow-hidden rounded-[24px] border-2 border-ink bg-white/85 p-4 shadow-[6px_6px_0_rgba(33,27,24,0.12)] backdrop-blur-md sm:p-6">
                <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-wine/10 blur-xl" />

                <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.25em] text-wine sm:text-xs">
                            Artesanía textil del Istmo
                        </span>
                        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-5xl">
                            Refaju Chucuu
                        </h1>
                        <p className="mt-1 font-display text-sm font-semibold italic text-wine sm:text-base">
                            Generador de huipiles de cadenilla
                        </p>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-ink shadow-sm">
                        <Sparkles size={14} className="text-gold" />
                        Istmo de Tehuantepec, Oaxaca
                    </span>
                </div>

                <nav
                    className="relative z-10 mt-4 grid grid-cols-3 gap-1 rounded-xl border border-ink/15 bg-cream/70 p-1 sm:flex sm:overflow-x-auto"
                    aria-label="Secciones de la aplicación"
                >
                    {TABS.map(item => {
                        const Icon = item.icon;
                        const active = tab === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => onTabChange(item.id)}
                                aria-current={active ? "page" : undefined}
                                className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-1 text-[10px] font-bold transition sm:flex-1 sm:gap-1.5 sm:px-3 sm:text-xs ${
                                    active
                                        ? "bg-ink text-paper shadow-sm"
                                        : "text-ink/75 hover:bg-white/80 hover:text-ink"
                                }`}
                            >
                                <Icon size={15} />
                                {item.label}
                            </button>
                        );
                    })}
                </nav>
            </div>
        </header>
    );
}
