// services/authService.ts
import axios from "axios";
import { API_ROUTES } from "../routes/ApiRoute";
import { jwtDecode } from "jwt-decode";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LoginResponse, AuthTokenModel } from "../types/LoginModels";

export const login = async (
  email: string,
  password: string
): Promise<LoginResponse> => {
  console.log(API_ROUTES.Auth_Login);
  console.log("check");
  console.log(email, password);
  const response = await axios.post<LoginResponse>(API_ROUTES.Auth_Login, {
    email,
    password,
  });
  var jwtToken = response.data.data?.jwtToken || "";
  console.log("jwtToken", jwtToken);
  await AsyncStorage.setItem("login_token", jwtToken);
  return response.data;
};

export async function getDecodedToken(): Promise<AuthTokenModel | null> {
  try {
    const token = await AsyncStorage.getItem("login_token");
    console.log("login_token", token);
    if (!token) return null;

    const decoded: any = jwtDecode(token);

    const model: AuthTokenModel = {
      userId: decoded.userid || decoded.sub, // depending on how you put it in C#
      email: decoded.email,
      roles: Array.isArray(decoded.role)
        ? decoded.role
        : [decoded.role].filter(Boolean),
      exp: decoded.exp,
      iat: decoded.iat,
    };

    return model;
  } catch (err) {
    console.error("Failed to decode token:", err);
    return null;
  }
}

export async function getToken(): Promise<string | null> {
  try {
    const token = await AsyncStorage.getItem("login_token");
    console.log("login_token", token);
    if (!token) return null;

    return token;
  } catch (err) {
    console.error("Failed to decode token:", err);
    return null;
  }
}
