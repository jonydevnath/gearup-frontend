"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { createRentalAction } from "../_action/rentalAction";

const inputClassName =
  "h-9 border-white/25 bg-white/4 text-white focus-visible:border-white/25 focus-visible:ring-0";

export function RentalForm({ gearId }: { gearId: string }) {
  const [state, action, pending] = useActionState(
    createRentalAction.bind(null, gearId),
    false,
  );

  return (
    <form action={action} className="mt-8 border-t border-white/10 pt-6">
      <h2 className="text-xl font-semibold">Select Dates</h2>

      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <div>
          <label
            className="mb-2 block text-sm font-medium"
            htmlFor="rental-start-date"
          >
            Start date
          </label>
          <Input
            id="rental-start-date"
            name="startDate"
            type="date"
            className={inputClassName}
            required
          />
        </div>

        <div>
          <label
            className="mb-2 block text-sm font-medium"
            htmlFor="rental-end-date"
          >
            End date
          </label>
          <Input
            id="rental-end-date"
            name="endDate"
            type="date"
            className={inputClassName}
            required
          />
        </div>
      </div>

      {state && (
        <p
          className={`mt-4 text-sm ${state.success ? "text-emerald-300" : "text-red-300"}`}
          role={state.success ? "status" : "alert"}
        >
          {state.message}
        </p>
      )}

      <Button
        type="submit"
        disabled={pending}
        className="mt-5 h-9 border-0 bg-teal-700 text-sm hover:bg-teal-700/90"
      >
        {pending ? (
          <>
            <Spinner aria-label="Creating rental order" />
            Creating order...
          </>
        ) : (
          "Rent Now"
        )}
      </Button>
    </form>
  );
}
