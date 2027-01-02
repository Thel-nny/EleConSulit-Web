"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import type { Unit } from "../api/AdminUnits";
import { ChangeDevice, IssueNewKey } from "../api/ManageDevice";
import { BindSchema, MAX_REASON, ReasonSchema } from "../DeviceRules";
import type { DeviceHealth } from "../Types";
import { INPUT, LABEL } from "./FormStyles";
import { KeyBox } from "./KeyBox";

function useSave(onDone: () => void) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  async function Save(run: () => Promise<unknown>, success: string) {
    setSaving(true);
    try {
      await run();
      toast.success(success);
      onDone();
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't save.");
    } finally {
      setSaving(false);
    }
  }
  return { saving, Save };
}

/** Pairs an unpaired device with a unit that has a submeter and no device yet. */
function PairForm({ device, units }: { device: DeviceHealth; units: Unit[] }) {
  const free = units.filter((u) => u.hasSubmeter && !u.deviceSerial);
  const properties = [...new Set(free.map((u) => u.propertyName))].sort();
  const [property, setProperty] = useState(properties[0] ?? "");
  const [unitId, setUnitId] = useState("");
  const [error, setError] = useState("");
  const { saving, Save } = useSave(() => setUnitId(""));
  const choices = free.filter((u) => u.propertyName === property);

  function OnSubmit(event: React.FormEvent) {
    event.preventDefault();
    const body = BindSchema.safeParse({ unitId });
    if (!body.success) return setError("Pick a unit.");
    setError("");
    const unit = free.find((u) => u.id === unitId);
    void Save(
      () => ChangeDevice(device.id, "bind", body.data),
      `${device.serialNumber} is paired with ${unit?.name ?? "the unit"}.`
    );
  }

  if (free.length === 0)
    return (
      <p className="text-sm text-slate-500">
        Every unit with a submeter already has a device. Add a submeter to a
        unit, or unpair another device first.
      </p>
    );

  return (
    <form onSubmit={OnSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="property" className={LABEL}>
            Property
          </label>
          <select
            id="property"
            value={property}
            disabled={saving}
            onChange={(e) => {
              setProperty(e.target.value);
              setUnitId("");
            }}
            className={INPUT}
          >
            {properties.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="unit" className={LABEL}>
            Unit
          </label>
          <select
            id="unit"
            value={unitId}
            disabled={saving}
            aria-invalid={error ? true : undefined}
            onChange={(e) => setUnitId(e.target.value)}
            className={INPUT}
          >
            <option value="">Pick a unit</option>
            {choices.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>
      </div>
      <p className="text-sm text-slate-500">
        Only units with a submeter and no device are listed.
      </p>
      <Button
        type="submit"
        disabled={saving}
        className="bg-teal-700 hover:bg-teal-800"
      >
        {saving ? "Pairing..." : "Pair device"}
      </Button>
    </form>
  );
}

/** Unpair or revoke: both need a reason for the audit record. */
function ReasonForm({
  device,
  action,
  label,
  saveLabel,
  help,
  danger,
  confirmText,
  success,
}: {
  device: DeviceHealth;
  action: "unbind" | "revoke";
  label: string;
  saveLabel: string;
  help: string;
  danger?: boolean;
  confirmText?: string;
  success: string;
}) {
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const { saving, Save } = useSave(() => {
    setReason("");
    setConfirmed(false);
  });
  const id = `${action}-reason`;

  function OnSubmit(event: React.FormEvent) {
    event.preventDefault();
    const body = ReasonSchema.safeParse({ reason });
    if (!body.success)
      return setError(body.error.issues[0]?.message ?? "Enter a reason.");
    if (confirmText && !confirmed) return setError("Tick the box to confirm.");
    setError("");
    void Save(() => ChangeDevice(device.id, action, body.data), success);
  }

  return (
    <form onSubmit={OnSubmit} noValidate className="space-y-3">
      <div className="space-y-1.5">
        <label htmlFor={id} className={LABEL}>
          {label}
        </label>
        <p className="text-sm text-slate-500">{help}</p>
        <textarea
          id={id}
          rows={2}
          value={reason}
          maxLength={MAX_REASON}
          disabled={saving}
          aria-invalid={error ? true : undefined}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason, for the audit record"
          className={cn(INPUT, "h-auto py-2")}
        />
        <p className="text-right text-xs text-slate-400">
          {reason.length} / {MAX_REASON}
        </p>
      </div>
      {confirmText ? (
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={confirmed}
            disabled={saving}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-0.5"
          />
          {confirmText}
        </label>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button
        type="submit"
        variant={danger ? "destructive" : "outline"}
        disabled={saving}
      >
        {saving ? "Saving..." : saveLabel}
      </Button>
    </form>
  );
}

/** Issues a new key with a reason, then shows it once. */
function RekeyForm({
  device,
  onIssued,
}: {
  device: DeviceHealth;
  onIssued: (key: string) => void;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const { saving, Save } = useSave(() => setReason(""));

  function OnSubmit(event: React.FormEvent) {
    event.preventDefault();
    const body = ReasonSchema.safeParse({ reason });
    if (!body.success)
      return setError(body.error.issues[0]?.message ?? "Enter a reason.");
    setError("");
    void Save(async () => {
      const result = await IssueNewKey(device.id, body.data.reason);
      onIssued(result.key);
    }, `${device.serialNumber} has a new key.`);
  }

  return (
    <form onSubmit={OnSubmit} noValidate className="space-y-3">
      <div className="space-y-1.5">
        <label htmlFor="rekey-reason" className={LABEL}>
          Issue a new key
        </label>
        <p className="text-sm text-slate-500">
          {device.keyRevoked
            ? "Use this to put the same camera back in service. It gets a new key, then you pair it again."
            : "Use this if the key may have leaked. The old key stops working at once, so load the new one onto the camera."}
        </p>
        <textarea
          id="rekey-reason"
          rows={2}
          value={reason}
          maxLength={MAX_REASON}
          disabled={saving}
          aria-invalid={error ? true : undefined}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason, for the audit record"
          className={cn(INPUT, "h-auto py-2")}
        />
        <p className="text-right text-xs text-slate-400">
          {reason.length} / {MAX_REASON}
        </p>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" variant="outline" disabled={saving}>
        {saving ? "Issuing..." : "Issue new key"}
      </Button>
    </form>
  );
}

/** Pair, unpair, re-key and revoke for one device. */
export function DeviceActions({
  device,
  units,
}: {
  device: DeviceHealth;
  units: Unit[];
}) {
  // Kept here so the key stays on screen after the page reloads the device.
  const [newKey, setNewKey] = useState("");

  return (
    <Card className="gap-5 bg-white">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Manage device</CardTitle>
        <CardDescription>
          Every change is saved in the activity log with your name and reason.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {newKey ? (
          <div className="space-y-3">
            <p className={LABEL}>New key for {device.serialNumber}</p>
            <p className="text-sm text-slate-500">
              Load it onto the camera&apos;s firmware. The old key no longer
              works.
            </p>
            <KeyBox deviceKey={newKey} />
            <Button
              type="button"
              variant="outline"
              onClick={() => setNewKey("")}
            >
              Done
            </Button>
          </div>
        ) : null}
        {device.keyRevoked ? (
          <>
            <p className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">
              This device&apos;s key is revoked, so it can&apos;t upload or be
              paired until it gets a new key.
            </p>
            <RekeyForm device={device} onIssued={setNewKey} />
          </>
        ) : (
          <>
            {device.roomName ? (
              <ReasonForm
                device={device}
                action="unbind"
                label={`Unpair from ${device.roomName}`}
                saveLabel="Unpair device"
                help="Use this when the camera is moved. The unit is freed for another device."
                success={`${device.serialNumber} is unpaired.`}
              />
            ) : (
              <div className="space-y-2">
                <p className={LABEL}>Pair with a unit</p>
                <PairForm device={device} units={units} />
              </div>
            )}
            <div className="border-t border-slate-100 pt-6">
              <RekeyForm device={device} onIssued={setNewKey} />
            </div>
            <div className="border-t border-slate-100 pt-6">
              <ReasonForm
                device={device}
                action="revoke"
                label="Revoke key"
                saveLabel="Revoke key"
                help="Use this if the camera is lost, stolen or replaced. Its key stops working and the device is unpaired."
                danger
                confirmText="I understand the camera stops working until it's given a new key and paired again."
                success={`${device.serialNumber}'s key is revoked.`}
              />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
