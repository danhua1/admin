import axios, { AxiosRequestConfig, AxiosError } from 'axios';
import { useAuthStore } from '@/stores/useAuthStore';
import { history } from 'umi';
import { message } from 'antd';

// HTTP status code mapping
const codeMessage: Record<number, string> = {
    200: '服务器成功返回请求的数据。',
    201: '新建或修改数据成功。',
    202: '一个请求已经进入后台排队（异步任务）。',
    204: '删除数据成功。',
    400: '发出的请求有错误，服务器没有进行新建或修改数据的操作。',
    401: '用户没有权限（令牌、用户名、密码错误）。',
    403: '用户得到授权，但是访问是被禁止的。',
    404: '发出的请求针对的是不存在的记录，服务器没有进行操作。',
    406: '请求的格式不可得。',
    410: '请求的资源被永久删除，且不会再得到的。',
    422: '当创建一个对象时，发生一个验证错误。',
    500: '服务器发生错误，请检查服务器。',
    502: '网关错误。',
    503: '服务不可用，服务器暂时过载或维护。',
    504: '网关超时。',
};

// Create axios instance
const request = axios.create({
    baseURL: '/api', // Adjust base URL as needed
    timeout: 10000,
});

// Request interceptor
request.interceptors.request.use(
    (config) => {
        const { token } = useAuthStore.getState();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Flag to prevent multiple refresh requests
let isRefreshing = false;
// Queue for failed requests
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });

    failedQueue = [];
};

// Response interceptor
request.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
        const { response } = error;

        // Handle 401 Unauthorized (Token Refresh Logic)
        if (response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise(function (resolve, reject) {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        if (originalRequest.headers) {
                            originalRequest.headers.Authorization = `Bearer ${token}`;
                        }
                        return request(originalRequest);
                    })
                    .catch((err) => {
                        return Promise.reject(err);
                    });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const { refreshToken, login, logout } = useAuthStore.getState();

            if (!refreshToken) {
                logout();
                history.push('/login');
                return Promise.reject(error);
            }

            try {
                console.log('Attempting to refresh token...');
                // Use a separate axios instance or direct call to avoid interceptor loops
                // Assuming the refresh endpoint is /auth/refresh and expects { refreshToken }
                const refreshResponse = await axios.post('/api/auth/refresh', { refreshToken });
                const { token: newToken } = refreshResponse.data;

                if (!newToken) {
                    throw new Error('Refresh failed: No token returned');
                }

                useAuthStore.setState({ token: newToken });

                if (originalRequest.headers) {
                    originalRequest.headers.Authorization = `Bearer ${newToken}`;
                }

                processQueue(null, newToken);
                return request(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError, null);
                logout();
                history.push('/login');
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        // Handle other errors
        if (response && response.status) {
            const errorText = codeMessage[response.status] || response.statusText;
            const { status } = response;

            // Avoid duplicate messages for 401 as it might be handled by refresh logic or redirection
            if (status !== 401) {
                message.error(`请求错误 ${status}:  - ${errorText}`);
            }
        } else if (!response) {
            message.error('网络异常，无法连接服务器');
        }

        return Promise.reject(error);
    }
);

export default request;
