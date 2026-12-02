/* Customer pages: dashboard, apply, my loan.
   Needs formatNaira() and statusBadge() from main.js (DESIGN_SYSTEM.md section 8).
   Money shown here is whatever the backend returns. The only browser calculation
   is the estimate on the apply page, and it is labelled as an estimate. */

/* =====================================================================
   SAMPLE DATA. Clearly marked. Delete this block and set USE_SAMPLE_DATA
   to false when the backend is ready.
   ===================================================================== */
var USE_SAMPLE_DATA = true;

var SAMPLE_ME = {
  id: 1, name: "Chidinma Okafor", email: "chidinma@example.com", role: "customer",
  customer: { employment_status: "Salaried Worker", monthly_income: 450000, existing_monthly_debt: 60000 }
};

var SAMPLE_LOAN_TYPES = [
  { id: 1, name: "Personal",        description: "Everyday needs such as rent, school fees, medical bills and home repairs, repaid monthly.", default_rate: 12, min_amount: 50000,   max_amount: 2000000 },
  { id: 2, name: "Business",        description: "Room to grow your next big business idea.",   default_rate: 15, min_amount: 200000,  max_amount: 5000000 },
  { id: 3, name: "Salary Advance",  description: "Bridge the gap before your next payday.",     default_rate: 8,  min_amount: 20000,   max_amount: 300000 },
  { id: 4, name: "Student",         description: "Put your education and ambitions first.",     default_rate: 6,  min_amount: 10000,   max_amount: 150000 },
  { id: 5, name: "Mortgage",        description: "Take a step towards a place of your own.",    default_rate: 14, min_amount: 1000000, max_amount: 20000000 },
  { id: 6, name: "Agricultural",    description: "Support for your next growing season.",       default_rate: 9,  min_amount: 100000,  max_amount: 3000000 },
  { id: 7, name: "Asset Financing", description: "Get the equipment that moves you forward.",   default_rate: 13, min_amount: 150000,  max_amount: 4000000 }
];

var SAMPLE_APPLICATIONS = [
  { id: 3, reference_no: "LN-2026-0003", loan_type_id: 3, loan_type_name: "Salary Advance", amount_requested: 200000, duration_months: 6,
    purpose: "School fees for the children's second term.", employment_status: "Salaried Worker",
    monthly_income: 450000, existing_monthly_debt: 60000, status: "Pending Review", submitted_at: "2026-11-22", decision: null },
  { id: 1, reference_no: "LN-2026-0001", loan_type_id: 1, loan_type_name: "Personal", amount_requested: 500000, duration_months: 12,
    purpose: "Home repairs and a small emergency fund.", employment_status: "Salaried Worker",
    monthly_income: 450000, existing_monthly_debt: 60000, status: "Approved", submitted_at: "2026-10-14",
    decision: { decision: "Approve", remarks: "Income and existing monthly debt are within guidance for this amount. Approved as requested.", decided_at: "2026-10-16" } },
  { id: 6, reference_no: "LN-2026-0006", loan_type_id: 4, loan_type_name: "Student", amount_requested: 120000, duration_months: 6,
    purpose: "Tuition top-up.", employment_status: "Salaried Worker",
    monthly_income: 450000, existing_monthly_debt: 60000, status: "Rejected", submitted_at: "2026-09-29", decision: null }
];

var SAMPLE_LOAN = {
  id: 1, application_id: 1, reference_no: "LN-2026-0001", loan_type_name: "Personal",
  principal: 500000, annual_rate: 12, duration_months: 12, total_interest: 60000, total_due: 560000,
  amount_paid: 93333.34, balance: 466666.66, status: "Active", disbursed_at: "2026-09-19"
};

