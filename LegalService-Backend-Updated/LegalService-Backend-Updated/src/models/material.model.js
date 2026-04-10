import mongoose from "mongoose";

const materialSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },

    
    type: {
        type: String,
        required: true,
        enum: ["PDF", "Lecture"]
    },

    
    fileUrl: {
        type: String
    },

    
    fileId: {
        type: String
    },

  
    lectureUrl: {
        type: String
    },

    subjectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Subject",
        required: true
    },

    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
        required: true
    },

    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }

}, { timestamps: true });

export default mongoose.model("Material", materialSchema);