import React, { useEffect, useState } from "react";
import type { QuoteList } from "../types";

const money = (cents: number) =>
  "$" + (cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2 });

// Accessible comparison table: labelled controls, aria-live summary,
// warnings as text (never colour alone).
export default function QuoteComparison() {
  const [budget, setBudget] = useState("");
  const [sort, setSort] = useState("value");
  const [data, setData] = useState<QuoteList | null>(null);

  useEffect(() => {
    const qs = new URLSearchParams({ sort });
    if (budget) qs.set("budgetCents", String(Math.round(Number(budget) * 100)));
    fetch(`/api/quotes?${qs}`).then((r) => r.json()).then(setData);
  }, [budget, sort]);

  return (
    <main>
      <h1>Insurance Quote Comparison Tool</h1>
      <p>Sample/fake quotes only — not real offers or financial advice.</p>
      <label>
        Max monthly budget ($)
        <input type="number" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} />
      </label>
      <label>
        Sort
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="value">Best value</option>
          <option value="cheapest">Cheapest premium</option>
          <option value="costPerThousand">Cost per $1,000</option>
          <option value="coverage">Most coverage</option>
        </select>
      </label>
      <p aria-live="polite">
        {data ? `${data.count} quote(s). Best value: ${data.highlights.bestValueId}.` : "Loading…"}
      </p>
      <table>
        <caption>Sample quotes normalized by cost per $1,000 of coverage</caption>
        <thead>
          <tr><th scope="col">Quote</th><th scope="col">Coverage</th><th scope="col">Monthly</th>
          <th scope="col">Per $1,000/yr</th><th scope="col">Value score</th><th scope="col">Warnings</th></tr>
        </thead>
        <tbody>
          {data?.quotes.map((q) => (
            <tr key={q.id}>
              <td>{q.id} — {q.carrier} {q.product}</td>
              <td>{money(q.coverageCents)}</td>
              <td>{money(q.monthlyPremiumCents)}</td>
              <td>{money(q.costPerThousandCents)}</td>
              <td>{q.valueScore}/100</td>
              <td>{q.warnings.join(" ") || "None"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
