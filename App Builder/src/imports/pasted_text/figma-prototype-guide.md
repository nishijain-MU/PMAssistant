# PM Assistant — Figma Prototype Setup Guide

## Overview
This guide covers how to build a clickable Figma prototype from the `pm_assistant_dashboard.html` file. You'll get **4 frames** with **5 prototype connections**.

---

## Frames to Create (all 1440 × 900)

| # | Frame Name | Description |
|---|-----------|-------------|
| 01 | Hero Landing | Full-screen dark hero with "PM Assistant" title + 2 buttons |
| 02 | Dashboard – Sidebar Open | Main chat UI with sidebar visible (220px) |
| 03 | Dashboard – Sidebar Closed | Same as 02 but sidebar collapsed (hamburger clicked) |
| 04 | Dashboard – AI Reply | Shows a conversation with user message + AI response |

---

## Step-by-Step Setup

### Step 1 — File Setup
1. Open **Figma → New design file**
2. Rename to `PM Assistant Prototype`
3. Set frame size: **1440 × 900** for all frames (Desktop / Web)

### Step 2 — Install Plugin
- Install **"HTML to Design"** plugin by Locofy.ai (free)
- Or use **Figma Dev Mode** → paste HTML directly
- This auto-generates layers from your HTML file

### Step 3 — Color Styles (add to Local Styles)

| Style Name | Value |
|-----------|-------|
| bg/hero | `#050510` |
| bg/dashboard | `#0A0A18` |
| bg/sidebar | `#07071A` |
| text/primary | `#FFFFFF` |
| text/secondary | `rgba(255,255,255,0.38)` |
| text/muted | `rgba(255,255,255,0.20)` |
| accent/blue | `#378ADD` |
| accent/blue-light | `#85B7EB` |
| accent/blue-dim | `rgba(56,132,220,0.14)` |
| border/default | `rgba(255,255,255,0.07)` |
| danger/text | `rgba(248,113,113,0.50)` |

### Step 4 — Text Styles (add to Local Styles, all Inter font)

| Style Name | Size | Weight | Color | Other |
|-----------|------|--------|-------|-------|
| Hero/Title | 96px | 700 | #FFFFFF | Letter-spacing: -5px, line-height: 95% |
| Hero/Subtitle | 17px | 400 | rgba(255,255,255,0.38) | Line-height: 165% |
| Hero/ButtonPrimary | 15px | 600 | #050510 | Letter-spacing: -0.2px |
| Hero/ButtonOutline | 15px | 500 | rgba(255,255,255,0.55) | Letter-spacing: -0.2px |
| Dashboard/LogoText | 14px | 600 | #FFFFFF | Letter-spacing: -0.4px |
| Dashboard/SidebarLabel | 9px | 600 | rgba(255,255,255,0.20) | UPPERCASE, letter-spacing: 0.1em |
| Dashboard/SidebarItem | 12px | 400 | rgba(255,255,255,0.40) | — |
| Chat/BubbleText | 13px | 400 | rgba(255,255,255,0.78) | Line-height: 170% |
| Chat/UserText | 13px | 400 | #B5D4F4 | Line-height: 170% |
| Chat/ChipText | 11px | 400 | rgba(255,255,255,0.40) | — |
| Chat/InputText | 13px | 400 | rgba(255,255,255,0.85) | — |

---

## Frame 01 — Hero Landing (1440 × 900)

```
┌─────────────────────────────────────────────────────────┐
│                    bg: #050510                           │
│                                                          │
│   [subtle diagonal coloured lines, low opacity]         │
│          (represents canvas animation)                   │
│                                                          │
│                                                          │
│                  PM Assistant                            │
│          (Inter 96px Bold, #FFFFFF, ls:-5px)            │
│                                                          │
│    Your AI workspace for PRDs, user stories,            │
│         system prompts, and evals.                       │
│     (Inter 17px, rgba(255,255,255,0.38))                │
│                                                          │
│       [Open dashboard]    [See how it works]            │
│       white pill btn       outline pill btn             │
│                                                          │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

**Buttons:**
- "Open dashboard": `#FFFFFF` fill, `#050510` text, `border-radius: 99px`, `padding: 13×32px`
- "See how it works": transparent fill, `rgba(255,255,255,0.18)` border, `border-radius: 99px`

**Canvas animation (Figma representation):**
- Rectangle 1440×900, fill `#050510`
- Layer 3 thin lines (2px, ~6% opacity): colors `#FF6EC7`, `#00FFE5`, `#7BFF6A`
- Group → name "Canvas Animation [Decorative]"

---

## Frame 02 — Dashboard, Sidebar Open (1440 × 900)

