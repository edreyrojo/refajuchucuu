import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { error: null };
    }

    static getDerivedStateFromError(error) {
        return { error };
    }

    componentDidCatch(error, info) {
        console.error("Error de renderizado en Refaju Chucuu", error, info);
    }

    render() {
        if (!this.state.error) return this.props.children;

        return (
            <div className="flex min-h-screen items-center justify-center bg-cream p-6">
                <div className="w-full max-w-lg rounded-[22px] border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_rgba(33,27,24,0.14)]">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-wine/10 text-wine">
                        <AlertTriangle size={24} />
                    </span>
                    <h1 className="mt-4 font-display text-2xl font-bold text-ink">Algo salió mal</h1>
                    <p className="mt-2 text-[12px] leading-relaxed text-muted">
                        La aplicación encontró un error inesperado. Tus diseños guardados siguen en este navegador.
                        Recarga la página para intentarlo de nuevo.
                    </p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-ink bg-ink px-4 text-xs font-bold text-paper shadow-[4px_4px_0_#211b18] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#211b18]"
                    >
                        <RotateCcw size={15} />
                        Recargar la aplicación
                    </button>
                </div>
            </div>
        );
    }
}
