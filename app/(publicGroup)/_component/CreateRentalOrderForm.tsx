"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { createRentalAction } from "../_action/rentalAction";

export function CreateRentalOrderForm({
  gearId,
  startDate,
  endDate,
  quantity,
}: {
  gearId: string;
  startDate: string;
  endDate: string;
  quantity: number;
}) {
  const [state, action, pending] = useActionState(
    createRentalAction.bind(null, gearId),
    false,
  );

  useEffect(() => {
    if (state && !state.success) {
      toast.error(state.message, { id: "rental-order-error" });
    }
  }, [state]);

  return (
    <form action={action} className="mt-6">
      <input type="hidden" name="startDate" value={startDate} />
      <input type="hidden" name="endDate" value={endDate} />
      <input type="hidden" name="quantity" value={quantity} />
      {state && (
        <p className="mb-4 text-sm text-red-300" role="alert">
          {state.message}
        </p>
      )}
      <Button
        type="submit"
        disabled={pending}
        className="h-9 border-0 bg-teal-700 text-sm hover:bg-teal-700/90"
      >
        {pending ? (
          <>
            <Spinner aria-label="Creating rental order" />
            Creating order...
          </>
        ) : (
          "Rental order now"
        )}
      </Button>
    </form>
  );
}
