import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { createPayment } from "../api/payments";

const NewPaymentPage = () => {
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("GBP");
  const [customerEmail, setCustomerEmail] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // One key per form visit. If the request is retried or the button is clicked twice,
  // the same key is sent, and Spring returns the first payment instead of making a new one.
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payment = await createPayment(
        { amount: Number(amount), currency, customerEmail, description },
        idempotencyKey,
      );
      navigate(`/payments/${payment.paymentId}`);
    } catch (err) {
      // Show Spring's message (from GlobalExceptionHandler) when there is one
      if (axios.isAxiosError(err) && err.response?.data) {
        const data = err.response.data;
        const fieldMessages = (data.fieldErrors ?? []).map((f: { message: string }) => f.message);
        setError(fieldMessages.length > 0 ? fieldMessages.join(". ") : data.message);
      } else {
        setError("Could not create the payment. Is the backend running?");
      }
      setSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center pt-8">
      <Card className="w-full max-w-md">
        <CardContent>
          <form onSubmit={handleSubmit}>
            <FieldGroup>
              <div>
                <h1 className="text-2xl font-bold">New payment</h1>
                <p className="text-sm text-slate-500">
                  It is saved as PENDING, then fraud check and bank run in the background.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Field className="col-span-2">
                  <FieldLabel htmlFor="amount">Amount</FieldLabel>
                  <Input
                    id="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="currency">Currency</FieldLabel>
                  <select
                    id="currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                  >
                    <option value="GBP">GBP</option>
                    <option value="EUR">EUR</option>
                    <option value="USD">USD</option>
                  </select>
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="customerEmail">Customer email</FieldLabel>
                <Input
                  id="customerEmail"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="description">Description</FieldLabel>
                <Textarea
                  id="description"
                  maxLength={500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Field>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <Button type="submit" disabled={submitting}>
                {submitting ? "Sending..." : "Create payment"}
              </Button>
              <FieldDescription className="text-center">
                <Link to="/payments">Back to payments</Link>
              </FieldDescription>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default NewPaymentPage;
