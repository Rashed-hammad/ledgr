import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    account: { type: mongoose.Schema.Types.ObjectId, ref: "Account", required: true },
    toAccount: { type: mongoose.Schema.Types.ObjectId, ref: "Account" },
    amount: { type: Number, required: true },
    type: { type: String, enum: ["income", "expense", "transfer"], required: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: function () {
        return this.type !== "transfer";
      },
    },
    date: { type: Date, required: true },
    isRecurring: { type: Boolean, default: false },
    notes: { type: String },
    source: { type: String, enum: ["manual", "photo"], default: "manual" },
    receiptImageUrl: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
