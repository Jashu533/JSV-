import React from "react";
import Field from "./Field";
import { currency } from "../../utils/helpers";

export default function FeeEditor({ title, fee, balance, onChange }) {
  return (
    <div className="fee-card">
      <h4>{title}</h4>
      <div className="fee-inputs">
        <Field label="Total Fee (₹)">
          <input
            type="number"
            min="0"
            value={fee.total}
            onChange={(e) => onChange("total", e.target.value)}
            placeholder="0.00"
          />
        </Field>
        <Field label="Paid Fee (₹)">
          <input
            type="number"
            min="0"
            value={fee.paid}
            onChange={(e) => onChange("paid", e.target.value)}
            placeholder="0.00"
          />
        </Field>
      </div>
      <p>
        Balance: <strong>{currency(balance)}</strong>
      </p>
    </div>
  );
}