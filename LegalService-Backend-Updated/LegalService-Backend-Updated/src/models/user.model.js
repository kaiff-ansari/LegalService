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

    phone: {
      type: String,
      trim: true,
      required: function () {
        return ["intern", "associate", "student"].includes(this.role);
      }
    },

    address: {
      type: String,
      trim: true,
      required: function () {
        return ["intern", "associate", "student"].includes(this.role);
      }
    },

    guardianPhone: {
      type: String,
      trim: true
    },

    pincode: {
      type: String,
      trim: true,
      required: function () {
        return ["intern", "associate", "student"].includes(this.role);
      }
    },

    aadharImage: {
      fileName: String,
      contentType: String,
      data: Buffer
    },

    resetPasswordToken: {
      type: String
    },

    resetPasswordExpires: {
      type: Date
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