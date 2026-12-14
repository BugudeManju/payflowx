import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import StatusBadge from "../components/StatusBadge";
import { getPayments, isFinal } from "../api/payments";
import type { Payment } from "../api/payments";
import { formatAmount, formatDate } from "../lib/format";

const PaymentsPage = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Load the list when the page opens. While any payment is still moving
  // (PENDING / APPROVED), ask again every 2 seconds so the badges update by themselves.
  useEffect(() => {
    let timer: number | undefined;

    const load = async () => {
      try {
        const data = await getPayments();
        data.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // newest first
        setPayments(data);
        setError("");
        if (data.some((p) => !isFinal(p.status))) {
          timer = window.setTimeout(load, 2000);
        }
      } catch {
        setError("Could not load payments. Is the backend running?");
      } finally {
        setLoading(false);
      }
    };

    load();
    return () => window.clearTimeout(timer); // stop asking when we leave the page
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Payments</h1>
          <p className="text-sm text-slate-500">Statuses update live as Kafka moves each payment along.</p>
        </div>
        <Button render={<Link to="/payments/new" />}>New payment</Button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Card>
        <CardContent>
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">Loading...</p>
          ) : payments.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No payments yet. Create your first one.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow
                    key={p.paymentId}
                    className="cursor-pointer"
                    onClick={() => navigate(`/payments/${p.paymentId}`)}
                  >
                    <TableCell className="font-medium">{p.customerEmail}</TableCell>
                    <TableCell className="text-slate-500">{p.description || "-"}</TableCell>
                    <TableCell className="text-right">{formatAmount(p.amount, p.currency)}</TableCell>
                    <TableCell>
                      <StatusBadge status={p.status} />
                    </TableCell>
                    <TableCell className="text-slate-500">{formatDate(p.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentsPage;
