import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IBudget extends Document {
  _id: string;
  userId: string;
  monthlyBudget: number;
  currency: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  categories: {
    categoryId: mongoose.Types.ObjectId;
    allocatedAmount: number;
    spentAmount: number;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const budgetSchema = new Schema<IBudget>(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      ref: 'User'
    },
    monthlyBudget: {
      type: Number,
      required: [true, 'Monthly budget is required'],
      min: [0, 'Budget cannot be negative']
    },
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'INR', 'PKR']
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: {
      type: Date
    },
    isActive: {
      type: Boolean,
      default: true
    },
    categories: [{
      categoryId: {
        type: Schema.Types.ObjectId,
        ref: 'Category'
      },
      allocatedAmount: {
        type: Number,
        default: 0,
        min: 0
      },
      spentAmount: {
        type: Number,
        default: 0,
        min: 0
      }
    }]
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Index for efficient queries
budgetSchema.index({ userId: 1, isActive: 1 });
budgetSchema.index({ startDate: 1, endDate: 1 });

const Budget: Model<IBudget> = mongoose.model<IBudget>('Budget', budgetSchema);
export default Budget;
