import { type NextRequest, NextResponse } from "next/server";
import { sendWorkflowExecution } from "@/inngest/utils";

export async function POST(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const workflowId = url.searchParams.get("workflowId");

    const body = await request.json();

    // Slack Events API URL verification handshake.
    if (body?.type === "url_verification") {
      return NextResponse.json({ challenge: body.challenge });
    }

    if (!workflowId) {
      return NextResponse.json(
        { success: false, error: "Missing required parameter: workflowId" },
        { status: 400 },
      );
    }

    if (body?.type === "event_callback" && body?.event) {
      const event = body.event;

      // Skip bot messages to avoid echo loops.
      if (event.subtype === "bot_message" || event.bot_id) {
        return NextResponse.json({ ok: true });
      }

      const slackData = {
        text: event.text ?? null,
        user: event.user ?? null,
        channel: event.channel ?? null,
        ts: event.ts ?? null,
        subtype: event.subtype ?? null,
        team: body.team_id ?? null,
      };

      await sendWorkflowExecution({
        workflowId,
        initialData: { slack: slackData },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Slack webhook error", error);
    return NextResponse.json(
      {
        success: false,
        error: "An error occurred while processing the Slack event.",
      },
      { status: 500 },
    );
  }
}
