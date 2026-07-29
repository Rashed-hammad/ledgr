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
        "omte",
        "crypto",
      ],
      required: true,
    },
    balance: { type: Number, required: true, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.model("Account", accountSchema);
