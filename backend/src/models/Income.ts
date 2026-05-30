import mongoose, { Schema, Document } from "mongoose";

export interface IIncome extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  amount: number;
  category: string;
  date: Date;
  notes?: string;
}

const IncomeSchema: Schema = new Schema({
  userId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { type: String, required: true },
  date: { type: Date, required: true },
  notes: { type: String, default: "" }
});

export default mongoose.model<IIncome>("Income", IncomeSchema);
