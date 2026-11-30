const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    mainNav.classList.toggle("open", !isOpen);
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      mainNav.classList.remove("open");
    });
  });
}

const loginForm = document.querySelector("#login-form");

if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    window.location.assign("/portal.html");
  });
}

const applyForm = document.querySelector("#apply-form");

if (applyForm) {
  applyForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const notice = document.querySelector("#apply-notice");

    if (notice) {
      notice.hidden = false;
    }
  });
}

document.querySelectorAll(".borrower-portal .portal-nav a, .admin-portal .portal-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".borrower-portal .portal-nav a, .admin-portal .portal-nav a").forEach((navLink) => {
      navLink.classList.remove("active");
      navLink.removeAttribute("aria-current");
    });
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  });
});

const reviewApplications = {
  "LN-2026-00418": {
    name: "Jordan Mitchell",
    email: "jordan.m@example.com",
    initials: "JM",
    loanType: "Small business",
    amount: "₦2,450,000",
    submitted: "November 30, 2026",
    employment: "Self-employed",
    income: "₦1,200,000",
    purpose: "Purchase of equipment and working capital for the business."
  },
  "LN-2026-00412": {
    name: "Robert Parker",
    email: "robert.p@example.com",
    initials: "RP",
    loanType: "Auto",
    amount: "₦1,675,000",
    submitted: "November 29, 2026",
    employment: "Employed",
    income: "₦480,000",
    purpose: "Purchase of a vehicle for personal and commuting use."
  }
};

const reviewStatus = document.querySelector("#review-status");

function updateReviewStatus(statusElement, decision) {
  const isApproval = decision === "approve";
  statusElement.classList.remove("status-review", "status-pending", "status-approved", "status-rejected");
  statusElement.classList.add(isApproval ? "status-approved" : "status-rejected");
  statusElement.textContent = isApproval ? "Approved" : "Rejected";
}

function applyDecisionToDashboardRow(row, decision) {
  const status = row.querySelector(".application-status");
  const reviewLink = row.querySelector(".row-action");

  if (!status || !reviewLink) {
    console.error("Unable to show the saved loan decision because the application row is incomplete.");
    return false;
  }

  updateReviewStatus(status, decision);

  const result = document.createElement("span");
  result.className = "row-decision-label row-decision-result";
  result.textContent = decision === "approve" ? "Approved" : "Rejected";
  reviewLink.replaceWith(result);
  return true;
}

const reviewPage = document.querySelector("#admin-review-page");

if (reviewPage) {
  const applicationId = new URLSearchParams(window.location.search).get("application");
  const application = applicationId ? reviewApplications[applicationId] : null;
  const content = document.querySelector("#review-content");
  const notFound = document.querySelector("#review-not-found");

  if (!application || !content || !notFound || !reviewStatus) {
    if (content) {
      content.hidden = true;
    }

    if (notFound) {
      notFound.hidden = false;
    }
  } else {
    reviewPage.dataset.applicationId = applicationId;
    document.querySelector("#review-name").textContent = application.name;
    document.querySelector("#review-email").textContent = application.email;
    document.querySelector("#review-initials").textContent = application.initials;
    document.querySelector("#review-id").textContent = applicationId;
    document.querySelector("#review-loan-type").textContent = application.loanType;
    document.querySelector("#review-amount").textContent = application.amount;
    document.querySelector("#review-submitted").textContent = application.submitted;
    document.querySelector("#review-employment").textContent = application.employment;
    document.querySelector("#review-income").textContent = application.income;
    document.querySelector("#review-purpose").textContent = application.purpose;

    const savedDecision = sessionStorage.getItem("loanflow-review-" + applicationId);
    const decisionActions = document.querySelector("#review-actions");
    const decisionMessage = document.querySelector("#review-decision-message");

    if (savedDecision === "approve" || savedDecision === "reject") {
      updateReviewStatus(reviewStatus, savedDecision);
      decisionActions.hidden = true;
      decisionMessage.hidden = false;
      decisionMessage.textContent = "This application has already been " + (savedDecision === "approve" ? "approved" : "rejected") + " in this demo session.";
    }
  }
}

document.querySelectorAll("#review-actions button[data-decision]").forEach((button) => {
  button.addEventListener("click", () => {
    const decision = button.dataset.decision;
    const applicationId = reviewPage ? reviewPage.dataset.applicationId : "";
    const actionGroup = document.querySelector("#review-actions");
    const decisionMessage = document.querySelector("#review-decision-message");

    if (!applicationId || !reviewApplications[applicationId] || !actionGroup || !decisionMessage || (decision !== "approve" && decision !== "reject")) {
      console.error("Unable to record the application decision because the review page is missing valid application data.");
      return;
    }

    sessionStorage.setItem("loanflow-review-" + applicationId, decision);
    updateReviewStatus(reviewStatus, decision);
    actionGroup.hidden = true;
    decisionMessage.hidden = false;
    decisionMessage.textContent = "Application " + (decision === "approve" ? "approved" : "rejected") + " in this demo session. Return to the application queue to see the updated status.";
  });
});

document.querySelectorAll(".admin-application-row").forEach((row) => {
  const applicationId = row.dataset.applicationId;
  const decision = sessionStorage.getItem("loanflow-review-" + applicationId);

  if (decision === "approve" || decision === "reject") {
    applyDecisionToDashboardRow(row, decision);
  }
});

const savedDecisionCount = document.querySelectorAll(".admin-application-row .row-decision-result").length;

if (savedDecisionCount > 0) {
  ["admin-pending-count", "admin-review-count", "admin-ready-count"].forEach((id) => {
    const count = document.getElementById(id);

    if (count) {
      count.textContent = String(Math.max(0, Number(count.textContent) - savedDecisionCount));
    }
  });
}