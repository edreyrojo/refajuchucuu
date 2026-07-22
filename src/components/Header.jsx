import React from 'react';
import { Sparkles } from 'lucide-react';

export default function Header() {
    return (
        <header className="w-full px-5 sm:px-8 pt-5 pb-3 max-w-6xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-bold uppercase tracking-[0.22em] text-xs text-[#a52b32]">Refaju Chucu 🌸</span>
                <span className="inline-flex items-center gap-2 border border-[#211b18]/22 rounded-full px-3 py-1 text-xs font-semibold bg-white/50 shadow-xs">
                    <Sparkles size={13} className="text-[#d19a3e]" /> Oaxaca, México
                </span>
            </div>
            <div className="mt-2.5 max-w-3xl">
                <h1 className="font-['Fraunces',serif] text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.05]">
                    Generador de Huipiles
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[#766a60] leading-relaxed">
                    Crea plantillas personalizadas y evita confusiones de color con tus clientas y artesanas.
                </p>
            </div>
        </header>
    );
}