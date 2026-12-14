import type { PaymentRecord } from "@/app/_lib/paymentApi";

export function AdminPaymentsTable({
  payments,
}: {
  payments: PaymentRecord[];
}) {
  if (payments.length === 0) {
    return (
      <p className="border-y border-white/10 py-8 text-sm text-white/60">
        No payments were found.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto border-y border-white/10">
      <table className="w-full min-w-[800px] text-left text-sm">
        <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-white/50">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">Payment</th>
            <th scope="col" className="px-4 py-3 font-medium">Rental</th>
            <th scope="col" className="px-4 py-3 font-medium">Transaction</th>
            <th scope="col" className="px-4 py-3 font-medium">Amount</th>
            <th scope="col" className="px-4 py-3 font-medium">Method</th>
            <th scope="col" className="px-4 py-3 font-medium">Status</th>
            <th scope="col" className="px-4 py-3 font-medium">Paid at</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {payments.map((payment) => (
            <tr key={payment.id} className="align-top">
              <td className="px-4 py-4 font-mono text-xs text-white/70">
                {payment.id}
              </td>
              <td className="px-4 py-4 font-mono text-xs text-white/70">
                {payment.rentalOrderId}
              </td>
              <td className="px-4 py-4 font-mono text-xs text-white/70">
                {payment.transactionId}
              </td>
              <td className="whitespace-nowrap px-4 py-4 text-white/80">
                ${payment.amount}
              </td>
              <td className="px-4 py-4 text-white/70">
                {payment.paymentMethod}
              </td>
              <td className="px-4 py-4 text-white/70">{payment.status}</td>
              <td className="whitespace-nowrap px-4 py-4 text-white/70">
                {payment.paidAt
                  ? new Date(payment.paidAt).toLocaleString()
                  : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
