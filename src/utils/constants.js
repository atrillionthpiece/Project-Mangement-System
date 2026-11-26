export const UserRoleEnum =  {
ADMIN : "ADMIN",
PROJECT_ADMIN: "project_admin",
MEMBER: "member"
}

export const availableUserRole = Object.values(UserRoleEnum);

export const TaskstatusEnum = {
    TODO: "todo",
    IN_PROGRESS: "in_progress",
    DONE: "done"
};

export const availableTaskStatuses = Object.values(TaskstatusEnum);