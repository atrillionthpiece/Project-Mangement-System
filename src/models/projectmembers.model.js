import mongoose, { Schema} from 'mongoose';
import {availableUserRole, UserRoleEnum} from "../utils/constants.js";
import { user } from "./user.model.js";
import { Project } from './project.model.js';

const projectmemberSchema = new mongoose.Schema(
    {
        user:{
            type: Schema.Types.ObjectId, // the value is an objectId 
            ref: "user", //which collection that id belongs to
            required: true,
            unique: true
        },
        project:{
            type: Schema.Types.ObjectId,
            ref: "Project",
            required: true
        },
        role: {
            type: String,
            enum: availableUserRole,
            default: UserRoleEnum.MEMBER,
        }
    }, {
        timestamps: true,
    }
)

export const projectMember = mongoose.model("projectMember", projectmemberSchema);