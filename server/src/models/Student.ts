import mongoose, { Document, Schema } from 'mongoose';

export interface IStudent extends Document {
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  address: string;
  courseEnrolled: string;
  password: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const StudentSchema: Schema = new Schema(
  {
    // All fields stored double-encrypted (Level1 from frontend + Level2 from backend)
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    dob: { type: String, required: true },
    gender: { type: String, required: true },
    address: { type: String, required: true },
    courseEnrolled: { type: String, required: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IStudent>('Student', StudentSchema);
