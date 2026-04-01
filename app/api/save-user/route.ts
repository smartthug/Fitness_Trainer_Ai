import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import UserProfileModel from "@/models/UserProfile";
import { SavedUser } from "@/types/fitness";

type SaveBody = Omit<SavedUser, "_id" | "createdAt">;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as SaveBody;

    if (!body.name?.trim() || !body.email?.trim() || !body.plan?.trim()) {
      return NextResponse.json(
        { error: "Name, email, and generated plan are required." },
        { status: 400 },
      );
    }

    if (!Number.isFinite(body.height) || !Number.isFinite(body.weight) || !Number.isFinite(body.bmi)) {
      return NextResponse.json(
        { error: "Height, weight, and BMI must be valid numbers." },
        { status: 400 },
      );
    }

    await dbConnect();
    const saved = await UserProfileModel.create(body);

    return NextResponse.json(
      {
        id: saved._id.toString(),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save user plan", error);
    return NextResponse.json(
      { error: "Unable to save user plan right now." },
      { status: 500 },
    );
  }
}
