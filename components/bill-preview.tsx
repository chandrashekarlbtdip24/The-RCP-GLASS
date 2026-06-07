"use client"

import {
  type LineItem,
  type CustomerInfo,
  type BillSummary,
  groupByThickness,
  formatINR,
} from "@/lib/glass-calc"

const COMPANY = {
  name: "RCP SAFETY GLASS",
  email: "",
}

const TERMS = [
  "Payment Terms: 50% Advance and 50% before delivery.",
  "Please check the Sizes, Specification, Quantity and Rates before confirmation.",
  "Mode of Payment : RTGS / NEFT / Bank / UPI.",
  "We are not responsible for any breakages after or during Transit.",
  "Proforma Invoice is valid for 10 Days.",
  "Billing as per Proforma Invoice only.",
  "All unloading should be done by customer.",
  "Balance amount should be paid before billing.",
  "All disputes subject to Davanagere jurisdiction.",
]

function PartyBlock({ title, c }: { title: string; c: CustomerInfo }) {
  const name = [c.firstName, c.lastName].filter(Boolean).join(" ")
  const addr = [c.houseNumber, c.street].filter(Boolean).join(", ")
  const region = [c.district, c.state, c.pincode].filter(Boolean).join(", ")
  return (
    <div className="flex-1 border border-neutral-300 p-3">
      <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-neutral-700">{title}</p>
      <p className="text-[12px] font-semibold text-neutral-900">{name || "—"}</p>
      {addr && <p className="text-[11px] text-neutral-700">{addr}</p>}
      {region && <p className="text-[11px] text-neutral-700">{region}</p>}
      {c.mobile && <p className="text-[11px] text-neutral-700">Mob: {c.mobile}</p>}
      {c.email && <p className="text-[11px] text-neutral-700">{c.email}</p>}
    </div>
  )
}

interface Props {
  items: LineItem[]
  billTo: CustomerInfo
  deliveryTo: CustomerInfo
  summary: BillSummary
  proformaNo: string
  preparedBy: string
  date: string
}

