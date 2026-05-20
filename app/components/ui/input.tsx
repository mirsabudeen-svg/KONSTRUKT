"use client";

import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { label?: string }
>(function Input({ label, className, id, ...props }, ref) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <label className="flex flex-col gap-2">
      {label ? (
        <span className="font-mono-label text-[10px] text-[var(--text-secondary)]">
          {label}
        </span>
      ) : null}
      <input
        ref={ref}
        id={inputId}
        className={cn(
          "w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2.5",
          "font-mono text-[var(--text-sm)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]",
          "transition-[border-color,box-shadow] duration-[var(--duration-fast)]",
          "focus:border-[var(--accent-intelligence)] focus:outline-none focus:shadow-[var(--shadow-focus)]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    </label>
  );
});

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }
>(function Textarea({ label, className, id, ...props }, ref) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <label className="flex flex-col gap-2">
      {label ? (
        <span className="font-mono-label text-[10px] text-[var(--text-secondary)]">
          {label}
        </span>
      ) : null}
      <textarea
        ref={ref}
        id={inputId}
        className={cn(
          "w-full resize-y rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-3",
          "font-mono text-[var(--text-sm)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]",
          "transition-[border-color,box-shadow] duration-[var(--duration-fast)]",
          "focus:border-[var(--accent-intelligence)] focus:outline-none focus:shadow-[var(--shadow-focus)]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    </label>
  );
});

export const Select = forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }
>(function Select({ label, className, id, children, ...props }, ref) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <label className="flex flex-col gap-2">
      {label ? (
        <span className="font-mono-label text-[10px] text-[var(--text-secondary)]">
          {label}
        </span>
      ) : null}
      <select
        ref={ref}
        id={inputId}
        className={cn(
          "min-w-[180px] rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2.5",
          "font-mono text-[var(--text-sm)] text-[var(--text-primary)]",
          "focus:border-[var(--accent-intelligence)] focus:outline-none focus:shadow-[var(--shadow-focus)]",
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </label>
  );
});
