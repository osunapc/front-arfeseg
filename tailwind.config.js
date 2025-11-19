/** @type {import('tailwindcss').Config} */
module.exports = {
	content: ["./src/**/*.{html,ts}"],
	darkMode: "class",
	theme: {
		extend: {
			colors: {
				transparent: "transparent",
				current: "currentColor",
				white: "#ffffff",
				black: "#000000",
				"brand-dark": {
					DEFAULT: "#0f0f0f",
					light: "#1a1410",
				},
				brand: {
					DEFAULT: "#FF6B35",
					light: "#FF8C42",
				},
				accent: "#E63946",
				primary: {
					50: "#fff7ed",
					100: "#ffedd5",
					200: "#fed7aa",
					300: "#fdba74",
					400: "#fb923c",
					500: "#f97316",
					600: "#ea580c",
					700: "#c2410c",
					800: "#9a3412",
					900: "#7c2d12",
				},
			},
			keyframes: {
				"fade-in-up": {
					"0%": { opacity: "0", transform: "translateY(20px)" },
					"100%": { opacity: "1", transform: "translateY(0)" },
				},
				"fade-in-down": {
					"0%": { opacity: "0", transform: "translateY(-20px)" },
					"100%": { opacity: "1", transform: "translateY(0)" },
				},
				shimmer: {
					"100%": { transform: "translateX(100%)" },
				},
				"fade-in-right": {
					"0%": { opacity: "0", transform: "translateX(-20px)" },
					"100%": { opacity: "1", transform: "translateX(0)" },
				},
			},
			animation: {
				"fade-in-up": "fade-in-up 0.5s ease-out",
				"fade-in-down": "fade-in-down 0.3s ease-out",
				"fade-in-right": "fade-in-right 0.3s ease-out",
				shimmer: "shimmer 2s infinite",
			},
		},
	},
	plugins: [],
};
