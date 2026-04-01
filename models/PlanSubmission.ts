import mongoose, { InferSchemaType, Model } from "mongoose";

const PlanSubmissionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    fitnessLevel: { type: String, required: true },
    goal: { type: String, required: true },
    workoutPreference: { type: String, required: true },
    daysPerWeek: { type: Number, required: true },
    height: { type: String },
    weight: { type: String },
    injuries: { type: String },
    generatedPlan: {
      planType: { type: String, required: true },
      weeklyPlan: [
        {
          day: String,
          focus: String,
          exercises: [
            {
              name: String,
              sets: String,
              reps: String,
              notes: String,
            },
          ],
        },
      ],
      tips: [String],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

export type PlanSubmissionDocument = InferSchemaType<typeof PlanSubmissionSchema>;

const PlanSubmissionModel =
  (mongoose.models.PlanSubmission as Model<PlanSubmissionDocument>) ||
  mongoose.model<PlanSubmissionDocument>("PlanSubmission", PlanSubmissionSchema);

export default PlanSubmissionModel;
