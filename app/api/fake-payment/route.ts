import { NextResponse } from "next/server";

type FakePaymentBody = {
  plan?: string;
  price?: number;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as FakePaymentBody;

    if (!body.plan || typeof body.plan !== "string") {
      return NextResponse.json({ error: "Plan is required." }, { status: 400 });
    }

    if (typeof body.price !== "number" || body.price <= 0) {
      return NextResponse.json({ error: "Price must be a valid number." }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      transactionId: `demo_${Date.now()}`,
    });
  } catch (error) {
    console.error("Fake payment failed", error);
    return NextResponse.json({ error: "Unable to process payment." }, { status: 500 });
  }
}
