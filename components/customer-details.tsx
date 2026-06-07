"use client"

import { Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { INDIA_LOCATIONS } from "@/lib/india-locations"
import type { CustomerInfo } from "@/lib/glass-calc"

interface PartyFormProps {
  title: string
  value: CustomerInfo
  onChange: (value: CustomerInfo) => void
  headerAction?: React.ReactNode
}

function PartyForm({ title, value, onChange, headerAction }: PartyFormProps) {
  const stateData = INDIA_LOCATIONS.find((s) => s.state === value.state)
  const districts = stateData?.districts ?? []

  function set(patch: Partial<CustomerInfo>) {
    onChange({ ...value, ...patch })
  }

  function onStateChange(state: string | null) {
    set({ state: state ?? "", district: "", pincode: "" })
  }

  function onDistrictChange(district: string | null) {
    const d = districts.find((x) => x.name === district)
    set({ district: district ?? "", pincode: d?.pincode ?? "" })
  }

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">{title}</h3>
        {headerAction}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${title}-first`}>First Name</Label>
          <Input
            id={`${title}-first`}
            value={value.firstName}
            onChange={(e) => set({ firstName: e.target.value })}
            placeholder="First name"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${title}-last`}>Last Name</Label>
          <Input
            id={`${title}-last`}
            value={value.lastName}
            onChange={(e) => set({ lastName: e.target.value })}
            placeholder="Last name"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${title}-house`}>House / Door No.</Label>
          <Input
            id={`${title}-house`}
            value={value.houseNumber}
            onChange={(e) => set({ houseNumber: e.target.value })}
            placeholder="e.g. 12-A"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${title}-street`}>Street / Area</Label>
          <Input
            id={`${title}-street`}
            value={value.street}
            onChange={(e) => set({ street: e.target.value })}
            placeholder="Street, locality"
          />
        </div>
        <div className="space-y-1.5">
          <Label>State</Label>
          <Select value={value.state} onValueChange={onStateChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select state" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {INDIA_LOCATIONS.map((s) => (
                <SelectItem key={s.state} value={s.state}>
                  {s.state}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>District</Label>
          <Select value={value.district} onValueChange={onDistrictChange} disabled={!value.state}>
            <SelectTrigger>
              <SelectValue placeholder={value.state ? "Select district" : "Select state first"} />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {districts.map((d) => (
                <SelectItem key={d.name} value={d.name}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${title}-pin`}>Pincode</Label>
          <Input
            id={`${title}-pin`}
            value={value.pincode}
            inputMode="numeric"
            maxLength={6}
            onChange={(e) => set({ pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })}
            placeholder="6-digit pincode"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${title}-mobile`}>Mobile Number</Label>
          <Input
            id={`${title}-mobile`}
            value={value.mobile}
            inputMode="tel"
            onChange={(e) => set({ mobile: e.target.value.replace(/[^\d+]/g, "").slice(0, 13) })}
            placeholder="Mobile number"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor={`${title}-email`}>Email</Label>
          <Input
            id={`${title}-email`}
            type="email"
            value={value.email}
            onChange={(e) => set({ email: e.target.value })}
            placeholder="customer@email.com"
          />
        </div>
      </div>
    </div>
  )
}

interface Props {
  billTo: CustomerInfo
  deliveryTo: CustomerInfo
  onBillToChange: (v: CustomerInfo) => void
  onDeliveryToChange: (v: CustomerInfo) => void
}

export function CustomerDetails({
  billTo,
  deliveryTo,
  onBillToChange,
  onDeliveryToChange,
}: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <PartyForm title="Bill To" value={billTo} onChange={onBillToChange} />
      <PartyForm
        title="Delivery To"
        value={deliveryTo}
        onChange={onDeliveryToChange}
        headerAction={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => onDeliveryToChange({ ...billTo })}
          >
            <Copy className="h-3.5 w-3.5" />
            Same As Bill To
          </Button>
        }
      />
    </div>
  )
}
