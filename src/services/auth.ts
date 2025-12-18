import request from '@/utils/request';
import axios from 'axios';

// Login API
export async function login(data: any) {
    return request.post('/auth/login', data);
}

// Refresh Token API
// Using plain axios to avoid circular dependency with request.ts interceptors
export async function refreshToken(refreshToken: string) {
    return axios.post('/api/auth/refresh', { refreshToken });
}

// Send Verification Code (Mock)
export async function sendVerifyCode(phone: string) {
    // Mock request
    return request.post('/auth/send-code', { phone });
}

// Reset Password
export async function resetPassword(data: any) {
    return request.post('/auth/reset-password', data);
}
