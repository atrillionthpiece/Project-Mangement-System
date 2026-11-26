import { user } from "../models/user.model.js";
import {Project} from "../models/project.model.js";
import  ApiResponse  from "../utils/apiresponse.js";
import { ApiError } from "../utils/api-error.js";
import  asynchandler  from "../utils/asynchandler.js";
import  mongoose  from "mongoose";
import {ProjectNote} from "../models/note.model.js"

const getNotes = asynchandler(async (req, res) => {
    const {projectId} = req.params;
    const project = await Project.findById(projectId);
    
    if (!project){
        throw new ApiError(404, "project not found");
    }

    const notes = await ProjectNote.find({
        project: new mongoose.Types.ObjectId(projectId)
    }).populate("createdBy", "content");

    return res
        .status(200)
        .json(new ApiResponse(201, notes, "notes fetched successfully"));
});

const getNotesById = asynchandler(async (req, res) => {
    const {projectId, noteId} = req.params;
    //more work to do   
    const notes = await ProjectNote.aggregate([
        {
            $match: {_id : new  mongoose.Types.ObjectId(projectId)}
        },
        {
         $lookup: {
             from: "users",
            localField: "createdBy",
            foreignField: "_id",
            as: "createdBy",
            pipeline: [
             {
              _id: 1,
             username: 1,
             fullName: 1,
             avatar: 1,
             },
            ],
            },
        },
    ]);

 if (!notes || notes.length === 0) {
    throw new ApiError(404, "notes not found");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, notes[0], "notes fetched successfully"));
});

const createNotes = asynchandler(async (req, res) => {
    const {projectId} = req.params;
    const {content} = req.body;
    const project = await Project.findById(projectId);

    if (!project){
        throw new ApiError(404, "project not found");
    }

    const notes = await ProjectNote.create(
        {
            project: new mongoose.Types.ObjectId(projectId),
            createdBy: new mongoose.Types.ObjectId(req.user._id),
            content
        }
    );

    return res
        .status(200)
        .json(new ApiResponse(201, notes, "notes created successfully"));
});

const updateNotes = asynchandler(async (req, res) => {
    const {projectId, noteId} = req.params;
    const {content} = req.body;
    const project = await Project.findById(projectId);
    const projectnote = await ProjectNote.findById(noteId);


    if(!project){
        throw new ApiError(404, "project not found");
    }

    if(!projectnote){
        throw new ApiError(404, "projectnote not found");
    }

    const notes = await ProjectNote.findByIdAndUpdate(noteId,{
        content
    },{new: true});

    return res
        .status(200)
        .json(new ApiResponse(201, notes, "notes updated successfully"))
});

const deleteNotes = asynchandler(async (req, res) => {
    const {projectId, noteId} = req.params;
    const project = await Project.findById(projectId);
    const notes = await ProjectNote.findById(noteId);

    if (!project && !notes){
        throw new ApiError(404, "project or notes is not found")
    }

    const projectnote = await ProjectNote.findByIdAndDelete(noteId);

    return res
        .status(200)
        .json(new ApiResponse(200, ProjectNote, "projectnote is deleted succeessfully"));
});

export {
    getNotes,
    getNotesById,
    createNotes,
    updateNotes,
    deleteNotes
}