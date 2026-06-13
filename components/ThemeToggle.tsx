"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";

// Draft. The terminal is dark only for now. This toggle is parked here while we
// decide whether a light theme is even worth maintaining for a trading screen.
export default function ThemeToggle() {
  const [dark, setDark] = useState(true);
  return (
    <button
      aria-label="toggle theme"
      onClick={() => setDark((d) => !d)}
      className="opacity-60 hover:opacity-100 transition"
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
