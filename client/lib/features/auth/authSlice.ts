import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiClient } from '@/lib/apiClient';
import { tokenManager } from '@/lib/tokenManager';

export type UserRole = 'patient' | 'doctor' | 'admin';
export type Gender = 'male' | 'female' | 'other' | 'undisclosed';
export type IdentificationType =
  | 'national_id'
  | 'driver_license'
  | 'passport'
  | 'other';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  role: UserRole;
  dateOfBirth: string | null; // ISO string
  address: string | null;
  privacyConsent: boolean;
  gender: Gender | null;
  occupation: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  hmoProvider: string | null;
  hmoNumber: string | null;
  allergies: string[] | null;
  familyMedicalHistory: string[] | null;
  pastMedicalHistory: string[] | null;
  identificationType: IdentificationType | null;
  identificationNumber: string | null;
  identificationDocumentUrl: string | null;
  primaryPhysicianId: string | null;
  specialization: string | null;
  licenseNumber: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

type AuthTokens = {
  accessToken: string;
  tokenType?: string;
};

interface AuthResponse extends AuthTokens {
  user: AuthUser;
}

interface RefreshResponse extends AuthTokens {
  user?: Partial<AuthUser>;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: tokenManager.get(),
  status: 'idle',
  error: null,
};

/**
 * Register – calls NestJS `/auth/register`, which should:
 * - set httpOnly access/refresh cookies
 * - return the user in the body
 */
export const registerUser = createAsyncThunk<
  AuthResponse,
  {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
    role?: UserRole;
    dateOfBirth?: string;
    address?: string;
    privacyConsent?: boolean;
    gender?: Gender;
    occupation?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    hmoProvider?: string;
    hmoNumber?: string;
    allergies?: string[];
    familyMedicalHistory?: string[];
    pastMedicalHistory?: string[];
    identificationType?: IdentificationType;
    identificationNumber?: string;
    identificationDocumentUrl?: string;
    primaryPhysicianId?: string;
    specialization?: string;
    licenseNumber?: string;
  },
  { rejectValue: string }
>('auth/registerUser', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.post<AuthResponse>(
      '/auth/register',
      payload,
    );
    tokenManager.set(data.accessToken);
    return data;
  } catch (error) {
    const message =
      (error as { response?: { data?: { message?: string } } }).response?.data
        ?.message ?? 'Registration failed';
    return rejectWithValue(message);
  }
});

/**
 * Login – calls NestJS `/auth/login`.
 * NestJS should set the cookies and return the user.
 */
export const loginUser = createAsyncThunk<
  AuthResponse,
  { email: string; password: string },
  { rejectValue: string }
>('auth/loginUser', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.post<AuthResponse>(
      '/auth/login',
      credentials,
    );
    tokenManager.set(data.accessToken);
    return data;
  } catch (error) {
    const message =
      (error as { response?: { data?: { message?: string } } }).response?.data
        ?.message ?? 'Login failed';
    return rejectWithValue(message);
  }
});

/**
 * Fetch the currently authenticated user using cookies.
 * Typical NestJS endpoint: `GET /auth/me` (adjust path if needed).
 */
export const fetchCurrentUser = createAsyncThunk<
  AuthUser,
  void,
  { rejectValue: string }
>('auth/fetchCurrentUser', async (_, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.get<AuthUser>('/users/me');
    return data;
  } catch (error) {
    const status = (error as { response?: { status?: number } }).response
      ?.status;
    if (status === 401) {
      return rejectWithValue('Unauthenticated');
    }
    const message =
      (error as { response?: { data?: { message?: string } } }).response?.data
        ?.message ?? 'Could not fetch user';
    return rejectWithValue(message);
  }
});

/**
 * Refresh the session using the refresh-token cookie.
 * Recommended NestJS endpoint: `POST /auth/refresh` which:
 * - validates the refresh token
 * - issues a new access token cookie
 * - (optionally) rotates the refresh token cookie
 *
 * After a successful refresh, we fetch `/auth/me` again to hydrate `user`.
 */
export const refreshSession = createAsyncThunk<
  AuthUser,
  void,
  { rejectValue: string }
>('auth/refreshSession', async (_, { rejectWithValue }) => {
  try {
    // Step 1: ask backend to rotate / renew tokens based on refresh cookie
    const { data } = await apiClient.post<RefreshResponse>('/auth/refresh');
    tokenManager.set(data.accessToken);

    // Step 2: fetch current user with the new access token
    const { data: user } = await apiClient.get<AuthUser>('/users/me');
    return user;
  } catch (error) {
    const message =
      (error as { response?: { data?: { message?: string } } }).response?.data
        ?.message ?? 'Session refresh failed';
    return rejectWithValue(message);
  }
});

/**
 * Logout – calls NestJS `/auth/logout` so the server clears cookies.
 */
export const logoutUser = createAsyncThunk<
  void,
  void,
  { rejectValue: string }
>('auth/logoutUser', async (_, { rejectWithValue }) => {
  try {
    await apiClient.post('/auth/logout');
    tokenManager.clear();
  } catch (error) {
    tokenManager.clear();
    const message =
      (error as { response?: { data?: { message?: string } } }).response?.data
        ?.message ?? 'Logout failed';
    return rejectWithValue(message);
  }
});

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /**
     * Local-only reset (does NOT call the API).
     * Prefer `logoutUser` when you need to clear cookies on the server.
     */
    resetAuthState(state) {
      state.user = null;
      state.accessToken = null;
      state.status = 'idle';
      state.error = null;
      tokenManager.clear();
    },
  },
  extraReducers: (builder) => {
    // register
    builder
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.accessToken = action.payload.accessToken;
        state.user = action.payload.user;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Registration failed';
      });

    // login
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.accessToken = action.payload.accessToken;
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Login failed';
      });

    // fetch current user
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.status = 'failed';
        // If unauthenticated, just keep user null and don't show a scary error
        if (action.payload === 'Unauthenticated') {
          state.user = null;
          state.accessToken = null;
          state.error = null;
          state.status = 'idle';
        } else {
          state.error = action.payload ?? 'Could not fetch user';
        }
      });

    // refresh session
    builder
      .addCase(refreshSession.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(refreshSession.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.accessToken = tokenManager.get();
        state.user = action.payload;
      })
      .addCase(refreshSession.rejected, (state, action) => {
        // Refresh failed – treat as logged out
        state.user = null;
        state.accessToken = null;
        state.status = 'idle';
        state.error = action.payload ?? null;
      });

    // logout
    builder
      .addCase(logoutUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.status = 'idle';
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        // Even if the API call fails, consider the user logged out locally
        state.user = null;
        state.accessToken = null;
        state.status = 'idle';
        state.error = action.payload ?? null;
      });
  },
});

export const { resetAuthState } = authSlice.actions;
export default authSlice.reducer;