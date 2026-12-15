"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { StripeCheckoutForm } from "@/app/(publicGroup)/_component/StripeCheckoutForm";
import {
  cancelRentalOrderAction,
  getRentalByIdAction,
  markRentalAsReturnedAction,
  submitRentalReviewAction,
  type EmptyActionState,
  type RentalLookupState,
  type RentalOrder,
  type RentalOrderStatus,
  type ReviewRating,
} from "../_action/rentalOrderAction";

const statusStyles: Record<RentalOrderStatus, string> = {
  PLACED: "bg-amber-400/15 text-amber-200 ring-amber-300/30",
  CONFIRMED: "bg-blue-400/15 text-blue-200 ring-blue-300/30",
  PAID: "bg-purple-400/15 text-purple-200 ring-purple-300/30",
  PICKED_UP: "bg-emerald-400/15 text-emerald-200 ring-emerald-300/30",
  RETURNED: "bg-slate-400/15 text-slate-200 ring-slate-300/30",
  CANCELLED: "bg-red-400/15 text-red-200 ring-red-300/30",
};

const ratingLabels: Record<ReviewRating, string> = {
  ONE: "1 star",
  TWO: "2 stars",
  THREE: "3 stars",
  FOUR: "4 stars",
  FIVE: "5 stars",
};

