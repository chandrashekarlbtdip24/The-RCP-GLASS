"use client"

import { Trash2, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  type LineItem,
  type Thickness,
  type Unit,
  THICKNESS_OPTIONS,
  computeItem,
  formatINR,
} from "@/lib/glass-calc"

interface Props {
  items: LineItem[]
  onChange: (items: LineItem[]) => void
}

export function LineItemsTable({ items, onChange }: Props) {
  function update(id: string, patch: Partial<LineItem>) {
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  }

  function addRow() {
    onChange([
      ...items,
      {
        id: crypto.randomUUID(),
        thickness: "5mm",
        unit: "inch",
        width: 0,
        height: 0,
        quantity: 1,
        holes: 0,
        price: 0,
      },
    ])
  }

  function removeRow(id: string) {
    onChange(items.filter((it) => it.id !== id))
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-secondary text-secondary-foreground">
              <th className="whitespace-nowrap px-2 py-2 text-left font-medium">Thickness</th>
              <th className="whitespace-nowrap px-2 py-2 text-left font-medium">Unit</th>
              <th className="whitespace-nowrap px-2 py-2 text-center font-medium">W</th>
              <th className="whitespace-nowrap px-2 py-2 text-center font-medium">H</th>
              <th className="whitespace-nowrap bg-primary/10 px-2 py-2 text-center font-medium">W (mm)</th>
              <th className="whitespace-nowrap bg-primary/10 px-2 py-2 text-center font-medium">H (mm)</th>
              <th className="whitespace-nowrap bg-primary/15 px-2 py-2 text-center font-medium">W+3 (mm)</th>
              <th className="whitespace-nowrap bg-primary/15 px-2 py-2 text-center font-medium">H+3 (mm)</th>
              <th className="whitespace-nowrap px-2 py-2 text-center font-medium">Qty</th>
              <th className="whitespace-nowrap px-2 py-2 text-center font-medium">H (hole)</th>
              <th className="whitespace-nowrap px-2 py-2 text-center font-medium">SQ.MT</th>
              <th className="whitespace-nowrap px-2 py-2 text-center font-medium">Price</th>
              <th className="whitespace-nowrap px-2 py-2 text-right font-medium">NET Amount</th>
              <th className="px-2 py-2" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const c = computeItem(item)
              return (
                <tr key={item.id} className="border-t border-border align-middle">
                  <td className="px-1 py-1">
                    <Select
                      value={item.thickness}
                      onValueChange={(v) => update(item.id, { thickness: v as Thickness })}
                    >
                      <SelectTrigger className="h-9 w-[88px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {THICKNESS_OPTIONS.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-1 py-1">
                    <Select
                      value={item.unit}
                      onValueChange={(v) => update(item.id, { unit: v as Unit })}
                    >
                      <SelectTrigger className="h-9 w-[78px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="inch">inch</SelectItem>
                        <SelectItem value="mm">mm</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-1 py-1">
                    <Input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      value={item.width || ""}
                      onChange={(e) => update(item.id, { width: Number(e.target.value) })}
                      className="h-9 w-[72px] text-center"
                    />
                  </td>
                  <td className="px-1 py-1">
                    <Input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      value={item.height || ""}
                      onChange={(e) => update(item.id, { height: Number(e.target.value) })}
                      className="h-9 w-[72px] text-center"
                    />
                  </td>
                  <td className="bg-primary/5 px-2 py-1 text-center tabular-nums">{c.widthMm}</td>
                  <td className="bg-primary/5 px-2 py-1 text-center tabular-nums">{c.heightMm}</td>
                  <td className="bg-primary/10 px-2 py-1 text-center font-medium tabular-nums">{c.widthChgMm}</td>
                  <td className="bg-primary/10 px-2 py-1 text-center font-medium tabular-nums">{c.heightChgMm}</td>
                  <td className="px-1 py-1">
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      value={item.quantity || ""}
                      onChange={(e) => update(item.id, { quantity: Number(e.target.value) })}
                      className="h-9 w-[60px] text-center"
                    />
                  </td>
                  <td className="px-1 py-1">
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      value={item.holes || ""}
                      onChange={(e) => update(item.id, { holes: Number(e.target.value) })}
                      className="h-9 w-[60px] text-center"
                    />
                  </td>
                  <td className="px-2 py-1 text-center font-medium tabular-nums">{c.sqMt.toFixed(3)}</td>
                  <td className="px-1 py-1">
                    <Input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      value={item.price || ""}
                      onChange={(e) => update(item.id, { price: Number(e.target.value) })}
                      className="h-9 w-[84px] text-right"
                    />
                  </td>
                  <td className="px-2 py-1 text-right font-semibold tabular-nums">{formatINR(c.netAmount)}</td>
                  <td className="px-1 py-1 text-center">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => removeRow(item.id)}
                      aria-label="Remove row"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              )
            })}
            {items.length === 0 && (
              <tr>
                <td colSpan={14} className="px-3 py-6 text-center text-muted-foreground">
                  No glass items yet. Click “Add Glass Item” to begin.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Button type="button" variant="outline" onClick={addRow} className="gap-2">
        <Plus className="h-4 w-4" />
        Add Glass Item
      </Button>
    </div>
  )
}
