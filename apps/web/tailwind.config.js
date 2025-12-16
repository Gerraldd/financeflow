/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                "primary": "#46ec13", // Bright Green from FinanceFlow HTML
                "background-light": "#f6f8f6",
                "background-dark": "#142210", // Deep dark green/black
                "surface-dark": "#131811", // Slightly lighter for panels
                "surface-highlight": "#2c3928", // Lighter green for hover/active
                "text-secondary": "#a3b99d",

                // Specific border color requested by user (same as dashboard card border)
                "border-card": "#3d5245",

                // Legacy/Compatibility (mapping to new values where appropriate or keeping if used elsewhere)
                "card-dark": "#1a2c22",
                "card-light": "#ffffff",
            },
            fontFamily: {
                "display": ["Manrope", "sans-serif"], // FinanceFlow uses Manrope
                "body": ["Manrope", "sans-serif"],
            },
            borderRadius: {
                "DEFAULT": "1rem",
                "lg": "2rem",
                "xl": "3rem",
                "full": "9999px"
            },
        },
    },
    plugins: [],
}
