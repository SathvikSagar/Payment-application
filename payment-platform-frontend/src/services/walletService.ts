
import api from "./api";

export interface WalletResponse {
  balance: number;
}

export const getWalletBalance = async (): Promise<WalletResponse> => {
  const response = await api.get<WalletResponse>("/wallet");
  return response.data;
};

export const depositMoney = async (
  amount: number
): Promise<WalletResponse> => {
  const response = await api.post<WalletResponse>("/wallet/deposit", {
    amount,
  });

  return response.data;
};
