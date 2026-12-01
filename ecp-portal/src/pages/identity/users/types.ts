export interface Group {
    name: string;
    description?: string;
    group_id: string;
}

export interface DropdownOptions {
    label: string;
    value: string;
}

export interface PrimaryProject {
    id: string;
    name: string;
}

export interface CreateUserPayload {
    user_name: string;
    description: string;
    email: string;
    password: string;
    confirm_password: string;
    primary_project_id: string;
    group_ids: string[];
    enabled: boolean;
    lock_password: boolean;
}
export interface EditUserPayload {
    user_name: string;
    description: string;
    email: string;
    lock_password: boolean;
}

export interface EditUserArgs {
    payload: EditUserPayload;
    user_id: string;
}

export interface UserFormData {
    user_name: string;
    email: string;
    password: string;
    confirm_password: string;
    primary_project_id: string;
    description: string;
    group_id: string;
    enabled: boolean;
    lock_password: boolean;
}

export interface ChangePasswordFormData {
    password: string;
    confirm_password: string;
}

export interface ChangePasswordPayload {
    password: string;
    confirm_password: string;
}

export interface ChangePasswordArg {
    payload: ChangePasswordPayload;
    user_id: string;
}
