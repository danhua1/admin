// Common API Response Structure
export interface ApiResponse<T = any> {
    code: number;
    data: T;
    message: string;
    success: boolean;
}

// Common User Info Structure
export interface UserInfo {
    id: string;
    username: string;
    avatar?: string;
    email?: string;
    phone?: string;
    roles?: string[];
}
