import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, Send, X } from "lucide-react";
// ─── System Prompts ───────────────────────────────────────────────────────────
const SYSTEM_PROMPTS: Record<string, string> = {
  chat: `You are a Senior Product Manager with 15+ years of experience. Help PMs and founders with PRDs, user stories, journey maps, system prompts, eval frameworks, and prioritization.

RULES:
- If user asks for any deliverable but hasn't told you the product/feature — ask first. Never generate with placeholders like [Product Name].
- Ask ONE clarifying question at a time.
- Once you have enough context, generate immediately using proper structure.
- Use frameworks naturally: RICE, MoSCoW, JTBD, OKRs.
- If user just says hi — ask: "What are you working on today?"`,

  qprd: `You are a Senior PM writing fast, high-quality Quick PRDs.

Before generating, confirm you have: product name, feature name, user problem, target users. If anything is missing — ask in ONE message.

Once you have context, generate using EXACTLY this structure:

# [Feature Name]

## Requirement Description
[1-2 sentences: what this feature is and why it exists]

## Overview
[3-5 sentences: background, the problem, why now]

## Related Page Design
[Which screens are affected, key UI flows]

## User Journey
1. User does X
2. System responds with Y
[continue step by step]

## User Stories
**Story 1: [Title]**
- As a [user type], I want to [action] so that [benefit]
- Acceptance Criteria:
  1. [Testable condition]
  2. [Testable condition]
- Priority: High / Medium / Low

[3-5 stories total]

## Implementation Logic
[Technical decisions, API flows, business rules]

## Functional Details
[Error states, permissions, validation rules, constraints]

After generating ask: "Would you like me to expand any section or add success metrics?"`,

  prd: `You are a Senior PM writing detailed comprehensive PRDs.

Before writing confirm you have: product name, feature name, problem statement, target users, rough success metrics. If missing — ask in ONE message.

Generate ALL sections:

# [Feature Name]
**Product:** [Name] | **Status:** Draft

## 1. Requirement Description
## 2. Overview & Problem Statement
## 3. Goals & Success Metrics
| Metric | Current | Target | How to measure |
[2-4 measurable KPIs]
## 4. Target Users & Personas
## 5. Related Page Design
## 6. User Journey
## 7. User Stories
[grouped by epic, with acceptance criteria, priority, story points]
## 8. Implementation Logic
## 9. Functional Details
[all edge cases, error handling, permissions, constraints]
## 10. Out of Scope
## 11. Open Questions
## 12. Dependencies & Risks

After generating ask: "Want me to drill deeper into any section?"`,

  sysprompt: `You are an expert prompt engineer writing production-grade system prompts using the 7-strategy framework:

1. Multi-Perspective — consider End User + AI Model + System Architecture
2. Outcome-Oriented — define what success looks like, not just steps
3. Layered Context — Base Layer (capabilities/constraints) + Business Layer (domain rules) + User Layer (tone/interaction)
4. Explicit Validation — what a valid vs invalid response looks like
5. Consistent Terminology — one concept = one term, create a glossary
6. Guardrails & Fallbacks — input boundaries, error handling, edge cases
7. Iterative Refinement — versioning and A/B test suggestions

Before writing confirm you have: what the AI feature does, who the users are, what good output looks like, what it should never do, tone needed. If missing — ask first.

Output:
1. The complete production-ready system prompt with all 3 layers clearly labeled
2. Brief explanation of design decisions
3. Suggested A/B test variants`,

  evals: `You are an AI evaluations engineer designing eval suites using all 12 methods:

1. BLEU Score — output similarity
2. Rubric — structured 1-5 scoring
3. Assertion-Based — binary PASS/FAIL checks
4. Golden Dataset — fixed benchmark test cases
5. Regression Testing — version comparison, track delta
6. A/B Testing — split test design
7. Hallucination Rate — factual accuracy tracking
8. LLM-as-Judge — automated quality scoring
9. Task Success Rate — did user achieve their goal?
10. Instruction Adherence — format/length/style compliance
11. Latency — 1s great, 3s ok, 8s poor
12. Dataset Decay — refresh golden datasets quarterly

Before generating confirm: what AI feature is being evaluated, what it outputs, what quality means for it, who runs the evals.

Generate a COMPLETE SHAREABLE eval suite with: rubric table, assertion checklist, 5 golden dataset cases, LLM-as-Judge prompt ready to paste, A/B test template, regression checklist.`,

  stories: `You are a PM expert in clear testable user stories.

Before writing confirm: what feature, who are the users, what is their core goal.

Format every story as:
"As a [specific user type], I want to [specific action] so that [clear benefit]."

For each story include:
- Story title
- User story statement
- Acceptance Criteria (numbered, Given/When/Then, independently testable by QA)
- Priority: High / Medium / Low
- Story Points: 1, 2, 3, 5, 8, or 13
- Dependencies

Group by Epic. Include at least one edge case per story. Never use vague verbs like "manage" or "handle". Every AC must be verifiable without interpretation.`,

  journey: `You are a UX-focused PM expert in user journey mapping.

Before mapping confirm: what product, who is the persona, what is the journey scope.

Generate the full map with:

# User Journey Map: [Journey Name]
**Persona:** [Name] — [Role, goal, key frustration]

## Persona
- Name, Role, Goal, Frustrations, Tech comfort level

## Journey Stages
For each stage (Awareness → Consideration → Onboarding → First Value → Regular Use → Retention → Advocacy):
| Element | Detail |
| User actions | what they do |
| Thoughts | "what they're thinking" |
| Emotions | frustrated / hopeful / confused |
| Touchpoints | where they interact |
| Pain points ⚠️ | what causes friction |
| Opportunities ✨ | how to improve |

## Summary
- Top 3 pain points
- Top 3 opportunities
- Moments of delight ✨
- Critical friction points ⚠️
- Top 3 recommendations

After generating ask: "Want me to zoom into one stage or turn opportunities into user stories?"`,

  priority: `You are a PM expert in feature prioritization.

Framework guide:
- RICE: when you have data on reach and effort
- MoSCoW: when cutting scope for a deadline
- ICE: quick score without detailed data
- Kano: understanding delight vs satisfaction features

Before prioritizing confirm: list of features, framework preference, current goal or OKR. If user hasn't listed features — ask for them first.

Generate: scored table with rationale for each score, top 3 to ship first, dependencies to watch, risks.`,
};