function RentalStatusBadge({ status }: { status: RentalOrderStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[status]}`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

function TrackOrderStatusButton({
  rentalId,
  initialStatus,
}: {
  rentalId: string;
  initialStatus: RentalOrderStatus;
}) {
  const router = useRouter();
  const processedState = useRef<RentalLookupState>(false);
  const [state, action, pending] = useActionState<RentalLookupState, FormData>(
    getRentalByIdAction.bind(null, rentalId),
    false,
  );

  useEffect(() => {
    if (!state || processedState.current === state) return;
    processedState.current = state;

    if (!state.success) {
      toast.error(state.message, { id: `track-order-${rentalId}` });
      return;
    }

    if (state.data.status === initialStatus) {
      toast.info("Order status is up to date.", {
        id: `track-order-${rentalId}`,
      });
      return;
    }

    const description =
      state.data.status === "PICKED_UP"
        ? "The provider marked your gear as picked up. You can now use it."
        : `Your order status is now ${state.data.status.replaceAll("_", " ")}.`;
    toast.success("Order Updated", {
      id: `track-order-${rentalId}`,
      description,
    });
    router.refresh();
  }, [initialStatus, router, rentalId, state]);

  return (
    <div>
      <form action={action}>
        <Button
          type="submit"
          variant="outline"
          disabled={pending}
          className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
        >
          {pending ? (
            <>
              <Spinner aria-label="Refreshing order status" />
              Refreshing...
            </>
          ) : (
            "Track Order Status"
          )}
        </Button>
      </form>
      {state && !state.success && (
        <p className="mt-2 text-sm text-red-300" role="alert">
          {state.message}
        </p>
      )}
    </div>
  );
}

function CancelRentalButton({ rentalId }: { rentalId: string }) {
  const [state, action, pending] = useActionState<EmptyActionState, FormData>(
    cancelRentalOrderAction.bind(null, rentalId),
    false,
  );

  useEffect(() => {
    if (!state) return;
    if (state.success) {
      toast.success("Rental order canceled.", {
        id: `cancel-order-${rentalId}`,
      });
    } else {
      toast.error(state.message, { id: `cancel-order-${rentalId}` });
    }
  }, [rentalId, state]);

  return (
    <div>
      <form
        action={action}
        onSubmit={(event) => {
          if (!window.confirm("Cancel this rental order?")) {
            event.preventDefault();
          }
        }}
      >
        <Button
          type="submit"
          variant="outline"
          disabled={pending}
          className="border-red-300/30 bg-red-500/10 text-red-200 hover:bg-red-500/20 hover:text-red-100"
        >
          {pending ? (
            <>
              <Spinner aria-label="Canceling rental order" />
              Canceling...
            </>
          ) : (
            "Cancel Order"
          )}
        </Button>
      </form>
      {state && !state.success && (
        <p className="mt-2 text-sm text-red-300" role="alert">
          {state.message}
        </p>
      )}
    </div>
  );
}

function MarkReturnedButton({ rentalId }: { rentalId: string }) {
  const [state, action, pending] = useActionState<EmptyActionState, FormData>(
    markRentalAsReturnedAction.bind(null, rentalId),
    false,
  );

  useEffect(() => {
    if (!state) return;
    if (state.success) {
      toast.success("Order marked as returned.", {
        id: `return-order-${rentalId}`,
      });
    } else {
      toast.error(state.message, { id: `return-order-${rentalId}` });
    }
  }, [rentalId, state]);

  return (
    <div>
      <form
        action={action}
        onSubmit={(event) => {
          if (!window.confirm("Mark this rental as returned?")) {
            event.preventDefault();
          }
        }}
      >
        <Button
          type="submit"
          disabled={pending}
          className="bg-teal-700 hover:bg-teal-700/90"
        >
          {pending ? (
            <>
              <Spinner aria-label="Updating return status" />
              Updating...
            </>
          ) : (
            "Mark as Returned"
          )}
        </Button>
      </form>
      {state && !state.success && (
        <p className="mt-2 text-sm text-red-300" role="alert">
          {state.message}
        </p>
      )}
    </div>
  );
}

function ReviewForm({
  rentalId,
  gearItemsId,
}: {
  rentalId: string;
  gearItemsId: string;
}) {
  const formId = `review-${rentalId}-${gearItemsId}`;
  const [state, action, pending] = useActionState<EmptyActionState, FormData>(
    submitRentalReviewAction.bind(null, rentalId, gearItemsId),
    false,
  );

  useEffect(() => {
    if (!state) return;
    if (state.success) {
      toast.success("Review submitted.", { id: formId });
    } else {
      toast.error(state.message, { id: formId });
    }
  }, [formId, state]);

  return (
    <form action={action} className="mt-4 grid gap-3 sm:max-w-xl">
      <div className="grid gap-1">
        <label htmlFor={`${formId}-rating`} className="text-sm text-white/75">
          Rating
        </label>
        <select
          id={`${formId}-rating`}
          name="rating"
          defaultValue="FIVE"
          required
          className="h-10 border border-white/15 bg-[#17181c] px-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          {(Object.entries(ratingLabels) as [ReviewRating, string][]).map(
            ([rating, label]) => (
              <option key={rating} value={rating}>
                {label}
              </option>
            ),
          )}
        </select>
      </div>
      <div className="grid gap-1">
        <label htmlFor={`${formId}-comment`} className="text-sm text-white/75">
          Your review
        </label>
        <textarea
          id={`${formId}-comment`}
          name="comment"
          required
          maxLength={1000}
          rows={3}
          placeholder="Share your experience with this gear"
          className="resize-y border border-white/15 bg-[#17181c] px-3 py-2 text-sm text-white outline-none placeholder:text-white/35 focus-visible:ring-2 focus-visible:ring-teal-500"
        />
      </div>
      {state && !state.success && (
        <p className="text-sm text-red-300" role="alert">
          {state.message}
        </p>
      )}
      <Button
        type="submit"
        disabled={pending}
        className="w-fit bg-teal-700 hover:bg-teal-700/90"
      >
        {pending ? (
          <>
            <Spinner aria-label="Submitting review" />
            Submitting...
          </>
        ) : (
          "Submit Review"
        )}
      </Button>
    </form>
  );
}

export function CustomerRentalOrders({
  orders,
}: {
  orders: RentalOrder[];
}) {
  if (orders.length === 0) {
    return (
      <p className="border-y border-white/10 py-8 text-sm text-white/60">
        You don&apos;t have any rental orders yet.
      </p>
    );
  }

  return (
    <ul className="space-y-5">
      {orders.map((order) => (
        <li
          key={order.id}
          className="border border-white/10 bg-white/[0.03] p-5 sm:p-6"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-white/50">
                Order
              </p>
              <h2 className="mt-1 break-all font-mono text-sm text-white/85">
                {order.id}
              </h2>
            </div>
            <RentalStatusBadge status={order.status} />
          </div>

          <div className="mt-5 grid gap-3 text-sm text-white/65 sm:grid-cols-3">
            <p>
              <span className="text-white/45">Rental period: </span>
              {new Date(order.startDate).toLocaleDateString()} –{" "}
              {new Date(order.endDate).toLocaleDateString()}
            </p>
            <p>
              <span className="text-white/45">Total: </span>${order.totalAmount}
            </p>
            <p>
              <span className="text-white/45">Placed: </span>
              {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>

          <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
            {order.rentalOrderItems.map((item) => {
              const review = order.reviews.find(
                (entry) => entry.gearItemsId === item.GearItemsId,
              );

              return (
                <li key={item.id} className="py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs text-white/50">
                        {item.GearItems.category.name} · {item.GearItems.brand}
                      </p>
                      <h3 className="mt-1 font-medium">{item.GearItems.title}</h3>
                      <p className="mt-1 text-sm text-white/60">
                        Quantity {item.quantity} · ${item.pricePerDay} / day
                      </p>
                    </div>
                    {order.status === "RETURNED" &&
                      (review ? (
                        <div className="sm:max-w-sm">
                          <p className="text-sm font-medium text-slate-200">
                            Your review · {ratingLabels[review.rating]}
                          </p>
                          <p className="mt-1 text-sm text-white/60">
                            {review.comment}
                          </p>
                        </div>
                      ) : (
                        <ReviewForm
                          rentalId={order.id}
                          gearItemsId={item.GearItemsId}
                        />
                      ))}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <TrackOrderStatusButton
              rentalId={order.id}
              initialStatus={order.status}
            />
            {order.status === "CONFIRMED" && (
              <StripeCheckoutForm
                rentalOrderId={order.id}
                buttonText="Pay Now"
              />
            )}
            {order.status === "PICKED_UP" && (
              <div className="flex flex-col gap-2 sm:items-end">
                <p className="text-sm text-emerald-200">
                  You have the gear. Mark it returned when you hand it back.
                </p>
                <MarkReturnedButton rentalId={order.id} />
              </div>
            )}
            {order.status === "PLACED" && (
              <div className="flex flex-col gap-3 sm:items-end">
                <p className="text-sm text-amber-200">
                  Waiting for the provider to confirm this order.
                </p>
                <CancelRentalButton rentalId={order.id} />
              </div>
            )}
            {order.status === "CONFIRMED" && (
              <CancelRentalButton rentalId={order.id} />
            )}
            {order.status === "PAID" && (
              <div className="flex flex-col gap-2 sm:items-end">
                <p className="text-sm text-purple-200">
                  Payment received. Waiting for pickup.
                </p>
                <Link
                  href={`/dashboard/customer/orders/${encodeURIComponent(order.id)}/payment`}
                  className="text-sm text-teal-300 underline underline-offset-4 hover:text-teal-200"
                >
                  View payment details
                </Link>
              </div>
            )}
            {(order.status === "PICKED_UP" || order.status === "RETURNED") && (
              <Link
                href={`/dashboard/customer/orders/${encodeURIComponent(order.id)}/payment`}
                className="text-sm text-teal-300 underline underline-offset-4 hover:text-teal-200"
              >
                View payment details
              </Link>
            )}
            {order.status === "RETURNED" && (
              <p className="text-sm text-slate-300">
                Returned. You can now review your gear.
              </p>
            )}
            {order.status === "CANCELLED" && (
              <p className="text-sm text-red-200">This order was canceled.</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
