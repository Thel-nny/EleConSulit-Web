"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { RegisterSchema, type RegisterInput } from "../DeviceRules";
import { RegisterDevice, type RegisteredDevice } from "../api/ManageDevice";
import { INPUT, LABEL } from "./FormStyles";
import { KeyBox } from "./KeyBox";

/** Shows the new device's key once, with a copy button. */
function KeyPanel({
  device,
  onAnother,
}: {
  device: RegisteredDevice;
  onAnother: () => void;
}) {
  return (
    <Card className="gap-5 bg-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <KeyRound className="size-4 text-teal-700" />
          {device.serialNumber} is registered
        </CardTitle>
        <CardDescription>
          Load this key onto the camera&apos;s firmware. The camera uses it to
          prove who it is.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <KeyBox deviceKey={device.key} />
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/devices/${device.id}`}
            className={cn(buttonVariants(), "bg-teal-700 hover:bg-teal-800")}
          >
            Pair it with a unit
          </Link>
          <Button type="button" variant="outline" onClick={onAnother}>
            Register another
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

/** Registers a camera by serial number. */
export function RegisterDeviceForm() {
  const [registered, setRegistered] = useState<RegisteredDevice | null>(null);
  const form = useForm<RegisterInput>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: { serialNumber: "", firmwareVersion: "" },
  });
  const { errors, isSubmitting } = form.formState;

  async function OnSubmit(values: RegisterInput) {
    try {
      setRegistered(await RegisterDevice(values));
      form.reset();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't register the device."
      );
    }
  }

  if (registered)
    return (
      <KeyPanel device={registered} onAnother={() => setRegistered(null)} />
    );

  return (
    <Card className="gap-5 bg-white">
      <CardHeader>
        <CardTitle className="text-base font-semibold">New device</CardTitle>
        <CardDescription>
          Use the serial number printed on the ESP32 board. The device starts
          unpaired; pair it with a unit after it&apos;s installed.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={form.handleSubmit(OnSubmit)}
          noValidate
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label htmlFor="serialNumber" className={LABEL}>
              Serial number
            </label>
            <input
              id="serialNumber"
              autoComplete="off"
              placeholder="ESP-0005"
              disabled={isSubmitting}
              aria-invalid={errors.serialNumber ? true : undefined}
              className={INPUT}
              {...form.register("serialNumber")}
            />
            <FieldError errors={[errors.serialNumber]} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="firmwareVersion" className={LABEL}>
              Firmware version{" "}
              <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="firmwareVersion"
              autoComplete="off"
              placeholder="1.2.0"
              disabled={isSubmitting}
              aria-invalid={errors.firmwareVersion ? true : undefined}
              className={INPUT}
              {...form.register("firmwareVersion")}
            />
            <FieldError errors={[errors.firmwareVersion]} />
          </div>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-teal-700 hover:bg-teal-800"
          >
            {isSubmitting ? "Registering..." : "Register device"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
