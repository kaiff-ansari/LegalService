import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        trim: true
    },

    price: {
        type: Number,
        required: true
    },

    
    discount: {
        type: Number,
        default: 0
    },

    
    finalPrice: {
        type: Number,
        default: 0
    },

    thumbnail: {
        type: String  // ImageKit URL
    },

    isPublished: {
        type: Boolean,
        default: false
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }

}, { timestamps: true });



export default mongoose.model("Course", courseSchema);