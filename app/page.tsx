"use client"

import { useMemo, useState } from "react"
import { FileText, Printer, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LineItemsTable } from "@/components/line-items-table"
import { CustomerDetails } from "@/components/customer-details"
import { BillPreview } from "@/components/bill-preview"
import {
  type LineItem,
  type CustomerInfo,
  computeSummary,
  emptyCustomer,
  formatINR,
} from "@/lib/glass-calc"

export default function Page() {
  const [items, setItems] = useState<LineItem[]>([
    {
      id: "init-1",
      thickness: "5mm",
      unit: "inch",
      width: 0,
      height: 0,
      quantity: 1,
      holes: 0,
      price: 0,
    },
  ])
  const [billTo, setBillTo] = useState<CustomerInfo>(emptyCustomer())
  const [deliveryTo, setDeliveryTo] = useState<CustomerInfo>(emptyCustomer())

  const [holePrice, setHolePrice] = useState(0)
  const [handling, setHandling] = useState(0)
  const [insurance, setInsurance] = useState(0)

  const [proformaNo, setProformaNo] = useState("")
  const [preparedBy, setPreparedBy] = useState("")
  const [billDate, setBillDate] = useState("")

  const [showPreview, setShowPreview] = useState(false)

  const summary = useMemo(
    () => computeSummary(items, { holePrice, handling, insurance }),
    [items, holePrice, handling, insurance],
  )

  const displayDate = useMemo(() => {
    if (!billDate) return "—"
    const d = new Date(billDate + "T00:00:00")
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }, [billDate])

  if (showPreview) {
    return (
      <main className="min-h-screen bg-muted/40 py-8">
        <div className="no-print mx-auto mb-6 flex max-w-[820px] items-center justify-between px-4">
          <Button variant="outline" onClick={() => setShowPreview(false)} className="gap-2">
            <Pencil className="h-4 w-4" />
            Back to Edit
          </Button>
          <Button onClick={() => window.print()} className="gap-2">
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </Button>
        </div>
        <div className="mx-auto max-w-[820px] px-4">
          <div className="rounded-lg border border-border bg-white shadow-sm">
            <BillPreview
              items={items}
              billTo={billTo}
              deliveryTo={deliveryTo}
              summary={summary}
              proformaNo={proformaNo}
              preparedBy={preparedBy}
              date={displayDate}
            />
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-muted/30">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">RCP Safety Glass</h1>
            <p className="text-sm text-muted-foreground">Proforma Invoice Generator</p>
          </div>
          <Button onClick={() => setShowPreview(true)} size="lg" className="gap-2">
            <FileText className="h-4 w-4" />
            Generate Bill
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        {/* Invoice meta */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="proforma">Proforma No.</Label>
            <Input
              id="proforma"
              value={proformaNo}
              onChange={(e) => setProformaNo(e.target.value)}
              placeholder="e.g. RCP/2026/001"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="preparedBy">Prepared By</Label>
            <Input
              id="preparedBy"
              value={preparedBy}
              onChange={(e) => setPreparedBy(e.target.value)}
              placeholder="Name of preparer"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="billDate">Date</Label>
            <Input
              id="billDate"
              type="date"
              value={billDate}
              onChange={(e) => setBillDate(e.target.value)}
            />
          </div>
        </section>

        {/* Glass items */}
        <section className="space-y-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">Glass Items</h2>
            <p className="text-sm text-muted-foreground">
              Select thickness and unit, enter W &amp; H. mm conversion, chargeable (+3) size, SQ.MT
              and NET amount are calculated automatically.
            </p>
          </div>
          <LineItemsTable items={items} onChange={setItems} />
        </section>

        {/* Customer details */}
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-foreground">Customer Details</h2>
          <CustomerDetails
            billTo={billTo}
            deliveryTo={deliveryTo}
            onBillToChange={setBillTo}
            onDeliveryToChange={setDeliveryTo}
          />
        </section>

        {/* Charges */}
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-foreground">Charges &amp; Totals</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="holePrice">Price per Hole</Label>
              <Input
                id="holePrice"
                type="number"
                min={0}
                value={holePrice || ""}
                onChange={(e) => setHolePrice(Number(e.target.value))}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="handling">Handling Charges</Label>
              <Input
                id="handling"
                type="number"
                min={0}
                value={handling || ""}
                onChange={(e) => setHandling(Number(e.target.value))}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="insurance">Insurance Charges</Label>
              <Input
                id="insurance"
                type="number"
                min={0}
                value={insurance || ""}
                onChange={(e) => setInsurance(Number(e.target.value))}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-4">
            <dl className="space-y-1.5 text-sm">
              <SummaryRow label={`Hole (H) — ${summary.totalHoles} total`} value={formatINR(summary.holeTotal)} />
              <SummaryRow label="Subtotal" value={formatINR(summary.subtotal)} />
              <SummaryRow label="Handling Charges" value={formatINR(summary.handling)} />
              <SummaryRow label="Insurance Charges" value={formatINR(summary.insurance)} />
              <SummaryRow label="Grand Subtotal" value={formatINR(summary.grandSubtotal)} strong />
              <SummaryRow label="SGST (9%)" value={formatINR(summary.sgst)} />
              <SummaryRow label="CGST (9%)" value={formatINR(summary.cgst)} />
              <SummaryRow
                label="RoundOff"
                value={`${summary.roundOff >= 0 ? "+" : "-"}${formatINR(Math.abs(summary.roundOff))}`}
              />
              <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
                <dt className="text-base font-bold text-foreground">Grand Total</dt>
                <dd className="text-base font-bold text-primary tabular-nums">
                  ₹ {formatINR(summary.grandTotal)}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <div className="flex justify-end pb-8">
          <Button onClick={() => setShowPreview(true)} size="lg" className="gap-2">
            <FileText className="h-4 w-4" />
            Generate Bill
          </Button>
        </div>
      </div>
    </main>
  )
}

function SummaryRow({
  label,
  value,
  strong,
}: {
  label: string
  value: string
  strong?: boolean
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className={strong ? "font-semibold text-foreground" : "text-muted-foreground"}>{label}</dt>
      <dd className={`tabular-nums ${strong ? "font-semibold text-foreground" : "text-foreground"}`}>
        {value}
      </dd>
    </div>
  )
}
