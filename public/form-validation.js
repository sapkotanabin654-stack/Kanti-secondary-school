/* Client-side validation for the admission and contact forms. */
(function () {
  var digits = function (v) {
    return v.replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 0x0966; });
  };
  function name(label) {
    return function (v) {
      if (!v) return label + " is required.";
      if (v.length < 2 || v.length > 100) return label + " must be 2–100 characters.";
      if (!/^[\p{L}\p{M}][\p{L}\p{M}\s.'’\-‌‍]*$/u.test(v)) return label + " can only contain letters.";
    };
  }
  function phone(required) {
    return function (v) {
      if (!v) return required ? "Contact number is required." : null;
      var n = digits(v).replace(/[\s()\-]/g, "");
      var nepal = n.replace(/^(\+|00)977/, "");
      var foreign = /^\+(?!977)[1-9]\d{7,14}$/.test(n);
      if (!foreign && !/^(9[678]\d{8}|0?[1-9]\d{6,8})$/.test(nepal))
        return "Enter a valid phone number, e.g. 9812345678 or 071-540000.";
    };
  }
  function text(label, required, min, max) {
    return function (v) {
      if (!v) return required ? label + " is required." : null;
      if (v.length < min) return label + " must be at least " + min + " characters.";
      if (v.length > max) return label + " must be under " + max + " characters.";
    };
  }
  var forms = {
    "admission-form": {
      "student-name": name("Student name"),
      "parent-name": name("Parent / guardian name"),
      "contact-number": phone(true),
      "applying-grade": function (v) { if (!v) return "Please select a grade."; },
      "enquiry-message": text("Message", false, 0, 2000)
    },
    "contact-form": {
      "contact-name": name("Full name"),
      "contact-email": function (v) {
        if (!v) return "Email address is required.";
        if (v.length > 254 || !/^[^\s@.]+(\.[^\s@.]+)*@([^\s@.]+\.)+[^\s@.\d]{2,}$/.test(v))
          return "Enter a valid email address, e.g. you@example.com.";
      },
      "contact-phone": phone(false),
      "contact-subject": text("Subject", true, 3, 150),
      "contact-message": text("Message", true, 10, 2000)
    }
  };
  function check(el, rule) {
    var msg = rule(el.value.trim()) || "", id = el.id + "-error";
    var p = document.getElementById(id);
    if (!p) {
      p = document.createElement("p");
      p.id = id;
      p.setAttribute("aria-live", "polite");
      p.style.cssText = "color:#b3261e;font-size:0.8125rem;margin-top:0.25rem";
      el.insertAdjacentElement("afterend", p);
      el.setAttribute("aria-describedby", id);
    }
    p.textContent = msg;
    p.hidden = !msg;
    el.setAttribute("aria-invalid", String(!!msg));
    el.style.borderColor = msg ? "#b3261e" : "";
    return !msg;
  }
  Object.keys(forms).forEach(function (formId) {
    var form = document.getElementById(formId);
    if (!form) return;
    var rules = forms[formId];
    Object.keys(rules).forEach(function (id) {
      var el = document.getElementById(id);
      el.addEventListener("blur", function () { if (el.value) check(el, rules[id]); });
      ["input", "change"].forEach(function (t) {
        el.addEventListener(t, function () {
          if (el.getAttribute("aria-invalid") === "true") check(el, rules[id]);
        });
      });
    });
    // Capture phase on document: runs before the page's own submit handler.
    document.addEventListener("submit", function (e) {
      if (e.target !== form) return;
      var first = null;
      Object.keys(rules).forEach(function (id) {
        var el = document.getElementById(id);
        if (!check(el, rules[id]) && !first) first = el;
      });
      if (first) {
        e.preventDefault();
        e.stopImmediatePropagation();
        var fb = document.getElementById(formId.replace("-form", "-feedback"));
        if (fb) { fb.textContent = ""; fb.style.display = "none"; }
        first.focus();
      }
    }, true);
  });
})();
