"use client";

import * as React from "react";

import { Button, type ButtonProps } from "../primitives";
import { cn } from "../lib/cn";

export const defaultEase = [0.22, 1, 0.36, 1] as const;

export function AnimatedBeam({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative h-px overflow-hidden bg-border before:absolute before:inset-y-0 before:left-0 before:w-1/3 before:animate-[beam_2.4s_var(--ease-primary)_infinite] before:bg-accent",
        className,
      )}
      {...props}
    />
  );
}

export function Sparkles({ className, count = 18 }: React.HTMLAttributes<HTMLDivElement> & { count?: number }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className="absolute size-1 rounded-full bg-accent/60 animate-[spark_2.8s_var(--ease-primary)_infinite]"
          style={{
            left: `${(index * 37) % 100}%`,
            top: `${(index * 53) % 100}%`,
            animationDelay: `${(index % 6) * 180}ms`,
          }}
        />
      ))}
    </div>
  );
}

export function BackgroundBeams({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden bg-[linear-gradient(115deg,transparent_0%,rgba(26,87,255,0.12)_38%,transparent_68%),linear-gradient(65deg,transparent_20%,rgba(122,31,43,0.08)_48%,transparent_76%)]",
        className,
      )}
      {...props}
    />
  );
}

export function Spotlight({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.65),transparent_44%)] mix-blend-soft-light",
        className,
      )}
      {...props}
    />
  );
}

export function ThreeDCard({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "transform-gpu rounded-md border border-border bg-bg shadow-soft transition duration-300 ease-[var(--ease-primary)] hover:-translate-y-1 hover:shadow-overlay",
        className,
      )}
      {...props}
    />
  );
}

export const Card3D = ThreeDCard;

export function HoverEffect({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "transition duration-300 ease-[var(--ease-primary)] hover:-translate-y-1 hover:border-accent hover:shadow-overlay",
        className,
      )}
      {...props}
    />
  );
}

export function MagicButton({ className, children, ...props }: ButtonProps) {
  return (
    <Button
      className={cn(
        "relative overflow-hidden before:absolute before:inset-y-0 before:-left-1/2 before:w-1/2 before:skew-x-[-18deg] before:bg-white/25 before:transition-transform before:duration-700 hover:before:translate-x-[320%]",
        className,
      )}
      {...props}
    >
      <span className="relative z-10">{children}</span>
    </Button>
  );
}

export function MarqueeBeam({ items, className }: { items: string[]; className?: string }) {
  const doubled = [...items, ...items];
  return (
    <div className={cn("overflow-hidden border-y border-border bg-bg py-3", className)}>
      <div className="flex w-max animate-[marquee_22s_linear_infinite] gap-8">
        {doubled.map((item, index) => (
          <span key={`${item}-${index}`} className="text-sm font-medium uppercase text-muted">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export function MovingBorder({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("relative rounded-md p-px", className)} {...props}>
      <div className="absolute inset-0 rounded-md bg-[conic-gradient(from_180deg,transparent,rgba(26,87,255,0.8),transparent)] animate-[spin_5s_linear_infinite]" />
      <div className="relative rounded-md bg-bg">{children}</div>
    </div>
  );
}

export function WordRotate({
  words,
  interval = 1800,
  className,
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = React.useState(0);
  React.useEffect(() => {
    if (words.length <= 1) return;
    const id = window.setInterval(() => setIndex((current) => (current + 1) % words.length), interval);
    return () => window.clearInterval(id);
  }, [interval, words.length]);
  return <span className={cn("inline-block animate-rise-in", className)}>{words[index] ?? ""}</span>;
}

export function TextReveal({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("inline-block animate-rise-in", className)}>{children}</span>;
}

export function Globe({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative aspect-square overflow-hidden rounded-full border border-accent/30 bg-accent-soft shadow-soft",
        "before:absolute before:inset-0 before:bg-[linear-gradient(90deg,transparent_44%,rgba(26,87,255,0.25)_45%,rgba(26,87,255,0.25)_55%,transparent_56%),repeating-linear-gradient(0deg,transparent_0_17%,rgba(26,87,255,0.18)_18%,transparent_19%)]",
        "after:absolute after:inset-1/4 after:rounded-full after:border after:border-accent/25",
        className,
      )}
      {...props}
    />
  );
}

export function FluidGlassShader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(250,250,247,0.92),rgba(229,237,255,0.55)_45%,rgba(250,250,247,0.9)),linear-gradient(20deg,transparent_0%,rgba(26,87,255,0.12)_48%,transparent_82%)] backdrop-blur-[2px]",
        className,
      )}
      {...props}
    />
  );
}
