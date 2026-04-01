import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import UserProfileModel from "@/models/UserProfile";

type Params = {
  params: Promise<{ id: string }>;
};

export async function GET(_: Request, { params }: Params) {
  try {
    const { id } = await params;
    await dbConnect();

    const user = await UserProfileModel.findById(id).lean();
    if (!user) {
      return NextResponse.json({ error: "User plan not found." }, { status: 404 });
    }

    return NextResponse.json({
      ...user,
      _id: user._id.toString(),
      createdAt: user.createdAt?.toISOString(),
    });
  } catch (error) {
    console.error("Failed to fetch user plan", error);
    return NextResponse.json({ error: "Unable to fetch user plan." }, { status: 500 });
  }
}
