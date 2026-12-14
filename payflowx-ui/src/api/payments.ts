import client from "./client";

// Same values as the PaymentStatus enum in Spring
export type PaymentStatus =
  | "PENDING"
  | "APPROVED"
  | "DECLINED"
  | "PROCESSING"
  | "SUCCESS"
  | "FAILED"
  | "REFUNDED";

// Same fields as PaymentResponse in Spring
export type Payment = {
  paymentId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  customerEmail: string;
  description: string | null;
  createdAt: string;
};

// Same fields as CreatePaymentRequest in Spring
export type NewPayment = {
  amount: number;
  currency: string;
  customerEmail: string;
  description: string;
};

// Statuses that never change again, so there is no need to keep asking the backend
const FINAL_STATUSES: PaymentStatus[] = ["SUCCESS", "FAILED", "DECLINED", "REFUNDED"];

export function isFinal(status: PaymentStatus) {
  return FINAL_STATUSES.includes(status);
}

export async function getPayments(): Promise<Payment[]> {
  const response = await client.get("/api/payments");
  return response.data;
}

export async function getPayment(id: string): Promise<Payment> {
  const response = await client.get(`/api/payments/${id}`);
  return response.data;
}

export async function createPayment(payment: NewPayment, idempotencyKey: string): Promise<Payment> {
  const response = await client.post("/api/payments", payment, {
    headers: { "Idempotency-Key": idempotencyKey },
  });
  return response.data;
}
