import { user } from "../models/user.model.js";
import { Project } from "../models/project.model.js";
import { projectMember } from "../models/projectmembers.model.js";
import  ApiResponse  from "../utils/apiresponse.js";
import { ApiError } from "../utils/api-error.js";
import  asynchandler  from "../utils/asynchandler.js";
import mongoose from "mongoose";
import { availableUserRole, UserRoleEnum } from "../utils/constants.js";

const getProjects = asynchandler(async (req, res) => {
    
  const projects = await projectMember.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(req.user._id),
      },
    },
    {
      $lookup: {
        from: "projects",
        localField: "projects",
        foreignField: "_id",
        as: "projects",
        pipeline: [
          {
            $lookup: {
              from: "projectmembers",
              localField: "_id",
              foreignField: "projects",
              as: "projectmembers",
            },
          },
          {
            $addFields: {
              members: {
                $size: "$projectmembers",
              },
            },
          },
        ],
      },
    },
    {
      $unwind: "$project",
    },
    {
      $project: {
        project: {
          _id: 1,
          name: 1,
          description: 1,
          members: 1,
          createdAt: 1,
          createdBy: 1,
        },
        role: 1,
        _id: 0,
      },
    },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, projects, "Projects fetched successfully"));

});

const getProjectById = asynchandler(async (req, res) => {
    const {projectId} = req.params;
    const project = await Project.findById(projectId);

    if(!project){
      throw new ApiError(404, "project not found");
    }

    return res
    .status(200)
    .json(new ApiResponse(200, project, "project fetched successfully"));
});

const getProjectMembers = asynchandler(async (req, res) => {
  const { projectId } = req.params;
  const project = await Project.findById(projectId);

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  const projectMembers = await projectMember.aggregate([
    {
      $match: {
        project: new mongoose.Types.ObjectId(projectId),
      },
    },

    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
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
        user: {
          $arrayElemAt: ["$user", 0],
        },
      },
    },
    {
      $project: {
        project: 1,
        user: 1,
        role: 1,
        createdAt: 1,
        updatedAt: 1,
        _id: 0,
      },
    },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, projectMembers, "Project members fetched"));
});

const addMemberToProject = asynchandler(async (req, res) => {
  const { email, role } = req.body;
  const { projectId } = req.params;

  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, "project does not exist");  

  const User = await user.findOne({ email });
  if (!User) {
    throw new ApiError(404, "user does not exist");
  }

  await projectMember.findOneAndUpdate(
    {
      user: User._id,
      project: projectId,
    },
    {
      $set: { role },
      $setOnInsert: {
        user: User._id,
        project: projectId,
      },
    },
    {
      new: true,
      upsert: true,
    }
  );

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "member added to project successfully"));
});

const createProject = asynchandler(async (req, res) => {
    const { name, description } = req.body;

    const project = await Project.create({
        name,
        description,
        createdBy:new mongoose.Types.ObjectId(req.user._id)
    })

    await projectMember.create({
        user: new mongoose.Types.ObjectId(req.user._id),
        project : new mongoose.Types.ObjectId(project._id),
        role: UserRoleEnum.ADMIN
    })

    return res 
    .status(201)
    .json(new ApiResponse(201, Project, "project created successfully"))
});

const deleteMember = asynchandler(async (req, res) => {
   const {projectId, userId} = req.params;
  //const {newRole} = req.body;

    if(!projectId || !userId ){
      throw new ApiError(400, "projectId and userId is missing or role does not exist");
    }

    const projectMembers = await projectMember.findOne(
      {
        project: new mongoose.Types.ObjectId(projectId),
        user: new mongoose.Types.ObjectId(userId)
      }
    )

     if(!projectMembers){
      throw new ApiError(400, "project member does not exist");
    }

    await projectMember.findByIdAndDelete(
      projectMembers._id,
    )

     return res
    .status(200)
    .json(new ApiResponse(200, projectMembers, "project member deleted successfully"))
});

const updateProject = asynchandler(async (req, res) => {
    const{name, description} = req.body;
    const {projectId}= req.params;

    await Project.findByIdAndUpdate(projectId, {
        name,
        description
    }, {new: true});

    if(!Project){
        throw new ApiError(404, "project not found")
    }

    return res 
    .status(200)
    .json(new ApiResponse(200, Project, "project updated successfully"))
});

const deleteProject = asynchandler(async (req, res) => {
   const {projectId} = req.params;

   const project = await Project.findByIdAndDelete(projectId);
  //  const projectMembers = new mongoose.Types.ObjectId(project._id)

   if(!project){
       throw new ApiError(404, "project not found")
   }
  //  if (!projectMembers){
  //   throw new ApiError(404, "project member not found")
  //  }
   return res
   .status(200)
   .json(new ApiResponse(200, project, "project and the associated membersdeleted successfully"))
});

const updateMemberRole = asynchandler(async (req, res) => {
    const {projectId, userId} = req.params;
    const {newRole} = req.body;

    if(!projectId || !userId || !availableUserRole.includes(newRole)){
      throw new ApiError(400, "projectId and userId is missing or role does not exist");
    }

    const projectMembers = await projectMember.findOne(
      {
        project: new mongoose.Types.ObjectId(projectId),
        user: new mongoose.Types.ObjectId(userId)
      }
    )

     if(!projectMembers){
      throw new ApiError(400, "project member does not exist");
    }

    await projectMember.findByIdAndUpdate(
      projectMembers._id,
      {
        role: newRole
      },
      {new: true}
    )

     return res
    .status(200)
    .json(new ApiResponse(200, projectMembers, "project member updated successfully"))
});


export {
    getProjects,
    getProjectById,
    getProjectMembers,
    addMemberToProject,
    createProject,
    deleteMember,
    updateProject,
    deleteProject,
    updateMemberRole
};