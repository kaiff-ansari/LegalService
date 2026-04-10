import mongoose from "mongoose";

const serviceRequestSchema = new mongoose.Schema(
    {
        
        client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        
        serviceType: {
            type: String,
            required: true,
            enum: [
                "Civil Cases",
                "Criminal Cases",
                "Drafting",
                "Property Cases",
                "Family Cases",
                "Corporate Cases"
            ]
        },

      
        description: {
            type: String,
            required: true,
            trim: true
        },

    
        preferredDate: {
            type: Date,
            required: true
        },

       
        status: {
            type: String,
            enum: ["Pending", "Accepted", "Rejected"],
            default: "Pending"
        },

        
        adminNote: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

const ServiceRequest = mongoose.model("ServiceRequest", serviceRequestSchema);
export default ServiceRequest;