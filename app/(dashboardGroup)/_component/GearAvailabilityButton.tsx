"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { updateGearAvailabilityAction } from "../_action/gearAction";

export function GearAvailabilityButton({
  gearId,
  isAvailable,
}: {
  gearId: string;
  isAvailable: boolean;
}) {
  const [state, action, pending] = useActionState(
    updateGearAvailabilityAction.bind(null, gearId, !isAvailable),
    false,
  );

  return (
    <form action={action} className="flex flex-col items-end gap-1">
      <Button
        type="submit"
        variant="outline"
        disabled={pending}
        className="shrink-0 border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
      >
        {pending ? (
          <>
            <Spinner aria-label={`${isAvailable ? "Disabling" : "Enabling"} gear`} />
            {isAvailable ? "Disabling..." : "Enabling..."}
          </>
        ) : (
          (isAvailable ? "Disable" : "Enable")
        )}
      </Button>
      {state && (
        <p
          className={`text-xs ${state.success ? "text-emerald-300" : "text-red-300"}`}
          role={state.success ? "status" : "alert"}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
