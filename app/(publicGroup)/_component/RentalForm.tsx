"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const inputClassName =
  "h-9 border-white/25 bg-white/4 text-white focus-visible:border-white/25 focus-visible:ring-0";

export function RentalForm({
  gearId,
  today,
  stockQuantity,
}: {
  gearId: string;
  today: string;
  stockQuantity: number;
}) {
  const [startDate, setStartDate] = useState("");

  const minEndDate = startDate
    ? new Date(
        new Date(`${startDate}T00:00:00.000Z`).getTime() + 86_400_000,
      )
        .toISOString()
        .slice(0, 10)
    : undefined;

  return (
    <form
      action={`/gear/${encodeURIComponent(gearId)}/checkout`}
      method="get"
      className="mt-8 border-t border-white/10 pt-6"
    >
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
            min={today || undefined}
            className={inputClassName}
            onChange={(event) => setStartDate(event.target.value)}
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
            min={minEndDate}
            required
          />
        </div>

        <div>
          <label
            className="mb-2 block text-sm font-medium"
            htmlFor="rental-quantity"
          >
            Quantity
          </label>
          <Input
            id="rental-quantity"
            name="quantity"
            type="number"
            min={1}
            max={stockQuantity}
            step={1}
            defaultValue={1}
            className={inputClassName}
            required
          />
          <p className="mt-1 text-xs text-white/50">
            {stockQuantity} available
          </p>
        </div>
      </div>

      <Button
        type="submit"
        className="mt-5 h-9 border-0 bg-teal-700 text-sm hover:bg-teal-700/90"
      >
        Rent Now
      </Button>
    </form>
  );
}
