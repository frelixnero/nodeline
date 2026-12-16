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

    // Twilio delivers incoming WhatsApp messages as
    // application/x-www-form-urlencoded.
    const formData = await request.formData();
    const rawFrom = formData.get("From")?.toString() ?? "";

    const whatsappData = {
      from: rawFrom,
      fromPhone: rawFrom.replace(/^whatsapp:/, ""),
      to: formData.get("To")?.toString() ?? null,
      body: formData.get("Body")?.toString() ?? null,
      messageSid: formData.get("MessageSid")?.toString() ?? null,
      profileName: formData.get("ProfileName")?.toString() ?? null,
      mediaUrl: formData.get("MediaUrl0")?.toString() ?? null,
      timestamp: new Date().toISOString(),
    };

    await sendWorkflowExecution({
      workflowId,
      initialData: { whatsapp: whatsappData },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("WhatsApp webhook error", error);
    return NextResponse.json(
      {
        success: false,
        error: "An error occurred while processing the WhatsApp message.",
      },
      { status: 500 },
    );
  }
}
