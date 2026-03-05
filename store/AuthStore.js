// create auth store using zustand
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

const useAuthStore = create(
  devtools(
    persist(
      (set, get) => ({
        // core state
        user: null,
        token: null,
        isLoading: false,
        error: null,
        isAuthenticated: false,

        // setters (keep them small to avoid creating new objects unnecessarily)
        setUser: (user) => set(() => ({ user })),
        setToken: (token) => set(() => ({ token })),
        setIsLoading: (isLoading) => set(() => ({ isLoading })),
        setError: (error) => set(() => ({ error })),
        setAuth: (user, token) => {
          // persist cookie so server-side middleware can read it
          if (typeof document !== 'undefined') {
            document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; samesite=Lax`
          }
          // configure axios instance for subsequent requests
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
          set(() => ({ user, token, isAuthenticated: true }))
        },

        // actions
        login: async (username, password) => {
          set(() => ({ isLoading: true, error: null }));
          try {
            const { data } = await api.post('/auth/login', { username, password });

            // update store (persist middleware will save token)
            set(() => ({ user: data.user, token: data.token, isLoading: false, isAuthenticated: true }));

            // set the cookie so server side helpers can read it
            if (typeof document !== 'undefined') {
              document.cookie = `token=${data.token}; path=/; max-age=${7 * 24 * 60 * 60}; samesite=Lax`;
            }

            // update axios header for subsequent requests
            api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;

            return data;
          } catch (error) {
            const errorMessage = error.response?.data?.error || error.message || 'Login failed';
            set(() => ({ error: errorMessage, isLoading: false }));
            throw new Error(errorMessage);
          }
        },

        logout: () => {
            // clear persisted token via persist middleware
            set(() => ({ user: null, token: null, isAuthenticated: false }));
            delete api.defaults.headers.common['Authorization'];
            // remove cookie so middleware stops treating user as authenticated
            if (typeof document !== 'undefined') {
              document.cookie = 'token=; path=/; max-age=0'
            }
        },

        fetchUserFromToken: async () => {
          const token = get().token;
          if (!token) return null;

          set(() => ({ isLoading: true, error: null }));
          try {
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            const { data: user } = await api.get('/auth/user');

            if (user) {
              set(() => ({ user, isLoading: false, isAuthenticated: true }));
              return user;
            }

            throw new Error('Invalid token');
          } catch (error) {
            const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch user';
            // clear token on failure
            set(() => ({ error: errorMessage, isLoading: false, user: null, token: null, isAuthenticated: false }));
            delete api.defaults.headers.common['Authorization'];
            return null;
          }
        },

        initialize: async () => {
          // prefer reading token from the store (rehydrated by persist middleware)
          const token = get().token;
          if (!token) return;

          // set axios header and fetch user
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          await get().fetchUserFromToken();
        },
      }),
      {
        name: 'auth-storage',
        // only persist token to minimize stored data and rehydration cost
        partialize: (state) => ({ token: state.token }),
      }
    )
  )
);

// Helper selectors to encourage component-level selection and fewer re-renders
export const selectUser = (state) => state.user;
export const selectToken = (state) => state.token;
export const selectIsAuthenticated = (state) => state.isAuthenticated;

export default useAuthStore;