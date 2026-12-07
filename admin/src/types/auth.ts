export interface AdminUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: "admin";
  profileImage?: string;
  isActive?: boolean;
  lastLogin?: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: AdminUser;
}

export interface ProfileResponse {
  success: boolean;
  user?: AdminUser;
  data?: AdminUser;
}

export interface AuthContextValue {
  user: AdminUser | null;
  loading: boolean;
  isAuthenticated: boolean;

  login: (
    credentials: LoginCredentials
  ) => Promise<void>;

  logout: () => void;
}