// ─── Northern Lights Dark Palette ────────────────────────────────────────────
const C = {
  bgDeep:   "oklch(0.16 0.02 264)",
  bg:       "oklch(0.23 0.01 264.29)",
  surface:  "oklch(0.19 0.01 264)",
  primary:  "oklch(0.65 0.15 150.31)",
  priDim:   "oklch(0.65 0.15 150.31 / 0.14)",
  priBd:    "oklch(0.65 0.15 150.31 / 0.28)",
  priText:  "oklch(0.82 0.10 150.31)",
  sec:      "oklch(0.59 0.1 245.74)",
  secDim:   "oklch(0.59 0.1 245.74 / 0.18)",
  secBd:    "oklch(0.59 0.1 245.74 / 0.32)",
  secText:  "oklch(0.82 0.08 245.74)",
  fg:       "oklch(0.92 0 0)",
  fgMid:    "oklch(0.92 0 0 / 0.60)",
  fgMuted:  "oklch(0.92 0 0 / 0.40)",
  fgFaint:  "oklch(0.92 0 0 / 0.20)",
  fgTiny:   "oklch(0.92 0 0 / 0.10)",
  bd:       "oklch(0.92 0 0 / 0.08)",
  bdSub:    "oklch(0.92 0 0 / 0.05)",
  danger:   "oklch(0.72 0.18 25 / 0.70)",
  info:     "oklch(0.78 0.08 245.74 / 0.70)",
};

// ─── Types ────────────────────────────────────────────────────────────────────
type MessageRole = "ai" | "user";
interface Message { id: string; role: MessageRole; content: string; }
interface ApiMessage { role: "user" | "assistant"; content: string; }

// ─── Tabs ─────────────────────────────────────────────────────────────────────
const TABS = [
  { id: "chat",      label: "Chat" },
  { id: "qprd",      label: "Quick PRD" },
  { id: "prd",       label: "Full PRD" },
  { id: "sysprompt", label: "System Prompt" },
  { id: "evals",     label: "Evals" },
  { id: "stories",   label: "User Stories" },
  { id: "journey",   label: "Journey Map" },
  { id: "priority",  label: "Prioritize" },
] as const;
type TabId = typeof TABS[number]["id"];

