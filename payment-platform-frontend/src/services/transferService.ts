
import api from "./api";

export interface TransferRequest {
  receiverEmail: string;
  amount: number;
  idempotencyKey: string;
}

export interface TransactionResponse {
  id: number;
  senderEmail: string;
  receiverEmail: string;
  amount: number;
  status: string;
  createdAt: string;
}

export const transferMoney = async (
  request: TransferRequest
): Promise<TransactionResponse> => {
  const response = await api.post<TransactionResponse>(
    "/wallet/transfer",
    request
  );

  return response.data;
};
