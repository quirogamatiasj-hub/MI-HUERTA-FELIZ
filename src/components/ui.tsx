import type { MouseEventHandler, ReactNode } from "react";
import { cn } from "@/utils/cn";
import { ArrowRight, Sprout } from "./Icons";

type Variant = "primary" | "light" | "outline" | "sage";

type CtaButtonProps = {
  children: ReactNode;
  href: string;
  variant?: Variant;
  size?: "md" | "lg";
  external?: boolean;
  /** Añade rel="sponsored" a los enlaces de afiliado */
  sponsored?: boolean;
  className?: string;
  leadingIcon?: ReactNode;
  showArrow?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  "aria-label"?: string;
};

const variants: Record<Variant, string> = {
  primary:
    "bg-forest-900 text-cream-50 shadow-[0_14px_32px_-16px_rgba(18,33,26,0.75)] hover:bg-forest-800 hover:-translate-y-0.5 hover:shadow-[0_20px_38px_-18px_rgba(18,33,26,0.7)]",
  light:
    "bg-cream-50 text-forest-900 shadow-[0_16px_32px_-18px_rgba(0,0,0,0.55)] hover:bg-white hover:-translate-y-0.5",
  outline:
    "border border-forest-900/25 bg-transparent text-forest-900 hover:border-forest-900/45 hover:bg-forest-900/[0.045]",
  sage: "bg-sage-200 text-forest-900 hover:bg-sage-300 hover:-translate-y-0.5",
};

const arrowStyles: Record<Variant, string> = {
  primary: "bg-cream-50/15 text-cream-50",
  light: "bg-forest-900/10 text-forest-900",
  outline: "bg-forest-900/10 text-forest-900",
  sage: "bg-forest-900/10 text-forest-900",
};

export function CtaButton({
  children,
  href,
  variant = "primary",
  size = "md",
  external = false,
  sponsored = false,
  className,
  leadingIcon,
  showArrow = true,
  onClick,
  ...rest
}: CtaButtonProps) {
  return (
    <a
      href={href}
      onClick={onClick}
      {...(external
        ? {
            target: "_blank",
            rel: sponsored ? "sponsored noopener noreferrer" : "noopener noreferrer",
          }
        : {})}
      className={cn(
        "group inline-flex items-center justify-center gap-3 rounded-full font-sans font-semibold uppercase tracking-[0.09em] transition-all duration-300 ease-out active:translate-y-0",
        size === "lg" ? "px-6 py-4 text-[12px] sm:px-7 sm:text-[13px]" : "px-5 py-3.5 text-[11.5px] sm:px-6 sm:text-xs",
        variants[variant],
        className
      )}
      {...rest}
    >
      {leadingIcon ? <span className="shrink-0">{leadingIcon}</span> : null}
      <span className="text-left leading-snug">{children}</span>
      {showArrow ? (
        <span
          className={cn(
            "grid h-6 w-6 shrink-0 place-items-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5",
            arrowStyles[variant]
          )}
          aria-hidden="true"
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      ) : null}
    </a>
  );
}

export function Eyebrow({
  children,
  tone = "dark",
  className,
}: {
  children: ReactNode;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2.5 text-[10.5px] font-semibold uppercase tracking-[0.24em]",
        tone === "dark" ? "text-moss-600" : "text-sage-300",
        className
      )}
    >
      <span aria-hidden="true" className="h-px w-7 bg-current opacity-60" />
      {children}
      <Sprout aria-hidden="true" className="h-3.5 w-3.5" />
    </p>
  );
}

export function Logo({
  inverted = false,
  className,
}: {
  inverted?: boolean;
  className?: string;
}) {
  return (
    <a
      href="/#inicio"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="Mi Huertita Feliz, volver al inicio"
    >
      <svg className="brand-sprig" viewBox="0 0 48 52" fill="none" aria-hidden="true" style={{ color: inverted ? "#c7d3b8" : "#365832" }}>
        <path d="M23 46c1-12 1-25 9-37" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M26 31C13 33 5 25 5 15c12 0 21 6 21 16Z" fill="currentColor" />
        <path d="M26 24C22 10 29 4 38 2c2 9-2 20-12 22Z" fill="currentColor" />
        <path d="M25 37c2-12 9-16 19-16-2 11-8 18-19 16Z" fill={inverted ? "#aaba99" : "#809565"} />
        <path d="M10 47c7-4 19-5 29-2" stroke={inverted ? "#bfaa8d" : "#b98863"} strokeWidth="2.5" strokeLinecap="round" />
        <path d="m11 21 13 10m4-12 6-11m-6 26 10-8" stroke={inverted ? "#314a35" : "#f7f4e9"} strokeWidth="1.1" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col">
        <span
          className={cn(
            "brand-wordmark font-display leading-none font-semibold tracking-tight",
            inverted ? "text-cream-50" : "text-forest-900"
          )}
        >
          Mi Huertita <em className="font-normal italic">Feliz</em>
        </span>
        <span
          className={cn(
            "mt-1 text-[8px] font-semibold tracking-[0.24em] uppercase",
            inverted ? "text-sage-300/80" : "text-moss-600/85"
          )}
        >
          Huerta orgánica en casa
        </span>
      </span>
    </a>
  );
}

/** Hoja decorativa de línea, usada en fondos oscuros */
export function SprigDecor({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 260"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M38 256C46 196 74 132 142 78c22-18 42-28 62-34" />
      <path d="M64 190c-22-3-38-17-42-39 23-4 42 8 48 30" />
      <path d="M78 156c-8-22-2-44 16-58 12 19 10 43-8 60" />
      <path d="M106 122c20 8 42 2 54-17-19-11-43-9-59 10" />
      <path d="M126 100c-10-21-5-42 12-56 13 18 13 42-2 59" />
      <path d="M162 70c18 6 37 0 48-16-17-10-38-8-53 8" />
      <path d="M154 92c22-1 40-14 47-34-22-3-40 9-47 34Z" />
    </svg>
  );
}