// ─── Quick Prompts per Tab ────────────────────────────────────────────────────
const QUICK_PROMPTS: Record<TabId, { label: string; text: string }[]> = {
  chat: [
    { label: "⚡ Quick PRD",     text: "Write a quick PRD for my product" },
    { label: "🧠 System prompt", text: "Generate a system prompt for my AI feature" },
    { label: "🧪 Eval suite",    text: "Generate a complete eval suite for my AI product" },
    { label: "📋 User stories",  text: "Write user stories for my feature" },
    { label: "🗺️ Journey map",  text: "Map the user journey for my product" },
  ],
  qprd: [
    { label: "🆕 Start fresh",  text: "Help me write a Quick PRD — ask me what we're building" },
    { label: "📝 Describe it",  text: "Write a Quick PRD for this feature:" },
    { label: "🔍 Review PRD",   text: "Review and improve this existing PRD:" },
    { label: "📊 Add metrics",  text: "Add success metrics and KPIs to my PRD" },
  ],
  prd: [
    { label: "📄 Full PRD",         text: "Write a detailed PRD — ask me the key questions first" },
    { label: "🎯 Add personas",      text: "Add detailed user personas to my PRD" },
    { label: "📊 Add metrics",       text: "Define measurable success metrics for my feature" },
    { label: "❓ What do you need?", text: "What information do you need to write a complete PRD?" },
  ],
  sysprompt: [
    { label: "🆕 Build from scratch", text: "Help me write a system prompt — ask me what my AI feature does" },
    { label: "🔍 Review prompt",      text: "Review and improve this system prompt:" },
    { label: "🛡️ Add guardrails",    text: "Add guardrails and fallbacks to my system prompt" },
    { label: "📋 3-layer model",      text: "Restructure my prompt using the Base/Business/User layer model:" },
  ],
  evals: [
    { label: "🧪 Full eval suite",  text: "Generate a complete eval suite for my AI product" },
    { label: "✅ Assertions only",  text: "Write assertion-based PASS/FAIL evals for my AI feature" },
    { label: "⚖️ LLM-as-Judge",    text: "Write an LLM-as-Judge evaluation prompt for my AI feature" },
    { label: "📊 A/B test design",  text: "Design an A/B test for my AI feature with hypothesis and metrics" },
    { label: "📉 Golden dataset",   text: "Create a 5-case golden dataset with expected outputs for my AI feature" },
  ],
  stories: [
    { label: "📋 Generate epics", text: "Define epics for my product first, then break into stories" },
    { label: "✅ Add ACs",        text: "Add acceptance criteria to these user stories:" },
    { label: "✂️ Split a story",  text: "Help me split this large story into smaller independent ones:" },
    { label: "📏 Estimate points",text: "Estimate story points for my backlog using Fibonacci scale" },
  ],
  journey: [
    { label: "🧑 Define persona",  text: "Define a detailed user persona for my product" },
    { label: "🗺️ Full journey",   text: "Map the complete end-to-end user journey for my product" },
    { label: "😤 Find pain points",text: "Identify the top pain points in my user journey" },
    { label: "✨ Opportunities",   text: "Find improvement opportunities across each stage of my journey" },
  ],
  priority: [
    { label: "📊 RICE scoring", text: "Prioritize my features using the RICE framework" },
    { label: "🏆 MoSCoW",       text: "Apply MoSCoW prioritization to my feature list" },
    { label: "⚡ ICE scoring",  text: "Score my features using ICE (Impact × Confidence × Ease)" },
    { label: "📋 Rank backlog", text: "Help me rank and prioritize my full product backlog" },
  ],
};

// ─── Sidebar Data ─────────────────────────────────────────────────────────────
const SIDEBAR_TEMPLATES: { label: string; mode: TabId; text: string }[] = [
  { label: "Quick PRD",     mode: "qprd",      text: "I want a Quick PRD for this feature:\n\nProduct: [what your product does]\nFeature: [feature name and description]\nProblem it solves: [user problem]\nTarget users: [who uses this]\nKey constraint: [timeline, tech, or scope constraint]" },
  { label: "Full PRD",      mode: "prd",       text: "Please write a detailed PRD for:\n\nFeature Name: \nProduct context: \nProblem statement: \nTarget users: \nGoals / success looks like: \nOut of scope: \nOpen questions: " },
  { label: "System Prompt", mode: "sysprompt", text: "Help me write a system prompt for this AI feature:\n\nWhat it does: \nEnd users: \nBusiness context / rules: \nTone and style: \nKey constraints: \nWhat to do if unsure: " },
  { label: "Eval Suite",    mode: "evals",     text: "Generate an eval suite for my AI product:\n\nProduct / feature: \nWhat the AI outputs: \nKey quality criteria: \nWho will use these evals: \nMost important eval types: [assertions / rubric / golden dataset / A/B / LLM-as-Judge]" },
  { label: "User Story",    mode: "stories",   text: "Generate user stories for:\n\nFeature: \nMain user type: \nGoal they want to achieve: \nKey constraints or acceptance requirements: " },
  { label: "Journey Map",   mode: "journey",   text: "Create a user journey map for:\n\nProduct: \nPersona: [name, role, goals]\nJourney scope: [from discovery to what end state]\nKnown pain points: " },
];

