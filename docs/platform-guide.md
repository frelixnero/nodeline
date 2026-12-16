# Nodeline — Platform Guide

Nodeline is a **visual automation platform** (like Zapier/n8n, but purpose-built around messaging, payments, AI, and data). You draw a workflow as a graph of nodes: a **trigger** starts it, then a chain of **action** nodes runs, with data flowing between them.

## 1. Core concepts

| Concept | What it is |
|---|---|
| **Workflow** | A directed graph: one trigger → N actions, connected by edges (now with arrows showing flow direction). |
| **Trigger** | An event that starts a workflow (an incoming message, a webhook, a form submission, or a manual click). |
| **Action** | A step that does something: send a message/email, generate a PDF, call AI, or read/write a table. |
| **Context** | The data flowing through the workflow, referenced with Handlebars: `{{whatsapp.body}}`, `{{paystack.amount}}`, `{{myRow.id}}`. |
| **Credentials** | Encrypted secrets (API keys, tokens) you create once and reuse across nodes. |
| **Tables** | A built-in mini-database for persistent data (rows/columns) that workflows can read and write. |
| **Execution** | One run of a workflow — tracked with status (running/success/failed) and its final output. |

## 2. Node catalog

### Triggers (start a workflow)

| Node | How it fires | Data it puts in context |
|---|---|---|
| **Manual Trigger** | You click "Run" | — |
| **Google Form** | A form is submitted (webhook) | form fields |
| **Stripe** | A Stripe event (webhook) | `{{stripe…}}` |
| **Paystack** | A payment event (webhook) | `{{paystack.event}}`, `{{paystack.reference}}`, `{{paystack.amount}}`, `{{paystack.customer.email}}` … |
| **WhatsApp** | Incoming WhatsApp message (Twilio webhook) | `{{whatsapp.body}}`, `{{whatsapp.from}}`, `{{whatsapp.fromPhone}}`, `{{whatsapp.profileName}}`, `{{whatsapp.mediaUrl}}` … |
| **Telegram** | Incoming Telegram message (bot webhook) | `{{telegram.text}}`, `{{telegram.chatId}}`, `{{telegram.firstName}}`, `{{telegram.username}}` … |
| **Slack** | Incoming Slack message (Events API) | `{{slack.text}}`, `{{slack.user}}`, `{{slack.channel}}` … |

Every trigger node shows a **webhook URL** in its dialog — you paste it into the platform's config (Twilio console, Telegram `setWebhook`, Slack Events API, Stripe/Paystack dashboards).

### Actions (do work)

| Node | What it does | Key config | Output variable |
|---|---|---|---|
| **HTTP Request** | Call any external API | URL, method, headers, body | response |
| **Gemini / OpenAI / Anthropic** | Generate text with AI | credential + prompt | generated text |
| **Send Email** | Send via Resend | Resend credential, from/to/subject/HTML | `{ sent, id }` |
| **Send WhatsApp** | Send via Twilio | Twilio credential (Auth Token), Account SID, from/to/body | `{ sent, sid, status }` |
| **Send Telegram** | Send via a bot | Telegram credential (bot token), chatId, text | `{ sent, ok, messageId }` |
| **Discord / Slack** | Post to a channel | webhook URL, content | `{ text }` |
| **Generate Receipt** | Build a PDF | title, recipient, amount, description, reference | `{ pdfBase64, filename }` |
| **Table** | Insert or find rows | table, operation, per-column values/filter | `{ id, …values }` or `{ rows: […] }` |

### Credentials available

`OpenAI`, `Anthropic`, `Gemini`, `Paystack`, `Resend`, `Twilio`, `Telegram` — created on the **Credentials** page (encrypted at rest).

## 3. The Tables feature

Tables are your **persistent data store** — like a lightweight Airtable built into Nodeline.

- **On the Tables page** you create a table and define typed columns (`text`, `number`, `date`, `boolean`), then add/edit/delete rows manually.
- **In a workflow**, the **Table node** has two operations:
  - **Insert row** — write a new row (each column's value is a Handlebars template, e.g. `{{paystack.amount}}`).
  - **Find rows** — look up rows matching a filter. Filters support operators: `equals`, `not equals`, `contains`, `greater than`, `less than` (type-aware for numbers/booleans). The node dialog also shows a **live preview** of the table's rows so you can see the data while wiring it up.

This gives you persistent ledgers, directories, and logs that are built **automatically by workflows**, not by hand.

## 4. CSV Import (fan-out)

On the **Import** page you can bulk-run a workflow from a CSV:

1. Pick a workflow.
2. Upload a CSV (headers become the row's keys).
3. Choose a **data key** (default `transaction`).
4. Run — Nodeline sends **one `workflow/execute.workflow` event per row**, so each row runs the workflow independently with `{{transaction.<column>}}` available.

This is how you replay a bank statement, backfill a contact list, or bulk-load historical data.

## 5. Use cases

**Real-estate / construction**

- `Paystack trigger → Table (insert transaction) → Generate Receipt → Send Email` — an automated payment ledger + receipting.
- `Google Form trigger → Table (insert lead) → AI (qualify) → Send Email`.

**Clothing vendor on WhatsApp**

- `WhatsApp trigger → AI (classify/score enquiry) → Table (log the lead) → Send WhatsApp (auto-reply)`.
- An incoming "Do you have this in size M?" immediately starts a "potential client evaluation" workflow — no human has to watch the line.

**General**

- Telegram/Slack support/leads: `Telegram/Slack trigger → AI → Table → reply`.
- Any webhook → AI → table → notification.

## 6. How it all ties together

The pattern is always the same three parts:

1. **Listen** — a trigger (WhatsApp/Telegram/Slack/Stripe/Paystack/form/CSV) captures an event.
2. **Think/store** — AI nodes interpret it; the Table node records or looks up data.
3. **Reply/act** — Send WhatsApp/Telegram/Email/Slack, or Generate Receipt.

Concrete example — a complete WhatsApp clothing-vendor bot:

```
WhatsApp trigger          (client: "Is the Ankara top in stock?")
   │  context.whatsapp = { body, fromPhone, profileName, … }
   ▼
AI (Gemini/OpenAI)        "Classify: product question, urgent, wants price"
   │  {{aiResult.text}}
   ▼
Table "Leads" (insert)     save name, phone, question, category, timestamp
   │  {{myLead.id}}
   ▼
Send WhatsApp             reply to {{whatsapp.fromPhone}} with a template
```

Swap the WhatsApp trigger for a Paystack trigger and the reply for Send Email + Generate Receipt, and it's the same shape for payments. The CSV Import just lets you run that same workflow in bulk over historical data.

## 7. What's next

The next planned feature is the **OCR node**: a node that takes an image (e.g. the WhatsApp `{{whatsapp.mediaUrl}}`, or an uploaded file) and extracts text via an OCR/vision API — so a photo of a receipt, ID, or handwritten note becomes structured text the rest of the workflow can use (feed it to AI, store it in a Table, etc.).
