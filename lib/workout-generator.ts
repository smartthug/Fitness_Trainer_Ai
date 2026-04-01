import {
  FormValues,
  GeneratedPlan,
  WorkoutDay,
  WorkoutExercise,
} from "@/types/fitness";

const HOME_LIBRARY = {
  chest: ["Push-ups", "Incline Push-ups", "Diamond Push-ups"],
  back: ["Superman Hold", "Reverse Snow Angels", "Towel Rows"],
  legs: ["Bodyweight Squats", "Walking Lunges", "Glute Bridges"],
  shoulders: ["Pike Push-ups", "Arm Circles", "Wall Walks"],
  arms: ["Chair Dips", "Close-Grip Push-ups", "Bicep Towel Curls"],
  core: ["Plank", "Dead Bug", "Bicycle Crunches"],
  cardio: ["Jump Rope", "Burpees", "Mountain Climbers"],
  stretch: ["Hamstring Stretch", "Hip Flexor Stretch", "Child's Pose"],
};

const GYM_LIBRARY = {
  chest: ["Barbell Bench Press", "Incline Dumbbell Press", "Cable Fly"],
  back: ["Lat Pulldown", "Barbell Row", "Seated Cable Row"],
  legs: ["Barbell Squat", "Leg Press", "Romanian Deadlift"],
  shoulders: ["Overhead Press", "Lateral Raise", "Rear Delt Fly"],
  arms: ["Barbell Curl", "Triceps Pushdown", "Hammer Curl"],
  core: ["Cable Crunch", "Hanging Knee Raises", "Plank"],
  cardio: ["Treadmill Intervals", "Rowing Machine", "Bike Sprints"],
  stretch: ["Foam Rolling", "Hip Mobility Flow", "Thoracic Rotations"],
};

function selectLibrary(preference: FormValues["workoutPreference"]) {
  return preference === "Home" ? HOME_LIBRARY : GYM_LIBRARY;
}

function toExercises(names: string[], sets: string, reps: string): WorkoutExercise[] {
  return names.map((name) => ({ name, sets, reps }));
}

function beginnerPlan(values: FormValues): WorkoutDay[] {
  const lib = selectLibrary(values.workoutPreference);
  const reps = "10-15";
  const sets = "2-3";

  return [
    { day: "Day 1", focus: "Cardio", exercises: toExercises(lib.cardio, sets, reps) },
    { day: "Day 2", focus: "Push", exercises: toExercises(lib.chest, sets, reps) },
    { day: "Day 3", focus: "Pull", exercises: toExercises(lib.back, sets, reps) },
    { day: "Day 4", focus: "Legs", exercises: toExercises(lib.legs, sets, reps) },
    { day: "Day 5", focus: "Shoulders", exercises: toExercises(lib.shoulders, sets, reps) },
    { day: "Day 6", focus: "Stretch", exercises: toExercises(lib.stretch, sets, reps) },
  ].slice(0, values.daysPerWeek);
}

function intermediatePlan(values: FormValues): WorkoutDay[] {
  const lib = selectLibrary(values.workoutPreference);
  const reps = "8-12";
  const sets = "3-4";

  return [
    { day: "Day 1", focus: "Chest", exercises: toExercises(lib.chest, sets, reps) },
    { day: "Day 2", focus: "Back", exercises: toExercises(lib.back, sets, reps) },
    { day: "Day 3", focus: "Legs", exercises: toExercises(lib.legs, sets, reps) },
    { day: "Day 4", focus: "Shoulders", exercises: toExercises(lib.shoulders, sets, reps) },
    { day: "Day 5", focus: "Arms", exercises: toExercises(lib.arms, sets, reps) },
    { day: "Day 6", focus: "Core", exercises: toExercises(lib.core, sets, reps) },
  ].slice(0, values.daysPerWeek);
}

function advancedPlan(values: FormValues): WorkoutDay[] {
  const lib = selectLibrary(values.workoutPreference);
  const isBulk = values.goal === "Bulk";

  const sets = isBulk ? "4-5" : "3-4";
  const reps = isBulk ? "4-8" : "12-20";
  const cardioBonus = !isBulk;

  const base = [
    { day: "Day 1", focus: "Chest + Triceps", exercises: toExercises([...lib.chest, ...lib.arms.slice(0, 1)], sets, reps) },
    { day: "Day 2", focus: "Back + Biceps", exercises: toExercises([...lib.back, ...lib.arms.slice(1)], sets, reps) },
    { day: "Day 3", focus: "Legs", exercises: toExercises(lib.legs, sets, reps) },
    { day: "Day 4", focus: "Shoulders", exercises: toExercises(lib.shoulders, sets, reps) },
    { day: "Day 5", focus: "Core + Conditioning", exercises: toExercises([...lib.core, ...(cardioBonus ? lib.cardio.slice(0, 2) : [])], sets, reps) },
    { day: "Day 6", focus: "Athletic Circuit", exercises: toExercises([...lib.cardio, ...lib.stretch.slice(0, 1)], sets, reps) },
  ];

  return base.slice(0, values.daysPerWeek);
}

export function generateWorkoutPlan(values: FormValues): GeneratedPlan {
  let weeklyPlan: WorkoutDay[];

  if (values.fitnessLevel === "Beginner") {
    weeklyPlan = beginnerPlan(values);
  } else if (values.fitnessLevel === "Intermediate") {
    weeklyPlan = intermediatePlan(values);
  } else {
    weeklyPlan = advancedPlan(values);
  }

  return {
    planType: `${values.fitnessLevel} ${values.goal} Plan`,
    weeklyPlan,
    tips: ["Drink water", "Sleep 7-8 hours", "Stay consistent"],
  };
}
