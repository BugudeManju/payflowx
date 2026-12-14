import { Badge } from "@/components/ui/badge";
import type { PaymentStatus } from "../api/payments";

// One colour per status: grey/blue = still moving, green = done, red = stopped
const COLOURS: Record<PaymentStatus, string> = {
  PENDING: "bg-slate-100 text-slate-700",
  APPROVED: "bg-blue-100 text-blue-700",
  PROCESSING: "bg-blue-100 text-blue-700",
  SUCCESS: "bg-green-100 text-green-700",
  DECLINED: "bg-red-100 text-red-700",
  FAILED: "bg-red-100 text-red-700",
  REFUNDED: "bg-amber-100 text-amber-700",
};

const StatusBadge = ({ status }: { status: PaymentStatus }) => {
  return <Badge className={COLOURS[status]}>{status}</Badge>;
};

export default StatusBadge;
