
## 1. What is A/B testing?

A/B testing means comparing two versions of a system to see which one performs better.

- A = Version A
- B = Version B

We try the same questions on both versions and compare the results.

---

## 2. Simple example

Suppose we want to compare two retrieval setups:

- A: retrieve 3 documents
- B: retrieve 5 documents

We test both on the same 10 support questions.

### Example result

| Setup | Precision | Recall | F1 |
|---|---:|---:|---:|
| A: k=3 | 0.80 | 0.60 | 0.69 |
| B: k=5 | 0.70 | 0.85 | 0.77 |

---

## 3. What this shows

- Version A gives better precision
- Version B gives better recall
- Version B has better overall balance, so it wins on F1

This is the point of A/B testing:

> We do not guess. We measure which version is better.

---

## 4. Why it matters for RAG

A/B testing helps answer questions like:

- Should we retrieve more documents?
- Does a better prompt help?
- Does a stronger embedding model improve results?

We compare versions using the same evaluation set.

---

## 5. One-line takeaway

A/B testing is simply:

"Try two versions, measure both, and choose the better one."
