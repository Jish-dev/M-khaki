import api from "./api";

import type {
  AdminUser,
  LoginCredentials,
  LoginResponse,
  ProfileResponse,
} from "../types/auth";

export const loginAdmin = async (
  credentials: LoginCredentials
): Promise<LoginResponse> => {
  const response =
    await api.post<LoginResponse>(
      "/auth/login",
      {
        email: credentials.email
          .trim()
          .toLowerCase(),

        password: credentials.password,

        role: "admin",
      }
    );

  const result = response.data;

  if (
    !result.success ||
    !result.token ||
    result.user?.role !== "admin"
  ) {
    throw new Error(
      "Administrator access required."
    );
  }

  return result;
};

export const getAdminProfile =
  async (): Promise<AdminUser> => {
    const response =
      await api.get<ProfileResponse>(
        "/auth/me"
      );

    const user =
      response.data.user ??
      response.data.data;

    if (
      !response.data.success ||
      !user ||
      user.role !== "admin" ||
      user.isActive === false
    ) {
      throw new Error(
        "Administrator access required."
      );
    }

    return user;
  };