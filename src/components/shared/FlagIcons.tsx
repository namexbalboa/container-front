/**
 * Bandeiras circulares como SVG inline.
 * Substituem emoji 🇧🇷/🇺🇸/🇪🇸/🇨🇳 que no Windows renderizam como siglas (BR/US/ES/CN).
 * Versões simplificadas — feitas pra ler bem em 16-20px.
 *
 * O recorte circular é feito via overflow no SVG outer (sem clipPath),
 * o que evita conflitos de ID quando várias bandeiras coexistem na página.
 */

import { useId } from "react";

interface FlagProps {
    className?: string;
    size?: number;
}

function FlagWrap({
    children,
    size = 20,
    className = "",
}: { children: React.ReactNode; size?: number; className?: string }) {
    const clipId = useId();
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 64 64"
            width={size}
            height={size}
            className={`shrink-0 rounded-full ring-1 ring-black/5 ${className}`}
            aria-hidden
        >
            <defs>
                <clipPath id={clipId}>
                    <circle cx="32" cy="32" r="32" />
                </clipPath>
            </defs>
            <g clipPath={`url(#${clipId})`}>{children}</g>
        </svg>
    );
}

export function FlagBR({ className, size }: FlagProps) {
    return (
        <FlagWrap size={size} className={className}>
            <rect width="64" height="64" fill="#009C3B" />
            <polygon points="32,8 60,32 32,56 4,32" fill="#FFDF00" />
            <circle cx="32" cy="32" r="11" fill="#002776" />
            <path d="M22 31 Q32 26 42 31" stroke="#fff" strokeWidth="1.5" fill="none" />
        </FlagWrap>
    );
}

export function FlagUS({ className, size }: FlagProps) {
    return (
        <FlagWrap size={size} className={className}>
            <rect width="64" height="64" fill="#fff" />
            {/* 7 listras vermelhas */}
            {[0, 2, 4, 6, 8, 10, 12].map((i) => (
                <rect key={i} x="0" y={i * (64 / 13)} width="64" height={64 / 13} fill="#B22234" />
            ))}
            {/* canto azul */}
            <rect x="0" y="0" width="28" height={64 / 13 * 7} fill="#3C3B6E" />
            {/* estrela central simplificada */}
            <circle cx="14" cy={64 / 13 * 3.5} r="2.5" fill="#fff" />
        </FlagWrap>
    );
}

export function FlagES({ className, size }: FlagProps) {
    return (
        <FlagWrap size={size} className={className}>
            <rect width="64" height="64" fill="#AA151B" />
            <rect x="0" y="16" width="64" height="32" fill="#F1BF00" />
            {/* selo simplificado: pequeno escudo dourado */}
            <rect x="14" y="26" width="8" height="12" fill="#AA151B" rx="1" />
        </FlagWrap>
    );
}

export function FlagCN({ className, size }: FlagProps) {
    return (
        <FlagWrap size={size} className={className}>
            <rect width="64" height="64" fill="#DE2910" />
            {/* estrela grande */}
            <Star cx={18} cy={18} r={7} />
            {/* 4 estrelinhas */}
            <Star cx={32} cy={10} r={2.5} />
            <Star cx={36} cy={16} r={2.5} />
            <Star cx={36} cy={24} r={2.5} />
            <Star cx={32} cy={30} r={2.5} />
        </FlagWrap>
    );
}

function Star({ cx, cy, r }: { cx: number; cy: number; r: number }) {
    // Alterna raio externo (r) e interno (r * 0.4) para formar 5 pontas
    const inner = r * 0.4;
    const points = Array.from({ length: 10 }, (_, i) => {
        const radius = i % 2 === 0 ? r : inner;
        const angle = Math.PI / 2 - (i * Math.PI) / 5;
        return `${cx + radius * Math.cos(angle)},${cy - radius * Math.sin(angle)}`;
    }).join(" ");
    return <polygon points={points} fill="#FFDE00" />;
}

export const FLAG_BY_LOCALE: Record<string, React.ComponentType<FlagProps>> = {
    "pt-BR": FlagBR,
    en: FlagUS,
    es: FlagES,
    zh: FlagCN,
};
