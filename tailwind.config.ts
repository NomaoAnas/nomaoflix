import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			screens: {
				xs: '420px',
				'3xl': '1800px'
			},
			fontFamily: {
				sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
				display: ['Inter Tight', 'Inter', 'Segoe UI', 'sans-serif']
			},
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				// Design system NomaoFlix
				flix: {
					void: '#050506',      // fond le plus profond
					black: '#08080A',     // fond de page
					surface: '#101014',   // cartes / surfaces
					elevated: '#17171D',  // surfaces élevées
					line: '#23232B',      // bordures
					red: '#E50914',
					'red-bright': '#FF2130',
					gold: '#F5C518',
					mint: '#3DDC97'
				},
				// Alias historiques (conservés pour compat)
				netflux: {
					black: "#08080A",
					dark: "#101014",
					red: "#E50914",
					gray: "#9A9AA5",
					light: "#E9E9EF",
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
				'2xs': '0.25rem'
			},
			boxShadow: {
				card: '0 18px 40px -18px rgba(0,0,0,0.85)',
				'card-hover': '0 30px 70px -20px rgba(0,0,0,0.9)',
				glow: '0 0 0 1px rgba(255,255,255,0.08), 0 20px 60px -20px rgba(229,9,20,0.55)',
				'inner-line': 'inset 0 0 0 1px rgba(255,255,255,0.07)'
			},
			backgroundImage: {
				'grain': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E\")"
			},
			transitionTimingFunction: {
				'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
				'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)'
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				},
				'fade-in': {
					'0%': { opacity: '0', transform: 'translateY(10px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				},
				'fade-up': {
					'0%': { opacity: '0', transform: 'translateY(24px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				},
				'scale-up': {
					'0%': { transform: 'scale(1)' },
					'100%': { transform: 'scale(1.05)' }
				},
				'pulse-light': {
					'0%, 100%': { opacity: '1' },
					'50%': { opacity: '0.85' }
				},
				'ken-burns': {
					'0%': { transform: 'scale(1.06) translate3d(0,0,0)' },
					'100%': { transform: 'scale(1.16) translate3d(-1.5%, -1.5%, 0)' }
				},
				shimmer: {
					'100%': { transform: 'translateX(100%)' }
				},
				'glow-pulse': {
					'0%, 100%': { opacity: '0.35' },
					'50%': { opacity: '0.7' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fade-in 0.5s ease-out',
				'fade-up': 'fade-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) both',
				'scale-up': 'scale-up 0.3s ease-out',
				'pulse-light': 'pulse-light 1.5s ease-in-out infinite',
				'ken-burns': 'ken-burns 24s ease-out alternate infinite',
				shimmer: 'shimmer 1.8s infinite',
				'glow-pulse': 'glow-pulse 4s ease-in-out infinite'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
