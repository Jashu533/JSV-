import React from "react";

export default function SectionTitle({ number, title }) {
  return (
    <div className="section-title">
      <h2>
        {number ? `${number}. ` : ""}
        {title}
      </h2>
      <span />
    </div>
  );
}