import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export default function GlassCard({ children, className = "", onClick }: GlassCardProps) {
  return <div onClick={onClick} className={`rounded-2xl border border-white/90 bg-white/85 shadow-[0_8px_28px_rgba(52,44,96,0.045)] ${className}`}>{children}</div>;
}
