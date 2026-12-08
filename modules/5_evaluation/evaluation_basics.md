# Evaluation Basics for RAG

## 1. Precision@k

Precision@k measures how many of the retrieved results are actually relevant.

Formula:

$$
Precision@k = \frac{\text{Number of relevant items in top-k}}{k}
$$

### Example

Suppose the system returns 3 tickets:
- Ticket A: relevant
- Ticket B: relevant
- Ticket C: not relevant

Here:
- relevant items in top-3 = 2
- $k = 3$

$$
Precision@3 = \frac{2}{3} = 0.67
$$

### Meaning

A higher precision means the system returns fewer irrelevant results.

---

## 2. Recall@k

Recall@k measures how many of the relevant items were actually found.

Formula:

$$
Recall@k = \frac{\text{Number of relevant items found in top-k}}{\text{Total relevant items}}
$$

### Example

Assume there are 4 relevant tickets in total, and the system finds 2 of them in the top-3 results.

$$
Recall@3 = \frac{2}{4} = 0.50
$$

### Meaning

A higher recall means the system finds more of the correct information.

---

## 3. F1 Score

F1 score balances precision and recall.

Formula:

$$
F1 = 2 \times \frac{Precision \times Recall}{Precision + Recall}
$$

### Example

If:
- Precision = 0.67
- Recall = 0.50

Then:

$$
F1 = 2 \times \frac{0.67 \times 0.50}{0.67 + 0.50}
$$

$$
F1 \approx 0.57
$$

### Meaning

F1 helps you see whether the system is both accurate and complete.

### Why use the harmonic mean?

The F1 score uses the harmonic mean instead of the arithmetic mean because it punishes imbalance.

Example:
- Precision = 1.0
- Recall = 0.1

If we used the arithmetic mean:

$$
\frac{1.0 + 0.1}{2} = 0.55
$$

That looks like a "pretty okay" score, but it hides the problem. The system is doing extremely well on one side and very badly on the other.

With the harmonic mean:

$$
F1 = 2 \times \frac{1.0 \times 0.1}{1.0 + 0.1} \approx 0.18
$$

This shows the system is actually weak because one of the two metrics is very poor.

So, F1 is sensitive to bad precision or bad recall, which is exactly what we want in a retrieval system.

### Example: Precision Higher Than Recall

Suppose the system returns 3 tickets, and only 1 is relevant.

- Precision@3 = $1/3 = 0.33$
- Recall@3 = $1/4 = 0.25$ if there are 4 relevant tickets total

Then:

$$
F1 = 2 \times \frac{0.33 \times 0.25}{0.33 + 0.25} \approx 0.28
$$

This means the system is somewhat selective, but it also misses many relevant results. Precision is slightly higher than recall here, but both are still low.



### How to read F1

- A high F1 means the system is doing well on both precision and recall.
- A low F1 means the system is either missing important results or returning too much noise.
- F1 is especially useful when you want one number that reflects both behaviors.

---

## 4. Relevance

Relevance tells us whether the retrieved documents are actually useful for the question.

### Example

If a user asks about password reset issues and the system retrieves tickets about payment failures, those results are not relevant.

If it retrieves tickets about authentication failures and session invalidation, those results are relevant.

### Meaning

Relevance is the basic idea behind retrieval quality.

### Scale

Relevance is often rated on a simple scale:

- 1.0 = highly relevant
- 0.5 = partly relevant
- 0.0 = not relevant

A higher score means the retrieved item is more useful for the question.

---

## 5. Groundedness

Groundedness checks whether the answer is supported by the retrieved context.

### Example

If the retrieved context says:
- the issue was caused by session tokens not being invalidated

And the generated answer says:
- the issue was caused by session tokens not being invalidated

Then the answer is grounded.

If the answer adds a claim that is not in the context, it is less grounded.

### Meaning

A grounded answer is faithful to the source documents.

### Scale

Groundedness is often scored on a 0 to 1 scale:

- 1.0 = fully grounded
- 0.5 = partly grounded
- 0.0 = not grounded

A higher score means the answer is more supported by the retrieved context.

---

## 6. Completeness

Completeness checks whether the answer fully covers the question.

### Example

Question:
- "How do I fix authentication failures after password reset?"

A complete answer should mention:
- the likely cause
- the fix steps
- any important follow-up action

A partial answer might only mention one step and miss the rest.

### Meaning

Completeness measures whether the answer is sufficiently full and useful.

### Scale

Completeness is often scored on a 0 to 1 scale:

- 1.0 = fully complete
- 0.5 = partially complete
- 0.0 = incomplete

A higher score means the answer covers the question more fully.

---

## 7. How these metrics help

These metrics help explain how well the RAG system is working:

- Precision@k: Are we retrieving mostly relevant items?
- Recall@k: Are we finding most of the relevant items?
- F1: Is the retrieval balanced and useful overall?
- Relevance: Are the retrieved documents actually about the question?
- Groundedness: Is the answer supported by the retrieved evidence?
- Completeness: Does the answer fully address the question?

A strong RAG system should usually have:

- high relevance
- high groundedness
- high completeness
- a good balance between precision and recall
