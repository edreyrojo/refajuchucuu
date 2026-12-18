import React from "react";
import { FolderOpen, Layers, Palette, Sparkles } from "lucide-react";

const TABS = [
    { id: "design", label: "Diseñar", icon: Palette },
    { id: "library", label: "Mis diseños", icon: FolderOpen },
    { id: "materials", label: "Materiales", icon: Layers }
];

function CompactHeader({ tab, onTabChange }) {
    return (
        <header
            className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-ink/15 bg-white/85 px-3 backdrop-blur"
            style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
            <span className="truncate font-display text-sm font-extrabold leading-tight tracking-tight text-ink">
                Refaju Chucuu
            </span>

            <nav
                className="flex shrink-0 gap-1 rounded-lg border border-ink/15 bg-cream/70 p-0.5"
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
                            aria-label={item.label}
                            title={item.label}
                            className={`grid h-8 w-8 place-items-center rounded-md transition ${
                                active
                                    ? "bg-ink text-paper shadow-sm"
                                    : "text-ink/75 hover:bg-white/80 hover:text-ink"
                            }`}
                        >
                            <Icon size={15} />
                        </button>
                    );
                })}
            </nav>
        </header>
    );
}

export default function Header({ tab, onTabChange, compact = false }) {
    if (compact) {
        return <CompactHeader tab={tab} onTabChange={onTabChange} />;
    }

    return (
        <header className="mx-auto w-full max-w-6xl px-4 pb-2 pt-3 sm:px-8 sm:pt-4">
            <div className="relative overflow-hidden rounded-2xl border-2 border-ink bg-white/85 px-3 py-2.5 shadow-[4px_4px_0_rgba(33,27,24,0.12)] backdrop-blur-md sm:px-4 sm:py-3">
                <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-wine/10 blur-xl" />

                <div className="relative z-10 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                        <div className="min-w-0">
                            <h1 className="truncate font-display text-lg font-extrabold leading-tight tracking-tight text-ink sm:text-2xl">
                                Refaju Chucuu
                            </h1>
                            <p className="truncate font-display text-[10px] font-semibold italic leading-tight text-wine sm:text-[11px]">
                                Generador de huipiles de cadenilla
                            </p>
                        </div>
                    </div>

                    <span
                        className="hidden h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/20 bg-white/90 text-ink shadow-sm sm:grid"
                        title="Istmo de Tehuantepec, Oaxaca"
                        aria-label="Istmo de Tehuantepec, Oaxaca"
                    >
                        <Sparkles size={14} className="text-gold" />
                    </span>

                    <nav
                        className="flex shrink-0 gap-1 rounded-xl border border-ink/15 bg-cream/70 p-1"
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
                                    aria-label={item.label}
                                    title={item.label}
                                    className={`grid h-9 w-9 place-items-center rounded-lg transition sm:h-10 sm:w-10 ${
                                        active
                                            ? "bg-ink text-paper shadow-sm"
                                            : "text-ink/75 hover:bg-white/80 hover:text-ink"
                                    }`}
                                >
                                    <Icon size={16} />
                                </button>
                            );
                        })}
                    </nav>
                </div>
            </div>
        </header>
    );
}
