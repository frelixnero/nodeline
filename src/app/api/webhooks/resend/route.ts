import { createHmac, timingSafeEqual } from "node:crypto";
import { createId } from "@paralleldrive/cuid2";
import { NextResponse } from "next/server";
import { inngest } from "@/inngest/client";
import prisma from "@/lib/db";

/**
 * Resend signs webhooks using Svix. The signature is an HMAC-SHA256 over
 * `${svix-id}.${svix-timestamp}.${rawBody}` keyed by the signing secret (with
 * the `whsec_` prefix stripped). We verify against the raw request body.
 */
const verifySignature = (
  rawBody: string,
  headers: Headers,
  secret: string,
): boolean => {
  const id = headers.get("svix-id");
  const timestamp = headers.get("svix-timestamp");
  const signature = headers.get("svix-signature");

  if (!id || !timestamp || !signature) {
    return false;
  }

  const secretBytes = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const signedContent = `${id}.${timestamp}.${rawBody}`;
  const expected = createHmac("sha256", secretBytes)
    .update(signedContent)
    .digest();

  // Multiple signatures may be present (secret rotation); accept any match.
  for (const candidate of signature.split(" ")) {
    const [, sigB64] = candidate.split(",");
    if (!sigB64) {
      continue;
    }

    let received: Buffer;
    try {
      received = Buffer.from(sigB64, "base64");
    } catch {
      continue;
    }

    if (
      expected.length === received.length &&
      timingSafeEqual(expected, received)
    ) {
      return true;
    }
  }

  return false;
};

/**
 * Extracts a lead row id from a Reply-To address of the form
 * `reply+<leadRowId>@reply.ositaogene.com`.
 */
const extractLeadRowId = (address: string): string | null => {
  const clean = address.trim().toLowerCase();
  const local = clean.split("@")[0] ?? "";
  const parts = local.split("+");

  if (parts.length >= 2) {
    const maybe = parts.slice(1).join("+");
    if (maybe) {
      return maybe;
    }
  }

  return null;
};

type ReceivedEmailData = {
  email_id?: string;
  from?: string;
  to?: string | string[];
  subject?: string;
  message_id?: string;
  received_for?: string | string[];
};

export async function POST(request: Request) {
  const rawBody = await request.text();
  const secret = process.env.RESEND_WEBHOOK_SECRET;

  if (!secret || !verifySignature(rawBody, request.headers, secret)) {
    return new NextResponse("Invalid signature", { status: 400 });
  }

  let payload: { type?: string; data?: ReceivedEmailData };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return new NextResponse("Invalid JSON", { status: 400 });
  }

  // Only handle inbound email events.
  if (payload.type !== "email.received") {
    return NextResponse.json({ ok: true });
  }

  const data = payload.data ?? {};
  const emailId = data.email_id;

  if (!emailId) {
    return NextResponse.json({ ok: true });
  }

  // Webhooks carry metadata only; fetch the body/headers via the Receiving API.
  let text = "";
  let html = "";
  let headers: Record<string, string> = {};

  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    try {
      const res = await fetch(
        `https://api.resend.com/emails/receiving/${emailId}`,
        { headers: { Authorization: `Bearer ${apiKey}` } },
      );

      if (res.ok) {
        const body = (await res.json()) as {
          text?: string;
          html?: string;
          headers?: Record<string, string>;
        };
        text = body.text ?? "";
        html = body.html ?? "";
        headers = body.headers ?? {};
      } else if (res.status !== 404) {
        return new NextResponse("Failed to fetch email", { status: 500 });
      }
    } catch {
      return new NextResponse("Failed to fetch email", { status: 500 });
    }
  }

  // Match the reply to a lead via the plus-addressed Reply-To.
  const to = Array.isArray(data.to) ? data.to : [data.to];
  const receivedFor = Array.isArray(data.received_for) ? data.received_for : [];
  const recipients = [...to, ...receivedFor].filter(
    (value): value is string => typeof value === "string" && value.length > 0,
  );

  let userId: string | null = null;
  let lead: Record<string, unknown> | null = null;
  let leadRowId: string | null = null;

  for (const address of recipients) {
    const rowId = extractLeadRowId(address);
    if (!rowId) {
      continue;
    }

    const row = await prisma.row.findUnique({
      where: { id: rowId },
      include: { table: { select: { userId: true } } },
    });

    if (row) {
      userId = row.table.userId;
      lead = (row.data ?? {}) as Record<string, unknown>;
      leadRowId = row.id;
      break;
    }
  }

  if (!userId) {
    // Unmatched reply (e.g. someone emailed a bare address). Log and ack so
    // Resend stops retrying; there's no owner to route it to.
    console.warn(
      `[resend-webhook] Unmatched inbound email ${emailId} from ${data.from}`,
    );
    return NextResponse.json({ ok: true, matched: false });
  }

  await inngest.send({
    name: "email/reply.received",
    data: {
      userId,
      reply: {
        emailId,
        from: data.from ?? "",
        to,
        subject: data.subject ?? "",
        text,
        html,
        messageId: data.message_id ?? null,
        inReplyTo: headers["in-reply-to"] ?? headers["In-Reply-To"] ?? null,
        headers,
      },
      lead,
      leadRowId,
    },
    id: createId(),
  });

  return NextResponse.json({ ok: true, matched: true });
}
