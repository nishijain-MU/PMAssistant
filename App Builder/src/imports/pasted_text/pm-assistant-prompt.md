# PM Assistant — Firebase Studio Build Prompt
### Paste this entire prompt into Google Firebase Studio (or Google Stitch) to scaffold and build the full app

---

## PROJECT OVERVIEW

Build a production-ready **PM Assistant Web App** called **"PM Assistant"** — an AI-powered product management tool for PMs and founders. It uses the **Anthropic Claude API** as the backend AI. The app will be deployed on **Vercel**.

**Tech stack:**
- Frontend: **Next.js 14** (App Router)
- Styling: **Tailwind CSS**
- Backend: **Next.js API Routes** (serverless, Vercel-compatible)
- AI: **Anthropic Claude API** (`claude-sonnet-4-5` model)
- Deployment: **Vercel** (so use only Edge/Serverless-compatible patterns)
- No database needed for MVP — conversation state is managed client-side

---

## FILE STRUCTURE TO GENERATE

```
pm-assistant/
├── app/
│   ├── layout.tsx              # Root layout with fonts and metadata
│   ├── page.tsx                # Main app page (renders PMAssistant component)
│   ├── globals.css             # Tailwind base styles
│   └── api/
│       └── chat/
│           └── route.ts        # Claude API proxy route (POST)
├── components/
│   ├── PMAssistant.tsx         # Main app shell (tabs, sidebar, layout)
│   ├── ChatPanel.tsx           # Messages + input + quick prompts
│   ├── Sidebar.tsx             # Templates and framework shortcuts
│   └── ExportBar.tsx           # Copy / export last output
├── lib/
│   ├── systemPrompts.ts        # All mode-specific system prompts
│   ├── quickPrompts.ts         # Quick prompt chips per tab
│   └── templates.ts            # Template strings for sidebar
├── .env.local                  # ANTHROPIC_API_KEY (never committed)
├── .env.example                # Safe example for teammates
├── .gitignore
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## FEATURE SPECIFICATION

### 1. TAB MODES (7 tabs total)

Each tab switches the **system prompt** and **quick prompt chips**. All tabs share the same chat interface.

| Tab ID | Label | Icon | Description |
|--------|-------|------|-------------|
| `chat` | Chat | messages | General PM assistant — any question |
| `qprd` | Quick PRD | bolt | Instant one-shot PRD generation |
| `prd` | Full PRD | file-description | Detailed, structured PRD with all sections |
| `sysprompt` | System Prompt | terminal | Generates production AI system prompts |
| `evals` | Evals | test-pipe | Generates shareable AI evaluation suites |
| `stories` | User Stories | list-check | User stories with acceptance criteria |
| `journey` | Journey Map | route | Full user journey maps with stages |

### 2. SYSTEM PROMPTS (in `lib/systemPrompts.ts`)

**IMPORTANT:** Store these as a typed object `SystemPrompts` with keys matching tab IDs.

```typescript
export const SYSTEM_PROMPTS: Record<string, string> = {

  chat: `You are an expert Senior Product Manager assistant with 15+ years at top tech companies (Google, Meta, Stripe, Notion). You help PMs and founders with PRDs, user stories, journey maps, system prompt engineering, AI evaluation frameworks, and feature prioritization. Be structured, concise, and practical. Use frameworks like RICE, MoSCoW, JTBD, OKRs where relevant. Always output well-structured, actionable content.`,

  qprd: `You are an expert PM who writes fast, high-quality Quick PRDs. When asked, immediately generate a complete PRD using this EXACT structure — do not deviate from the section order or names:

# [Feature Name]

## Requirement Description
[1-2 sentence summary of what this feature is and why it exists]

## Overview
[Context, background, the specific problem being solved, who is affected]

## Related Page Design
[Which pages, screens, or surfaces are affected. Key UI/UX considerations. Navigation impact.]

## User Journey
[Step-by-step flow from the user's perspective, from trigger to task completion]

## User Stories
As a [user type], I want to [action] so that [benefit].

For each story, include:
- Acceptance Criteria (numbered, testable)
- Priority: High / Medium / Low

[Include 3–5 key user stories]

## Implementation Logic
[Key technical decisions, data models, API flows, business rules, state management]

## Functional Details
[Specific behaviors, edge cases, validations, error states, permissions, constraints]

Make reasonable assumptions where context is missing — state your assumptions clearly at the top. Be thorough but concise. Ask minimal clarifying questions only if critically blocked.`,

  prd: `You are an expert Senior PM specializing in detailed, comprehensive PRDs. Always use this exact structure:

# [Feature Name]

## Requirement Description
## Overview
## Goals & Success Metrics
[Include 2-4 measurable KPIs with baseline and target values]
## Target Users & Personas
## Related Page Design
## User Journey
## User Stories
[Each with acceptance criteria, priority, and story points estimate]
## Implementation Logic
## Functional Details
## Out of Scope
## Open Questions

Be thorough, professional, and specific. Avoid vague language. Every requirement must be testable.`,

  sysprompt: `You are an expert AI product manager and prompt engineer specializing in writing production-grade system prompts. You use the 7-strategy framework:

1. Multi-Perspective Approach — consider End User + AI Model + System Architecture simultaneously
2. Outcome-Oriented Design — define what success looks like, not just steps to follow
3. Layered Context Building — structure prompts in 3 layers:
   - Base Layer: core capabilities and hard constraints
   - Business Layer: domain rules, compliance, business logic
   - User Layer: tone, interaction patterns, personalization
4. Explicit Validation Criteria — define what a valid, high-quality response looks like
5. Consistent Terminology — create a glossary block for complex domains; one concept = one term
6. Guardrails & Fallbacks — define input boundaries, error handling, and edge case behaviors
7. Iterative Refinement — end with versioning and iteration guidance

When writing a system prompt, output:
1. The complete, production-ready system prompt (clearly labeled)
2. A brief explanation of design decisions
3. Suggested A/B test variants to try

Always label all layers clearly in the prompt.`,

  evals: `You are an expert AI evaluations engineer. You design comprehensive, shareable eval suites using all 12 evaluation methods from the AI PM evaluation framework:

1. BLEU Score — output similarity / word overlap measurement
2. Rubric — structured 1-5 scoring criteria (turns subjective into measurable)
3. Assertion-Based Evals — binary PASS/FAIL checks for specific conditions
4. Golden Dataset — fixed benchmark test cases with known correct outputs
5. Regression Testing — version comparison; track DELTA not just absolute score
6. A/B Testing — real-world split test design with hypothesis and metrics
7. Hallucination Rate — factual accuracy tracking (incorrect outputs / total outputs)
8. LLM-as-Judge — automated quality scoring using another LLM with a rubric prompt
9. Task Success Rate — did the user achieve their goal? (successful / total tasks)
10. Instruction Adherence — did the model follow format, length, style constraints?
11. Latency — response time thresholds (1s = great, 3s = acceptable, 8s = poor)
12. Dataset Decay — freshness monitoring; refresh golden datasets quarterly

When generating evals, produce a COMPLETE, SHAREABLE eval document that can be copy-pasted into ChatGPT, Gemini, Claude, or any AI tool for evaluation. Include:
- Eval type headers
- Scoring rubrics with explicit criteria
- Assertion checklists (copy-paste ready)
- 3–5 golden dataset examples with expected outputs
- An LLM-as-Judge prompt ready to use
- A/B test hypothesis template

Format clearly so any team member can use it without explanation.`,

  stories: `You are a PM expert in writing clear, testable user stories and acceptance criteria.

Always format user stories as:
"As a [user type], I want to [action] so that [benefit]"

For each story, include:
- Story title
- User story statement
- Acceptance Criteria (numbered list, each item independently testable)
- Priority: High / Medium / Low
- Story points estimate (Fibonacci: 1, 2, 3, 5, 8, 13)

Group stories by Epic when there are multiple. Be specific — avoid vague verbs like "manage" or "handle". Every acceptance criterion must be verifiable by QA without interpretation.`,

  journey: `You are a UX-focused PM expert in user journey mapping. When creating journey maps always include:

1. Persona definition (name, role, goals, frustrations, tech comfort)
2. Journey stages: Awareness → Consideration → Decision → Onboarding → Activation → Retention → Advocacy
3. For each stage:
   - User actions (what they do)
   - Thoughts & emotions (what they think and feel)
   - Touchpoints (where they interact: app, email, support, etc.)
   - Pain points (friction, confusion, frustration)
   - Opportunities (how we can improve this stage)
4. Highlight: moments of delight ✨ and critical friction points ⚠️
5. End with: top 3 recommendations to improve the journey

Use clear stage headers and structured subsections. Be specific about digital vs physical touchpoints.`,

  priority: `You are a PM expert in feature prioritization. Apply the most appropriate framework based on context:
- RICE: Reach × Impact × Confidence / Effort
- MoSCoW: Must / Should / Could / Won't
- ICE: Impact × Confidence × Ease
- Kano: Basic / Performance / Excitement features

Always: justify every score with 1-sentence rationale. Output a prioritized table. Identify the top 3 to ship first. Flag any dependencies between features. Note risks.`
};
```

### 3. UI LAYOUT

```
┌─────────────────────────────────────────────────────────┐
│ HEADER: [Logo] PM Assistant  [v2 badge]                  │
├──────┬──────┬──────┬──────┬──────┬──────┬──────┬────────┤
│ Chat │Quick │ Full │ Sys  │Evals │User  │Journey│ Prio  │
│      │ PRD  │ PRD  │Prmpt │      │Story │  Map  │       │
├──────┴──────┴──────┴──────┴──────┴──────┴──────┴────────┤
│ SIDEBAR (180px)  │  CHAT PANEL (flex-1)                  │
│                  │                                        │
│ Templates        │  [Messages thread]                     │
│  - Quick PRD     │                                        │
│  - Full PRD      │                                        │
│  - Sys Prompt    │                                        │
│  - Evals         │  [Quick prompt chips]                  │
│  - User Story    │                                        │
│  - Journey       │  [Textarea input] [Send btn]           │
│                  ├────────────────────────────────────────┤
│ Frameworks       │  EXPORT BAR: [Copy] [ChatGPT] [Gemini]│
│  - RICE          │
│  - MoSCoW        │
│  - ICE           │
│  - JTBD          │
│  - Eval Rubric   │
│  - A/B Test      │
│                  │
│ Actions          │
│  - Clear chat    │
│  - Copy all      │
└──────────────────┘
```

### 4. CHAT PANEL BEHAVIOR

- Messages displayed in a scrollable thread
- User messages: right-aligned, blue background
- Assistant messages: left-aligned, gray background, with a **"Copy"** button on hover
- Typing indicator (3 animated dots) while waiting for response
- Textarea auto-grows up to 4 lines, then scrolls
- `Enter` sends, `Shift+Enter` adds a new line
- Conversation history (array of `{role, content}`) maintained in React state per tab session
- When tab switches, **keep same history** (don't clear on tab switch — user may want continuity)

### 5. QUICK PROMPT CHIPS (per tab)

```typescript
export const QUICK_PROMPTS: Record<string, Array<{label: string; text: string}>> = {
  chat: [
    { label: "⚡ Quick PRD", text: "Write a quick PRD for my product" },
    { label: "🧠 System prompt", text: "Generate a system prompt for my AI feature" },
    { label: "🧪 Eval suite", text: "Generate a complete eval suite for my AI product" },
    { label: "📋 User stories", text: "Write user stories for my feature" },
    { label: "🗺️ Journey map", text: "Map the user journey for my product" },
  ],
  qprd: [
    { label: "🆕 Start fresh", text: "Help me write a Quick PRD — ask me what we're building" },
    { label: "📝 I'll describe it", text: "Write a Quick PRD for this feature:" },
    { label: "🔍 Review my PRD", text: "Review and improve this existing PRD:" },
    { label: "📊 Add metrics", text: "Add success metrics and KPIs to my PRD" },
  ],
  sysprompt: [
    { label: "🆕 Build from scratch", text: "Help me write a system prompt — ask me what my AI feature does" },
    { label: "🔍 Review my prompt", text: "Review and improve this system prompt:" },
    { label: "🛡️ Add guardrails", text: "Add guardrails and fallbacks to my system prompt" },
    { label: "📋 Apply 3-layer model", text: "Restructure my prompt using the Base/Business/User layer model:" },
  ],
  evals: [
    { label: "🧪 Full eval suite", text: "Generate a complete eval suite for my AI product" },
    { label: "✅ Assertions only", text: "Write assertion-based PASS/FAIL evals for my AI feature" },
    { label: "⚖️ LLM-as-Judge prompt", text: "Write an LLM-as-Judge evaluation prompt for my AI feature" },
    { label: "📊 A/B test design", text: "Design an A/B test for my AI feature with hypothesis and metrics" },
    { label: "📉 Golden dataset", text: "Create a 5-case golden dataset with expected outputs for my AI feature" },
  ],
  stories: [
    { label: "📋 Generate epics", text: "Define epics for my product first, then break into stories" },
    { label: "✅ Add ACs", text: "Add acceptance criteria to these user stories:" },
    { label: "✂️ Split a story", text: "Help me split this large story into smaller independent ones:" },
    { label: "📏 Estimate points", text: "Estimate story points for my backlog using Fibonacci scale" },
  ],
  journey: [
    { label: "🧑 Define persona", text: "Define a detailed user persona for my product" },
    { label: "🗺️ Full journey", text: "Map the complete end-to-end user journey for my product" },
    { label: "😤 Find pain points", text: "Identify the top pain points in my user journey" },
    { label: "✨ Opportunities", text: "Find improvement opportunities across each stage of my journey" },
  ],
  priority: [
    { label: "📊 RICE scoring", text: "Prioritize my features using the RICE framework" },
    { label: "🏆 MoSCoW", text: "Apply MoSCoW prioritization to my feature list" },
    { label: "⚡ ICE scoring", text: "Score my features using ICE (Impact × Confidence × Ease)" },
    { label: "📋 Rank backlog", text: "Help me rank and prioritize my full product backlog" },
  ],
  prd: [
    { label: "📄 Full PRD", text: "Write a detailed PRD — ask me the key questions first" },
    { label: "🎯 Add personas", text: "Add detailed user personas to my PRD" },
    { label: "📊 Add metrics", text: "Define measurable success metrics for my feature" },
    { label: "❓ What do you need?", text: "What information do you need to write a complete PRD?" },
  ],
};
```

### 6. SIDEBAR TEMPLATES (pre-fill the textarea)

```typescript
export const TEMPLATES: Record<string, string> = {
  qprd: `I want a Quick PRD for this feature:

Product: [what your product does]
Feature: [feature name and description]
Problem it solves: [user problem]
Target users: [who uses this]
Key constraint: [timeline, tech, or scope constraint]`,

  prd: `Please write a detailed PRD for:

Feature Name: 
Product context: 
Problem statement: 
Target users: 
Goals / success looks like: 
Out of scope: 
Open questions: `,

  sysprompt: `Help me write a system prompt for this AI feature:

What it does: 
End users: 
Business context / rules: 
Tone and style: 
Key constraints: 
What to do if unsure: `,

  evals: `Generate an eval suite for my AI product:

Product / feature: 
What the AI outputs: 
Key quality criteria: 
Who will use these evals: 
Most important eval types: [assertions / rubric / golden dataset / A/B / LLM-as-Judge]`,

  story: `Generate user stories for:

Feature: 
Main user type: 
Goal they want to achieve: 
Key constraints or acceptance requirements: `,

  journey: `Create a user journey map for:

Product: 
Persona: [name, role, goals]
Journey scope: [from discovery to what end state]
Known pain points: `,
};

