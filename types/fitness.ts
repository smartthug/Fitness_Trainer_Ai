export type FitnessLevel = "Beginner" | "Intermediate" | "Advanced";
export type GoalType = "Bulk" | "Cut";
export type WorkoutPreference = "Home" | "Gym";

export type FormValues = {
  name: string;
  email: string;
  fitnessLevel: FitnessLevel;
  goal: GoalType;
  workoutPreference: WorkoutPreference;
  daysPerWeek: 3 | 4 | 5 | 6;
  height?: string;
  weight?: string;
  injuries?: string;
};

export type WorkoutExercise = {
  name: string;
  sets: string;
  reps: string;
  notes?: string;
};

export type WorkoutDay = {
  day: string;
  focus: string;
  exercises: WorkoutExercise[];
};

export type GeneratedPlan = {
  planType: string;
  weeklyPlan: WorkoutDay[];
  tips: string[];
};

export type PlanSubmission = FormValues & {
  _id: string;
  createdAt: string;
  generatedPlan: GeneratedPlan;
};

export type UserGoal = "weight_loss" | "weight_gain" | "muscle_build";
export type UserWorkoutType = "home" | "gym";
export type UserLevel = "beginner" | "intermediate" | "advanced";

export type AiPlanRequest = {
  name: string;
  email: string;
  height: number;
  weight: number;
  goal?: UserGoal;
  workoutType: UserWorkoutType;
  level: UserLevel;
  daysPerWeek: number;
};

export type AiPlanResponse = {
  plan: string;
  bmi: number;
  bmiCategory: "underweight" | "normal" | "overweight";
  goal: UserGoal;
};

export type SavedUser = {
  _id: string;
  name: string;
  email: string;
  height: number;
  weight: number;
  bmi: number;
  goal: UserGoal;
  workoutType: UserWorkoutType;
  level: UserLevel;
  daysPerWeek: number;
  plan: string;
  createdAt: string;
};

export type GeneratedSessionPlan = {
  name: string;
  email: string;
  height: number;
  weight: number;
  bmi: number;
  goal: UserGoal;
  workoutType: UserWorkoutType;
  level: UserLevel;
  daysPerWeek: number;
  plan: string;
};