### Layout structure:
```
┌──── Topbar (1440 × 52) ────────────────────────────────┐
│  ☰  PM Assistant [v2]              ⚙️  [PM]             │
├──── Sidebar (220 × 848) ──┬──── Chat (1220 × 848) ─────┤
│ TEMPLATES                 │  Messages area (flex)        │
│  ⚡ Quick PRD             │   [AI bubble]               │
│  📄 Full PRD              │   [User bubble]             │
│  🧠 System prompt         │                             │
│  🧪 Eval suite            │  Quick chips (wrap)         │
│  📋 User story            │                             │
│  🗺️  Journey map          │  [Input textarea] [Send]    │
│                           │                             │
│ FRAMEWORKS                │  [Export bar]               │
│  📊 RICE scoring          │                             │
│  🏆 MoSCoW                │                             │
│  ⚡ ICE scoring           │                             │
│  👤 Jobs-to-be-Done       │                             │
│  ✅ Eval rubric           │                             │
│  🔬 A/B test design       │                             │
│                           │                             │
│ ACTIONS                   │                             │
│  🗑️  Clear chat           │                             │
│  📋 Copy all output       │                             │
└───────────────────────────┴─────────────────────────────┘
│  Export: ↗ Copy  ChatGPT  Gemini                        │
└─────────────────────────────────────────────────────────┘
```

### Key measurements:
- **Topbar height:** 52px, bg `#0A0A18`, border-bottom `rgba(255,255,255,0.07)` 1px
- **Hamburger button:** 32×32px, radius 8px, border `rgba(255,255,255,0.10)` 1px
- **Logo:** "PM" white + " Assistant" `rgba(255,255,255,0.30)` + v2 badge (blue pill)
- **v2 Badge:** `rgba(56,132,220,0.20)` fill, `#85B7EB` text, radius 99px, 9px
- **Sidebar width:** 220px, bg `#07071A`, border-right `rgba(255,255,255,0.06)` 1px
- **Section labels:** 9px, uppercase, `rgba(255,255,255,0.20)`, letter-spacing 0.1em
- **Sidebar items:** 32px tall, 8px radius, hover: `rgba(255,255,255,0.05)` bg

### AI Bubble:
- Max width 860px
- bg `rgba(255,255,255,0.04)`, border `rgba(255,255,255,0.07)` 1px
- Border-radius: `4px 12px 12px 12px` (flat top-left corner)
- Padding: 11px 15px
- Text: 13px, `rgba(255,255,255,0.78)`

### User Bubble:
- Max width 860px, aligned RIGHT
- bg `rgba(56,132,220,0.14)`, border `rgba(56,132,220,0.20)` 1px
- Border-radius: `12px 4px 12px 12px` (flat top-right corner)
- Text: 13px, `#B5D4F4`

### Quick Chips:
- Padding 5px 11px, radius 99px
- Fill `rgba(255,255,255,0.03)`, border `rgba(255,255,255,0.09)` 1px
- Text: 11px `rgba(255,255,255,0.40)`

### Input Row (height: 64px):
- Textarea: radius 12px, fill `rgba(255,255,255,0.04)`, border `rgba(255,255,255,0.09)` 1px, height 44px
- Send button: 42×42px, radius 10px, fill `rgba(56,132,220,0.85)`

### Export Bar (height: 40px):
- bg `#07071A`, border-top `rgba(255,255,255,0.05)` 1px
- Buttons: radius 6px, border `rgba(255,255,255,0.09)` 1px

---

## Frame 03 — Dashboard, Sidebar Closed

Same as Frame 02 except:
- Sidebar moved off-screen: `x: -220px` (or hidden)
- Chat column expands to full `1440px` width

---

## Frame 04 — Dashboard With AI Reply

Same as Frame 02 except:
- Add a user message bubble below the welcome AI bubble
- Add an AI reply bubble below the user message
- Scroll position should be at the bottom

---

## Prototype Connections

Set these up in the **Prototype panel** (right sidebar in Figma):

| From | Trigger | To | Animation | Duration |
|------|---------|-----|-----------|---------|
| Frame 01 → "Open dashboard" btn | On click | Frame 02 | Slide up | 750ms |
| Frame 01 → "See how it works" btn | On click | Frame 02 | Slide up | 750ms |
| Frame 02 → Hamburger btn | On click | Frame 03 | Smart animate | 250ms |
| Frame 03 → Hamburger btn | On click | Frame 02 | Smart animate | 250ms |
| Frame 02 → Send button | On click | Frame 04 | Smart animate | 350ms |

**Easing for slide-up:** Use "Ease in and out" — this approximates the `cubic-bezier(0.76,0,0.24,1)` used in the HTML.

---

## Components to Build

Create these as Figma Components (use **Cmd+Alt+K**):

1. **Button/Primary** — variants: Default, Hover
2. **Button/Outline** — variants: Default, Hover
3. **SidebarItem** — variants: Default, Hover, Danger, Blue
4. **QuickChip** — variants: Default, Hover
5. **Avatar/AI** — 28×28, radius 8, blue tint
6. **Avatar/User** — 28×28, radius 8, white tint
7. **Bubble/AI** — with copy button (hidden by default)
8. **Bubble/User**
9. **IconButton** — 32×32, radius 8
10. **ExportButton** — with label

---

## Presenting the Prototype

1. Click **▶ Present** (top right in Figma)
2. Set device to **No device** → **Fill screen**
3. The prototype will start on Frame 01 (Hero)
4. Click "Open dashboard" → slides up to dashboard
5. Click hamburger → sidebar collapses/expands
6. Click Send → shows AI reply

---

*Generated from pm_assistant_dashboard.html — PM Assistant v2*