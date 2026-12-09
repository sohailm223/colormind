/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		colors: {
  			background: '#0D141C',
			brand: {
				primary: 'var(--brand-primary)',
				'primary-hover': 'var(--brand-primary-hover)',
				'primary-soft': 'var(--brand-primary-soft)',
				'primary-subtle': 'var(--brand-primary-subtle)',
				'primary-ink': 'var(--brand-primary-ink)',
				bg: 'var(--brand-bg)',
				'bg-soft': 'var(--brand-bg-soft)',
				ink: 'var(--brand-ink)',
				muted: 'var(--brand-muted)',
				border: 'var(--brand-border)',
			},
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
			primary: {
				DEFAULT: 'var(--brand-primary)',
  				foreground: '#ffffff'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
		fontSize: {
			xs: "13px",
			sm: "15px",
		},
		fontFamily: {
			default: ["var(--font-body)", "sans-serif"],
			body: ["var(--font-body)", "sans-serif"],
			heading: ["var(--font-heading)", "sans-serif"],
			highlight: ["var(--font-highlight)", "monospace"],
			mono: ["JetBrains Mono Variable", "monospace"],
		},
		keyframes: {
			'scan': {
				'0%': { transform: 'translateY(-120%)' },
				'60%, 100%': { transform: 'translateY(320%)' },
			},
			'type-in': {
				from: { opacity: '0', transform: 'translateY(3px)' },
				to: { opacity: '1', transform: 'none' },
			},
			'caret': {
				'0%, 49%': { opacity: '1' },
				'50%, 100%': { opacity: '0' },
			},
			'grow-x': {
				from: { transform: 'scaleX(0)' },
				to: { transform: 'scaleX(1)' },
			},
			'drift': {
				'0%': { transform: 'translate3d(0,0,0)' },
				'50%': { transform: 'translate3d(0,-6px,0)' },
				'100%': { transform: 'translate3d(0,0,0)' },
			},
		},
		animation: {
			'scan': 'scan 5.5s linear infinite',
			'type-in': 'type-in 320ms ease both',
			'caret': 'caret 1.1s steps(1, end) infinite',
			'grow-x': 'grow-x 1200ms cubic-bezier(0.16, 1, 0.3, 1) both',
			'drift': 'drift 7s ease-in-out infinite',
		},
  	}
  },
  plugins: [require("tailwindcss-animate")],
};
