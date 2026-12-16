<p align="center">
  <img src="assets/banner.svg" alt="Kedge Gear — kedgegear.com" width="760">
</p>

# Kedge Gear (`kedgegear.com`)

Static GitHub Pages landing page for **Kedge Gear** — independent marine electronics, trolling tools, and machined rigging hardware built for serious anglers and boaters.

## Brand Palette

| Token | Hex | Usage |
| --- | --- | --- |
| Primary Navy | `#132c50` | Brand primary, hero & spotlight surfaces |
| Deep Hull Navy | `#0b1c36` / `#081426` | Dark header, waitlist section, footer |
| Elevated Card Navy | `#18355f` | Helm showcase & waitlist form card |
| Beacon Amber | `#fbbf24` | Primary CTAs, navigation pointer, active telemetry |
| Amber Hover / Soft | `#f59e0b` / `#fde68a` | Button hover states & status badges |
| Light Surfaces | `#f4f7fb` / `#e8eef6` | Product lineup & engineering sections |

## Site Structure

```text
.
├── .nojekyll                   # Bypass Jekyll processing on GitHub Pages
├── index.html                  # Semantic landing page (strictly relative asset paths)
├── css/
│   └── styles.css              # Responsive CSS with design tokens & reduced-motion support
├── js/
│   └── main.js                 # Nav drawer, product filters, waitlist wiring & endpoint hook
└── assets/
    ├── banner.svg / .png       # Official Kedge Gear social/OG banner
    ├── favicon.svg             # Square rounded navy badge favicon
    ├── logo.svg                # Stacked brand lockup
    ├── logo-mark.svg           # Navy compass-K mark
    ├── logo-mark-white.svg     # Transparent white/amber compass-K mark
    ├── logo-horizontal-white.svg # Transparent white/amber horizontal header/footer lockup
    ├── logo-text*.svg / .png   # Official Kedge Gear wordmark variants
```

All asset references use strictly relative paths (`assets/...`, `css/styles.css`, `js/main.js`) with no leading `/` so the site works cleanly both under a repository subpath (`https://jkknibbe99.github.io/kedgegear-site/`) and at the custom root domain (`https://kedgegear.com/`).

## Local Preview

Start a local static server from the repository root:

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080/` in your browser.

## Deployment

1. Push to GitHub and enable **Settings → Pages → Deploy from a branch** (`main` / root `/`).
2. Add your `CNAME` / DNS settings directly in GitHub Pages settings when pointing `kedgegear.com` (do not hardcode root-relative paths).
3. To connect a hosted form backend later, set `WAITLIST_ENDPOINT` in [`js/main.js`](js/main.js) to your Formspree or Web3Forms URL.
