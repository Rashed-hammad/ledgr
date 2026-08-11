import mongoose from "mongoose";

const monthlySummarySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true },
    summaryText: { type: String, required: true },
  },
  { timestamps: true }
);

monthlySummarySchema.index({ user: 1, month: 1, year: 1 }, { unique: true });

export default mongoose.model("MonthlySummary", monthlySummarySchema);
