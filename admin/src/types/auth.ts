// ========================================
// ADMIN USER
// ========================================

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

// ========================================
// LOGIN CREDENTIALS
// ========================================

export interface LoginCredentials {
  email: string;
  password: string;
}

// ========================================
// LOGIN RESPONSE
// ========================================

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: AdminUser;
}

// ========================================
// PROFILE RESPONSE
// ========================================

export interface ProfileResponse {
  success: boolean;
  user?: AdminUser;
  data?: AdminUser;
}

// ========================================
// ADMIN PROFILE UPDATE
// ========================================

export interface AdminProfileUpdate {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
}

// ========================================
// AUTH CONTEXT
// ========================================

export interface AuthContextValue {
  user: AdminUser | null;

  loading: boolean;

  isAuthenticated: boolean;

  // AUTHENTICATION

  login: (
    credentials: LoginCredentials
  ) => Promise<void>;

  logout: () => void;

  // PROFILE SYNCHRONIZATION

  refreshProfile: () => Promise<boolean>;

  updateProfile: (
    profile: AdminProfileUpdate
  ) => void;
}