const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export interface User {
  id: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  role: 'SUPERADMIN' | 'CLIENT';
  isVerified: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PlatformStats {
  totalUsers: number;
  totalClients: number;
  totalSuperadmins: number;
  verifiedUsers: number;
  activeUsers: number;
  deactivatedUsers: number;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  mobileNumber: string;
  password: string;
}

export interface LoginPasswordPayload {
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  mobileNumber?: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface CreateUserPayload {
  fullName: string;
  email: string;
  mobileNumber: string;
  password: string;
  role?: 'SUPERADMIN' | 'CLIENT';
  isVerified?: boolean;
}

export interface UpdateUserPayload {
  fullName?: string;
  email?: string;
  mobileNumber?: string;
  password?: string;
  role?: 'SUPERADMIN' | 'CLIENT';
  isVerified?: boolean;
  isActive?: boolean;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  try {
    const response = await fetch(url, init);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const message =
        (Array.isArray(data?.message) ? data.message.join(', ') : data?.message) ||
        `Request failed with status ${response.status}`;
      throw new Error(message);
    }

    return data as T;
  } catch (err: any) {
    if (err instanceof TypeError && err.message.toLowerCase().includes('failed to fetch')) {
      throw new Error('Unable to connect to backend server. Please verify the API server is active on http://localhost:3001.');
    }
    throw err;
  }
}

export async function registerUser(payload: RegisterPayload): Promise<{ message: string; email: string }> {
  return requestJson<{ message: string; email: string }>(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
}

export async function loginWithPassword(payload: LoginPasswordPayload): Promise<AuthResponse> {
  return requestJson<AuthResponse>(`${API_BASE_URL}/auth/login-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
}

export async function sendOtp(email: string): Promise<{ message: string }> {
  return requestJson<{ message: string }>(`${API_BASE_URL}/auth/send-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });
}

export async function verifyOtp(email: string, otp: string): Promise<AuthResponse> {
  return requestJson<AuthResponse>(`${API_BASE_URL}/auth/verify-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, otp }),
  });
}

export async function forgotPassword(payload: ForgotPasswordPayload): Promise<{ message: string }> {
  return requestJson<{ message: string }>(`${API_BASE_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
}

export async function resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }> {
  return requestJson<{ message: string }>(`${API_BASE_URL}/auth/reset-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
}

export async function getCurrentUser(token: string): Promise<User> {
  return requestJson<User>(`${API_BASE_URL}/auth/me`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getProfile(token: string): Promise<User> {
  return requestJson<User>(`${API_BASE_URL}/users/profile`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function updateProfile(token: string, payload: UpdateProfilePayload): Promise<User> {
  return requestJson<User>(`${API_BASE_URL}/users/profile`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function getAllUsers(token: string): Promise<User[]> {
  return requestJson<User[]>(`${API_BASE_URL}/users`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getPlatformStats(token: string): Promise<PlatformStats> {
  return requestJson<PlatformStats>(`${API_BASE_URL}/users/stats`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function createUser(token: string, payload: CreateUserPayload): Promise<User> {
  return requestJson<User>(`${API_BASE_URL}/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function updateUser(
  token: string,
  id: string,
  payload: UpdateUserPayload,
): Promise<User> {
  return requestJson<User>(`${API_BASE_URL}/users/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function toggleUserStatus(token: string, id: string): Promise<{ id: string; isActive: boolean }> {
  return requestJson<{ id: string; isActive: boolean }>(`${API_BASE_URL}/users/${id}/toggle-status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function deleteUser(token: string, id: string): Promise<{ message: string; id: string }> {
  return requestJson<{ message: string; id: string }>(`${API_BASE_URL}/users/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
}
