import mongoose from "mongoose";

const caseSchema = new mongoose.Schema(
  {
    caseFileNumber: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    judge: {
      type: String,
      required: true,
      trim: true,
    },

    court: {
      type: String,
      required: true,
      trim: true,
    },

    caseDate: {
      type: Date,
      required: true,
    },

    nextDate: {
      type: Date,
    },

    deal: {
      type: Number,
      default: 0,
    },

    stageCase: {
      type: String,
      required: true,
      enum: [
        "Filing",
        "Under Investigation",
        "Pre-Trial",
        "Trial",
        "Judgement",
        "Closed",
        "Appeal",
      ],
      default: "Filing",
    },

    
    caseFiles: [
      {
        fileName: { type: String },
        filePath: { type: String },
        uploadedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"        
        },
        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

   legalResources: [
    {
        fileName: { type: String },
        filePath: { type: String },
        fileId: { type: String },       
        description: { type: String },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }
],

    
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",            
      required: true,
    },

    
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",            
    },

   
    assignedRole: {
      type: String,
      enum: ["intern", "associate", "student"],  
    },

    
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",            
      required: true,
    },

    status: {
      type: String,
      enum: ["Active", "Inactive", "Closed"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

const Case = mongoose.model("Case", caseSchema);
export default Case;