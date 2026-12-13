"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  updateProviderRentalStatusAction,
  type ProviderActionStatus,
  type ProviderOrderActionState,
  type ProviderRentalOrder,
  type ProviderRentalStatus,
} from "../_action/providerRentalAction";

const statusStyles: Record<ProviderRentalStatus, string> = {
  PLACED: "bg-amber-400/15 text-amber-200 ring-amber-300/30",
  CONFIRMED: "bg-blue-400/15 text-blue-200 ring-blue-300/30",
  PAID: "bg-purple-400/15 text-purple-200 ring-purple-300/30",
  PICKED_UP: "bg-emerald-400/15 text-emerald-200 ring-emerald-300/30",
  RETURNED: "bg-slate-400/15 text-slate-200 ring-slate-300/30",
  CANCELLED: "bg-red-400/15 text-red-200 ring-red-300/30",
};

function RentalStatusBadge({ status }: { status: ProviderRentalStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[status]}`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

function ProviderOrderAction({
  orderId,
  status,
}: {
  orderId: string;
  status: ProviderActionStatus;
}) {
  const label = status === "CONFIRMED" ? "Confirm" : "Mark Picked Up";
  const [state, action, pending] = useActionState<
    ProviderOrderActionState,
    FormData
  >(updateProviderRentalStatusAction.bind(null, orderId, status), false);

  useEffect(() => {
    if (!state) return;
    if (state.success) {
      toast.success(state.message, { id: `provider-order-${orderId}` });
    } else {
      toast.error(state.message, { id: `provider-order-${orderId}` });
    }
  }, [orderId, state]);

  return (
    <div>
      <form action={action}>
        <Button
          type="submit"
          disabled={pending}
          className="whitespace-nowrap bg-teal-700 hover:bg-teal-700/90"
        >
          {pending ? (
            <>
              <Spinner aria-label={`${label} order in progress`} />
              Updating...
            </>
          ) : (
            label
          )}
        </Button>
      </form>
      {state && !state.success && (
        <p className="mt-2 max-w-48 text-xs text-red-300" role="alert">
          {state.message}
        </p>
      )}
    </div>
  );
}

export function ProviderOrdersTable({
  orders,
}: {
  orders: ProviderRentalOrder[];
}) {
  if (orders.length === 0) {
    return (
      <p className="border-y border-white/10 py-8 text-sm text-white/60">
        No rental orders have been placed for your gear yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto border-y border-white/10">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-white/50">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">
              Customer
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Gear
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Rental dates
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Total
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Status
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Action
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {orders.map((order) => (
            <tr key={order.id} className="align-top">
              <td className="px-4 py-4">
                <p className="font-medium text-white">{order.customer.fullName}</p>
                <a
                  href={`mailto:${order.customer.email}`}
                  className="mt-1 block text-xs text-white/55 hover:text-white"
                >
                  {order.customer.email}
                </a>
                {order.customer.phone && (
                  <p className="mt-1 text-xs text-white/55">
                    {order.customer.phone}
                  </p>
                )}
              </td>
              <td className="px-4 py-4">
                <ul className="space-y-2">
                  {order.rentalOrderItems.map((item) => (
                    <li key={item.id}>
                      <p className="font-medium text-white/85">
                        {item.GearItems.title} × {item.quantity}
                      </p>
                      <p className="mt-1 max-w-xs text-xs text-white/50">
                        {item.GearItems.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </td>
              <td className="whitespace-nowrap px-4 py-4 text-white/70">
                {new Date(order.startDate).toLocaleDateString()} –{" "}
                {new Date(order.endDate).toLocaleDateString()}
              </td>
              <td className="whitespace-nowrap px-4 py-4 text-white/70">
                ${order.totalAmount}
              </td>
              <td className="px-4 py-4">
                <RentalStatusBadge status={order.status} />
              </td>
              <td className="px-4 py-4">
                {order.status === "PLACED" ? (
                  <ProviderOrderAction
                    orderId={order.id}
                    status="CONFIRMED"
                  />
                ) : order.status === "PAID" ? (
                  <ProviderOrderAction
                    orderId={order.id}
                    status="PICKED_UP"
                  />
                ) : (
                  <span className="text-xs text-white/40">No action</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
