"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type ThemeMode = "light" | "dark";
type PaletteType = "ember" | "aurora";

interface ThemeContextType {
  mode: ThemeMode;
  palette: PaletteType;
  setMode: (mode: ThemeMode) => void;
  setPalette: (palette: PaletteType) => void;
  toggleMode: () => void;
  targetSector: string;
  setTargetSector: (sector: string) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: "light",
  palette: "ember",
  setMode: () => {},
  setPalette: () => {},
  toggleMode: () => {},
  targetSector: "all",
  setTargetSector: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("light");
  const [palette, setPaletteState] = useState<PaletteType>("ember");
  const [targetSector, setTargetSector] = useState<string>("all");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedMode = (localStorage.getItem("theme_mode") as ThemeMode) || "light";
    const savedPalette = (localStorage.getItem("theme_palette") as PaletteType) || "ember";
    setModeState(savedMode);
    setPaletteState(savedPalette);

    document.documentElement.dataset.theme = savedMode;
    document.documentElement.dataset.palette = savedPalette;
  }, []);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    localStorage.setItem("theme_mode", newMode);
    document.documentElement.dataset.theme = newMode;
  };

  const setPalette = (newPalette: PaletteType) => {
    setPaletteState(newPalette);
    localStorage.setItem("theme_palette", newPalette);
    document.documentElement.dataset.palette = newPalette;
  };

  const toggleMode = () => {
    setMode(mode === "light" ? "dark" : "light");
  };

  return (
    <ThemeContext.Provider
      value={{
        mode,
        palette,
        setMode,
        setPalette,
        toggleMode,
        targetSector,
        setTargetSector,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

