import mongoose from "mongoose";

const logSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    username: {
      type: String, 
    },
    role: {
      type: String,
    },
    action: {
      type: String,
      required: true,
      
    },
    description: {
      type: String, 
    },
    ip: {
      type: String,
    },
    status: {
      type: String,
      enum: ["Success", "Failed", "Warning"],
      default: "Success",
    },
  },
  {
    timestamps: true, 
  }
);

export default mongoose.model("Log", logSchema);