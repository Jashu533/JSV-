import React from "react";

const Panel = React.forwardRef(function Panel({ children, className = "" }, ref) {
  return (
    <section ref={ref} className={`panel ${className}`}>
      {children}
    </section>
  );
});

export default Panel;