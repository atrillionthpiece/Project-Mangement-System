import { user } from "../models/user.model.js";
import {Project} from "../models/project.model.js";
import { Task } from "../models/tasks.model.js";
import  ApiResponse  from "../utils/apiresponse.js";
import { ApiError } from "../utils/api-error.js";
import  asynchandler  from "../utils/asynchandler.js";
import  mongoose  from "mongoose";
import { Subtask } from "../models/subTask.model.js";

const getTasks = asynchandler(async (req, res) => {
  const { projectId } = req.params;
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, "Project not found");
  }
  const tasks = await Task.find({
    project: new mongoose.Types.ObjectId(projectId),
  }).populate("assignedTo", "avatar username fullName");

  return res
    .status(201)
    .json(new ApiResponse(201, tasks, "Task fetched successfully"));
});

const createTask = asynchandler(async (req, res) => {
  const { title, description, assignedTo, status } = req.body;
  const { projectId } = req.params;
  const project = await Project.findById(projectId);
  const User = await user.findOne({ username: assignedTo }, { _id: 1 }).lean();

  if (!project) {
    throw new ApiError(404, "Project not found");
  }
  const files = req.files || [];

  const attachments = files.map((file) => {
    return {
      url: `${process.env.SERVER_URL}/images/${file.originalname}`,
      mimetype: file.mimetype,
      size: file.size,
    };
  });

  const task = await Task.create({
    title,
    description,
    project: new mongoose.Types.ObjectId(projectId),
    assignedTo: assignedTo
      ? new mongoose.Types.ObjectId(User._id)
      : undefined,
    status,
    assignedBy: new mongoose.Types.ObjectId(req.user._id),
    attachments,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, task, "Task created successfully"));
});

const updateTask = asynchandler(async (req, res) => {
    const {projectId, taskId} = req.params;
    const {title, description,assignedTo} = req.body;
    const project = await Project.findById(projectId);
    const task = await Task.findById(taskId);
    const User = await user.findOne({ username: assignedTo }, { _id: 1 }).lean();

    if(!task){
      throw new ApiError(404, "task not found")
    }
    if (!project){
      throw new ApiError(404, "project not found")
    }

    const tasks = await Task.findByIdAndUpdate(taskId, {
        title,
        description,
        assignedTo: assignedTo
      ? new mongoose.Types.ObjectId(User._id)
      : undefined,
      assignedBy: new mongoose.Types.ObjectId(req.user._id),
    }, {new: true});

    return res 
        .status(200)
        .json(new ApiResponse(200, tasks, "task updated successfully"))
});

const getTaskById = asynchandler(async (req, res) => {
  const { taskId } = req.params;

  const task = await Task.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(taskId)
      }
    },
    {
      $lookup: {
        from: "users",
        localField: "assignedTo",
        foreignField: "._id",
        as: "assignedTo",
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
    {
      $lookup: {
        from: "subtasks",
        localField: "._id",
        foreignField: "task",
        as: "subtasks",
        pipeline: [
          {
            $lookup: {
              from: "users",
              localField: "createdBy",
              foreignField: "._id",
              as: "createdBy",
              pipeline: [
                {
                  $project: {
                    _id: 1,
                    username: 1,
                    fullName: 1,
                    avatar: 1,
                  },
                },
              ],
            },
          },
          {
            $addFields: {
              createdBy: {
                $arrayElemAt: ["$createdBy", 0],
              },
            },
          },
        ],
      },
    },
    {
      $addFields: {
        assignedTo: {
          $arrayElemAt: ["$assignedTo", 0],
        },
      },
    },
  ]);

  if (!task || task.length === 0) {
    throw new ApiError(404, "Task not found");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, task[0], "Task fetched successfully"));
});

const deleteTask = asynchandler(async (req, res) => {
    const {taskId} = req.params;

    const tasks = await Task.findById(taskId);

    if (!tasks) {
      throw new ApiError(404, "task not found");
    }

    const Delete = await Task.findByIdAndDelete(taskId);

   return res
      .status(200)
      .json(new ApiResponse(200, Delete, "task deleted successfully"))

});
const createSubTask = asynchandler(async (req, res) => {
    const {projectId, taskId} = req.params;
    const {title, isCompleted} = req.body;
   

    const tasks = await Task.findById(taskId);

    if(!tasks){
      throw new ApiError(404, "task not found");
    }

    const subTask = await Subtask.create({
      title,
      task: new mongoose.Types.ObjectId(taskId),
      isCompleted,
      createdBy: new mongoose.Types.ObjectId(req.user._id)
    })

    return res
      .status(201)
      .json(new ApiResponse(201, subTask, "subtask is created successfully"))
});
const deletesubTask = asynchandler(async (req, res) => {
    const {subTaskId} = req.params;
    const subtask = await Subtask.findById(subTaskId);

    if (!subtask){
      throw new ApiError(404, "subtask is not found")
    }

    const subdelete = await Subtask.findByIdAndDelete(subTaskId)

    return res
      .status(200)
      .json(new ApiResponse(200, subdelete, "subtask deleted successfully"))
});
const updateSubTask = asynchandler(async (req, res) => {
    const {subTaskId} = req.params;
    const {title,iscompleted} = req.body;
    const Tasks = await Subtask.findById(subTaskId);

    if(!Tasks){
      throw new ApiError(404, "task not found")
    }

    const tasks = await Task.findByIdAndUpdate(subTaskId, {
        title,
        iscompleted : iscompleted
    }, {new: true});

    return res 
      .status(200)
      .json(new ApiResponse(200, tasks, "task updated successfully"))
});

export {
    getTasks,
    updateTask,
    getTaskById,
    createTask,
    deleteTask,
    createSubTask,
    deletesubTask,
    updateSubTask,  
}