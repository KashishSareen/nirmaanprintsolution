(function () {
  var header = document.getElementById("site-header");
  var menuBtn = document.getElementById("menu-btn");
  var mobileNav = document.getElementById("mobile-nav");
  var menuIcon = document.getElementById("menu-icon");
  var mobileLinks = mobileNav ? mobileNav.querySelectorAll("a") : [];
  var lastScrollY = window.scrollY;
  var menuOpenedAt = 0;

  function closeMobileNav() {
    if (!mobileNav || !menuBtn) return;
    mobileNav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuOpenedAt = 0;
    if (menuIcon) {
      menuIcon.className = "ri-menu-line";
    }
  }

  function openMobileNav() {
    if (!mobileNav || !menuBtn) return;
    mobileNav.classList.add("is-open");
    menuBtn.setAttribute("aria-expanded", "true");
    menuOpenedAt = Date.now();
    lastScrollY = window.scrollY;
    if (menuIcon) {
      menuIcon.className = "ri-close-line";
    }
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      if (mobileNav.classList.contains("is-open")) {
        closeMobileNav();
      } else {
        openMobileNav();
      }
    });

    mobileLinks.forEach(function (link) {
      link.addEventListener("click", closeMobileNav);
    });
  }

  window.addEventListener(
    "scroll",
    function () {
      if (header) {
        header.classList.toggle("is-scrolled", window.scrollY > 8);
      }

      if (
        mobileNav &&
        mobileNav.classList.contains("is-open") &&
        Date.now() - menuOpenedAt > 450 &&
        Math.abs(window.scrollY - lastScrollY) > 6
      ) {
        closeMobileNav();
      }

      lastScrollY = window.scrollY;
    },
    { passive: true }
  );

  if (window.matchMedia("(max-width: 767px)").matches) {
    document.querySelectorAll('[data-aos="fade-left"], [data-aos="fade-right"]').forEach(function (el) {
      el.setAttribute("data-aos", "fade-up");
    });
  }

  if (window.AOS) {
    window.AOS.init({
      duration: 800,
      once: true,
      offset: 40,
      easing: "ease-out-cubic",
      disable: false,
      startEvent: "DOMContentLoaded"
    });

    window.addEventListener("load", function () {
      window.AOS.refresh();
    });
  }

  var enquiryForm = document.querySelector(".whatsappBookingForm");
  var formStatus = document.getElementById("form-status");

  if (enquiryForm && formStatus) {
    var phoneInput = document.getElementById("phone");
    var clearFormOnReturn = false;

    function resetEnquiryForm() {
      enquiryForm.reset();
      enquiryForm.querySelectorAll(".form-field").forEach(function (field) {
        field.classList.remove("is-invalid");
      });
      formStatus.textContent = "";
      formStatus.className = "form-status";
    }

    function clearFormAfterWhatsApp() {
      if (!clearFormOnReturn) return;
      clearFormOnReturn = false;
      resetEnquiryForm();
    }

    function openWhatsApp(url) {
      var whatsappLink = document.createElement("a");
      whatsappLink.href = url;
      whatsappLink.target = "_blank";
      whatsappLink.rel = "noopener noreferrer";
      whatsappLink.style.display = "none";
      document.body.appendChild(whatsappLink);
      whatsappLink.click();
      document.body.removeChild(whatsappLink);
    }

    if (phoneInput) {
      phoneInput.addEventListener("input", function () {
        phoneInput.value = phoneInput.value.replace(/\D/g, "");
      });

      phoneInput.addEventListener("keydown", function (event) {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.key.length === 1 && !/[0-9]/.test(event.key)) {
          event.preventDefault();
        }
      });
    }

    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") {
        clearFormAfterWhatsApp();
      }
    });

    window.addEventListener("pageshow", clearFormAfterWhatsApp);
    window.addEventListener("focus", clearFormAfterWhatsApp);

    enquiryForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var fields = enquiryForm.querySelectorAll(".form-field");
      fields.forEach(function (field) {
        field.classList.remove("is-invalid");
      });

      var fullName = document.getElementById("full-name");
      var companyName = document.getElementById("company-name");
      var email = document.getElementById("email");
      var phone = document.getElementById("phone");
      var service = document.getElementById("service");
      var message = document.getElementById("message");
      var phoneDigits = phone.value.replace(/\D/g, "");
      var invalid = false;

      function markInvalid(input) {
        invalid = true;
        if (input && input.closest(".form-field")) {
          input.closest(".form-field").classList.add("is-invalid");
        }
      }

      if (!fullName.value.trim()) markInvalid(fullName);
      if (!email.value.trim() || !email.checkValidity()) markInvalid(email);
      if (phoneDigits.length < 10) markInvalid(phone);
      if (!service.value) markInvalid(service);
      if (!message.value.trim()) markInvalid(message);

      if (invalid) {
        formStatus.textContent = "Please complete the required fields with a valid email address and phone number.";
        formStatus.className = "form-status is-error";
        return;
      }

      var body = [
        "New enquiry from the website",
        "",
        "Full Name: " + fullName.value.trim(),
        "Company Name: " + (companyName.value.trim() || "Not provided"),
        "Email Address: " + email.value.trim(),
        "Phone Number: " + phone.value.trim(),
        "Product / Service Required: " + service.value,
        "Message: " + message.value.trim()
      ].join("\n");

      var whatsappUrl = "https://wa.me/919653694971?text=" + encodeURIComponent(body);
      clearFormOnReturn = true;
      openWhatsApp(whatsappUrl);
      formStatus.textContent = "WhatsApp opened with your enquiry. You can come back to this page.";
      formStatus.className = "form-status is-success";
    });
  }
})();
