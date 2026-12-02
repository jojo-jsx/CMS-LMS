function formatNaira(amount) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(amount);
}

function statusBadge(status) {
  const slug = status.toLowerCase().replace(/[()]/g, "").replace(/\s+/g, "-");
  return `<span class="badge badge--${slug}">${status}</span>`;
}