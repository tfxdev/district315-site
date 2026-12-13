/* assets/tw-config.js — shared Tailwind theme (load AFTER the Tailwind Play CDN script)
   Colours follow the Lions International Brand Guidelines V4.0 (section 3.1 and 3.2):
   primary Blue #00338D, Yellow #EBB700, Purple #7A2582; secondary navy #0D2240,
   light blue #407CCA, coral #FF5B35, cool gray #B3B2B1. Token names are unchanged so markup still works. */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        ink: '#0D2240',            // brand navy (Pantone 289) — footer, dark overlays
        lion: {                     // brand blue scale; 600 = Pantone 287 primary blue
          50:  '#EAF0FA',
          100: '#D3E0F5',
          200: '#A7C0EB',
          300: '#6F95D8',
          400: '#2D5FB5',
          500: '#0A4AA8',
          600: '#00338D',          // PRIMARY BLUE (Pantone 287)
          700: '#002A74',
          800: '#002059',
          900: '#0D2240'
        },
        azure: '#407CCA',           // brand light blue (Pantone 660)
        purple: {                   // brand primary purple (Pantone 2612)
          DEFAULT: '#7A2582',
          600: '#621E69'
        },
        coral: {                    // secondary accent (Pantone 171) — call-to-action
          DEFAULT: '#FF5B35',
          600: '#E04A2A'
        },
        gold: {                     // primary yellow (Pantone 7406)
          DEFAULT: '#EBB700',
          400: '#F0C836',
          300: '#F7E08A'
        },
        tile: '#E8E6F1',             // custom tint: 12% of a 50/50 Blue + Purple mix on white
        silver: '#B3B2B1',          // cool gray 5
        mist: '#F4F6FA'             // page background
      },
      fontFamily: {
        sans: ['"Helvetica Neue"', 'Roboto', 'Hind Siliguri', 'Arial', 'system-ui', 'sans-serif'],
        display: ['"Helvetica Neue"', 'Roboto', 'Hind Siliguri', 'Arial', 'sans-serif']
      },
      boxShadow: {
        glow: '0 24px 60px -22px rgba(0,51,141,.55)',
        soft: '0 1px 2px rgba(13,34,64,.06), 0 14px 34px -14px rgba(13,34,64,.18)'
      }
    }
  }
};
