export function currency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

export function plainCurrency(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: Number(value || 0) % 1 === 0 ? 0 : 2,
  });
}

export function numberValue(value) {
  return Number(value || 0);
}

export function withBalances(fees) {
  return Object.fromEntries(
    Object.entries(fees).map(([key, fee]) => [
      key,
      {
        total: numberValue(fee.total),
        paid: numberValue(fee.paid),
        balance: Math.max(numberValue(fee.total) - numberValue(fee.paid), 0),
      },
    ])
  );
}

export function studentTotals(student) {
  const fees = student.fees || {};
  return Object.values(fees).reduce(
    (acc, f) => {
      acc.total += numberValue(f.total);
      acc.paid += numberValue(f.paid);
      acc.balance += numberValue(f.balance ?? Math.max(numberValue(f.total) - numberValue(f.paid), 0));
      return acc;
    },
    { total: 0, paid: 0, balance: 0 }
  );
}