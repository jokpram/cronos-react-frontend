import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
    id: string;
    email: string;
    name: string;
    roles: string[];
    phone?: string;
    balance?: number;
    bio?: string;
    profilePicture?: string;
    followersCount?: number;
    followingCount?: number;
}

interface AuthState {
    user: User | null;
    token: string | null;
    setAuth: (user: User, token: string) => void;
    updateUser: (user: User) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            setAuth: (user, token) => set({ user, token }),
            updateUser: (user) => set({ user }),
            logout: () => set({ user: null, token: null }),
        }),
        {
            name: 'cronos-auth',
        }
    )
);
