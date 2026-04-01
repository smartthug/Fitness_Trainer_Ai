import mongoose, { InferSchemaType, Model } from "mongoose";

const UserProfileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    height: { type: Number, required: true },
    weight: { type: Number, required: true },
    bmi: { type: Number, required: true },
    goal: {
      type: String,
      required: true,
      enum: ["weight_loss", "weight_gain", "muscle_build"],
    },
    workoutType: {
      type: String,
      required: true,
      enum: ["home", "gym"],
    },
    level: {
      type: String,
      required: true,
      enum: ["beginner", "intermediate", "advanced"],
    },
    daysPerWeek: { type: Number, required: true, min: 3, max: 6 },
    plan: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

export type UserProfileDocument = InferSchemaType<typeof UserProfileSchema>;

const UserProfileModel =
  (mongoose.models.UserProfile as Model<UserProfileDocument>) ||
  mongoose.model<UserProfileDocument>("UserProfile", UserProfileSchema);

export default UserProfileModel;
