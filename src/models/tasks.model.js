import {mongoose,Schema} from 'mongoose';
import {availableTaskStatuses, TaskstatusEnum} from "../utils/constants.js";

const taskSchema = new mongoose.Schema({
   title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    status: {
      type: String,
      enum: availableTaskStatuses,
      default: TaskstatusEnum.TODO,
    },
    attachments: {
      type: [
        {
          url: String,
          mimetype: String,
          size: Number,
        },
      ],
      default: [],
    },
},{
    timestamps: true,
})

export const Task = mongoose.model("Task", taskSchema);