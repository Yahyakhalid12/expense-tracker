import mongoose, { Schema, Document } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  color: string;
  icon: string;
  user?: mongoose.Types.ObjectId;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema: Schema = new Schema({
  name: { 
    type: String, 
    required: true,
    trim: true
  },
  color: { 
    type: String, 
    required: true,
    default: '#3B82F6'
  },
  icon: { 
    type: String, 
    required: true,
    default: '💰'
  },
  user: { 
    type: Schema.Types.ObjectId, 
    ref: 'User',
    required: false // null for default categories
  },
  isDefault: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for better query performance
CategorySchema.index({ user: 1 });
CategorySchema.index({ isDefault: 1 });

export default mongoose.model<ICategory>('Category', CategorySchema); 