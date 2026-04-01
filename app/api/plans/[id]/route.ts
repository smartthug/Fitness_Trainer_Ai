import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import PlanSubmissionModel from "@/models/PlanSubmission";

type Params = {
  params: Promise<{ id: string }>;
};

export async function GET(_: Request, { params }: Params) {
  try {
    const { id } = await params;
    await dbConnect();

    const doc = await PlanSubmissionModel.findById(id).lean();

    if (!doc) {
      return NextResponse.json({ error: "Plan not found." }, { status: 404 });
    }

    return NextResponse.json({
      ...doc,
      _id: doc._id.toString(),
      createdAt: doc.createdAt?.toISOString(),
    });
  } catch (error) {
    console.error("Failed to fetch plan", error);
    return NextResponse.json({ error: "Unable to load plan." }, { status: 500 });
  }
}
