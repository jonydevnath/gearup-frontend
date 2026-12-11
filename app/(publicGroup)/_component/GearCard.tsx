"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { GearItem } from "../_action/gearAction";

export function GearCard({ gear }: { gear: GearItem }) {
  return (
    <Card className="h-full gap-0 overflow-hidden bg-white/4 p-0 text-white ring-white/10 transition-shadow hover:shadow-md">
      <div className="flex flex-1 flex-col gap-4 p-5">
        <p className="text-sm font-medium text-white/60"><b>Brand:</b> {gear.brand}</p>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-white/60">
              {gear.category.name}
            </p>
            <h2 className="mt-1 text-lg font-semibold">
              <Link
                href={`/gear/${gear.id}`}
                className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {gear.title}
              </Link>
            </h2>
          </div>
          <p className="shrink-0 text-right font-semibold">
            ${gear.dailyRate}
            <span className="block text-xs font-normal text-white/60">per day</span>
          </p>
        </div>

        <p className="line-clamp-3 text-sm text-white/60">{gear.description}</p>
        <Button asChild variant="link" className="h-auto self-start p-0 text-sm">
          <Link href={`/gear/${gear.id}`}>Show more</Link>
        </Button>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-white/60">
            {gear.stockQuantity} in stock
          </span>
          <span
            className="inline-flex items-center gap-2"
            role="status"
          >
            <span
              aria-hidden="true"
              className={`size-2 rounded-full ${gear.isAvailable ? "bg-green-500" : "bg-red-500"}`}
            />
            {gear.isAvailable ? "Available" : "Unavailable"}
          </span>
        </div>

      </div>
    </Card>
  );
}
