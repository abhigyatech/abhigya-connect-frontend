"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  registerUser,
  loginWithPassword,
  sendOtp,
  verifyOtp,
  forgotPassword,
  resetPassword,
  getCurrentUser,
  getProfile,
  updateProfile,
  getAllUsers,
  getPlatformStats,
  createUser,
  updateUser,
  toggleUserStatus,
  deleteUser,
  RegisterPayload,
  LoginPasswordPayload,
  ForgotPasswordPayload,
  ResetPasswordPayload,
  UpdateProfilePayload,
  CreateUserPayload,
  UpdateUserPayload,
} from "@/lib/api";

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (payload: RegisterPayload) => registerUser(payload),
  });
}

export function useLoginPasswordMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LoginPasswordPayload) => loginWithPassword(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "me", data.accessToken], data.user);
    },
  });
}

export function useSendOtpMutation() {
  return useMutation({
    mutationFn: (email: string) => sendOtp(email),
  });
}

export function useVerifyOtpMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ email, otp }: { email: string; otp: string }) =>
      verifyOtp(email, otp),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "me", data.accessToken], data.user);
    },
  });
}

export function useForgotPasswordMutation() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) => forgotPassword(payload),
  });
}

export function useResetPasswordMutation() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => resetPassword(payload),
  });
}

export function useCurrentUserQuery(token: string | null) {
  return useQuery({
    queryKey: ["auth", "me", token],
    queryFn: () => getCurrentUser(token!),
    enabled: !!token,
    staleTime: 1000 * 60 * 5,
  });
}

export function useProfileQuery(token: string | null) {
  return useQuery({
    queryKey: ["users", "profile", token],
    queryFn: () => getProfile(token!),
    enabled: !!token,
    staleTime: 1000 * 60 * 5,
  });
}

export function useUpdateProfileMutation(token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateProfile(token!, payload),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["users", "profile", token], updatedUser);
      queryClient.setQueryData(["auth", "me", token], updatedUser);
    },
  });
}

export function useAllUsersQuery(token: string | null) {
  return useQuery({
    queryKey: ["users", "all", token],
    queryFn: () => getAllUsers(token!),
    enabled: !!token,
    staleTime: 1000 * 60 * 2,
  });
}

export function usePlatformStatsQuery(token: string | null) {
  return useQuery({
    queryKey: ["users", "stats", token],
    queryFn: () => getPlatformStats(token!),
    enabled: !!token,
    staleTime: 1000 * 60 * 2,
  });
}

export function useCreateUserMutation(token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateUserPayload) => createUser(token!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users", "all"] });
      queryClient.invalidateQueries({ queryKey: ["users", "stats"] });
    },
  });
}

export function useUpdateUserMutation(token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload }) =>
      updateUser(token!, id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users", "all"] });
      queryClient.invalidateQueries({ queryKey: ["users", "stats"] });
    },
  });
}

export function useToggleUserStatusMutation(token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => toggleUserStatus(token!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users", "all"] });
      queryClient.invalidateQueries({ queryKey: ["users", "stats"] });
    },
  });
}

export function useDeleteUserMutation(token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteUser(token!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users", "all"] });
      queryClient.invalidateQueries({ queryKey: ["users", "stats"] });
    },
  });
}
