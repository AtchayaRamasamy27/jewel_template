/** Colours point at CSS variables, so components never contain a hex value. */
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        accent: "var(--accent)",
        ink: "var(--ink)",
        muted: "color-mix(in srgb, var(--ink) 74%, transparent)",
        line: "color-mix(in srgb, var(--accent) 30%, transparent)",
      },
      fontFamily: {
        display: ["Marcellus", "Georgia", "serif"],
        body: ["Mukta", "system-ui", "sans-serif"],
      },
    },
  },
};
