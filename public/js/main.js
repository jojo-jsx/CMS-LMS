const applications = {
  "LN-2026-0003": {
    status: "Pending Review",
    statusClass: "amber",
    date: "Submitted 22 Nov 2026",
    loanType: "Salary Advance",
    amount: "₦200,000",
    duration: "6 months",
    employment: "Salaried Worker",
    monthlyIncome: "₦450,000",
    existingDebt: "₦60,000",
    purpose: "School fees for the children’s second term.",
    remarks: "No decision has been recorded yet. Your application is waiting for review."
  },
  "LN-2026-0001": {
    status: "Approved",
    statusClass: "green",
    date: "Submitted 14 Oct 2026",
    loanType: "Personal",
    amount: "₦500,000",
    duration: "12 months",
    employment: "Salaried Worker",
    monthlyIncome: "₦520,000",
    existingDebt: "₦45,000",
    purpose: "Home renovation and repair.",
    remarks: "Application approved. The loan has been scheduled for disbursement."
  },
  "LN-2026-0006": {
    status: "Rejected",
    statusClass: "red",
    date: "Submitted 29 Sept 2026",
    loanType: "Student",
    amount: "₦120,000",
    duration: "9 months",
    employment: "Student",
    monthlyIncome: "₦85,000",
    existingDebt: "₦30,000",
    purpose: "Tuition and learning materials.",
    remarks: "Application rejected due to insufficient documentation and affordability concerns."
  }
};

function iconMarkup(name) {
  return `<svg aria-hidden="true"><use href="#icon-${name}"/></svg>`;
}

function renderApplication(reference) {
  const application = applications[reference];
  if (!application) return;

  document.querySelector("#detail-reference").textContent = `Application ${reference}`;
  document.querySelector("#detail-date").textContent = application.date;

  const status = document.querySelector("#detail-status");
  status.textContent = application.status;
  status.className = `status-badge ${application.statusClass}`;

  document.querySelector("#detail-list").innerHTML = `
    <div><dt>Loan type</dt><dd>${application.loanType}</dd></div>
    <div><dt>Amount requested</dt><dd>${application.amount}</dd></div>
    <div><dt>Duration</dt><dd>${application.duration}</dd></div>
    <div><dt>Employment</dt><dd>${application.employment}</dd></div>
    <div><dt>Monthly income</dt><dd>${application.monthlyIncome}</dd></div>
    <div><dt>Existing debt</dt><dd>${application.existingDebt}</dd></div>
  `;

  const purposeRow = document.createElement("div");
  purposeRow.className = "purpose-row";
  purposeRow.innerHTML = `<dt>Purpose</dt><dd>${application.purpose}</dd>`;
  document.querySelector("#detail-list").appendChild(purposeRow);
  document.querySelector("#remarks-copy").textContent = application.remarks;
}

document.querySelectorAll(".table-row").forEach((row) => {
  row.addEventListener("click", () => {
    document.querySelectorAll(".table-row").forEach((item) => item.classList.remove("selected"));
    row.classList.add("selected");
    renderApplication(row.dataset.id);
  });
});

document.querySelectorAll("[data-section]").forEach((button) => {
  button.addEventListener("click", () => {
    const section = button.dataset.section;
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.toggle("active", link.dataset.section === section);
    });
    document.querySelectorAll("[data-page]").forEach((page) => {
      page.hidden = page.dataset.page !== section;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

const loanType = document.querySelector("#loan-type");
const amountInput = document.querySelector("#loan-amount");
const durationInput = document.querySelector("#loan-duration");
const estimateContent = document.querySelector("#estimate-content");
const loanDescriptions = {
  Personal: "Everyday needs such as rent, school fees, medical bills and home repairs, repaid monthly. Range: ₦50,000 – ₦2,000,000.",
  "Salary Advance": "Short term support for salaried workers, repaid monthly. Range: ₦25,000 – ₦500,000.",
  Business: "Funding for business operations, equipment and growth, repaid monthly. Range: ₦100,000 – ₦5,000,000.",
  Student: "Support for tuition, books and other education costs. Range: ₦25,000 – ₦1,000,000.",
  Emergency: "Support for urgent, unexpected expenses, repaid monthly. Range: ₦25,000 – ₦1,000,000.",
  Mortgage: "Financing for home purchase or improvement, repaid monthly. Range: ₦500,000 – ₦20,000,000.",
  Auto: "Financing for vehicle purchase or repair, repaid monthly. Range: ₦250,000 – ₦10,000,000."
};

function formatNaira(value) {
  return `₦${Number(value).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function updateEstimate() {
  const amount = Number(amountInput.value);
  const months = Number(durationInput.value);
  const rate = Number(loanType.selectedOptions[0].dataset.rate);
  document.querySelector("#loan-description").textContent = loanDescriptions[loanType.value];
  if (!amount || !months || amount < 0 || months < 1) {
    estimateContent.textContent = "Enter an amount and duration to see the interest, total repayment and monthly instalment.";
    return;
  }
  const interest = amount * (rate / 100) * (months / 12);
  const total = amount + interest;
  estimateContent.innerHTML = `<div class="estimate-lines"><div><span>Annual flat rate</span><strong>${rate}%</strong></div><div><span>Total interest</span><strong>${formatNaira(interest)}</strong></div><div><span>Total repayment</span><strong>${formatNaira(total)}</strong></div><div><span>Monthly instalment</span><strong>${formatNaira(total / months)}</strong></div></div>`;
}

[loanType, amountInput, durationInput].forEach((field) => field.addEventListener("input", updateEstimate));
loanType.addEventListener("change", updateEstimate);
updateEstimate();

const scheduleRows = document.querySelector("#schedule-rows");
const dueDate = new Date(2026, 9, 19);
for (let month = 1; month <= 12; month += 1) {
  const date = new Date(dueDate);
  date.setMonth(date.getMonth() + month - 1);
  const dateLabel = date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/ /g, " ");
  const amountDue = month === 12 ? "₦46,666.63" : "₦46,666.67";
  const paid = month <= 2;
  const row = document.createElement("tr");
  row.innerHTML = `<td>${month}</td><td>${dateLabel}</td><td>${amountDue}</td><td>${paid ? "₦46,666.67" : "₦0"}</td><td><span class="status-badge ${paid ? "green" : "grey"}">${paid ? "● &nbsp;Paid" : "● &nbsp;Pending"}</span></td>`;
  scheduleRows.appendChild(row);
}

document.querySelector("#loan-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const note = document.querySelector(".submit-note");
  note.textContent = "Application submitted for this demo. Its status is Pending Review.";
  note.classList.add("submission-confirmation");
});

renderApplication("LN-2026-0003");
