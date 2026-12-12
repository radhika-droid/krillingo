# Design System — Krillingo

## 1. Brand Identity
**Krillingo** pairs a joyful, green-led playful aesthetic with clean modern UI clarity. Our original mascot, **Kriko the Krill**, is an expressive ocean explorer rendered as custom modular SVG illustrations (`happy`, `cheering`, `curious`, `sad`, `crowned`) — never reusing proprietary third-party mascots.

---

## 2. Color Palette

| Token | Hex | Usage | Contrast Target |
|---|---|---|---|
| `--krill-green` | `#58CC02` | Primary CTAs, completed path, correct answers, active nav | White text (`#FFFFFF`) on dark lip / dark text on tints |
| `--krill-green-dark` | `#46A302` | 3D button bottom lip, hover/active border | — |
| `--krill-green-tint` | `#E8F9D9` | Selected option background, correct banner surface | `#2E7D00` text (>7:1) |
| `--krill-blue` | `#1CB0F6` | Secondary CTAs, info links, audio speaker buttons, Unit 2 accent | `#FFFFFF` / `#0B69A3` |
| `--krill-blue-dark` | `#1188C4` | Blue button 3D bottom lip | — |
| `--krill-blue-tint` | `#E6F7FF` | Selected card fill (`#1CB0F6` border + `#E6F7FF` fill) | `#0C5E8A` text |
| `--krill-orange` | `#FF9600` | Daily streak flame, Unit 4/challenges | `#FFFFFF` / `#9A4D00` |
| `--krill-gold` | `#FFC800` | Gems, trophies, completed crowns, 1st place podium | `#5C4300` |
| `--krill-red` | `#FF4B4B` | Hearts, incorrect answer state, destructive actions | `#B91C1C` on `#FFE5E5` |
| `--krill-red-dark` | `#D32F2F` | Red button 3D bottom lip | — |
| `--krill-purple` | `#CE82FF` | Unit 3 accent, achievements, bonus multipliers | `#5B21B6` on `#F5E8FF` |
| `--surface-bg` | `#FFFFFF` | Primary page background & cards | `#1E293B` primary ink |
| `--surface-subtle` | `#F7F9FB` | Secondary page canvas, disabled surfaces | `#475569` secondary ink |
| `--border-structural` | `#E5E7EB` | 2px chunky card/button structural borders | — |
| `--ink-primary` | `#1F2937` | Headings, primary prompts | 14.6:1 on `#FFFFFF` |
| `--ink-secondary` | `#64748B` | Supporting copy, captions, metadata | 4.8:1 on `#FFFFFF` |

---

## 3. Typography

- **Display & UI Headings:** `'Nunito', 'Varela Round', ui-rounded, system-ui, sans-serif` (weights `700`, `800`, `900`) — warm rounded terminals ideal for playful buttons, unit titles, and numeric badges.
- **Body & Inputs:** `'Inter', system-ui, -apple-system, sans-serif` (weights `400`, `500`, `600`, `700`) — crisp readability for prompts, translations, and explanations.

| Scale | Size / Line-Height | Weight | Usage |
|---|---|---|---|
| `display-xl` | `2.5rem` / `1.15` | `900` | Landing hero headline |
| `h1` | `1.875rem` / `1.2` | `800` | Page & unit headers |
| `h2` | `1.375rem` / `1.3` | `800` | Lesson challenge prompt, section headers |
| `h3` | `1.125rem` / `1.35` | `700` | Card titles, modal headers |
| `body` | `1rem` / `1.5` | `500` | Standard prose, option text |
| `caption` | `0.8125rem` / `1.4` | `700` | Uppercase labels, XP pills, metadata |

---

## 4. Spacing Scale, Radii & Elevation

- **Spacing Scale:** Tailwind 4px base (`4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`, `48px`, `64px`). Standard card padding: `20px` (`p-5`) or `24px` (`p-6`).
- **Border Radii:**
  - Buttons & Inputs: `14px` (`rounded-2xl` / `16px` for primary pills)
  - Cards & Modals: `20px` (`rounded-2xl` / `24px`)
  - Chips & Word Bank Tokens: `12px` (`rounded-xl`)
  - Lesson Nodes & Avatars: `9999px` (`rounded-full`)
