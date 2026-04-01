import { NextResponse } from "next/server";
import {
  calculateBmi,
  classifyBmi,
  generateAiWorkoutPlan,
} from "@/lib/ai-plan";
import { AiPlanRequest, UserGoal } from "@/types/fitness";

const VALID_GOALS = new Set(["weight_loss", "weight_gain", "muscle_build"]);
const VALID_WORKOUT_TYPES = new Set(["home", "gym"]);
const VALID_LEVELS = new Set(["beginner", "intermediate", "advanced"]);

function isPositiveNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export async function POST(req: Request) {
  try {
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is missing on the server." },
        { status: 500 },
      );
    }

    const body = (await req.json()) as AiPlanRequest;
    const daysPerWeek = Number(body.daysPerWeek);

    if (!body.name?.trim() || !body.email?.trim()) {
      return NextResponse.json({ error: "Name and email are required." }, { status: 400 });
    }

    if (!isPositiveNumber(body.height) || !isPositiveNumber(body.weight)) {
      return NextResponse.json({ error: "Height and weight must be valid numbers." }, { status: 400 });
    }

    if (!VALID_WORKOUT_TYPES.has(body.workoutType)) {
      return NextResponse.json({ error: "Workout type is invalid." }, { status: 400 });
    }

    if (!VALID_LEVELS.has(body.level)) {
      return NextResponse.json({ error: "Experience level is invalid." }, { status: 400 });
    }

    if (!Number.isInteger(daysPerWeek) || daysPerWeek < 3 || daysPerWeek > 6) {
      return NextResponse.json({ error: "Days per week must be between 3 and 6." }, { status: 400 });
    }

    const bmi = calculateBmi(body.height, body.weight);
    const bmiCategory = classifyBmi(bmi);

    if (!body.goal || !VALID_GOALS.has(body.goal)) {
      return NextResponse.json({ error: "Goal is required and must be valid." }, { status: 400 });
    }

    const resolvedGoal = body.goal as UserGoal;

    const plan = await generateAiWorkoutPlan({
      ...body,
      daysPerWeek,
      goal: resolvedGoal,
      bmi,
    });

    return NextResponse.json({
      plan,
      bmi,
      bmiCategory,
      goal: resolvedGoal,
    });
  } catch (error) {
    console.error("Failed to generate AI plan", error);
    return NextResponse.json(
      { error: "Unable to generate your AI workout plan right now." },
      { status: 500 },
    );
  }
}
