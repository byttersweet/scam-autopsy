/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#0B1220",
        surface: "#142033",
        elevated: "#1C2A3D",
        cyanaccent: "#22D3EE",
        blueaccent: "#60A5FA",
        ink: "#F8FAFC",
        muted: "#94A3B8",
        danger: "#EF4444",
        warning: "#F59E0B",
        safe: "#22C55E",
        borderline: "#334155",
      },
      fontFamily: {
        heading: ["'Space Grotesk'", "system-ui", "sans-serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