var SAMPLE_SCHEDULE = (function () {
  var dates = ["2026-10-19", "2026-11-19", "2026-12-19", "2027-01-19", "2027-02-19", "2027-03-19",
               "2027-04-19", "2027-05-19", "2027-06-19", "2027-07-19", "2027-08-19", "2027-09-19"];
  return dates.map(function (d, i) {
    var due = i === 11 ? 46666.63 : 46666.67;       /* final instalment adjusted so rows add up to 560,000 */
    var paid = i < 2;
    return { id: i + 1, loan_id: 1, installment_no: i + 1, due_date: d, amount_due: due,
             amount_paid: paid ? due : 0, status: paid ? "Paid" : "Pending" };
  });
})();
/* ===================== END SAMPLE DATA ===================== */


/* =====================================================================
   DATA FUNCTIONS. Replace the sample branch with the real fetch().
   Assumed endpoints (cookie session, JSON):
   GET  /api/me                -> { id, name, email, role, customer: { employment_status, monthly_income, existing_monthly_debt } }
                                  401 when nobody is logged in
   GET  /api/loan-types        -> [ { id, name, description, default_rate, min_amount, max_amount } ]  (active types only)
   GET  /api/me/applications   -> { applications: [ { id, reference_no, loan_type_id, loan_type_name, amount_requested,
                                    duration_months, purpose, employment_status, monthly_income, existing_monthly_debt,
                                    status, submitted_at, decision: null | { decision, remarks, decided_at } } ] }
                                  (only the logged-in customer's rows; affordability_pct is not sent to customers)
   POST /api/applications      -> body { loan_type_id, amount_requested, duration_months, purpose, employment_status,
                                    monthly_income, existing_monthly_debt }
                                  201 { application: { id, reference_no, status: "Pending Review", ... } }
                                  422 { message, errors: { field_name: "message" } }
   GET  /api/me/loan           -> { loan: { reference_no, loan_type_name, principal, annual_rate, duration_months, total_interest,
                                    total_due, amount_paid, balance, status, disbursed_at }, schedule: [ { installment_no,
                                    due_date, amount_due, amount_paid, status } ] }
                                  404 or 204 when the customer has no loan. schedule is [] until the loan is Active.
   POST /api/logout            -> 204
   ===================================================================== */
function api(method, url, body) {
  return fetch(url, {
    method: method,
    headers: body ? { "Content-Type": "application/json" } : {},
    credentials: "same-origin",
    body: body ? JSON.stringify(body) : undefined
  }).then(function (res) {
    if (res.status === 401) { var e = new Error("Not logged in"); e.status = 401; throw e; }
    if (res.status === 404 || res.status === 204) { return null; }
    return res.json().then(function (data) {
      if (!res.ok) { var err = new Error(data.message || "Request failed"); err.status = res.status; err.details = data.errors; throw err; }
      return data;
    });
  });
}
function copy(x) { return JSON.parse(JSON.stringify(x)); }

function getMe() { return USE_SAMPLE_DATA ? Promise.resolve(copy(SAMPLE_ME)) : api("GET", "/api/me"); }
function getLoanTypes() { return USE_SAMPLE_DATA ? Promise.resolve(copy(SAMPLE_LOAN_TYPES)) : api("GET", "/api/loan-types"); }
function getMyApplications() {
  return USE_SAMPLE_DATA ? Promise.resolve({ applications: copy(SAMPLE_APPLICATIONS) }) : api("GET", "/api/me/applications");
}
function submitApplication(payload) {
  if (!USE_SAMPLE_DATA) { return api("POST", "/api/applications", payload); }
  var type = SAMPLE_LOAN_TYPES.filter(function (t) { return t.id === payload.loan_type_id; })[0];
  var app = Object.assign({}, payload, {
    id: SAMPLE_APPLICATIONS.length + 4, reference_no: "LN-2026-" + String(SAMPLE_APPLICATIONS.length + 4).padStart(4, "0"),
    loan_type_name: type.name, status: "Pending Review", submitted_at: "2026-12-02", decision: null
  });
  SAMPLE_APPLICATIONS.push(app);   /* in memory only, nothing is stored in the browser */
  return Promise.resolve({ application: copy(app) });
}
function getMyLoan() {
  return USE_SAMPLE_DATA ? Promise.resolve({ loan: copy(SAMPLE_LOAN), schedule: copy(SAMPLE_SCHEDULE) }) : api("GET", "/api/me/loan");
}
function logout() {
  var done = function () { window.location.href = "/login.html"; };
  if (USE_SAMPLE_DATA) { done(); return; }
  api("POST", "/api/logout").then(done, done);
}


