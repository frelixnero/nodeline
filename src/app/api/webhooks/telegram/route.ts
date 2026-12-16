import { type NextRequest, NextResponse } from "next/server";
import { sendWorkflowExecution } from "@/inngest/utils";

export async function POST(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const workflowId = url.searchParams.get("workflowId");

    if (!workflowId) {
      return NextResponse.json(
        { success: false, error: "Missing required parameter: workflowId" },
        { status: 400 },
      );
    }

    const body = await request.json();
    const message = body?.message;

    // Ignore non-message updates (edited_message, callback_query, etc.).
    if (!message) {
      return NextResponse.json({ success: true });
    }

    const telegramData = {
      chatId: message.chat?.id ?? null,
      text: message.text ?? null,
      firstName: message.from?.first_name ?? null,
      lastName: message.from?.last_name ?? null,
      username: message.from?.username ?? null,
      fromId: message.from?.id ?? null,
      messageId: message.message_id ?? null,
      date: message.date ?? null,
    };

    await sendWorkflowExecution({
      workflowId,
      initialData: { telegram: telegramData },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Telegram webhook error", error);
    return NextResponse.json(
      {
        success: false,
        error: "An error occurred while processing the Telegram update.",
      },
      { status: 500 },
    );
  }
}
