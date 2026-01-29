export interface LoginResponse {
  isSuccess: boolean;
  message: string;
  data: {
    userId: number;
    roles: string[];
    name: string;
    jwtToken: string;
  } | null;
}

export interface TokenModel {
  userId: number;
  roles: string[];
  name: string;
  jwtToken: string;
}
export interface AuthTokenModel {
  userId: string;
  email?: string;
  roles: string[];
  exp: number; // expiration (Unix timestamp)
  iat?: number; // issued at
}
