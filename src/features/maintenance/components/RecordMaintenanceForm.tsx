"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ACTION_LABELS, type MaintenanceAction } from "../Types";

const INPUT =
  "h-9 w-full rounded-lg border border-input bg-white px-2.5 text-sm text-slate-900 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const MAX_NOTES = 500;

export type DeviceOption = { id: string; label: string };

/** Records work done on a device. Draft: it checks the fields but can't save until the backend has the table. */
export function RecordMaintenanceForm({
  devices,
  today,
  className,
}: {
  devices: DeviceOption[];
  /** "YYYY-MM-DD" in Manila, the default and latest date. */
  today: string;
  className?: string;
}) {
  const [notes, setNotes] = useState("");

  function OnSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    toast.info(
      "Draft only: maintenance records can't be saved until the backend has a maintenance_records table."
    );
  }

  return (
    <Card className={cn("gap-5 bg-white", className)}>
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Record maintenance
        </CardTitle>
        <CardDescription>
          What was done, on which device. Linked alerts close once it&apos;s
          saved.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={OnSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="device"
              className="block text-sm font-medium text-slate-900"
            >
              Device
            </label>
            <select id="device" required defaultValue="" className={INPUT}>
              <option value="" disabled>
                {devices.length === 0
                  ? "No devices registered"
                  : "Choose a device"}
              </option>
              {devices.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="action"
                className="block text-sm font-medium text-slate-900"
              >
                Work done
              </label>
              <select id="action" required defaultValue="" className={INPUT}>
                <option value="" disabled>
                  Choose one
                </option>
                {(Object.keys(ACTION_LABELS) as MaintenanceAction[]).map(
                  (action) => (
                    <option key={action} value={action}>
                      {ACTION_LABELS[action]}
                    </option>
                  )
                )}
              </select>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="doneOn"
                className="block text-sm font-medium text-slate-900"
              >
                Done on
              </label>
              <input
                id="doneOn"
                type="date"
                required
                max={today}
                defaultValue={today}
                className={INPUT}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="alert"
              className="block text-sm font-medium text-slate-900"
            >
              Alert it resolves{" "}
              <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <select id="alert" defaultValue="" disabled className={INPUT}>
              <option value="">Alerts aren&apos;t tracked yet</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="notes"
              className="block text-sm font-medium text-slate-900"
            >
              Notes
            </label>
            <textarea
              id="notes"
              rows={3}
              required
              maxLength={MAX_NOTES}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="For example: camera had slipped; realigned it to the meter window."
              className="w-full rounded-lg border border-input px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            <p className="text-right text-xs text-slate-400 tabular-nums">
              {notes.length} / {MAX_NOTES}
            </p>
          </div>

          <Button type="submit" className="bg-teal-700 hover:bg-teal-800">
            Save record
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
