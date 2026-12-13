"use client";

import { useEffect } from "react";
import { toast } from "sonner";

export function RentalOrderToast({ created }: { created: boolean }) {
  useEffect(() => {
    if (created) {
      toast.success("Rental order placed successfully.", {
        id: "rental-order-success",
      });
    }
  }, [created]);

  return null;
}
