// Helpers shared by the admin pages only (not loaded on customer pages).
(function () {
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];

  // "2026-11-22" -> "22 Nov 2026"
  window.formatDate = function (iso) {
    var p = iso.split("-").map(Number);
    return String(p[2]).padStart(2, "0") + " " + MONTHS[p[1] - 1] + " " + p[0];
  };

  window.escapeHtml = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  window.getInitials = function (name) {
    return name.split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join("").toUpperCase();
  };

  // Design-system helpers (section 8). Used only if main.js has not already defined them.
  if (typeof window.statusBadge !== "function") {
    window.statusBadge = function (status) {
      var slug = status.toLowerCase().replace(/[()]/g, "").replace(/\s+/g, "-");
      return '<span class="badge badge--' + slug + '">' + status + "</span>";
    };
  }
  if (typeof window.formatNaira !== "function") {
    window.formatNaira = function (amount) {
      return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(amount);
    };
  }
})();