/* ===================== HELPERS ===================== */
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function formatDate(iso) {
  var p = String(iso).slice(0, 10).split("-");
  return Number(p[2]) + " " + MONTHS[Number(p[1]) - 1] + " " + p[0];
}
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function $(id) { return document.getElementById(id); }
function kv(label, valueHtml, extraClass) {
  return '<div class="cu-kv' + (extraClass ? " " + extraClass : "") + '"><dt>' + label + "</dt><dd>" + valueHtml + "</dd></div>";
}
function showPageError(message) {
  var main = document.querySelector("main");
  main.insertAdjacentHTML("afterbegin", '<div class="note note--danger" role="alert">' + esc(message) + "</div>");
}


/* ===================== DASHBOARD ===================== */
function initDashboard(me) {
  $("welcome").textContent = "Welcome back, " + me.name.split(" ")[0];

  Promise.all([getMyApplications(), getMyLoan()]).then(function (results) {
    var apps = (results[0] && results[0].applications) || [];
    var loanData = results[1];
    apps.sort(function (a, b) { return a.submitted_at < b.submitted_at ? 1 : -1; });   /* newest first */
    var selected = apps.length ? apps[0].id : null;

    $("stat-count").textContent = apps.length;
    if (apps.length) {
      $("stat-status").innerHTML = statusBadge(apps[0].status);
      $("stat-reference").textContent = apps[0].reference_no;
    } else {
      $("stat-status").textContent = "None yet";
    }
    $("stat-balance").textContent = formatNaira(loanData && loanData.loan ? loanData.loan.balance : 0);

    function renderTable() {
      if (!apps.length) {
        $("applications-body").innerHTML = '<tr><td colspan="4"><div class="empty">No applications yet.</div></td></tr>';
        return;
      }
      $("applications-body").innerHTML = apps.map(function (a) {
        return '<tr class="cu-row' + (a.id === selected ? " is-selected" : "") + '" data-id="' + a.id + '" tabindex="0" aria-selected="' + (a.id === selected) + '">' +
          "<td><div>" + esc(a.reference_no) + '</div><div class="text-xs text-muted cu-nowrap">' + formatDate(a.submitted_at) + "</div></td>" +
          "<td>" + esc(a.loan_type_name) + "</td>" +
          '<td class="money text-right">' + formatNaira(a.amount_requested) + "</td>" +
          "<td>" + statusBadge(a.status) + "</td></tr>";
      }).join("");
    }

    function renderDetail() {
      var a = apps.filter(function (x) { return x.id === selected; })[0];
      if (!a) {
        $("detail-panel").innerHTML = '<div class="panel-body"><div class="empty">Select an application to see its details.</div></div>';
        $("remarks-body").innerHTML = '<p class="text-muted">No decision has been recorded yet. Your application is waiting for review.</p>';
        return;
      }
      $("detail-panel").innerHTML =
        '<div class="panel-header"><div><h3>Application ' + esc(a.reference_no) + '</h3><p class="text-sm text-muted">Submitted ' + formatDate(a.submitted_at) + "</p></div>" +
        statusBadge(a.status) + "</div>" +
        '<div class="panel-body"><dl>' +
          kv("Loan type", esc(a.loan_type_name)) +
          kv("Amount requested", '<span class="money">' + formatNaira(a.amount_requested) + "</span>") +
          kv("Duration", a.duration_months + " months") +
          kv("Employment", esc(a.employment_status)) +
          kv("Monthly income", '<span class="money">' + formatNaira(a.monthly_income) + "</span>") +
          kv("Existing debt", '<span class="money">' + formatNaira(a.existing_monthly_debt) + "</span>") +
          kv("Purpose", esc(a.purpose), "cu-kv--stack") +
        "</dl></div>";

      $("remarks-body").innerHTML = a.decision
        ? '<div class="stack"><p class="text-sm text-muted">Decision: ' + esc(a.decision.decision) + ", recorded " + formatDate(a.decision.decided_at) + "</p><p>" + esc(a.decision.remarks) + "</p></div>"
        : '<p class="text-muted">No decision has been recorded yet. Your application is waiting for review.</p>';
    }

    function select(id) { selected = id; renderTable(); renderDetail(); }

    $("applications-body").addEventListener("click", function (e) {
      var row = e.target.closest("tr[data-id]");
      if (row) { select(Number(row.dataset.id)); }
    });
    $("applications-body").addEventListener("keydown", function (e) {
      var row = e.target.closest("tr[data-id]");
      if (row && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        select(Number(row.dataset.id));
        var again = $("applications-body").querySelector('tr[data-id="' + row.dataset.id + '"]');
        if (again) { again.focus(); }
      }
    });

    renderTable();
    renderDetail();
  }).catch(handleError);
}