- **Shadows (Tactile Flat-3D Language):**
  - Instead of blurry drop shadows, interactive controls use solid bottom lips:
    - `tactile-green`: `border-2 border-[#46A302] shadow-[0_4px_0_#46A302]`
    - `tactile-neutral`: `border-2 border-[#E5E7EB] shadow-[0_3px_0_#E5E7EB]`
    - `modal-shadow`: `0 20px 50px -12px rgba(15, 23, 42, 0.25)`

---

## 5. Core Components

### 5.1 Buttons (`<Button />`)
- **Variants:** `primary` (Green), `secondary` (Ocean Blue), `outline` (White w/ structural border & blue/slate text), `danger` (Coral Red), `gold` (Amber/Gold), `ghost` (Text/icon nav).
- **Sizes:** `sm` (`h-9 px-3.5 text-xs`), `md` (`h-11 px-5 text-sm`), `lg` (`h-13 px-7 text-base`).
- **States:**
  - *Default:* Solid fill + 4px bottom lip.
  - *Hover:* Brightness +4% (`hover:brightness-105`), subtle cursor pointer.
  - *Active / Pressed:* `active:translate-y-[3px] active:shadow-none` for physical depression feel.
  - *Focus-Visible:* `focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1CB0F6]/40`.
  - *Disabled:* Muted `#E5E7EB` fill, `#9CA3AF` text, no 3D lip (`cursor-not-allowed`).
  - *Loading:* Inline CSS spinner + preserved label width.

### 5.2 Cards (`<Card />`)
- White background, `border-2 border-[#E5E7EB]`, `rounded-2xl`, optional tactile `hover:border-[#CBD5E1]` or interactive `border-b-4` when clickable.

### 5.3 Navigation
- **Left Sidebar (`240px` desktop):** Brand wordmark + Kriko SVG badge at top; vertical pill links with bold uppercase/titlecase labels, colorful custom icon badges, active highlight (`bg-[#E6F7FF] border-2 border-[#84D8FF] text-[#1188C4]`).
- **Mobile Bottom Bar (`68px` fixed):** 5 primary destinations with icon + compact label, safe-area inset aware.

### 5.4 Modals (`<Modal />`)
- Built using accessible native `<dialog>` / backdrop portal with `Escape` and backdrop dismiss, focus trapping, rounded-3xl container, and clear primary + secondary actions.

### 5.5 Progress Bars (`<ProgressBar />`)
- Track height `16px` (`h-4`) in lessons (`bg-[#E5E7EB] rounded-full overflow-hidden`), inner fill in `#58CC02` with subtle top specular highlight strip (`bg-white/25 h-1 rounded-full`) and smooth width transition (`transition-all duration-300 ease-out`).

### 5.6 Exercise Components
- **Option Card:** Chunky rounded card with optional shortcut badge (`1`, `2`, `3`, `4`), image/emoji/audio trigger, distinct selected (`border-[#1CB0F6] bg-[#E6F7FF]`), correct (`border-[#58CC02] bg-[#E8F9D9]`), and incorrect (`border-[#FF4B4B] bg-[#FFE5E5]`) states.
- **Word Bank Chip:** Raised white chip (`border-2 border-[#E5E7EB] shadow-[0_2px_0_#E5E7EB]`); when placed in the answer slot, leaves a dashed ghost placeholder in the bank so layout never jumps!
- **Matching Pair Tile:** 2-column grid; selecting a source + target briefly pulses green and disables on match, or shakes coral on mismatch.
- **Feedback Footer:** Full-width sticky bar morphing smoothly from neutral (`Skip` / `Check`) to `#D7FFB8` (correct) or `#FFDFE0` (incorrect) with crisp icon, correct answer readout, grammar tip, and `Continue` button.

---

## 6. Responsive Breakpoints & Interaction States
- **Mobile (`< 640px`):** Single-column flow, compact top stat strip, bottom navigation bar, full-width footer buttons.
- **Tablet (`640px – 1023px`):** Centered content column (`max-w-2xl`), collapsible or compact navigation, 2-column grids for courses/achievements.
- **Desktop (`>= 1024px`):** Full 3-column dashboard (`240px` left rail | `flex-1 max-w-[680px]` path | `320px–360px` right rail).
- **Motion:** Uses `prefers-reduced-motion` respectful CSS transitions + subtle spring animations (`bounce-pop`, `shake-error`, node pulse ring).
