import mongoose from "mongoose";


const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      minlength: 6
    },

    role: {
      type: String,
      enum: [
        "admin",
        "techadmin",
        "client",
        "intern",
        "student",
        "associate"
      ],
      default: "client"
    }
  },
  {
    timestamps: true
  }
);








export default mongoose.model("User", userSchema);