# LCEL Basics for RAG

## What is LangChain?

LangChain is a Python framework for building LLM applications. It helps you connect different pieces such as:

- prompts
- models
- retrievers
- vector stores
- tools

In a RAG system, LangChain makes it easier to chain these steps together.

## What is LCEL?

LCEL stands for LangChain Expression Language.

It is a simple way to build a workflow using the pipe operator `|`.

Instead of writing many steps manually, you can describe the flow like this:

```python
chain = (
    {"context": retriever | format_docs, "question": RunnablePassthrough()}
    | prompt
    | llm
    | StrOutputParser()
)
```

## Why use LCEL?

LCEL helps you connect steps in a clean and readable way:

1. retrieve relevant documents
2. format them into context
3. pass the question to the prompt
4. send everything to the LLM
5. return the final answer

## Simple RAG Example

Here is the basic idea:

```python
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser


def format_docs(docs):
    return "\n\n".join(doc.page_content for doc in docs)

chain = (
    {"context": retriever | format_docs, "question": RunnablePassthrough()}
    | prompt
    | llm
    | StrOutputParser()
)

answer = chain.invoke("How do I fix authentication issues?")
print(answer)
```

## What each part does

- `retriever`: finds relevant documents
- `format_docs`: turns those documents into readable text
- `prompt`: creates the instruction for the LLM
- `llm`: generates the answer
- `StrOutputParser`: converts the model output into a plain string

## In simple words

LCEL lets you build a RAG pipeline as a sequence of steps.

It is like connecting boxes in a workflow:

```text
Question -> Retriever -> Prompt -> LLM -> Answer
```


- the question is passed in as the user input
- the retriever finds relevant documents
- the prompt combines the question with the retrieved context
- the LLM uses that prompt to generate a grounded answer

## Example with question and prompt

```python
question = "How do I fix authentication issues?"

prompt = ChatPromptTemplate.from_template("""
You are a support assistant.
Use the following context to answer the question.

Context:
{context}

Question:
{question}

Answer:
""")

chain = (
    {"context": retriever | format_docs, "question": RunnablePassthrough()}
    | prompt
    | llm
    | StrOutputParser()
)

answer = chain.invoke(question)
print(answer)
```

In this example:

- `question` is the user’s input
- `prompt` tells the model how to use the context
- `chain.invoke(question)` runs the full flow

### What does `retriever` have?

The `retriever` is the component that finds relevant documents from the vector store. It does not contain the full answer by itself. It returns a list of documents that are most similar to the question.

### How are `context` and `question` passed to the prompt?

The chain builds a dictionary:

```python
{"context": retriever | format_docs, "question": RunnablePassthrough()}
```

This means:

- `context` gets the retrieved documents, formatted into text
- `question` gets the original user question

That dictionary is then passed into the prompt template, so the prompt can fill values for `{context}` and `{question}`.

### What is `RunnablePassthrough`?

`RunnablePassthrough()` is a LangChain helper that simply passes the input through unchanged. In this example, it sends the incoming question directly to the next step.

### What is the datatype of `chain`?

`chain` is a LangChain `Runnable` object. In simple terms, it is a composable workflow that can be called with `.invoke(...)`.

That is the heart of a RAG pipeline.

## What is a multi-turn chat?

A multi-turn chat is a conversation with more than one exchange.

Example:

1. User: "What is the issue with authentication?"
2. Assistant: "It looks related to password reset and session invalidation."
3. User: "How was it fixed?"
4. Assistant: "The fix was to clear active sessions and force re-authentication."

In this case, the assistant must remember the earlier part of the conversation.

## How do we do this in LangChain?

We keep a list of chat history and pass it to the prompt each time.

```python
from langchain_core.messages import HumanMessage, AIMessage
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

chat_history = []

conv_prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a support assistant."),
    MessagesPlaceholder(variable_name="history"),
    ("human", "{question}")
])

conv_chain = conv_prompt | llm | StrOutputParser()


def ask_with_history(question):
    response = conv_chain.invoke({
        "history": chat_history,
        "question": question
    })

    chat_history.append(HumanMessage(content=question))
    chat_history.append(AIMessage(content=response))
    return response

print(ask_with_history("What issues have we had with authentication?"))
print(ask_with_history("How was it fixed?"))
```

## Why this matters

In a single-turn chat, the model only sees one question.

In a multi-turn chat, the model also sees previous messages, so it can answer follow-up questions more naturally.

## How history, question, and retrieved docs are passed to the prompt

In a conversational RAG setup, the prompt usually receives three things:

1. `history` - previous messages from the conversation
2. `question` - the new user question
3. `context` - retrieved documents from the vector store

A simple way to think about it is:

```python
payload = {
    "history": chat_history,
    "question": new_question,
    "context": formatted_docs
}
```

Then the prompt can use those values to produce a response.

In other words:

- `history` helps the model remember what was said before
- `question` tells the model what the user is asking right now
- `context` gives the model relevant retrieved knowledge from the documents

## How many chats should be passed?

There is no fixed number. In practice, you usually pass:

- a small number of recent turns for accuracy and speed
- or all recent turns if the conversation is short

Common strategies:

- last 2-5 turns for simple chatbots
- a sliding window that keeps only the most recent messages
- a summary plus recent turns when the conversation grows long
- token-based truncation to stay within the model limit

## Simple example with history, question, and context

```python
from langchain_core.messages import HumanMessage, AIMessage
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

chat_history = []

prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a support assistant. Use the conversation history and retrieved context to answer."),
    MessagesPlaceholder(variable_name="history"),
    ("human", "Question: {question}\n\nContext: {context}")
])


def ask_with_history(question, docs):
    context_text = "\n\n".join(doc.page_content for doc in docs)

    response = (prompt | llm | StrOutputParser()).invoke({
        "history": chat_history,
        "question": question,
        "context": context_text
    })

    chat_history.append(HumanMessage(content=question))
    chat_history.append(AIMessage(content=response))
    return response
```

Here is the idea in plain words:

- `history` remembers earlier turns
- `question` is the latest user request
- `context` is the retrieved document text that helps answer the question

## Summary

- Single-turn RAG: answer one question using retrieved context
- Multi-turn chat: keep conversation history and answer follow-up questions
- In practice: pass recent history, the current question, and retrieved docs into the prompt
