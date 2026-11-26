import {Router} from "express";
import { validate } from "../middleware/validator.middleware.js";
import { availableUserRole, UserRoleEnum } from "../utils/constants.js";
import {
  verifyJWT,
  validateProjectPermission,
} from "../middleware/auth.middleware.js";
import { createSubTask, createTask, deletesubTask, deleteTask, getTaskById, getTasks, updateSubTask, updateTask } from "../controller/task.controller.js";
import { createSubTaskValidator, createTaskValidator } from "../validators/index.js";

const router = Router();
router.use(verifyJWT);

router
    .route("/:projectId")
    .get(validateProjectPermission(availableUserRole), getTasks)
    .post(validateProjectPermission([UserRoleEnum.ADMIN]), createTaskValidator(),validate, createTask);

router
    .route("/:projectId/t/:taskId")
    .get(validateProjectPermission(availableUserRole), getTaskById) //error _id is not defined in aggregate
    .put(validateProjectPermission([UserRoleEnum.ADMIN,UserRoleEnum.PROJECT_ADMIN]),createTaskValidator(),validate, updateTask)
    .delete(validateProjectPermission([UserRoleEnum.ADMIN, UserRoleEnum.PROJECT_ADMIN]), deleteTask);

router
    .route("/:projectId/t/:taskId/subtasks")
    .post(validateProjectPermission([UserRoleEnum.ADMIN, UserRoleEnum.PROJECT_ADMIN]),createSubTaskValidator(), validate, createSubTask);

router 
    .route("/:projectId/st/:subTaskId")
    .put(validateProjectPermission(availableUserRole),createSubTaskValidator(), validate,updateSubTask) //iscompleted not updating
    .delete(validateProjectPermission([UserRoleEnum.ADMIN, UserRoleEnum.PROJECT_ADMIN]),deletesubTask);

export default router;