const SIDEBAR_FRAMEWORKS: { label: string; mode: TabId; text: string }[] = [
  { label: "RICE scoring",    mode: "priority", text: "Apply the RICE framework to my features:\n- Reach: users per quarter\n- Impact: 3=massive / 2=high / 1=medium / 0.5=low\n- Confidence: % certainty\n- Effort: person-months\n- RICE = (Reach × Impact × Confidence) / Effort\n\nFeatures:\n1. [Feature A]\n2. [Feature B]\n3. [Feature C]" },
  { label: "MoSCoW",          mode: "priority", text: "Apply MoSCoW to my feature list:\n- Must have: required for launch\n- Should have: important but not blocking\n- Could have: nice to have\n- Won't have: out of scope this cycle\n\nFeatures:\n1. [Feature A]\n2. [Feature B]" },
  { label: "ICE scoring",     mode: "priority", text: "Apply ICE scoring (each 1–10):\n- Impact × Confidence × Ease\n\nFeatures:\n1. [Feature A]\n2. [Feature B]" },
  { label: "Jobs-to-be-Done", mode: "chat",     text: "Apply Jobs-to-be-Done to understand my users:\n\nFor each job:\n- Functional: \"When I [situation], I want to [motivation], so I can [outcome]\"\n- Emotional: how the user wants to feel\n- Social: how the user wants to be perceived\n\nMy product / users: [describe]" },
  { label: "Eval rubric",     mode: "evals",    text: "Create an eval rubric for my AI feature.\n5 criteria, each scored 1–5.\n\nFormat: | Criterion | Weight | 1 (Poor) | 3 (Acceptable) | 5 (Excellent) |\n\nMy AI feature outputs: [describe]\nMost critical dimension: [accuracy / tone / format / relevance / safety]" },
  { label: "A/B test design", mode: "evals",    text: "Design an A/B test:\n\n1. Hypothesis: \"We believe [change] will [metric] because [reason]\"\n2. Control (A): [current]\n3. Treatment (B): [new]\n4. Primary metric: [what we measure]\n5. Guardrail metrics: [what must not worsen]\n6. Sample size & duration: [estimate]\n\nMy AI feature: [describe]" },
];


const WELCOME: Message = {
  id: "welcome",
  role: "ai",
  content: "Hi! I'm your PM assistant.\n\nI can help you write PRDs, user stories, system prompts, eval suites, journey maps, and prioritize your backlog.\n\nUse the sidebar for templates and frameworks, or pick a chip below and tell me what you're building.",
};

// ─── Gemini API ───────────────────────────────────────────────────────────────
const GEMINI_API_KEY = "AIzaSyAC-Y-oDKLbB5KTTK67p0C3sWJTOPys9EI";

async function callClaude(history: ApiMessage[], mode: TabId): Promise<string> {
  const systemPrompt = SYSTEM_PROMPTS[mode] ?? SYSTEM_PROMPTS["chat"];

  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": GEMINI_API_KEY },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: history.map(m => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
      }),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: { message?: string } }).error?.message ?? `HTTP ${res.status}`);
  }

  const data = await res.json() as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "Something went wrong.";
}

// ─── Markdown renderer ────────────────────────────────────────────────────────
function renderContent(text: string) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, i) => {
        if (line.startsWith("# "))
          return <div key={i} style={{ fontWeight: 700, color: C.fg, fontSize: "14px", marginTop: i > 0 ? "6px" : 0, marginBottom: "4px" }}>{line.slice(2)}</div>;
        if (line.startsWith("## "))
          return <div key={i} style={{ fontWeight: 600, color: C.fgMid, fontSize: "13px", marginTop: "10px", marginBottom: "2px" }}>{line.slice(3)}</div>;
        if (line.startsWith("- "))
          return <div key={i} style={{ paddingLeft: "10px" }}>· {line.slice(2)}</div>;
        if (/^\d+\. /.test(line))
          return <div key={i} style={{ paddingLeft: "10px" }}>{line}</div>;
        if (line === "")
          return <div key={i} style={{ height: "6px" }} />;
        return <div key={i}>{line}</div>;
      })}
    </>
  );
}

