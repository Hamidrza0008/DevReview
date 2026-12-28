# 🧪 DevReview — QA Mode Playbook

> **Trigger:** Jab user bole **"QA Mode on karo"** (Manual ya Auto), tab yeh playbook follow hoga.  
> **Golden Rule:** QA Mode mein **koi code edit nahi hoga**. Kaam sirf bugs dhundhna aur crisp, structured GitHub issues raise karna hai via `gh` CLI.

---

## 🔀 Two Sub-Modes

### 1. Manual QA Mode (User + AI)
- User app test karega aur bug batayega (screenshot dikha ke ya describe karke).
- AI us bug ko verify/locate karega (exact route, component/file, line number) aur **ZA-format** mein `gh issue create` se GitHub issue raise karega.

### 2. Auto / AI / Playwright QA Mode
- AI khud codebase, `lint` / `build`, APIs, ya Playwright tests run karke bugs/glitches find karega.
- Har valid bug ke liye alag **ZA-format** GitHub issue raise karega via `gh issue create`.
- **Mandatory Final Report:** Auto QA run complete hone par AI user ko clearly report karega:
  - **Total bugs found** (aur kitne GitHub issues raise hue)
  - **Category-wise breakdown** (`ui`, `frontend-logic`, `api-backend`, `fullstack` — har category mein kitne bugs)
  - **Priority-wise breakdown** (`P0`, `P1`, `P2`, `P3`) with issue numbers/links.

---

## 🏷️ Categories & Labels (Easy → Hard Sorting ke liye)

Har issue pe **Type + Category + Priority** labels lagेंगे:

| Category Label | Difficulty | Scope |
|---|---|---|
| `ui` | Easy | Spacing, alignment, light/dark contrast, copy/text, icons, responsive layout |
| `frontend-logic` | Medium | React state, form validation, routing, loading/empty states, unsaved guard |
| `api-backend` | Medium-Hard | Express routes, validation, DB queries, auth middleware, status codes |
| `fullstack` | Hard | Frontend + Backend dono involved (payload mismatch, upload flow, auth flow) |

- **Type Labels:** `bug` or `enhancement`
- **Priority Labels:** `P0` (Critical/Crash) · `P1` (Core broken) · `P2` (Medium) · `P3` (Low/Polish)

---

## 📜 QA Rules (Strict)

1. **No Code Edits:** QA Mode mein sirf read/inspect/test/report — koi fix nahi.
2. **One Issue = One Bug:** Ek issue mein sirf ek hi problem.
3. **No Screenshot Attachment Needed:** `gh` CLI se screenshot attach nahi karna. Isliye **Location of the Issue** (`Application URL`, `Component / File`, `Line`, `UI Element`) aur **Actual vs Expected Result** itna exact likho ki Dev Mode mein sirf wahi exact cheez fix ho — kuch extra nahi.
4. **Title Format:** `[Module / Page] Short clear summary`
   - ✅ `[Auth / Login] Password toggle icon overlaps input text on mobile`

---

## 🚀 Raising an Issue via `gh` CLI

Template reference: `.github/ISSUE_TEMPLATE/bug_report.md`

```bash
gh issue create \
  --title "[Module / Page] Short clear summary" \
  --label "bug,ui,P2" \
  --body "## Bug Summary
...
## Bug Details
| Field | Value |
|---|---|
| Bug ID | Auto-assigned by GitHub |
| Severity | Low / Medium / High / Critical |
| Priority | P2 |
| Type | UI |
| Reproducible | Always |
| Reported On | YYYY-MM-DD |
... (full ZA template sections)"
```