export function BillPreview({
  items,
  billTo,
  deliveryTo,
  summary,
  proformaNo,
  preparedBy,
  date,
}: Props) {
  const groups = groupByThickness(items)

  return (
    <div id="printable-bill" className="mx-auto max-w-[820px] bg-white p-8 text-neutral-900">
      {/* Header: company + factory job / prepared by / proforma */}
      <div className="border-b-2 border-neutral-800 pb-3">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900">{COMPANY.name}</h1>
          <p className="text-[12px] text-neutral-600">{COMPANY.email}</p>
        </div>
        <div className="mt-3 grid grid-cols-3 items-start text-[12px]">
          <div className="text-left">
            <span className="font-semibold">Proforma No: </span>
            <span>{proformaNo || "—"}</span>
            <div className="mt-1">
              <span className="font-semibold">Date: </span>
              <span>{date}</span>
            </div>
          </div>
          <div className="text-center">
            <span className="font-semibold">Prepared By : </span>
            <span>{preparedBy || "—"}</span>
          </div>
          <div className="text-right">
            <span className="font-bold uppercase tracking-wide">[ Factory Job ]</span>
          </div>
        </div>
      </div>

      {/* Customer tables */}
      <div className="mt-4 flex gap-3">
        <PartyBlock title="Bill To" c={billTo} />
        <PartyBlock title="Delivery To" c={deliveryTo} />
      </div>

      {/* Per-thickness item tables */}
      <div className="mt-5 space-y-5">
        {groups.map((g) => (
          <div key={g.thickness}>
            <p className="mb-1 text-[12px] font-bold text-neutral-800">
              Glass Thickness: {g.thickness}
            </p>
            <table className="w-full border-collapse text-[11px]">
              <thead>
                <tr className="bg-neutral-100 text-neutral-700">
                  <th className="border border-neutral-300 px-1.5 py-1 text-left">#</th>
                  <th className="border border-neutral-300 px-1.5 py-1 text-center">W</th>
                  <th className="border border-neutral-300 px-1.5 py-1 text-center">H</th>
                  <th className="border border-neutral-300 px-1.5 py-1 text-center">W (mm)</th>
                  <th className="border border-neutral-300 px-1.5 py-1 text-center">H (mm)</th>
                  <th className="border border-neutral-300 px-1.5 py-1 text-center">W+3 (mm)</th>
                  <th className="border border-neutral-300 px-1.5 py-1 text-center">H+3 (mm)</th>
                  <th className="border border-neutral-300 px-1.5 py-1 text-center">Qty</th>
                  <th className="border border-neutral-300 px-1.5 py-1 text-center">Hole</th>
                  <th className="border border-neutral-300 px-1.5 py-1 text-center">SQ.MT</th>
                  <th className="border border-neutral-300 px-1.5 py-1 text-right">Price</th>
                  <th className="border border-neutral-300 px-1.5 py-1 text-right">NET</th>
                </tr>
              </thead>
              <tbody>
                {g.items.map((it, idx) => (
                  <tr key={it.id}>
                    <td className="border border-neutral-300 px-1.5 py-1">{idx + 1}</td>
                    <td className="border border-neutral-300 px-1.5 py-1 text-center">
                      {it.width}
                    </td>
                    <td className="border border-neutral-300 px-1.5 py-1 text-center">
                      {it.height}
                    </td>
                    <td className="border border-neutral-300 px-1.5 py-1 text-center tabular-nums">
                      {it.widthMm}
                    </td>
                    <td className="border border-neutral-300 px-1.5 py-1 text-center tabular-nums">
                      {it.heightMm}
                    </td>
                    <td className="border border-neutral-300 px-1.5 py-1 text-center tabular-nums">
                      {it.widthChgMm}
                    </td>
                    <td className="border border-neutral-300 px-1.5 py-1 text-center tabular-nums">
                      {it.heightChgMm}
                    </td>
                    <td className="border border-neutral-300 px-1.5 py-1 text-center tabular-nums">
                      {it.quantity}
                    </td>
                    <td className="border border-neutral-300 px-1.5 py-1 text-center tabular-nums">
                      {it.holes}
                    </td>
                    <td className="border border-neutral-300 px-1.5 py-1 text-center tabular-nums">
                      {it.sqMt.toFixed(3)}
                    </td>
                    <td className="border border-neutral-300 px-1.5 py-1 text-right tabular-nums">
                      {formatINR(it.price)}
                    </td>
                    <td className="border border-neutral-300 px-1.5 py-1 text-right tabular-nums">
                      {formatINR(it.netAmount)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-neutral-50 font-semibold">
                  <td className="border border-neutral-300 px-1.5 py-1 text-right" colSpan={9}>
                    Total ({g.thickness})
                  </td>
                  <td className="border border-neutral-300 px-1.5 py-1 text-center tabular-nums">
                    {g.totalSqMt.toFixed(3)}
                  </td>
                  <td className="border border-neutral-300 px-1.5 py-1" />
                  <td className="border border-neutral-300 px-1.5 py-1 text-right tabular-nums">
                    {formatINR(g.totalNet)}
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-1 text-right text-[11px] text-neutral-600">
              Square Feet ({g.thickness}):{" "}
              <span className="font-semibold text-neutral-800">{g.totalSqFt.toFixed(2)} sq.ft</span>
            </p>
          </div>
        ))}
        {groups.length === 0 && (
          <p className="text-center text-[12px] text-neutral-500">No glass items added.</p>
        )}
      </div>

      {/* Summary table */}
      <div className="mt-6 flex justify-end">
        <table className="w-full max-w-[420px] border-collapse text-[11px]">
          <tbody>
            <tr>
              <td className="border border-neutral-300 px-2 py-1 font-medium">
                Hole (H) — {summary.totalHoles} hole(s) @ {formatINR(summary.holePrice)}
              </td>
              <td className="border border-neutral-300 px-2 py-1 text-right tabular-nums">
                {formatINR(summary.holeTotal)}
              </td>
            </tr>
            <tr>
              <td className="border border-neutral-300 px-2 py-1 font-medium">Subtotal</td>
              <td className="border border-neutral-300 px-2 py-1 text-right tabular-nums">
                {formatINR(summary.subtotal)}
              </td>
            </tr>
            <tr>
              <td className="border border-neutral-300 px-2 py-1 font-medium">Handling Charges</td>
              <td className="border border-neutral-300 px-2 py-1 text-right tabular-nums">
                {formatINR(summary.handling)}
              </td>
            </tr>
            <tr>
              <td className="border border-neutral-300 px-2 py-1 font-medium">Insurance Charges</td>
              <td className="border border-neutral-300 px-2 py-1 text-right tabular-nums">
                {formatINR(summary.insurance)}
              </td>
            </tr>
            <tr className="bg-neutral-50 font-semibold">
              <td className="border border-neutral-300 px-2 py-1">Grand Subtotal</td>
              <td className="border border-neutral-300 px-2 py-1 text-right tabular-nums">
                {formatINR(summary.grandSubtotal)}
              </td>
            </tr>
            <tr>
              <td className="border border-neutral-300 px-2 py-1 font-medium">SGST (9%)</td>
              <td className="border border-neutral-300 px-2 py-1 text-right tabular-nums">
                {formatINR(summary.sgst)}
              </td>
            </tr>
            <tr>
              <td className="border border-neutral-300 px-2 py-1 font-medium">CGST (9%)</td>
              <td className="border border-neutral-300 px-2 py-1 text-right tabular-nums">
                {formatINR(summary.cgst)}
              </td>
            </tr>
            <tr>
              <td className="border border-neutral-300 px-2 py-1 font-medium">RoundOff</td>
              <td className="border border-neutral-300 px-2 py-1 text-right tabular-nums">
                {summary.roundOff >= 0 ? "+" : "-"}
                {formatINR(Math.abs(summary.roundOff))}
              </td>
            </tr>
            <tr className="bg-neutral-800 text-white">
              <td className="border border-neutral-800 px-2 py-1.5 font-bold">Grand Total</td>
              {/* smaller font so the amount fits cleanly in the printed PDF */}
              <td className="border border-neutral-800 px-2 py-1.5 text-right text-[10px] font-bold tabular-nums">
                {formatINR(summary.grandTotal)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Terms & Authority signature */}
      <div className="mt-8 flex items-end justify-between gap-6">
        <div className="text-left" style={{ breakInside: "avoid" }}>
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-neutral-800">
            Terms &amp; Conditions
          </p>
          <ol className="list-decimal space-y-0.5 pl-4 text-[10px] leading-relaxed text-neutral-700">
            {TERMS.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ol>
        </div>
        <div className="shrink-0 text-center">
          <div className="mb-1 h-12 w-40 border-b border-neutral-400" />
          <p className="text-[11px] font-medium text-neutral-700">Authority Signature</p>
          <p className="text-[10px] text-neutral-500">For {COMPANY.name}</p>
        </div>
      </div>
    </div>
  )
}
