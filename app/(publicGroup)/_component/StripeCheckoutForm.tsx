"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { createStripeCheckoutAction } from "../_action/rentalAction";

export function StripeCheckoutForm({
  rentalOrderId,
  buttonText = "Continue to secure payment",
}: {
  rentalOrderId: string;
  buttonText?: string;
}) {
  const [state, action, pending] = useActionState(
    createStripeCheckoutAction,
    false,
  );

  return (
    <form action={action} className="mt-6">
      <input type="hidden" name="rentalOrderId" value={rentalOrderId} />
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
            <Spinner aria-label="Connecting to Stripe" />
            Connecting to Stripe...
          </>
        ) : (
          buttonText
        )}
      </Button>
    </form>
  );
}
