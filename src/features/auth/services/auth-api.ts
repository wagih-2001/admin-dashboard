import axiosInstance from '@/services/axios';

import type {
  ApiResponse,
  AuthUser,
  LoginCredentials,
  LoginResponse
} from '../types/auth.types';

interface ProfileResponse {
  success: boolean;
  message: string;
  data: AuthUser;
}

interface UploadProfilePicResponse {
  success: boolean;
  message: string;
  user: AuthUser;
}

export const authApi = {
  login: async (credentials: LoginCredentials) => {
    const response = await axiosInstance.post<ApiResponse<LoginResponse>>(
      '/auth/login',
      credentials
    );

    return response.data.data;
  },

  getProfile: async (accessToken: string) => {
    const response = await axiosInstance.get<ApiResponse<ProfileResponse>>(
      '/auth/profile',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    return response.data.data;
  },

  uploadProfilePic: async (file: File): Promise<AuthUser> => {
    const formData = new FormData();

    formData.append('file', file);

    const response = await axiosInstance.patch<
      ApiResponse<UploadProfilePicResponse>
    >('/auth/profile-pic', formData, {
      timeout: 60000
    });

    return response.data.data.user;
  }
};
