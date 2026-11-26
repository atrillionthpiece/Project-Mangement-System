import { Router } from "express";
import {
   getProjects,
    getProjectById,
    getProjectMembers,
    addMemberToProject,
    createProject,
    deleteMember,
    updateProject,
    deleteProject,
    updateMemberRole
} from "../controller/project.controller.js";
import { validate } from "../middleware/validator.middleware.js";
import {
  createProjectValidator,
  addMembertoProjectValidator
} from "../validators/index.js";
import {
  verifyJWT,
  validateProjectPermission,
} from "../middleware/auth.middleware.js";
import { availableUserRole, UserRoleEnum } from "../utils/constants.js";

const router = Router();
router.use(verifyJWT);

router
  .route("/")
  .get(getProjects)
  .post(createProjectValidator(), validate, createProject);

router
  .route("/:projectId")
  .get(validateProjectPermission(availableUserRole),getProjectById)
  .put(
    validateProjectPermission([UserRoleEnum.ADMIN]),
    createProjectValidator(),
    validate,
    updateProject,
  )
  .delete(validateProjectPermission([UserRoleEnum.ADMIN]), deleteProject);

router
  .route("/:projectId/members")
  .get(getProjectMembers)
  .post(
    validateProjectPermission([UserRoleEnum.ADMIN]),
    addMembertoProjectValidator(),
    validate,
    addMemberToProject,
  );

router
  .route("/:projectId/members/:userId")
  .put(validateProjectPermission([UserRoleEnum.ADMIN]), updateMemberRole)
  .delete(validateProjectPermission([UserRoleEnum.ADMIN]), deleteMember);

export default router;
