import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { encrypt, decrypt } from '@/utils/encryption';

interface UserInfo {
    username: string;
    avatar?: string;
    [key: string]: any;
}

interface AuthState {
    token: string | null;
    refreshToken: string | null;
    userInfo: UserInfo | null;
    login: (token: string, refreshToken: string, userInfo: UserInfo) => void;
    logout: () => void;
    setToken: (token: string) => void;
    setUserInfo: (userInfo: UserInfo) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            token: null,
            refreshToken: null,
            userInfo: null,
            login: (token, refreshToken, userInfo) =>
                set({ token, refreshToken, userInfo }),
            logout: () => set({ token: null, refreshToken: null, userInfo: null }),
            setToken: (token) => set({ token }),
            setUserInfo: (userInfo) => set({ userInfo }),
        }),
        {
            name: 'auth-storage', // unique name
            storage: {
                getItem: (name) => {
                    const str = localStorage.getItem(name);
                    if (!str) return null;
                    try {
                        const decrypted = decrypt(str);
                        return JSON.parse(decrypted);
                    } catch (e) {
                        console.warn('Failed to decrypt storage, clearing...', e);
                        localStorage.removeItem(name);
                        return null;
                    }
                },
                setItem: (name, value) => {
                    const encrypted = encrypt(JSON.stringify(value));
                    localStorage.setItem(name, encrypted);
                },
                removeItem: (name) => localStorage.removeItem(name),
            },
        }
    )
);
