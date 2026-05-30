import mongoose, { Schema, Document } from "mongoose";

interface ICategoryBudget {
  category: string;
  limit: number;
}

export interface IBudget extends Document {
  userId: mongoose.Types.ObjectId;
  monthlyBudget: number;
  categoryBudget: ICategoryBudget[];
  notifyByEmail: boolean;
}

const CategoryBudgetSchema: Schema = new Schema({
  category: { type: String, required: true },
  limit: { type: Number, required: true }
});

const BudgetSchema: Schema = new Schema({
  userId: { type: mongoose.Types.ObjectId, ref: "User", required: true, unique: true },
  monthlyBudget: { type: Number, default: 0 },
  categoryBudget: { type: [CategoryBudgetSchema], default: [] },
  notifyByEmail: { type: Boolean, default: false }
});

export default mongoose.model<IBudget>("Budget", BudgetSchema);
