// MOCK DATA: shaped like DESIGN_SYSTEM.md section 9. Replace with an API response later.
const applications = [
  { id: 3, reference_no: "LN-2026-0003", customer_name: "Chidinma Okafor", customer_email: "chidinma.okafor@example.com", loan_type_name: "Salary Advance", amount_requested: 200000, submitted_at: "2026-11-22", status: "Pending Review" },
  { id: 4, reference_no: "LN-2026-0004", customer_name: "Tamuno Briggs", customer_email: "tamuno.briggs@example.com", loan_type_name: "Mortgage", amount_requested: 2000000, submitted_at: "2026-11-08", status: "Approved" },
  { id: 2, reference_no: "LN-2026-0002", customer_name: "Tamuno Briggs", customer_email: "tamuno.briggs@example.com", loan_type_name: "Business", amount_requested: 1500000, submitted_at: "2026-10-29", status: "Approved" },
  { id: 1, reference_no: "LN-2026-0001", customer_name: "Chidinma Okafor", customer_email: "chidinma.okafor@example.com", loan_type_name: "Personal", amount_requested: 500000, submitted_at: "2026-10-14", status: "Approved" },
  { id: 6, reference_no: "LN-2026-0006", customer_name: "Chidinma Okafor", customer_email: "chidinma.okafor@example.com", loan_type_name: "Student", amount_requested: 120000, submitted_at: "2026-09-29", status: "Rejected" },
  { id: 5, reference_no: "LN-2026-0005", customer_name: "Tamuno Briggs", customer_email: "tamuno.briggs@example.com", loan_type_name: "Agricultural", amount_requested: 600000, submitted_at: "2026-08-22", status: "Approved" }
];

// Counts and notes come from the backend; static text from the Figma design.
const stats = [
  { label: "Pending Review applications", value: 1, delta: "+1 this week", note: "Waiting for a decision" },
  { label: "Approved (not active)", value: 1, delta: "+1 this week", note: "Awaiting simulated disbursement" },
  { label: "Active loans", value: 2, delta: "+1 this month", note: "Repaying on schedule" },
  { label: "Overdue loans", value: 1, delta: "Needs action", note: "At least one missed instalment" }
];

const recentActivity = [
  { name: "Chidinma Okafor", text: "Chidinma Okafor submitted a Salary Advance request", simulated: false, when: "18 min ago" },
  { name: "Tamuno Briggs", text: "Tamuno Briggs made a repayment of {amount}", amount: 104500, simulated: true, when: "Yesterday" },
  { name: "Amina Barikpoa", text: "Amina approved LN-2026-0004", simulated: false, when: "2 days ago" },
  { name: "Chidinma Okafor", text: "Disbursement recorded for LN-2026-0001", simulated: true, when: "4 days ago" }
];

const FILTERS = ["All", "Pending Review", "Needs Information", "Approved", "Rejected"];
let activeFilter = "All";

function reviewHref(a) {
  return "/admin/application-review.html?ref=" + encodeURIComponent(a.reference_no);
}

function personHtml(a) {
  return '<div class="person"><span class="avatar text-xs">' + getInitials(a.customer_name) + '</span>' +
    '<div class="person__text"><div class="person__name">' + escapeHtml(a.customer_name) + '</div>' +
    '<div class="person__email text-xs text-muted">' + escapeHtml(a.customer_email) + '</div></div></div>';
}

function renderStats() {
  document.getElementById("stats").innerHTML = stats.map(function (s) {
    return '<div class="stat"><div class="stat-label">' + s.label + '</div>' +
      '<div class="stat-row"><span class="stat-value">' + s.value + '</span><span class="delta text-xs">' + s.delta + '</span></div>' +
      '<p class="text-sm text-muted">' + s.note + '</p></div>';
  }).join("");
}

function renderTabs() {
  document.getElementById("filter-tabs").innerHTML = FILTERS.map(function (f) {
    var active = f === activeFilter;
    return '<button type="button" class="tab text-sm' + (active ? " is-active" : "") + '" data-filter="' + f + '" aria-pressed="' + active + '">' + f + "</button>";
  }).join("");
}

function renderApplications() {
  var rows = applications.filter(function (a) { return activeFilter === "All" || a.status === activeFilter; });
  var total = applications.length;
  document.getElementById("app-count").textContent = activeFilter === "All"
    ? total + " applications on record."
    : rows.length + " of " + total + " applications shown.";

  var body = document.getElementById("app-body");
  var list = document.getElementById("app-list");
  if (!rows.length) {
    body.innerHTML = '<tr><td colspan="7"><div class="empty">No applications with this status.</div></td></tr>';
    list.innerHTML = '<div class="empty">No applications with this status.</div>';
    return;
  }

  body.innerHTML = rows.map(function (a) {
    return "<tr><td>" + a.reference_no + "</td><td>" + personHtml(a) + "</td><td>" + a.loan_type_name + "</td>" +
      '<td class="num money">' + formatNaira(a.amount_requested) + "</td><td>" + formatDate(a.submitted_at) + "</td>" +
      "<td>" + statusBadge(a.status) + '</td><td><a class="btn btn--outline btn--sm" href="' + reviewHref(a) + '">Review &rsaquo;</a></td></tr>';
  }).join("");

  list.innerHTML = rows.map(function (a) {
    return '<div class="app-row">' +
      '<div class="app-row__line"><div class="person"><span class="avatar text-xs">' + getInitials(a.customer_name) + '</span><span class="person__name">' + escapeHtml(a.customer_name) + '</span></div><span class="money">' + formatNaira(a.amount_requested) + "</span></div>" +
      '<div class="text-sm text-muted">' + a.loan_type_name + " &middot; " + formatDate(a.submitted_at) + "</div>" +
      '<div class="app-row__line">' + statusBadge(a.status) + '<a class="btn btn--outline btn--sm" href="' + reviewHref(a) + '">Review &rarr;</a></div></div>';
  }).join("");
}

function renderActivity() {
  document.getElementById("activity").innerHTML = recentActivity.map(function (item) {
    var text = escapeHtml(item.text).replace("{amount}", item.amount != null ? formatNaira(item.amount) : "");
    return '<li class="activity__item"><span class="avatar text-xs">' + getInitials(item.name) + '</span><div>' +
      '<div class="activity__text"><span>' + text + "</span>" + (item.simulated ? '<span class="tag-simulated">Simulated</span>' : "") + "</div>" +
      '<div class="text-xs text-muted">' + item.when + "</div></div></li>";
  }).join("");
}

document.getElementById("filter-tabs").addEventListener("click", function (e) {
  var btn = e.target.closest("[data-filter]");
  if (!btn) return;
  activeFilter = btn.getAttribute("data-filter");
  renderTabs();
  renderApplications();
});

renderStats();
renderTabs();
renderApplications();
renderActivity();
