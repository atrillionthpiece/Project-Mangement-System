import {Router} from "express";
import { validate } from "../middleware/validator.middleware.js";
import { availableUserRole, UserRoleEnum } from "../utils/constants.js";
import {
  verifyJWT,
  validateProjectPermission,
} from "../middleware/auth.middleware.js";
import { createNoteValidator } from "../validators/index.js";
import { createNotes, deleteNotes, getNotes, getNotesById, updateNotes } from "../controller/notes.contoller.js";

const router = Router();
router.use(verifyJWT);

router 
    .route("/:projectId")
    .get(validateProjectPermission(availableUserRole), getNotes)
    .post(validateProjectPermission([UserRoleEnum.ADMIN]),createNoteValidator(), validate, createNotes);

router 
    .route("/:projectId/n/:noteId")
    .get(validateProjectPermission(availableUserRole), getNotesById)
    .put(validateProjectPermission([UserRoleEnum.ADMIN]), createNoteValidator(), validate, updateNotes) //_id is not found
    .delete(validateProjectPermission([UserRoleEnum.ADMIN]), deleteNotes);

export default router;
