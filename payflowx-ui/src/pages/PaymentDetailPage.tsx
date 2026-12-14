import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import StatusBadge from "../components/StatusBadge";
import { getPayment, isFinal } from "../api/payments";
import type { Payment, PaymentStatus } from "../api/payments";
import { formatAmount, formatDate } from "../lib/format";

// The journey of a payment through the Kafka pipeline
const STEPS = [
  { title: "Payment created", detail: "Saved as PENDING, event sent to payment-created" },
  { title: "Fraud check", detail: "Fraud service reads payment-created and approves or declines" },
  { title: "Bank gateway", detail: "Processor calls the simulated bank (CompletableFuture)" },
  { title: "Completed", detail: "Result published to payment-processed" },
];

// For each status: how many steps are finished, and which step failed (if any)
function progress(status: PaymentStatus): { done: number; failedAt: number | null } {
  switch (status) {
    case "PENDING":
      return { done: 1, failedAt: null };
    case "APPROVED":
    case "PROCESSING":
      return { done: 2, failedAt: null };
    case "DECLINED":
      return { done: 1, failedAt: 1 };
    case "FAILED":
      return { done: 2, failedAt: 2 };
    default: // SUCCESS, REFUNDED
      return { done: 4, failedAt: null };
  }
}

const PaymentDetailPage = () => {
  const { id } = useParams(); // the :id part of /payments/:id
  const [payment, setPayment] = useState<Payment | null>(null);
  const [error, setError] = useState("");

  // Ask the backend every 2 seconds until the status stops changing
  useEffect(() => {
    if (!id) return;
    let timer: number | undefined;

    const load = async () => {
      try {
        const data = await getPayment(id);
        setPayment(data);
        if (!isFinal(data.status)) {
          timer = window.setTimeout(load, 2000);
        }
      } catch {
        setError("Payment not found.");
      }
    };

    load();
    return () => window.clearTimeout(timer);
  }, [id]);

  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!payment) return <p className="text-sm text-slate-500">Loading...</p>;

  const { done, failedAt } = progress(payment.status);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link to="/payments" className="text-sm text-slate-500 hover:text-slate-900">
        ← Back to payments
      </Link>

      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-3xl font-bold">{formatAmount(payment.amount, payment.currency)}</p>
              <p className="text-sm text-slate-500">{payment.customerEmail}</p>
            </div>
            <StatusBadge status={payment.status} />
          </div>
          {payment.description && <p className="text-sm">{payment.description}</p>}
          <div className="text-xs text-slate-500">
            <p>Created {formatDate(payment.createdAt)}</p>
            <p className="font-mono">ID {payment.paymentId}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h2 className="mb-4 font-semibold">Processing timeline</h2>
          <ol className="space-y-4">
            {STEPS.map((step, index) => {
              const failed = failedAt === index;
              const finished = index < done && !failed;
              const current = index === done && failedAt === null;

              const dot = failed
                ? "bg-red-500"
                : finished
                  ? "bg-green-500"
                  : current
                    ? "bg-blue-500 animate-pulse"
                    : "bg-slate-200";

              return (
                <li key={step.title} className="flex gap-3">
                  <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${dot}`} />
                  <div>
                    <p className={`text-sm font-medium ${index > done ? "text-slate-400" : ""}`}>
                      {step.title}
                      {failed && " - stopped here"}
                      {current && " - in progress..."}
                    </p>
                    <p className="text-xs text-slate-500">{step.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentDetailPage;
