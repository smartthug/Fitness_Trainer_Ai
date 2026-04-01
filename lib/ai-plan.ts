import OpenAI from "openai";
import { AiPlanRequest, UserGoal } from "@/types/fitness";

function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is missing on the server.");
  }

  return new OpenAI({
    apiKey,
    baseURL: "https://api.groq.com/openai/v1",
  });
}

export function calculateBmi(height: number, weight: number) {
  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);
  return Number(bmi.toFixed(1));
}

export function classifyBmi(bmi: number): "underweight" | "normal" | "overweight" {
  if (bmi < 18.5) return "underweight";
  if (bmi <= 24.9) return "normal";
  return "overweight";
}

export function suggestGoalByBmi(
  bmiCategory: "underweight" | "normal" | "overweight",
): UserGoal {
  if (bmiCategory === "underweight") return "weight_gain";
  if (bmiCategory === "overweight") return "weight_loss";
  return "muscle_build";
}

export async function generateAiWorkoutPlan(input: AiPlanRequest & { bmi: number; goal: UserGoal }) {
  const groq = getGroqClient();
  const prompt = `Create a personalized 30-day workout plan.

User details:
- Height: ${input.height} cm
- Weight: ${input.weight} kg
- BMI: ${input.bmi}
- Goal: ${input.goal}
- Workout type: ${input.workoutType}
- Experience: ${input.level}
- Days per week: ${input.daysPerWeek}

Requirements:
- Weekly workout split
- Exercises based on home or gym
- Sets and reps
- Add cardio for weight loss
- Add strength training for weight gain

Also include:
- Diet tips
- Recovery tips
- Motivation advice

Output format rules (very important):
- Keep total length under 450 words.
- Use this exact structure with short headings:
## 30-Day Workout Plan
## Weekly Split
## Exercises (Day-wise)
## Diet Tips
## Recovery Tips
## Motivation
- Under each heading, use concise bullet points only.
- No markdown bold, no tables, no long paragraphs, no repeated disclaimers.`;

  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    temperature: 0.7,
    messages: [
      {
        role: "system",
        content:
          "You are a certified fitness coach. Give safe, practical guidance with compact structure and short bullet points suitable for UI cards and PDF output.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return completion.choices[0]?.message?.content?.trim() ?? "No plan generated.";
}
