
## 1. Input (left box)

**Question:**

"How do I fix authentication failures after password reset?"

**Retrieved Context (from vector search):**

> TICK-001: User reports unable to log in after password reset. Root cause was stale session cache. Resolution: cleared active sessions and updated SAML configuration to use SHA-256 encryption.

**Generated Answer (what the production LLM produced):**

> "To fix this, clear the active sessions and update the SAML configuration to use SHA-256 encryption. You should also restart the authentication server to fully apply the change."

**Scoring Rubric:**
- 1.0 = fully supported
- 0.5 = partially supported
- 0.0 = unsupported or contradicts the context

---

## 2. Judge LLM (middle box)

The judge model evaluates the generated answer against the retrieved context.

### Step 1 — List all claims in the generated answer

- Claim A: "Clear the active sessions"
- Claim B: "Update SAML configuration to use SHA-256 encryption"
- Claim C: "Restart the authentication server"

### Step 2 — Check each claim against the context

- Claim A → ✅ directly stated in TICK-001
- Claim B → ✅ directly stated in TICK-001
- Claim C → ❌ not mentioned anywhere in the retrieved context

### Step 3 — Score using the rubric

Two of the three claims are grounded, and one is fabricated.

That means the answer is not fully supported, but it is not entirely wrong either.

**Score: 0.5**

### Step 4 — Provide rationale

The judge returns a short explanation of why the score was assigned.

---

## 3. Output (right box)

```text
Score: 0.5
Rationale: Claims A and B are directly supported by TICK-001. Claim C
('restart the authentication server') is not present anywhere in the
retrieved context and appears to be fabricated by the model. Partially
supported — 2 of 3 claims grounded.
```

---

## 4. Why this is useful

This example shows the main idea of LLM-as-Judge:

1. The judge sees the question, the retrieved context, and the generated answer.
2. It checks whether each claim is supported by the evidence.
3. It returns a score and a brief explanation.

That makes evaluation faster and more consistent than judging everything by hand.
