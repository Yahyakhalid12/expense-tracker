import mongoose, { Schema, Document } from 'mongoose';

export interface IExpense extends Document {
  amount: number;
  category: mongoose.Types.ObjectId;
  subcategory: string;
  description: string;
  date: Date;
  user: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema: Schema = new Schema({
  amount: { 
    type: Number, 
    required: true,
    min: 0
  },
  category: { 
    type: Schema.Types.ObjectId, 
    ref: 'Category',
    required: true 
  },
  subcategory: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String, 
    required: true,
    trim: true
  },
  date: { 
    type: Date, 
    required: true,
    default: Date.now
  },
  user: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  }
}, {
  timestamps: true
});

// Index for better query performance
ExpenseSchema.index({ user: 1, date: -1 });
ExpenseSchema.index({ user: 1, category: 1 });

export default mongoose.model<IExpense>('Expense', ExpenseSchema); 