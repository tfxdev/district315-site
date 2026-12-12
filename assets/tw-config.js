/* assets/tw-config.js — shared Tailwind theme (load AFTER the Tailwind Play CDN script)
   Colours taken from district315a2.com: logo blue, navy, coral CTA, gold highlight. */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        ink: '#10173A',            // darkest navy — footer, dark overlays
        lion: {                     // logo blue scale; 600 = theme colour
          50:  '#EEF0F9',
          100: '#D9DEF1',
          200: '#B3BCE3',
          300: '#7E8DCB',
          400: '#4C5FAE',
          500: '#334392',
          600: '#25336F',          // THEME COLOUR (from the site/logo)
          700: '#1D2859',
          800: '#161F45',
          900: '#10173A'
        },
        coral: {                    // primary call-to-action (from the site)
          DEFAULT: '#F15C3E',
          600: '#D9472A'
        },
        gold: {                     // small highlights (from the site)
          DEFAULT: '#F4B636',
          400: '#F7C95F',
          300: '#FBDFA0'
        },
        silver: '#A0A8A8',          // lion-head grey from the logo
        mist: '#F4F6FA'             // page background
      },
      fontFamily: {
        sans: ['Manrope', 'Hind Siliguri', 'system-ui', 'sans-serif'],
        display: ['Manrope', 'Hind Siliguri', 'sans-serif']
      },
      boxShadow: {
        glow: '0 24px 60px -22px rgba(37,51,111,.55)',
        soft: '0 1px 2px rgba(16,23,58,.06), 0 14px 34px -14px rgba(16,23,58,.18)'
      }
    }
  }
};
