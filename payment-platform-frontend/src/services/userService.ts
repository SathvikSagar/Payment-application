
import api from "./api";

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  phoneNumber: string;
  role: string;
}

export const getCurrentUser = async (): Promise<CurrentUser> => {
  const response = await api.get<CurrentUser>("/users/me");
  return response.data;
};
