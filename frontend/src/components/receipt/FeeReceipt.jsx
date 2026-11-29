import React from "react";
import { schoolInfo, receiptParticulars } from "../../constants/data";
import { plainCurrency } from "../../utils/helpers";

export default function FeeReceipt({ student, receiptNo, issuedAt }) {
  const feeRows = receiptParticulars.map((item) => ({
    label: item.label,
    fee: student.fees?.[item.key] || { total: 0, paid: 0, balance: 0 },
  }));
  const totals = feeRows.reduce(
    (acc, row) => {
      acc.total += row.fee.total;
      acc.paid += row.fee.paid;
      acc.balance += row.fee.balance;
      return acc;
    },
    { total: 0, paid: 0, balance: 0 }
  );
  const today = (issuedAt ? new Date(issuedAt) : new Date()).toLocaleDateString("en-GB").replaceAll("/", "-");

  const displayReceiptNo =
    receiptNo ?? (student.id?.startsWith("demo") ? "1" : student.id?.slice(-5).toUpperCase());

  const standard = student.class_name?.replace(" Class", "") || student.class_name;

  return (
    <section className="receipt-print-area">
      <div className="receipt-paper">
        <header className="receipt-head">
          <div className="receipt-logo">
            {/* Circular clipping moved to this wrapper div instead of the
                <img> itself -- Chrome has a known print-rendering bug where
                border-radius + object-fit directly on an <img> can fail to
                print even though it displays fine on screen. */}
            <div className="receipt-logo-circle">
              <img
                src={window.location.origin + "/assets/school-logo.jpg"}
                alt="School logo"
                className="receipt-logo-photo"
                crossOrigin="anonymous"
              />
            </div>
            <small>School</small>
          </div>
          <div className="school-copy">
            <h1>{schoolInfo.name}</h1>
            <h2>{schoolInfo.subtitle}</h2>
            <p>{schoolInfo.address}</p>
            <p>Phone No. : {schoolInfo.phone}</p>
          </div>
        </header>
        <div className="receipt-meta">
          <span>
            <b>Receipt No. :</b> {displayReceiptNo}
          </span>
          <span>
            <b>DATE:</b> {today}
          </span>
          <span>
            <b>GR No.</b> {student.roll_number}
          </span>
        </div>
        <div className="receipt-student">
          <span>
            <b>Name :</b> {student.name}
          </span>
          <span>
            <b>Std. :</b> {standard}
          </span>
          <span>
            <b>Div. :</b> {student.division || "—"}
          </span>
        </div>
        <table className="receipt-table">
          <colgroup>
            <col className="sr-col" />
            <col className="particular-col" />
            <col className="amount-col" />
            <col className="pending-col" />
          </colgroup>
          <thead>
            <tr>
              <th>Sr.</th>
              <th>Particulars</th>
              <th>Amount</th>
              <th>Pending Amount</th>
            </tr>
          </thead>
          <tbody>
            {feeRows.map((row, index) => (
              <tr key={row.label}>
                <td>{index + 1}</td>
                <td>{row.label}</td>
                <td>{plainCurrency(row.fee.total)}</td>
                <td>{plainCurrency(row.fee.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="receipt-summary">
          <div>
            <p>
              <b>Payment By :</b>
            </p>
            <p className="receipt-date">{new Date().toLocaleDateString("en-US")}</p>
          </div>
          <div>
            <p>
              Total Amount&nbsp;&nbsp; Rs. <b>{plainCurrency(totals.total)}</b>
            </p>
            <p>
              <b>Fees Paid Amount</b> <b>{plainCurrency(totals.paid)}</b>
            </p>
            <p>
              Fees Balance Amount <u>{plainCurrency(totals.balance)}</u>
            </p>
          </div>
        </div>
        <footer className="receipt-footer">
          <div>
            <span>Fees/Amount once paid will not be refundable or transferable.</span>
            <span className="hm-signature">
              <img
                src="/assets/hm-signature-clean.png"
                alt="Head Mistress signature"
                onError={(e) => {
                  e.target.style.visibility = "hidden";
                }}
              />
              <b>Signature of HM</b>
            </span>
          </div>
        </footer>
      </div>
    </section>
  );
}