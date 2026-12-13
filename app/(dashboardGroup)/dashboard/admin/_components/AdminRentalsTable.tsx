import type { AdminRental, AdminRentalStatus } from "../_actions/adminActions";

const statusStyles: Record<AdminRentalStatus, string> = {
  PLACED: "bg-amber-400/15 text-amber-200 ring-amber-300/30",
  CONFIRMED: "bg-blue-400/15 text-blue-200 ring-blue-300/30",
  PAID: "bg-purple-400/15 text-purple-200 ring-purple-300/30",
  PICKED_UP: "bg-emerald-400/15 text-emerald-200 ring-emerald-300/30",
  RETURNED: "bg-slate-400/15 text-slate-200 ring-slate-300/30",
  CANCELLED: "bg-red-400/15 text-red-200 ring-red-300/30",
};

export function AdminRentalsTable({ rentals }: { rentals: AdminRental[] }) {
  if (rentals.length === 0) {
    return (
      <p className="border-y border-white/10 py-8 text-sm text-white/60">
        No rental orders were found.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto border-y border-white/10">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-white/50">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">Rental</th>
            <th scope="col" className="px-4 py-3 font-medium">Customer ID</th>
            <th scope="col" className="px-4 py-3 font-medium">Gear</th>
            <th scope="col" className="px-4 py-3 font-medium">Dates</th>
            <th scope="col" className="px-4 py-3 font-medium">Total</th>
            <th scope="col" className="px-4 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {rentals.map((rental) => (
            <tr key={rental.id} className="align-top">
              <td className="px-4 py-4 text-xs text-white/70">{rental.id}</td>
              <td className="px-4 py-4 text-xs text-white/70">{rental.customerId}</td>
              <td className="px-4 py-4">
                <ul className="space-y-2">
                  {rental.rentalOrderItems.map((item, index) => (
                    <li key={`${item.GearItems.id}-${index}`}>
                      <p className="font-medium text-white/85">
                        {item.GearItems.title} × {item.quantity}
                      </p>
                      <p className="mt-1 text-xs text-white/50">
                        ${item.pricePerDay} / day
                      </p>
                    </li>
                  ))}
                </ul>
              </td>
              <td className="whitespace-nowrap px-4 py-4 text-white/70">
                {new Date(rental.startDate).toLocaleDateString()} –{" "}
                {new Date(rental.endDate).toLocaleDateString()}
              </td>
              <td className="whitespace-nowrap px-4 py-4 text-white/70">
                ${rental.totalAmount}
              </td>
              <td className="px-4 py-4">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[rental.status]}`}
                >
                  {rental.status.replaceAll("_", " ")}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
