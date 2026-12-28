# 💻 DevReview — Dev Mode Playbook

> **Trigger:** Jab user bole **"Dev Mode on karo"**, tab yeh playbook follow hoga.  
> **Golden Rule:** Sirf wahi exact cheez fix karni hai jo issue mein likhi hai — koi unrelated changes nahi.

---

## 🧭 Step 1: Fetch Issues & Make Easy → Hard Plan

1. Saare open issues fetch karo:
   ```bash
   gh issue list --state open --limit 50
   ```
2. Issues ko **Easy → Hard** order mein sort karke user ko plan dikhao (and confirm lo):
   1. `ui` (Easy)
   2. `frontend-logic` (Medium)
   3. `api-backend` (Medium-Hard)
   4. `fullstack` (Hard)
   *(Within same category: `P0` → `P1` → `P2` → `P3`)*

---

## 🌿 Step 2: Create Per-Session Branch

`main` se ek fresh session branch banao:
```bash
git checkout main
git pull
git checkout -b fix/qa-YYYY-MM-DD
```

---

## 🔧 Step 3: Solve One Issue at a Time (1 Issue = 1 Commit)

Har ek issue ke liye strictly yeh loop chalao:

1. **Read & Scope:** `gh issue view <number>` se exact file, line, aur Expected Result dekho. Sirf wahi fix karo.
2. **Verify Fix:**
   - `frontend/`: `npm run lint` & `npm run build` (as applicable)
   - `backend/`: `npm test` (as applicable)
   - Steps to Reproduce dobara verify karo (Light/Dark + Mobile if UI).
3. **Atomic Commit:**
   ```bash
   git add <changed-files>
   git commit -m "fix: resolve #<number> <short-summary>"
   ```
4. **Comment & Close via `gh` CLI:**
   Har closed issue ke comment mein **3 cheezein mandatory** hain:
   - **Kya kiya** (what was fixed)
   - **Kahan kiya** (exact file/component + commit hash)
   - **UI mein kahan dekhein** (exact route/screen to verify)

   ```bash
   gh issue comment <number> --body "**Fixed & Verified** in commit \`<short-hash>\` on \`fix/qa-YYYY-MM-DD\`.

   - **Kya kiya:** ...
   - **Kahan kiya:** \`frontend/app/...\`
   - **UI mein kahan dekhein:** Navigate to \`/<route>\` and check ...
   - **Checks:** \`npm run lint\` & \`npm run build\` passing"

   gh issue close <number> --reason completed
   ```

---

## 🏁 Step 4: Merge to `main` (Preserve All Commits!)

Session khatam hone pe:
1. Branch push karo: `git push -u origin fix/qa-YYYY-MM-DD`
2. `main` mein **Merge Commit** ya **Rebase & Merge** karo (**NEVER Squash Merge** — taaki har ek commit `main` pe count ho):
   ```bash
   gh pr create --base main --head fix/qa-YYYY-MM-DD --title "fix: QA batch YYYY-MM-DD" --body "Resolves issues #..."
   gh pr merge --merge   # (Optional: --delete-branch agar cleanup chahiye)
   ```
   *(Note: Merged branch delete karna optional hai — commits `main` pe permanently safe rehte hain.)*
