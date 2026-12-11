/** @type {import('tailwindcss').Config} */

// As cores vêm de variáveis CSS (src/style.css) para mudarem entre o modo claro e o escuro.
const color = (name) => `rgb(var(--c-${name}) / <alpha-value>)`

export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Nomes originais, agora ligados ao tema
        cream: color("bg"),
        "cream-soft": color("bg-soft"),
        "cream-card": color("surface"),
        beige: color("track"),
        sand: color("line"),
        "olive-soft": color("accent-soft"),
        olive: color("accent"),
        "olive-dark": color("muted"),
        "olive-deep": color("text"),
        terracotta: color("danger"),
        // Tokens novos do design "Tartaruga"
        active: color("active"),
        highlight: color("highlight"),
        "highlight-text": color("highlight-text"),
        strong: color("strong"),
        "on-strong": color("on-strong"),
        "on-strong-soft": color("on-strong-soft"),
        "green-block": color("green-block"),
        "green-text": color("green-text"),
        "warm-block": color("warm-block"),
        "warm-text": color("warm-text"),
        calm: color("calm"),
        "calm-text": color("calm-text"),
        "danger-bg": color("danger-bg"),
        "danger-text": color("danger-text"),
      },
      fontFamily: {
        sans: ["Manrope", "system-ui", "sans-serif"],
        display: ['"Bricolage Grotesque"', "Manrope", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
}
