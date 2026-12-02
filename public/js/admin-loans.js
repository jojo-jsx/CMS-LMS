// MOCK DATA: shaped like DESIGN_SYSTEM.md section 9. Replace with an API response later.
// Approved loans with NO schedule yet (not Active until the simulated disbursement is recorded).
const awaitingDisbursement = [
  { id: 4, application_id: 4, reference_no: "LN-2026-0004", customer_name: "Tamuno Briggs", loan_type_name: "Mortgage", principal: 2000000, annual_rate: 8, duration_months: 24, total_due: 2160000, status: "Approved (not active)" }
];

// Active / Overdue loans. progress_pct is supplied by the backend (display only).
const activeLoans = [
  { id: 1, reference_no: "LN-2026-0001", customer_name: "Chidinma Okafor", principal: 500000, total_due: 560000, amount_paid: 93333.34, balance: 466666.66, status: "Active", disbursed_at: "2026-09-19", duration_months: 12, progress_pct: 17, next_payment_reference: "RP-2026-0004" },
  { id: 2, reference_no: "LN-2026-0002", customer_name: "Tamuno Briggs", principal: 1500000, total_due: 1725000, amount_paid: 0, balance: 1725000, status: "Overdue", progress_pct: 0, next_payment_reference: "RP-2026-0004" },
  { id: 5, reference_no: "LN-2026-0005", customer_name: "Tamuno Briggs", principal: 600000, total_due: 627000, amount_paid: 104500, balance: 522500, status: "Active", progress_pct: 17, next_payment_reference: "RP-2026-0004" }
];

// Schedules exist only for Active loans. Only LN-2026-0001 is filled in for this mock.
const dueDates = ["2026-10-19", "2026-11-19", "2026-12-19", "2027-01-19", "2027-02-19", "2027-03-19", "2027-04-19", "2027-05-19", "2027-06-19", "2027-07-19", "2027-08-19", "2027-09-19"];
const repaymentSchedules = {
  1: dueDates.map(function (d, i) {
    var due = i === 11 ? 46666.63 : 46666.67;
    var paid = i < 2;
    return { id: i + 1, loan_id: 1, installment_no: i + 1, due_date: d, amount_due: due, amount_paid: paid ? due : 0, status: paid ? "Paid" : "Pending" };
  })
};

let selectedLoanId = activeLoans[0].id;

function selectedLoan() {
  return activeLoans.find(function (l) { return l.id === selectedLoanId; });
}

function renderAwaiting() {
  var box = document.getElementById("awaiting");
  document.getElementById("awaiting-count").textContent = awaitingDisbursement.length + " loan(s)";
  if (!awaitingDisbursement.length) {
    box.innerHTML = '<div class="empty"><h3>Nothing awaiting disbursement</h3><p class="text-sm text-muted">Approved applications with a loan attached will appear here until the simulated disbursement is recorded.</p></div>';
    return;
  }
  box.innerHTML = awaitingDisbursement.map(function (l) {
    return '<div class="loan-card">' +
      '<div class="row row--between"><div><div class="person__name">' + escapeHtml(l.customer_name) + '</div>' +
      '<div class="text-xs text-muted">' + l.reference_no + " &middot; " + l.loan_type_name + "</div></div>" + statusBadge(l.status) + "</div>" +
      '<div class="terms">' +
      '<div><div class="text-xs text-muted">Principal</div><div class="money">' + formatNaira(l.principal) + "</div></div>" +
      '<div><div class="text-xs text-muted">Annual rate</div><div>' + l.annual_rate + "% flat</div></div>" +
      '<div><div class="text-xs text-muted">Total due</div><div class="money">' + formatNaira(l.total_due) + "</div></div>" +
      '<div><div class="text-xs text-muted">Duration</div><div>' + l.duration_months + " months</div></div></div>" +
      '<button type="button" class="btn btn--primary btn--block" data-loan-id="' + l.id + '"><span class="tag-simulated">Simulated</span> Record disbursement</button>' +
      '<span class="hint">The loan becomes Active only after disbursement is recorded. No real money moves.</span></div>';
  }).join("");
}

