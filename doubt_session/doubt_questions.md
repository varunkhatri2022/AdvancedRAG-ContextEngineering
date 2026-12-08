# Doubt session: questions and answers

<!-- Add each new question at the end, same format: ## Qn. question / **A.** short answer / example. -->

## Q1. Models now have 1M-token windows. Why not paste all the tickets and skip RAG?

**A.** For 20 tickets you could. At real scale, three problems remain:

1. **Cost and speed**: you pay for every token on every question.
2. **Quality drops**: models get less reliable as input grows ("context rot"), and facts in the middle are recalled worst.
3. **No measurement**: with RAG you can check *which* ticket was used (precision, recall, citations).

See `rag_lessons/week3/04_context_engineering.html`: 8 turns already reach ~2,240 tokens per call.

---

## Q2. How do I pick chunk size and K?

**A.** Measure, do not guess. Build 15–20 questions with the right ticket IDs (like
`evaluation_queries.json`), then try a few settings and compare precision, recall and groundedness.
Starting points: chunk 300–800 tokens with 10–20% overlap; K = 3–5.
Troubleshooting favours recall (larger K); compliance favours precision (smaller K).

See `rag_lessons/week3/02_rag_evaluation.html`, tab 1 (average table) and tab 3 (A/B).

---

## Q3. Can we trust an LLM judge?

**A.** Enough to compare versions, not as absolute truth. Use temperature 0, a clear rubric, a stronger
model than the one being judged, and check a sample by hand. Log parse failures: Module 5 silently
records 0.5 when it cannot read the score.

---

## Q4. A company has many versions of the same doc. How do we stop RAG answering from an old, bad or conflicting one?

**A.** Fix it in this order: keep bad docs out, then filter, rank, prompt, and monitor.

1. **Keep them out (best fix).** One source of truth: docs live in Git, reviewed by PR, and the pipeline
   indexes only the current branch. When a doc is replaced or deleted, its chunks must leave the index
   (Azure: deletion detection policy; LangChain: `index()` with `cleanup="full"`). Remove duplicates at
   ingestion.
2. **Tag every chunk with metadata.** `version`, `status` (current / deprecated), `last_updated`, `owner`,
   `product`.
3. **Filter at query time.** Search only `status = current`, or only the version the user runs
   (e.g. API v2). Legitimate old versions stay, but are only used when asked for.
4. **Prefer fresh docs in ranking.** Boost by `last_updated` (Azure AI Search: a scoring profile with a
   freshness function, applies to keyword and hybrid scores).
5. **Make the LLM see it.** Put title, version and date in each chunk in the prompt. Instruction: "prefer the
   newest source; if sources disagree, say so and cite both". Never silently pick one.
6. **Monitor.** Add evaluation questions whose answer changed between versions; a "this is outdated" button;
   a report of docs not reviewed in N months, each with an owner.

---
