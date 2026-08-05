import mongoose from "mongoose";

const accountSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: [
        "cash",
        "credit",
        "savings",
        "other",
        "whish",
        "neo",
        "omt",
        "crypto",
      ],
      required: true,
    },
    startingBalance: { type: Number, required: true, default: 0 },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model("Account", accountSchema);
