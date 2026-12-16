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

    const paystackData = {
      event: body.event,
      reference: body.data?.reference,
      status: body.data?.status,
      amount: body.data?.amount,
      currency: body.data?.currency,
      customer: body.data?.customer,
      paidAt: body.data?.paid_at,
      raw: body.data,
    };

    // Trigger an Inngest event for the Paystack event.
    await sendWorkflowExecution({
      workflowId,
      initialData: {
        paystack: paystackData,
      },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Paystack webhook error", error);
    return NextResponse.json(
      {
        success: false,
        error: "An error occurred while processing the Paystack event.",
      },
      { status: 500 },
    );
  }
}