/* ===================== APPLY ===================== */
function initApply(me) {
  var form = $("apply-form");
  var FIELDS = ["loan_type_id", "amount_requested", "duration_months", "purpose", "employment_status", "monthly_income", "existing_monthly_debt"];
  var types = [];

  function typeById(id) { return types.filter(function (t) { return String(t.id) === String(id); })[0]; }

  function setError(name, message) {
    var control = $(name), out = $("error-" + name);
    control.classList.toggle("is-error", !!message);
    control.setAttribute("aria-invalid", message ? "true" : "false");
    out.textContent = message || "";
    out.classList.toggle("hidden", !message);
  }

  /* Returns { errors, values }. Only the backend is the real check. */
  function validate() {
    var v = {}, errors = {};
    FIELDS.forEach(function (f) { v[f] = form.elements[f].value.trim(); });
    var type = typeById(v.loan_type_id);

    if (!v.loan_type_id) { errors.loan_type_id = "Please choose a loan type."; }

    if (!v.amount_requested) { errors.amount_requested = "Enter the amount you need."; }
    else if (!(Number(v.amount_requested) > 0)) { errors.amount_requested = "Amount must be a positive number."; }
    else if (type && (Number(v.amount_requested) < Number(type.min_amount) || Number(v.amount_requested) > Number(type.max_amount))) {
      errors.amount_requested = "Amount must be between " + formatNaira(type.min_amount) + " and " + formatNaira(type.max_amount) + ".";
    }

    if (!v.duration_months) { errors.duration_months = "Enter the duration in months."; }
    else if (!Number.isInteger(Number(v.duration_months)) || Number(v.duration_months) < 1) { errors.duration_months = "Duration must be a whole number of months, at least 1."; }

    if (!v.purpose) { errors.purpose = "Tell the administrator what the loan is for."; }
    if (!v.employment_status) { errors.employment_status = "Please choose your employment status."; }

    if (!v.monthly_income) { errors.monthly_income = "Enter your monthly income."; }
    else if (!(Number(v.monthly_income) > 0)) { errors.monthly_income = "Monthly income must be a positive number."; }

    if (!v.existing_monthly_debt) { errors.existing_monthly_debt = "Enter your existing monthly debt, or 0 if none."; }
    else if (!(Number(v.existing_monthly_debt) >= 0)) { errors.existing_monthly_debt = "Existing debt cannot be negative."; }

    return { errors: errors, values: v, type: type };
  }

  function showErrors(errors) { FIELDS.forEach(function (f) { setError(f, errors[f]); }); }

  function updateHint() {
    var t = typeById(form.elements.loan_type_id.value);
    $("loan-type-hint").textContent = t
      ? t.description + " Range: " + formatNaira(t.min_amount) + " to " + formatNaira(t.max_amount) + "."
      : "Choose a loan type to see its description and amount range.";
  }

  /* The only browser calculation: simple flat interest, shown as an estimate. */
  function updateEstimate() {
    var r = validate(), e = r.errors, box = $("estimate-body");
    if (r.type && !e.amount_requested && !e.duration_months) {
      var amount = Number(r.values.amount_requested), months = Number(r.values.duration_months);
      var interest = amount * (Number(r.type.default_rate) / 100) * (months / 12);
      var total = amount + interest;
      box.innerHTML = "<dl>" +
        kv("Interest", '<span class="money">' + formatNaira(interest) + "</span>") +
        kv("Total repayment", '<span class="money">' + formatNaira(total) + "</span>") +
        kv("Monthly instalment", '<span class="money">' + formatNaira(total / months) + "</span>") + "</dl>";
    } else {
      box.innerHTML = '<p class="text-muted">Enter an amount and duration to see the interest, total repayment and monthly instalment.</p>';
    }
  }

  function setNotes(success, error) {
    $("form-success").textContent = success || "";
    $("form-success").classList.toggle("hidden", !success);
    $("form-error").textContent = error || "";
    $("form-error").classList.toggle("hidden", !error);
  }

  getLoanTypes().then(function (list) {
    types = list || [];
    $("loan_type_id").innerHTML = '<option value="">Choose a loan type</option>' + types.map(function (t) {
      return '<option value="' + t.id + '">' + esc(t.name) + " (" + t.default_rate + "% flat)</option>";
    }).join("");

    var wanted = new URLSearchParams(window.location.search).get("loan_type_id");   /* landing page links use this */
    if (wanted && typeById(wanted)) { $("loan_type_id").value = wanted; }

    if (me.customer) {   /* prefill the snapshot from the customer's profile */
      $("employment_status").value = me.customer.employment_status || "";
      $("monthly_income").value = me.customer.monthly_income != null ? me.customer.monthly_income : "";
      $("existing_monthly_debt").value = me.customer.existing_monthly_debt != null ? me.customer.existing_monthly_debt : "";
    }
    updateHint();
    updateEstimate();
  }).catch(handleError);

  form.addEventListener("input", function (e) {
    if (e.target.name) { setError(e.target.name, ""); }
    if (e.target.name === "loan_type_id") { updateHint(); }
    updateEstimate();
  });
  form.addEventListener("change", function (e) {
    if (e.target.name) { setError(e.target.name, ""); }
    if (e.target.name === "loan_type_id") { updateHint(); }
    updateEstimate();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    setNotes("", "");
    var r = validate();
    showErrors(r.errors);
    if (Object.keys(r.errors).length) {
      var first = FIELDS.filter(function (f) { return r.errors[f]; })[0];
      $(first).focus();
      return;
    }
    var v = r.values;
    var payload = {
      loan_type_id: Number(v.loan_type_id), amount_requested: Number(v.amount_requested), duration_months: Number(v.duration_months),
      purpose: v.purpose, employment_status: v.employment_status,
      monthly_income: Number(v.monthly_income), existing_monthly_debt: Number(v.existing_monthly_debt)
    };
    var btn = $("submit-btn");
    btn.disabled = true;
    submitApplication(payload).then(function (res) {
      var ref = res && res.application ? res.application.reference_no : "";
      setNotes("Application submitted" + (ref ? ". Reference " + ref : "") + ". Its status is Pending Review.", "");
      ["loan_type_id", "amount_requested", "duration_months", "purpose"].forEach(function (f) { form.elements[f].value = ""; });
      updateHint();
      updateEstimate();
    }).catch(function (err) {
      if (err.status === 401) { handleError(err); return; }
      if (err.details) { showErrors(err.details); }
      setNotes("", err.message || "Something went wrong. Please try again.");
    }).then(function () { btn.disabled = false; });
  });
}