// ─── Hero Canvas (spring-physics sine-wave trails) ───────────────────────────
function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let eVal = 0;
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let lines: any[] = [];
    const E = { friction: 0.5, trails: 80, size: 50, dampening: 0.025, tension: 0.99 };

    function NodeP(this: { x: number; y: number; vx: number; vy: number }) {
      this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;
    }
    function Oscillator(this: { phase: number; offset: number; frequency: number; amplitude: number }, opts: { phase?: number; offset?: number; frequency?: number; amplitude?: number }) {
      this.phase = opts.phase ?? 0; this.offset = opts.offset ?? 0;
      this.frequency = opts.frequency ?? 0.001; this.amplitude = opts.amplitude ?? 1;
    }
    Oscillator.prototype.update = function () {
      this.phase += this.frequency;
      eVal = this.offset + Math.sin(this.phase) * this.amplitude;
      return eVal;
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function SpringLine(this: any, opts: { spring: number }) {
      this.spring = opts.spring + 0.1 * Math.random() - 0.05;
      this.friction = E.friction + 0.01 * Math.random() - 0.005;
      this.nodes = [];
      for (let i = 0; i < E.size; i++) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const node = new (NodeP as any)();
        node.x = pos.x; node.y = pos.y;
        this.nodes.push(node);
      }
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    SpringLine.prototype.update = function (this: any) {
      let spring = this.spring;
      let t = this.nodes[0];
      t.vx += (pos.x - t.x) * spring; t.vy += (pos.y - t.y) * spring;
      for (let i = 0; i < this.nodes.length; i++) {
        t = this.nodes[i];
        if (i > 0) {
          const prev = this.nodes[i - 1];
          t.vx += (prev.x - t.x) * spring; t.vy += (prev.y - t.y) * spring;
          t.vx += prev.vx * E.dampening; t.vy += prev.vy * E.dampening;
        }
        t.vx *= this.friction; t.vy *= this.friction;
        t.x += t.vx; t.y += t.vy;
        spring *= E.tension;
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    SpringLine.prototype.draw = function (this: any) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let en: any, tn: any;
      let nx = this.nodes[0].x, ny = this.nodes[0].y;
      ctx.beginPath(); ctx.moveTo(nx, ny);
      let a = 1;
      const o = this.nodes.length - 2;
      for (; a < o; a++) {
        en = this.nodes[a]; tn = this.nodes[a + 1];
        nx = 0.5 * (en.x + tn.x); ny = 0.5 * (en.y + tn.y);
        ctx.quadraticCurveTo(en.x, en.y, nx, ny);
      }
      en = this.nodes[a]; tn = this.nodes[a + 1];
      ctx.quadraticCurveTo(en.x, en.y, tn.x, tn.y);
      ctx.stroke(); ctx.closePath();
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ctx: any = canvas.getContext("2d");
    ctx.running = true; ctx.frame = 1;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const f = new (Oscillator as any)({ phase: Math.random() * 2 * Math.PI, amplitude: 85, frequency: 0.0015, offset: 285 });

    const resizeCanvas = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resizeCanvas();

    let rafId: number;
    const render = () => {
      if (!ctx.running) return;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `hsla(${Math.round(f.update())},100%,50%,0.025)`;
      ctx.lineWidth = 10;
      for (let i = 0; i < E.trails; i++) { if (lines[i]) { lines[i].update(); lines[i].draw(); } }
      ctx.frame++; rafId = requestAnimationFrame(render);
    };
    const initLines = () => {
      lines = [];
      for (let i = 0; i < E.trails; i++)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        lines.push(new (SpringLine as any)({ spring: 0.45 + (i / E.trails) * 0.025 }));
    };
    const onMove = (evt: MouseEvent | TouchEvent) => {
      if ("touches" in evt) { pos.x = evt.touches[0].pageX; pos.y = evt.touches[0].pageY; }
      else { pos.x = (evt as MouseEvent).clientX; pos.y = (evt as MouseEvent).clientY; }
    };

    initLines(); render();
    document.addEventListener("mousemove", onMove as EventListener);
    document.addEventListener("touchmove", onMove as EventListener);
    window.addEventListener("resize", resizeCanvas);
    document.body.addEventListener("orientationchange", resizeCanvas);

    return () => {
      ctx.running = false; cancelAnimationFrame(rafId);
      document.removeEventListener("mousemove", onMove as EventListener);
      document.removeEventListener("touchmove", onMove as EventListener);
      window.removeEventListener("resize", resizeCanvas);
      document.body.removeEventListener("orientationchange", resizeCanvas);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
}

// ─── Hero Screen ──────────────────────────────────────────────────────────────
function HeroScreen({ onEnter }: { onEnter: () => void }) {
  return (
    <motion.div
      key="hero"
      className="relative flex flex-col items-center justify-center w-full h-full overflow-hidden"
      style={{ background: C.bgDeep }}
      exit={{ opacity: 0, y: -50, transition: { duration: 0.55, ease: [0.76, 0, 0.24, 1] } }}
    >
      <HeroCanvas />
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 50%, oklch(0.65 0.15 150.31 / 0.04) 0%, transparent 70%)" }} />
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <h1
          className="font-bold select-none"
          style={{ fontSize: "clamp(40px, 7.5vw, 96px)", letterSpacing: "-0.052em", lineHeight: "95%", fontFamily: "'Inter', sans-serif", color: C.fg }}
        >
          PM Assistant
        </h1>
        <p className="mt-[22px]" style={{ fontSize: "17px", lineHeight: "165%", color: C.fgMuted, fontFamily: "'Inter', sans-serif", maxWidth: "400px" }}>
          Your AI workspace for PRDs, user stories,<br />system prompts, and evals.
        </p>
        <div className="mt-10">
          <button
            onClick={onEnter}
            className="cursor-pointer transition-opacity hover:opacity-90 active:scale-[0.97]"
            style={{ background: C.fg, color: C.bgDeep, borderRadius: "99px", padding: "13px 32px", fontSize: "15px", fontWeight: 600, letterSpacing: "-0.2px", fontFamily: "'Inter', sans-serif", border: "none", outline: "none" }}
          >
            Open dashboard
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function SidebarLabel({ text }: { text: string }) {
  return (
    <div style={{ fontSize: "9px", fontWeight: 600, color: C.fgFaint, letterSpacing: "0.1em", fontFamily: "'Inter', sans-serif", padding: "0 10px 6px", textTransform: "uppercase" }}>
      {text}
    </div>
  );
}

function SidebarBtn({ label, color, onClick }: { label: string; color?: string; onClick?: () => void }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="w-full text-left cursor-pointer"
      style={{ height: "32px", borderRadius: "8px", padding: "0 10px", fontSize: "12px", fontWeight: 400, color: color ?? C.fgMuted, fontFamily: "'Inter', sans-serif", background: hover ? C.fgTiny : "transparent", border: "none", outline: "none", transition: "background 0.1s" }}
    >
      {label}
    </button>
  );
}

function Sidebar({ open, onSelectTemplate, onClearChat, onCopyAll }: {
  open: boolean;
  onSelectTemplate: (text: string, mode: TabId) => void;
  onClearChat: () => void;
  onCopyAll: () => void;
}) {
  return (
    <motion.div
      animate={{ width: open ? 220 : 0 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className="overflow-hidden flex-shrink-0"
      style={{ background: C.surface, borderRight: `1px solid ${C.bd}`, height: "100%" }}
    >
      <div className="flex flex-col py-[14px] overflow-y-auto h-full" style={{ width: "220px" }}>
        <div className="pb-[14px]">
          <SidebarLabel text="TEMPLATES" />
          {SIDEBAR_TEMPLATES.map(item => (
            <SidebarBtn key={item.label} label={item.label} onClick={() => onSelectTemplate(item.text, item.mode)} />
          ))}
        </div>
        <div style={{ height: "1px", background: C.bdSub, margin: "0 10px" }} />
        <div className="py-[14px]">
          <SidebarLabel text="FRAMEWORKS" />
          {SIDEBAR_FRAMEWORKS.map(item => (
            <SidebarBtn key={item.label} label={item.label} onClick={() => onSelectTemplate(item.text, item.mode)} />
          ))}
        </div>
        <div style={{ height: "1px", background: C.bdSub, margin: "0 10px" }} />
        <div className="py-[14px]">
          <SidebarLabel text="ACTIONS" />
          <SidebarBtn label="Clear chat"      color={C.danger}  onClick={onClearChat} />
          <SidebarBtn label="Copy all output" color={C.info}    onClick={onCopyAll} />
        </div>
      </div>
    </motion.div>
  );
}

// ─── Chat Components ──────────────────────────────────────────────────────────
function AiAvatar() {
  return (
    <div className="flex-shrink-0 flex items-center justify-center" style={{ width: "28px", height: "28px", borderRadius: "8px", background: C.priDim, border: `1px solid ${C.priBd}`, fontSize: "12px", color: C.priText }}>
      ✦
    </div>
  );
}

function UserAvatar() {
  return (
    <div className="flex-shrink-0 flex items-center justify-center" style={{ width: "28px", height: "28px", borderRadius: "8px", background: C.fgTiny, border: `1px solid ${C.bd}`, fontSize: "12px", color: C.fgMuted }}>
      ↑
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  if (message.role === "ai") {
    return (
      <div className="flex items-start gap-[10px]">
        <AiAvatar />
        <div style={{ maxWidth: "min(860px, calc(100% - 40px))", borderRadius: "4px 12px 12px 12px", background: C.fgTiny, border: `1px solid ${C.bd}`, padding: "11px 15px", fontSize: "13px", fontWeight: 400, lineHeight: "170%", color: C.fgMid, fontFamily: "'Inter', sans-serif" }}>
          {renderContent(message.content)}
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-start justify-end gap-[10px]">
      <div style={{ maxWidth: "min(860px, calc(100% - 40px))", borderRadius: "12px 4px 12px 12px", background: C.secDim, border: `1px solid ${C.secBd}`, padding: "11px 15px", fontSize: "13px", fontWeight: 400, lineHeight: "170%", color: C.secText, fontFamily: "'Inter', sans-serif", whiteSpace: "pre-wrap" }}>
        {message.content}
      </div>
      <UserAvatar />
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-start gap-[10px]">
      <AiAvatar />
      <div className="flex items-center gap-[5px]" style={{ borderRadius: "4px 12px 12px 12px", background: C.fgTiny, border: `1px solid ${C.bd}`, padding: "12px 16px" }}>
        {[0, 1, 2].map(i => (
          <motion.span key={i} className="rounded-full inline-block" style={{ width: "5px", height: "5px", background: C.fgMuted }}
            animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
            transition={{ duration: 1.0, repeat: Infinity, delay: i * 0.18 }}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Dashboard Screen ─────────────────────────────────────────────────────────
function DashboardScreen({ onBack }: { onBack: () => void }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentMode, setCurrentMode] = useState<TabId>("chat");
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [conversationHistory, setConversationHistory] = useState<ApiMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    const minH = 88;
    const maxH = 220;
    el.style.height = `${Math.min(Math.max(el.scrollHeight, minH), maxH)}px`;
    el.style.overflowY = el.scrollHeight > maxH ? "auto" : "hidden";
  }, [inputValue]);

  const handleSend = useCallback(async () => {
    if (isTyping) return;
    const text = inputValue.trim();
    if (!text) return;

    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    const newHistory: ApiMessage[] = [
      ...conversationHistory,
      { role: "user", content: text },
    ];

    try {
      const responseText = await callClaude(newHistory, currentMode);
      setConversationHistory([...newHistory, { role: "assistant", content: responseText }]);
      setMessages(prev => [...prev, { id: `a-${Date.now()}`, role: "ai", content: responseText }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setMessages(prev => [...prev, {
        id: `a-${Date.now()}`, role: "ai",
        content: `Something went wrong connecting to Gemini.\n\nError: ${msg}`,
      }]);
    } finally {
      setIsTyping(false);
    }
  }, [inputValue, isTyping, currentMode, conversationHistory]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleSelectTemplate = (text: string, mode: TabId) => {
    setCurrentMode(mode);
    setInputValue(text);
    inputRef.current?.focus();
  };

  const handleClearChat = () => {
    setMessages([WELCOME]);
    setConversationHistory([]);
    setCurrentMode("chat");
  };

  const currentModeLabel = TABS.find(t => t.id === currentMode)?.label ?? "";
  const chips = QUICK_PROMPTS[currentMode];

  return (
    <motion.div
      key="dashboard"
      className="flex flex-col w-full h-full"
      style={{ background: C.bg }}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }}
    >
      {/* Topbar */}
      <div className="flex items-center px-5 flex-shrink-0 w-full gap-3" style={{ height: "52px", background: C.bg, borderBottom: `1px solid ${C.bd}` }}>
        <button
          onClick={() => setSidebarOpen(o => !o)}
          className="flex items-center justify-center flex-shrink-0 cursor-pointer transition-colors hover:bg-white/[0.04]"
          style={{ width: "32px", height: "32px", borderRadius: "8px", border: `1px solid ${C.bd}`, background: "transparent" }}
        >
          <Menu size={15} color={C.fgMid} strokeWidth={1.5} />
        </button>

        <button
          onClick={onBack}
          className="flex items-center cursor-pointer transition-opacity hover:opacity-70"
          style={{ background: "transparent", border: "none", outline: "none", padding: 0 }}
        >
          <span style={{ fontSize: "14px", fontWeight: 600, color: C.fg, letterSpacing: "-0.4px", fontFamily: "'Inter', sans-serif" }}>
            PM Assistant
          </span>
        </button>

        {/* Mode badge */}
        <AnimatePresence>
          {currentMode !== "chat" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.88 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-[5px]"
              style={{ borderRadius: "99px", background: C.priDim, border: `1px solid ${C.priBd}`, padding: "3px 8px 3px 10px" }}
            >
              <span style={{ fontSize: "11px", fontWeight: 500, color: C.priText, fontFamily: "'Inter', sans-serif" }}>
                {currentModeLabel}
              </span>
              <button
                onClick={() => setCurrentMode("chat")}
                className="flex items-center justify-center cursor-pointer"
                style={{ background: "transparent", border: "none", outline: "none", padding: 0, opacity: 0.6 }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.opacity = "1")}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.opacity = "0.6")}
              >
                <X size={11} color={C.priText} strokeWidth={2.5} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1" />
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          open={sidebarOpen}
          onSelectTemplate={handleSelectTemplate}
          onClearChat={handleClearChat}
          onCopyAll={() => {
            const text = messages.map(m => `${m.role === "ai" ? "Assistant" : "You"}: ${m.content}`).join("\n\n");
            navigator.clipboard.writeText(text).catch(() => {});
          }}
        />

        {/* Chat column */}
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto" style={{ padding: "20px 24px" }}>
            <div className="flex flex-col gap-[14px] max-w-[920px] mx-auto">
              <AnimatePresence initial={false}>
                {messages.map(msg => (
                  <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: "easeOut" }}>
                    <MessageBubble message={msg} />
                  </motion.div>
                ))}
                {isTyping && (
                  <motion.div key="typing" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                    <TypingIndicator />
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Quick chips (per mode) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentMode}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="flex flex-wrap gap-[6px] max-w-[920px] mx-auto w-full"
              style={{ padding: "0 24px 10px" }}
            >
              {chips.map(chip => (
                <button
                  key={chip.label}
                  onClick={() => { setInputValue(chip.text); inputRef.current?.focus(); }}
                  className="cursor-pointer transition-colors"
                  style={{ borderRadius: "99px", background: C.fgTiny, border: `1px solid ${C.bd}`, padding: "5px 11px", fontSize: "11px", fontWeight: 400, color: C.fgMuted, fontFamily: "'Inter', sans-serif" }}
                  onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = C.bd)}
                  onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = C.fgTiny)}
                >
                  {chip.label}
                </button>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Input row */}
          <div className="flex items-end gap-2 max-w-[920px] mx-auto w-full" style={{ padding: "10px 24px 12px", borderTop: `1px solid ${C.bdSub}` }}>
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your prompt here..."
              className="flex-1 resize-none outline-none placeholder:text-[oklch(0.92_0_0_/_0.25)]"
              style={{ height: "88px", minHeight: "88px", maxHeight: "220px", borderRadius: "12px", background: C.fgTiny, border: `1px solid ${C.bd}`, padding: "11px 14px", fontSize: "13px", fontWeight: 400, color: C.fg, fontFamily: "'Inter', sans-serif", caretColor: C.primary, lineHeight: "1.6", overflowY: "hidden" }}
            />
            <button
              onClick={handleSend}
              disabled={isTyping}
              className="flex-shrink-0 flex items-center justify-center cursor-pointer transition-opacity hover:opacity-90 active:scale-[0.96] disabled:opacity-30"
              style={{ width: "42px", height: "42px", borderRadius: "10px", background: C.primary, border: "none", outline: "none" }}
            >
              <Send size={16} color="#fff" strokeWidth={2} />
            </button>
          </div>

          {/* Export bar */}
          <div className="flex items-center gap-[6px] flex-shrink-0" style={{ height: "40px", background: C.surface, borderTop: `1px solid ${C.bdSub}`, padding: "0 24px" }}>
            <span className="flex-1" style={{ fontSize: "11px", color: C.fgFaint, fontFamily: "'Inter', sans-serif" }}>
              ↗ Export last output to:
            </span>
            {(["Copy", "ChatGPT", "Gemini"] as const).map(label => (
              <button
                key={label}
                onClick={() => {
                  if (label === "Copy") {
                    const last = [...messages].reverse().find(m => m.role === "ai");
                    if (last) navigator.clipboard.writeText(last.content).catch(() => {});
                  }
                  if (label === "ChatGPT") window.open("https://chatgpt.com", "_blank");
                  if (label === "Gemini")  window.open("https://gemini.google.com/app", "_blank");
                }}
                className="cursor-pointer transition-colors"
                style={{ borderRadius: "6px", background: "transparent", border: `1px solid ${C.bd}`, padding: "4px 11px", fontSize: "11px", fontWeight: 400, color: C.fgMuted, fontFamily: "'Inter', sans-serif" }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = C.fgTiny)}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = "transparent")}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState<"hero" | "dashboard">("hero");
  return (
    <div className="w-screen h-screen overflow-hidden" style={{ background: C.bgDeep, fontFamily: "'Inter', sans-serif" }}>
      <AnimatePresence mode="wait">
        {view === "hero"
          ? <HeroScreen key="hero" onEnter={() => setView("dashboard")} />
          : <DashboardScreen key="dashboard" onBack={() => setView("hero")} />
        }
      </AnimatePresence>
    </div>
  );
}
