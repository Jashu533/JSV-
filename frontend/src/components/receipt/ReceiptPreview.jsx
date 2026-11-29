import React, { useRef } from "react";
import { Printer, X } from "lucide-react";
import FeeReceipt from "./FeeReceipt";

export default function ReceiptPreview({ student, receiptNo, issuedAt, onClose, onPrint }) {
  const printAreaRef = useRef(null);

  // Chrome can snapshot the page for printing before an <img> has finished
  // loading/decoding, even if it already displays fine on screen. Wait for
  // every image inside the receipt to fully decode before actually printing.
  async function handlePrintClick() {
    const container = printAreaRef.current;
    if (container) {
      const images = Array.from(container.querySelectorAll("img"));
      await Promise.all(
        images.map((img) => {
          if (img.complete && img.naturalWidth > 0) return Promise.resolve();
          if (typeof img.decode === "function") {
            return img.decode().catch(() => {});
          }
          return new Promise((resolve) => {
            img.addEventListener("load", resolve, { once: true });
            img.addEventListener("error", resolve, { once: true });
          });
        })
      );
    }
    onPrint();
  }

  return (
    <div className="receipt-overlay">
      <div className="receipt-toolbar">
        <strong>Fees Receipt</strong>
        <div>
          <button onClick={handlePrintClick}>
            <Printer size={18} />
            Print / Save PDF
          </button>
          <button onClick={onClose}>
            <X size={18} />
            Close
          </button>
        </div>
      </div>
      <div ref={printAreaRef}>
        <FeeReceipt student={student} receiptNo={receiptNo} issuedAt={issuedAt} />
      </div>
    </div>
  );
}