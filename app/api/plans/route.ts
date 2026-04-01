import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import PlanSubmissionModel from "@/models/PlanSubmission";
import { FormValues } from "@/types/fitness";
import { generateWorkoutPlan } from "@/lib/workout-generator";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as FormValues;

    if (!body.name || !body.email) {
      return NextResponse.json({ error: "Name and email are required." }, { status: 400 });
    }

    await dbConnect();
    const generatedPlan = generateWorkoutPlan(body);

    const doc = await PlanSubmissionModel.create({
      ...body,
      generatedPlan,
    });

    return NextResponse.json(
      {
        id: doc._id.toString(),
        generatedPlan,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to create plan", error);
    return NextResponse.json(
      { error: "Unable to generate your plan right now." },
      { status: 500 },
    );
  }
}
