import React from "react";

function IconBase({ children, className = "" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            {children}
        </svg>
    );
}

export default function PatternIcon({ name, className = "" }) {
    if (name === "diagonal") {
        return (
            <IconBase className={className}>
                <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
                <path d="M6 18 L18 6" />
                <path d="M6 12 L12 6" />
                <path d="M12 18 L18 12" />
            </IconBase>
        );
    }

    if (name === "borde") {
        return (
            <IconBase className={className}>
                <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
                <path d="M12 4 L20 12 L12 20 L4 12 Z" />
                <path d="M12 8.5 L15.5 12 L12 15.5 L8.5 12 Z" />
            </IconBase>
        );
    }

    if (name === "bordado") {
        return (
            <IconBase className={className}>
                <path d="M4 5 H20" />
                <path d="M4 19 H20" />
                <path d="M12 7.5 L16.5 12 L12 16.5 L7.5 12 Z" />
                <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
            </IconBase>
        );
    }

    if (name === "panel") {
        return (
            <IconBase className={className}>
                <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
                <path d="M8 5.5 L10.5 8 L8 10.5 L5.5 8 Z" fill="currentColor" stroke="none" />
                <path d="M16 5.5 L18.5 8 L16 10.5 L13.5 8 Z" fill="currentColor" stroke="none" />
                <path d="M8 13.5 L10.5 16 L8 18.5 L5.5 16 Z" fill="currentColor" stroke="none" />
                <path d="M16 13.5 L18.5 16 L16 18.5 L13.5 16 Z" fill="currentColor" stroke="none" />
            </IconBase>
        );
    }

    if (name === "cadenilla") {
        return (
            <IconBase className={className}>
                <path d="M10 13a5 5 0 0 0 7.54.54l2.5-2.5a5 5 0 0 0-7.08-7.08l-1.25 1.25" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-2.5 2.5a5 5 0 0 0 7.08 7.08l1.25-1.25" />
            </IconBase>
        );
    }

    if (name === "zigzag") {
        return (
            <IconBase className={className}>
                <path d="M3 15 L7.5 9 L12 15 L16.5 9 L21 15" />
            </IconBase>
        );
    }

    if (name === "recto") {
        return (
            <IconBase className={className}>
                <path d="M4 12 H20" />
                <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
            </IconBase>
        );
    }

    return (
        <IconBase className={className}>
            <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
            <rect x="8" y="8" width="8" height="8" rx="1" />
            <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
        </IconBase>
    );
}
