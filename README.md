# Nirav Borda — 3D Open World Portfolio

A scroll-driven, third-person 3D city portfolio. Built with Vite + React + Three.js.

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build & Deploy

```bash
npm run build        # outputs to dist/
vercel --prod        # deploys to Vercel (SPA rewrites in vercel.json)
```

---

# How to add a new project to your portfolio

## Option 1 — Instant (topics only)
1. Push your project to GitHub as a public repo
2. Go to repo → click gear icon next to "About"
3. Add topic: `featured` to show it prominently
4. Add topic: `legendary` / `epic` / `rare` for difficulty badge
5. Your portfolio updates automatically within 10 minutes ✓

**Available topics:**

| Topic | Effect |
|---|---|
| `featured` | Appears as a main billboard (front/center of plaza) |
| `legendary` | Gold difficulty badge |
| `epic` | Purple difficulty badge |
| `rare` | Teal difficulty badge |
| `coming-soon` | Locked/teaser card with glitch effect |
| `hidden` | Excluded from portfolio entirely |

## Option 2 — Full control (portfolio.json)
1. Create `portfolio.json` in your repo root
2. Push to main branch
3. Portfolio picks it up automatically ✓

### portfolio.json template
```json
{
  "title": "My Cool Project",
  "description": "Short pitch for the billboard (1-2 lines)",
  "longDescription": "Full description shown when card is expanded",
  "demoUrl": "https://my-project.vercel.app",
  "difficulty": "epic",
  "featured": true,
  "order": 3,
  "status": "live",
  "thumbnail": "https://i.imgur.com/yourscreenshot.png",
  "techStack": ["React", "TypeScript", "Node.js", "PostgreSQL"]
}
```

## Option 3 — Hide a repo
Add topic `hidden` to any repo → it won't appear in the portfolio.

## GitHub Token (optional, increases API limit to 5,000 req/hr)
1. Create a token at https://github.com/settings/tokens (no scopes needed for public repos)
2. Add to Vercel: `VITE_GITHUB_TOKEN=ghp_xxxxxxxxxxxx`
3. Or create `.env.local` locally: `VITE_GITHUB_TOKEN=ghp_xxxxxxxxxxxx`

---

## Structure

```
src/
  App.tsx                    — scroll container + Canvas + GSAP ScrollTrigger
  store/worldStore.ts        — Zustand: scrollProgress, district, character position
  hooks/
    useGitHubRepos.ts        — Live GitHub API + portfolio.json merge + sessionStorage cache
    useGitHubStats.ts        — GitHub user stats (repos, stars, top language)
  world/
    World.tsx                — master scene, assembles all districts
    Character.tsx            — detailed primitive character with smooth animation
    Camera.tsx               — third-person follow with lerp damping
    Path.tsx                 — CatmullRomCurve3 spline (z: 0 → -280)
    Sky.tsx                  — district-aware sky + fog interpolation
    PostFX.tsx               — Bloom + DOF + Vignette
  districts/
    District1_Hero.tsx       — warm sunset landing, animated fountain
    District2_About.tsx      — park + live GitHub stats panels + contribution graph
    District3_Skills.tsx     — neon skills avenue + motorcycle ride
    District4_Projects.tsx   — LIVE GitHub API billboards + NB letters
    District5_Contact.tsx    — night alley + arch portal
  ui/
    ContactForm.tsx          — slide-in form panel (EmailJS ready)
    LoadingScreen.tsx, DistrictLabel.tsx, MuteButton.tsx, MenuButton.tsx
    ScrollProgress.tsx, AudioManager.tsx
```

## Audio

Place MP3 files in `/public/sounds/`:
- `ambient_city.mp3` — District 1–2 loop
- `ambient_ride.mp3` — District 3 (motorcycle)
- `ambient_night.mp3` — District 4–5
- `footstep.mp3`, `whoosh.mp3`, `land.mp3`, `success.mp3` — SFX

Then uncomment the `// AUDIO:` lines in `src/ui/AudioManager.tsx`.

## EmailJS

In `src/ui/ContactForm.tsx`, replace the comment with:
```ts
import emailjs from 'emailjs-com'
await emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', data, 'YOUR_PUBLIC_KEY')
```

## Districts & Scroll Positions

| District | Scroll % | Zone |
|---|---|---|
| 0 | 0–15% | Hero / Landing |
| 1 | 15–30% | About / Park |
| 2 | 30–50% | Skills Avenue |
| 3 | 50–70% | Projects Plaza |
| 4 | 70–85% | Contact Zone |
| 5 | 85–100% | Credits |
