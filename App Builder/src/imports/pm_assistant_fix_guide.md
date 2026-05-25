# PM Assistant — Quick Fix Guide
## 3 bugs to fix right now

---

## Bug 1: AI generates without asking for context
**What's happening:** User says "Write a quick PRD for my product" and the AI generates a generic PRD with fake data instead of asking what the product is.

**Root cause:** `max_tokens` is too low (1000) AND the system prompt has no context-checking logic.

**Fix A — Increase max_tokens in your API route:**
```typescript
// app/api/chat/route.ts
const response = await client.messages.create({
  model: 'claude-sonnet-4-5',
  max_tokens: 2048,  // was 1000 — increase this
  system: systemPrompt,
  messages,
})
```

**Fix B — Replace ALL system prompts** with the `pm_assistant_system_prompts.ts` file provided. Every prompt now has a CONTEXT CHECKLIST that forces the AI to ask before generating.

---

## Bug 2: Same response pattern for every mode
**What's happening:** Whether the user clicks Quick PRD, Evals, or Journey Map — the response style feels identical.

**Root cause:** All tabs were using the same generic system prompt OR the `mode` param wasn't being passed to the API route.

**Fix — Pass the active tab as `mode` to your API call:**
```typescript
// In your frontend fetch call
const response = await fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    messages: chatHistory,
    mode: currentTab,  // <-- make sure this is being sent
  })
})
```

```typescript
// In app/api/chat/route.ts
const { messages, mode } = await req.json()
const systemPrompt = SYSTEM_PROMPTS[mode] || SYSTEM_PROMPTS.chat
```

---

## Bug 3: No follow-up questions
**What's happening:** AI never asks "what's the product?" or "who are the users?" — it just generates with placeholder text.

**Fix — Already solved by the new system prompts.** Each one now has explicit rules like:

```
If the user asks for a PRD but hasn't told you what the product is — ask them first.
Never generate with placeholders like [Product Name]. Ask instead.
```

The new prompts also define EXAMPLE CORRECT BEHAVIOUR so the model knows exactly when to ask vs when to generate.

---

## Summary of all changes needed

| File | Change |
|------|--------|
| `app/api/chat/route.ts` | Change `max_tokens: 1000` → `max_tokens: 2048` |
| `app/api/chat/route.ts` | Destructure `mode` from request body |
| `app/api/chat/route.ts` | Use `SYSTEM_PROMPTS[mode]` instead of one hardcoded prompt |
| `lib/systemPrompts.ts` | Replace entirely with the new file provided |
| Frontend fetch call | Add `mode: currentTab` to the request body |

---

## Test it after fixing

After applying the changes, test these 5 prompts and verify the AI asks back:

1. `"Write a PRD"` → Should ask: what product, what feature, who are users?
2. `"Generate user stories"` → Should ask: what feature, who are users, what goal?
3. `"Create a journey map"` → Should ask: what product, who is the persona, what scope?
4. `"Prioritize my features"` → Should ask: what are the features, what framework?
5. `"Write a system prompt"` → Should ask: what does the AI do, who are users, what are guardrails?

Only prompt #6 should generate immediately:
6. `"Write a Quick PRD for the Smart Notifications feature in our B2B HR SaaS app. Users are HR managers. The problem is they miss compliance deadline alerts."` → Should generate the full PRD with no follow-up questions.
