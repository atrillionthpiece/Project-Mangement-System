import {body} from "express-validator";
import {availableUserRole} from "../utils/constants.js";

const userRegistrationVlidator=  () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("email is required")
            .isEmail()
            .withMessage("email is invalid"),
        body("username")
            .trim()
            .notEmpty()
            .withMessage("username is required")
            .isLowercase()
            .withMessage("username should be in lowercase")
            .isLength({min : 2})
            .withMessage("atleast 2 char is required"),
        body("password")
            .trim()
            .notEmpty()
            .withMessage("password is required"),
        body("fullname")
            .optional()
            .trim()
    ]
}

const userLoginValidator = () => {
  return [
    body("email").optional().isEmail().withMessage("Email is invalid"),
    body("password").notEmpty().withMessage("Password is required"),
  ];
};

const userChangeCurrentPasswordValidator = () => {
    return [
        body("oldPassword").notEmpty().withMessage("Old password is required"),
        body("newPassword").notEmpty().withMessage("New password is required")
    ]
}

const forgotPasswordValidator = () => {
    return [
        body("email").notEmpty().withMessage("Email is required").isEmail().withMessage("Email is invalid")
    ]
}

const resetPasswordValidator = () => {
    return [
        body("newPassword").notEmpty().withMessage("New password is required")
    ]
}

const createProjectValidator = ()  => {
    return [
        body("name").notEmpty().withMessage("project name is required"),
        body("description").optional()
    ];
};

const addMembertoProjectValidator = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("email is required")
            .isEmail()
            .withMessage("email format is invalid"),
        body("role")
            .notEmpty()
            .withMessage("role is required")
            .isIn(availableUserRole)
            .withMessage("invalid role"),
    ]
}

const createTaskValidator = () => {
    return[
        body("title").notEmpty().withMessage("title is required"),
        body("description").optional(),
        body("assignedTo").notEmpty().withMessage("assignee is required"),
    ]
}

const createSubTaskValidator = () => {
    return[
        body("title").notEmpty().withMessage("title is required"),
        body("iscompleted").optional(),
    ]
}

const createNoteValidator = () => {
    return[
        body("content").notEmpty().withMessage("content is required")
    ]
}
 
export  {
       userRegistrationVlidator, 
       userLoginValidator,
       userChangeCurrentPasswordValidator,
       forgotPasswordValidator,
       resetPasswordValidator, 
       createProjectValidator,
       addMembertoProjectValidator,
       createTaskValidator,
       createSubTaskValidator,
       createNoteValidator
    };