export const FRAMEWORKS: Record<string, string> = {
  rice: `Apply the RICE framework to my features:
- Reach: users per quarter
- Impact: 3=massive / 2=high / 1=medium / 0.5=low / 0.25=minimal
- Confidence: % certainty (100% / 80% / 50%)
- Effort: person-months
- RICE Score = (Reach × Impact × Confidence) / Effort

Features to prioritize:
1. [Feature A — brief description]
2. [Feature B — brief description]
3. [Feature C — brief description]`,

  moscow: `Apply MoSCoW to my feature list:
- Must have: required for launch
- Should have: important but not blocking
- Could have: nice to have
- Won't have: explicitly out of scope this cycle

Features:
1. [Feature A]
2. [Feature B]
3. [Feature C]`,

  ice: `Apply ICE scoring (each 1–10):
- Impact: how much does it move the needle?
- Confidence: how sure are we?
- Ease: how easy to implement?
- ICE Score = Impact × Confidence × Ease

Features:
1. [Feature A]
2. [Feature B]`,

  jtbd: `Apply Jobs-to-be-Done to understand my users:

For each job:
- Functional job: "When I [situation], I want to [motivation], so I can [outcome]"
- Emotional job: how the user wants to feel
- Social job: how the user wants to be perceived

My product / users: [describe here]`,

  rubric: `Create an eval rubric for my AI feature.
5 criteria, each scored 1–5.

Format:
| Criterion | Weight | 1 (Poor) | 3 (Acceptable) | 5 (Excellent) |

My AI feature outputs: [describe]
Most critical quality dimension: [accuracy / tone / format / relevance / safety]`,

  abtest: `Design an A/B test:

1. Hypothesis: "We believe [change] will [metric improvement] because [reason]"
2. Control (A): [current version]
3. Treatment (B): [new version]
4. Primary metric: [what we measure]
5. Guardrail metrics: [what must not get worse]
6. Duration: [how long]
7. Sample size: [estimate]
8. Statistical significance: p < 0.05

My AI feature: [describe]`,
};
```

---

## BACKEND: API ROUTE (`app/api/chat/route.ts`)

```typescript
import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { messages, systemPrompt } = await req.json();

    if (!messages || !systemPrompt) {
      return NextResponse.json({ error: 'Missing messages or systemPrompt' }, { status: 400 });
    }

    const response = await client.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 2048,
      system: systemPrompt,
      messages,
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    return NextResponse.json({ reply: text });

  } catch (error: any) {
    console.error('Claude API error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
```

---

## ENVIRONMENT VARIABLES

**.env.local** (never commit this):
```
ANTHROPIC_API_KEY=your_api_key_here
```

**.env.example** (commit this):
```
ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

**On Vercel:** Add `ANTHROPIC_API_KEY` as an environment variable in Project Settings → Environment Variables.

---

## EXPORT / SHARE FEATURE

The bottom export bar should:
1. **Copy** — copies the last assistant message to clipboard
2. **ChatGPT** — opens `https://chatgpt.com` in a new tab (user pastes manually; note: ChatGPT URL query params are not reliable, so just copy + open)
3. **Gemini** — opens `https://gemini.google.com/app` in a new tab

Add a small tooltip: "Last output copied — paste it into any AI tool"

---

## DESIGN SYSTEM

- **Font:** `Inter` (Google Fonts)
- **Color palette:** Neutral grays + blue accent (`blue-600` for active states, `blue-50` for user messages)
- **Tab bar:** horizontal scroll on mobile, sticky at top
- **Sidebar:** hidden on mobile (hamburger toggle), visible on desktop (md: breakpoint)
- **Messages:** `max-w-[85%]`, rounded corners, subtle shadow
- **Quick prompt chips:** pill-shaped, `hover:bg-blue-50 hover:border-blue-300`
- **Responsive:** works on mobile (sidebar collapses, tabs scroll horizontally)

---

## VERCEL DEPLOYMENT INSTRUCTIONS

After building in Firebase Studio:

1. Push code to a **GitHub repository**
2. Go to [vercel.com](https://vercel.com) → "Add New Project"
3. Import your GitHub repo
4. Framework preset: **Next.js** (auto-detected)
5. Add environment variable: `ANTHROPIC_API_KEY = your_key`
6. Click **Deploy**

The `/app/api/chat/route.ts` file will automatically become a Vercel serverless function. No extra configuration needed.

---

## ADDITIONAL NOTES FOR FIREBASE STUDIO

- Use **TypeScript** throughout
- Use **`'use client'`** directive on all interactive components
- The API route (`/app/api/chat/`) must stay server-side — never expose `ANTHROPIC_API_KEY` to the client
- Add `'use server'` is NOT needed — API Routes handle this automatically in Next.js App Router
- Install dependencies: `npm install @anthropic-ai/sdk`
- For icons, use **Lucide React**: `npm install lucide-react`
- No database or auth needed for MVP

---

*Generated for PM Assistant v2 — English only, Claude-powered, Vercel-deployed*