"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";

export interface DropdownOption {
  value: string | number;
  label: string;
}

interface CustomDropdownProps {
  value: string | number;
  options: (string | DropdownOption)[];
  onChange: (value: any) => void;
  variant?: "pill" | "sector" | "field" | "inp";
  className?: string;
  style?: React.CSSProperties;
  "aria-label"?: string;
  icon?: React.ReactNode;
}

export function CustomDropdown({
  value,
  options,
  onChange,
  variant = "pill",
  className = "",
  style,
  "aria-label": ariaLabel,
  icon,
}: CustomDropdownProps) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const normalizedOptions: DropdownOption[] = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );

  const selectedOption =
    normalizedOptions.find((opt) => String(opt.value) === String(value)) ||
    normalizedOptions[0];

  const updateMenuPosition = useCallback(() => {
    // For position, prefer the trigger button itself (reliable bounding)
    // For sector, the container is inside the .sector pill — walk up to find it
    const el = triggerRef.current;
    if (!el) return;
    let anchor: HTMLElement = el;
    if (variant === "sector") {
      const sectorPill = el.closest(".sector") as HTMLElement | null;
      if (sectorPill) anchor = sectorPill;
    }
    const rect = anchor.getBoundingClientRect();
    const viewportWidth = window.innerWidth;

    // Width calculation:
    // Sector: wide enough for full sector names (min 200px or pill width)
    // Inp (modal selects): match the full width of the input
    // Pill / Field: compact natural width (min 100px or trigger width)
    const minW =
      variant === "sector"
        ? Math.max(rect.width, 200)
        : variant === "inp"
        ? rect.width
        : Math.max(rect.width, 100);

    const styleObj: React.CSSProperties = {
      position: "fixed",
      top: rect.bottom + 6,
      minWidth: minW,
      zIndex: 999999,
    };

    // If trigger is on the right side of the screen or near the right edge,
    // right-align the menu with the trigger to prevent overflowing the card/screen!
    const spaceOnRight = viewportWidth - rect.left;
    const isRightEdge = spaceOnRight < 240 || rect.right > viewportWidth * 0.65;

    if (isRightEdge && variant !== "sector") {
      styleObj.right = Math.max(10, viewportWidth - rect.right);
      styleObj.left = "auto";
    } else {
      styleObj.left = Math.max(10, rect.left);
      styleObj.right = "auto";
    }

    setMenuStyle(styleObj);
  }, [variant]);

  const handleOpen = () => {
    if (!open) updateMenuPosition();
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const insideTrigger = containerRef.current?.contains(target);
      const insideMenu = (document.getElementById("csd-portal-menu"))?.contains(target);
      if (!insideTrigger && !insideMenu) setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handleScroll = () => updateMenuPosition();

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleScroll);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
  }, [open, updateMenuPosition]);

  const menu = open ? (
    <div
      id="csd-portal-menu"
      className={`custom-select-menu csd-${variant}`}
      style={menuStyle}
    >
      <div className="custom-select-options">
        {normalizedOptions.map((opt) => {
          const isSelected = String(opt.value) === String(value);
          return (
            <button
              key={String(opt.value)}
              type="button"
              className={`custom-select-option ${isSelected ? "selected" : ""}`}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
            >
              <span>{opt.label}</span>
              {isSelected && (
                <svg
                  className="custom-check-icon"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </div>
  ) : null;

  return (
    <div
      ref={containerRef}
      className={`custom-select-wrap csd-${variant} ${open ? "is-open" : ""} ${className}`}
      style={style}
    >
      <button
        ref={triggerRef}
        type="button"
        className={`custom-select-trigger csd-${variant}`}
        onClick={handleOpen}
        aria-label={ariaLabel || selectedOption?.label}
        aria-expanded={open}
      >
        {icon && <span className="custom-select-icon">{icon}</span>}
        <span className="custom-select-label">{selectedOption?.label}</span>
        <svg
          className="custom-select-arrow"
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {typeof document !== "undefined" && createPortal(menu, document.body)}
    </div>
  );
}