function renderLoans() {
  document.getElementById("loan-body").innerHTML = activeLoans.map(function (l) {
    var sel = l.id === selectedLoanId;
    return '<tr class="row-select' + (sel ? " is-selected" : "") + '" data-id="' + l.id + '" tabindex="0" aria-selected="' + sel + '">' +
      '<td><div class="person__name">' + escapeHtml(l.customer_name) + '</div><div class="text-xs text-muted">' + l.reference_no + "</div>" +
      "<div>" + statusBadge(l.status) + '</div><div class="progress" aria-hidden="true"><div class="progress__bar" style="width:' + l.progress_pct + '%"></div></div></td>' +
      '<td class="num money">' + formatNaira(l.principal) + '</td><td class="num money">' + formatNaira(l.total_due) + "</td>" +
      '<td class="num money money--paid">' + formatNaira(l.amount_paid) + '</td><td class="num money">' + formatNaira(l.balance) + "</td></tr>";
  }).join("");
}

function renderRepayment() {
  var l = selectedLoan();
  var sched = repaymentSchedules[l.id] || [];
  var unpaid = sched.filter(function (s) { return s.status !== "Paid"; });

  var disbursed = l.disbursed_at ? '<div class="text-xs text-muted">Disbursed ' + formatDate(l.disbursed_at) + " &middot; " + l.duration_months + " monthly instalments</div>" : "";
  document.getElementById("summary").innerHTML =
    '<div class="summary__row"><span>Amount paid</span><span class="money money--paid">' + formatNaira(l.amount_paid) + "</span></div>" +
    '<div class="summary__row"><span>Outstanding balance</span><span class="money">' + formatNaira(l.balance) + "</span></div>" + disbursed;

  var select = document.getElementById("schedule_id");
  select.innerHTML = '<option value="">Choose an instalment</option>' + unpaid.map(function (s) {
    return '<option value="' + s.id + '">#' + s.installment_no + " &middot; " + formatDate(s.due_date) + " &middot; " + formatNaira(s.amount_due) + "</option>";
  }).join("");
  select.disabled = !unpaid.length;

  var amount = document.getElementById("amount");
  amount.max = l.balance; // the backend still checks this
  amount.value = unpaid.length ? unpaid[0].amount_due : "";
  document.getElementById("reference_no").value = l.next_payment_reference;
}

function renderSchedule() {
  var l = selectedLoan();
  var sched = repaymentSchedules[l.id];
  document.getElementById("schedule-sub").textContent = "Instalments for " + l.reference_no;
  var box = document.getElementById("schedule");
  if (!sched) {
    box.innerHTML = '<div class="empty">Schedule data is not included in this mock for ' + l.reference_no + ".</div>";
    return;
  }
  box.innerHTML = '<div class="table-wrap"><table class="table"><thead><tr><th>#</th><th>Due date</th><th>Due</th><th>Paid</th><th>Status</th></tr></thead><tbody>' +
    sched.map(function (s) {
      return "<tr><td>" + s.installment_no + "</td><td>" + formatDate(s.due_date) + '</td><td class="money">' + formatNaira(s.amount_due) +
        '</td><td class="money">' + formatNaira(s.amount_paid) + "</td><td>" + statusBadge(s.status) + "</td></tr>";
    }).join("") + "</tbody></table></div>";
}

function selectLoan(id) {
  selectedLoanId = id;
  renderLoans();
  renderRepayment();
  renderSchedule();
}

var loanBody = document.getElementById("loan-body");
loanBody.addEventListener("click", function (e) {
  var tr = e.target.closest("tr[data-id]");
  if (tr) selectLoan(Number(tr.getAttribute("data-id")));
});
loanBody.addEventListener("keydown", function (e) {
  if (e.key !== "Enter" && e.key !== " ") return;
  var tr = e.target.closest("tr[data-id]");
  if (tr) { e.preventDefault(); selectLoan(Number(tr.getAttribute("data-id"))); }
});

document.getElementById("schedule_id").addEventListener("change", function (e) {
  var sched = repaymentSchedules[selectedLoanId] || [];
  var chosen = sched.find(function (s) { return String(s.id) === e.target.value; });
  if (chosen) document.getElementById("amount").value = chosen.amount_due;
});

// Prototype only: the real disbursement and repayment are saved and calculated by the backend.
document.getElementById("repayment-form").addEventListener("submit", function (e) { e.preventDefault(); });

renderAwaiting();
selectLoan(selectedLoanId);