/* ===================== MY LOAN ===================== */
function initLoan() {
  getMyLoan().then(function (data) {
    var content = $("loan-content");
    if (!data || !data.loan) {
      $("loan-head").classList.add("hidden");
      content.innerHTML = '<div class="panel"><div class="panel-body"><div class="empty">No loan yet.</div></div></div>';
      return;
    }
    var loan = data.loan, schedule = data.schedule || [];
    var disbursed = !!loan.disbursed_at;

    $("loan-title").textContent = loan.loan_type_name + " loan";
    $("loan-reference").textContent = "Reference " + loan.reference_no;
    $("loan-badges").innerHTML = statusBadge(loan.status) +
      (disbursed ? ' <span class="tag-simulated">Simulated</span> <span class="text-sm text-muted">disbursement</span>' : "");
    document.title = "My loan | Loan Management System";

    var terms =
      '<div class="panel"><div class="panel-header"><div><h3>Loan terms</h3>' +
      '<p class="text-sm text-muted">Figures calculated by the system using simple flat interest.</p></div></div>' +
      '<div class="panel-body"><dl>' +
        kv("Principal", '<span class="money">' + formatNaira(loan.principal) + "</span>") +
        kv("Annual rate (flat)", loan.annual_rate + "%") +
        kv("Duration", loan.duration_months + " months") +
        kv("Total interest", '<span class="money">' + formatNaira(loan.total_interest) + "</span>") +
        kv("Total due", '<span class="money">' + formatNaira(loan.total_due) + "</span>") +
        kv("Amount paid", '<span class="money">' + formatNaira(loan.amount_paid) + "</span>") +
        kv("Balance", '<span class="money cu-balance">' + formatNaira(loan.balance) + "</span>") +
        kv("Status", statusBadge(loan.status)) +
        kv("Disbursed", disbursed ? formatDate(loan.disbursed_at) + ' <span class="tag-simulated">Simulated</span>' : "Not yet disbursed") +
      "</dl></div></div>";

    var right;
    if (loan.status === "Approved (not active)" || !schedule.length) {
      right = '<div class="note">Your repayment schedule appears after the simulated disbursement.</div>';
    } else {
      right =
        '<div class="panel"><div class="panel-header"><div><h3>Repayment schedule</h3>' +
        '<p class="text-sm text-muted">Monthly instalments. The final instalment is adjusted so the rows add up exactly to the total due.</p></div></div>' +
        '<div class="panel-body"><div class="table-wrap"><table class="table"><thead><tr>' +
        '<th>#</th><th>Due date</th><th class="text-right">Amount due</th><th class="text-right">Paid</th><th>Status</th></tr></thead><tbody>' +
        schedule.map(function (s) {
          return "<tr><td>" + s.installment_no + '</td><td class="cu-nowrap">' + formatDate(s.due_date) + "</td>" +
            '<td class="money text-right cu-nowrap">' + formatNaira(s.amount_due) + "</td>" +
            '<td class="money text-right cu-nowrap">' + formatNaira(s.amount_paid) +
              (Number(s.amount_paid) > 0 ? ' <span class="tag-simulated">Simulated</span>' : "") + "</td>" +
            "<td>" + statusBadge(s.status) + "</td></tr>";
        }).join("") +
        "</tbody></table></div></div></div>";
    }
    content.innerHTML = '<div class="cu-split cu-split--loan">' + terms + "<div>" + right + "</div></div>";
  }).catch(handleError);
}


/* ===================== START ===================== */
function redirectToLogin() { window.location.replace("/login.html"); }
function handleError(err) {
  if (err && err.status === 401) { redirectToLogin(); return; }
  showPageError("Something went wrong while loading this page. Please refresh and try again.");
}

document.addEventListener("DOMContentLoaded", function () {
  getMe().then(function (me) {
    if (!me || me.role !== "customer") { redirectToLogin(); return; }   /* only a logged-in customer may see these pages */
    $("customer-name").textContent = me.name;
    $("logout-btn").addEventListener("click", logout);
    var page = document.body.dataset.page;
    if (page === "dashboard") { initDashboard(me); }
    else if (page === "apply") { initApply(me); }
    else if (page === "loan") { initLoan(); }
  }).catch(handleError);
});
