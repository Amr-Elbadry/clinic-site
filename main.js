/* ============================================================
   عيادة سما — سلوك الصفحات المشترك
   1) قائمة الموبايل  2) ظل الهيدر  3) ظهور العناصر بالتمرير
   4) التحقق من فورم الحجز
   ============================================================ */
(function () {
  "use strict";

  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  var header = document.getElementById("siteHeader");

  /* ---------- 1) قائمة الموبايل ---------- */
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        burger.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- 2) ظل الهيدر ---------- */
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- 3) ظهور العناصر ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    revealItems.forEach(function (item, i) {
      item.style.transitionDelay = Math.min(i * 60, 240) + "ms";
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  /* ---------- 4) فورم الحجز ---------- */
  var form = document.getElementById("bookingForm");
  if (!form) return;

  var success = document.getElementById("formSuccess");
  var summary = document.getElementById("successSummary");
  var again = document.getElementById("bookAgain");
  var dateInput = document.getElementById("date");

  if (dateInput) {
    var today = new Date();
    var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateInput.min = iso;
    dateInput.value = iso;
  }

  function setError(id, message) {
    var input = document.getElementById(id);
    var box = document.getElementById("err-" + id);
    if (!input || !box) return;
    var field = input.closest(".field") || input.closest(".consent");
    if (field) field.classList.toggle("is-invalid", Boolean(message));
    box.textContent = message || "";
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  var rules = {
    name: function (value) {
      if (!value) return "اكتب اسمك بالكامل.";
      if (value.length < 3) return "الاسم قصير أوي، اكتب 3 حروف على الأقل.";
      return "";
    },
    phone: function (value) {
      if (!value) return "اكتب رقم الموبايل.";
      var digits = value.replace(/[\s\-()]/g, "");
      if (!/^01[0-9]{9}$/.test(digits)) return "اكتب رقم مصري صحيح من 11 رقم يبدأ بـ 01.";
      return "";
    },
    service: function (value) {
      return value ? "" : "اختار الخدمة اللي محتاجها.";
    },
    date: function (value) {
      if (!value) return "اختار التاريخ المفضل.";
      var picked = new Date(value + "T00:00:00");
      var now = new Date();
      now.setHours(0, 0, 0, 0);
      if (picked < now) return "التاريخ ده عدّى، اختار يوم من النهاردة ورايح.";
      return "";
    }
  };

  Object.keys(rules).forEach(function (id) {
    var input = document.getElementById(id);
    if (!input) return;
    input.addEventListener("blur", function () {
      if (input.value.trim() || input.type === "date") setError(id, rules[id](input.value.trim()));
    });
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") setError(id, rules[id](input.value.trim()));
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var ok = true;
    var firstBad = null;

    Object.keys(rules).forEach(function (id) {
      var input = document.getElementById(id);
      if (!input) return;
      var message = rules[id](input.value.trim());
      setError(id, message);
      if (message) {
        ok = false;
        if (!firstBad) firstBad = input;
      }
    });

    var consent = document.getElementById("consent");
    var consentBox = document.getElementById("err-consent");
    if (consent && !consent.checked) {
      consentBox.textContent = "محتاجين موافقتك عشان نكلمك.";
      ok = false;
      if (!firstBad) firstBad = consent;
    } else if (consentBox) {
      consentBox.textContent = "";
    }

    if (!ok) {
      if (firstBad) {
        firstBad.focus({ preventScroll: true });
        firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    var name = document.getElementById("name").value.trim();
    var phone = document.getElementById("phone").value.replace(/[\s\-()]/g, "");
    var serviceSelect = document.getElementById("service");
    var serviceText = serviceSelect.options[serviceSelect.selectedIndex].text;
    var day = new Date(document.getElementById("date").value + "T00:00:00");
    var pretty = day.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" });

    if (summary) {
      summary.textContent = "شكرًا " + name.split(" ")[0] + ". ده نموذج تجريبي، فطلب " + serviceText +
        " يوم " + pretty + " اتعرض على الشاشة بس — مفيش بيانات اتبعتت ولا اتحفظت، ومفيش حد هيتواصل معاك.";
    }
    form.hidden = true;
    success.hidden = false;
    success.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  if (again) {
    again.addEventListener("click", function () {
      form.reset();
      form.hidden = false;
      success.hidden = true;
      Object.keys(rules).forEach(function (id) { setError(id, ""); });
      var consentBox = document.getElementById("err-consent");
      if (consentBox) consentBox.textContent = "";
      if (dateInput) dateInput.value = dateInput.min;
      document.getElementById("name").focus();
    });
  }
})();
