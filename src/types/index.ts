export interface User {
    id: string;
    name: string;
    email: string;
    role: "admin" | "developer" | "viewer";
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateUserInput {
    name: string;
    email: string;
    role?: "admin" | "developer" | "viewer";
}

export interface UpdateUserInput {
    name?: string;
    email?: string;
    role?: "admin" | "developer" | "viewer";
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface HealthStatus {
    status: "ok" | "degraded" | "down";
    environment: string;
    database: "connected" | "disconnected";
    timestamp: string;
    uptime: number;
}