export const THICKNESS_OPTIONS = ["5mm", "6mm", "8mm","10mm", "12mm"] as const
export type Thickness = (typeof THICKNESS_OPTIONS)[number]

export type Unit = "inch" | "mm"

export interface LineItem {
  id: string
  thickness: Thickness
  unit: Unit
  width: number // raw input in `unit`
  height: number // raw input in `unit`
  quantity: number
  holes: number // number of holes per piece
  price: number // price per square meter
}

export const MM_PER_INCH = 25.4
export const SQM_TO_SQFT = 10.7639

export function toMm(value: number, unit: Unit): number {
  if (!value) return 0
  return unit === "inch" ? value * MM_PER_INCH : value
}

// First conversion column: raw input -> mm (integer)
export function mmInteger(value: number, unit: Unit): number {
  return Math.round(toMm(value, unit))
}

// Chargeable conversion column: (raw input + 3) -> mm (integer)
export function chargeableMmInteger(value: number, unit: Unit): number {
  if (!value) return 0
  return Math.round(toMm(value + 3, unit))
}

export interface ComputedItem extends LineItem {
  widthMm: number
  heightMm: number
  widthChgMm: number
  heightChgMm: number
  sqMt: number // chargeable area * quantity
  netAmount: number
}

export function computeItem(item: LineItem): ComputedItem {
  const widthMm = mmInteger(item.width, item.unit)
  const heightMm = mmInteger(item.height, item.unit)
  const widthChgMm = chargeableMmInteger(item.width, item.unit)
  const heightChgMm = chargeableMmInteger(item.height, item.unit)
  const sqMt = (widthChgMm / 1000) * (heightChgMm / 1000) * (item.quantity || 0)
  const netAmount = sqMt * (item.price || 0)
  return {
    ...item,
    widthMm,
    heightMm,
    widthChgMm,
    heightChgMm,
    sqMt,
    netAmount,
  }
}

export interface ThicknessGroup {
  thickness: Thickness
  items: ComputedItem[]
  totalSqMt: number
  totalSqFt: number
  totalNet: number
}

export function groupByThickness(items: LineItem[]): ThicknessGroup[] {
  const computed = items.map(computeItem)
  const groups: ThicknessGroup[] = []
  for (const t of THICKNESS_OPTIONS) {
    const groupItems = computed.filter((i) => i.thickness === t)
    if (groupItems.length === 0) continue
    const totalSqMt = groupItems.reduce((s, i) => s + i.sqMt, 0)
    const totalNet = groupItems.reduce((s, i) => s + i.netAmount, 0)
    groups.push({
      thickness: t,
      items: groupItems,
      totalSqMt,
      totalSqFt: totalSqMt * SQM_TO_SQFT,
      totalNet,
    })
  }
  return groups
}

export interface BillSummary {
  totalHoles: number
  holePrice: number
  holeTotal: number
  thicknessNetTotal: number
  subtotal: number // thickness totals + holes
  handling: number
  insurance: number
  grandSubtotal: number // subtotal + handling + insurance
  sgst: number
  cgst: number
  preRoundTotal: number
  roundOff: number
  grandTotal: number
}

export function computeSummary(
  items: LineItem[],
  opts: { holePrice: number; handling: number; insurance: number },
): BillSummary {
  const groups = groupByThickness(items)
  const thicknessNetTotal = groups.reduce((s, g) => s + g.totalNet, 0)
  const totalHoles = items.reduce(
    (s, i) => s + (i.quantity || 0) * (i.holes || 0),
    0,
  )
  const holeTotal = totalHoles * (opts.holePrice || 0)
  const subtotal = thicknessNetTotal + holeTotal
  const grandSubtotal = subtotal + (opts.handling || 0) + (opts.insurance || 0)
  const sgst = grandSubtotal * 0.09
  const cgst = grandSubtotal * 0.09
  const preRoundTotal = grandSubtotal + sgst + cgst
  const grandTotal = Math.round(preRoundTotal)
  const roundOff = grandTotal - preRoundTotal
  return {
    totalHoles,
    holePrice: opts.holePrice || 0,
    holeTotal,
    thicknessNetTotal,
    subtotal,
    handling: opts.handling || 0,
    insurance: opts.insurance || 0,
    grandSubtotal,
    sgst,
    cgst,
    preRoundTotal,
    roundOff,
    grandTotal,
  }
}

export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value || 0)
}

export interface CustomerInfo {
  firstName: string
  lastName: string
  street: string
  houseNumber: string
  state: string
  district: string
  pincode: string
  mobile: string
  email: string
}

export function emptyCustomer(): CustomerInfo {
  return {
    firstName: "",
    lastName: "",
    street: "",
    houseNumber: "",
    state: "",
    district: "",
    pincode: "",
    mobile: "",
    email: "",
  }
}
