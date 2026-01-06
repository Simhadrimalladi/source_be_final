import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    gender: { type: String, required: true },
    dob: { type: Date, required: true },
    state: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },

    // you can use either URL (uploaded file) OR base64 (from client)
    profileImageUrl: { type: String },
    profileImageBase64: { type: String }
  },
  { timestamps: true }
);

export const Employee = mongoose.model('Employee', employeeSchema);
