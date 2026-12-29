/* ==========================================================================
   Main jQuery & JavaScript Controller
   ========================================================================== */

(function ($) {
  "use strict";

  var FOCUS_TEXT = {
    frontend: "Semantic HTML5, responsive CSS Grid/Flexbox, jQuery DOM orchestration, and accessible UI systems.",
    backend: "RESTful Python services (Flask/FastAPI), relational SQL schema design, and automated data workflows.",
    cloud: "GitHub Pages static hosting, CI/CD pipelines, environment parity, and fast asset delivery."
  };

  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    try {
      localStorage.setItem("site-theme", theme);
    } catch (e) {
      // Storage may be unavailable in restricted contexts.
    }
  }

  function initTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem("site-theme");
    } catch (e) {
      saved = null;
    }
    if (saved) {
      applyTheme(saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    }

    $("#theme-toggle").on("click", function () {
      var isDark = document.documentElement.getAttribute("data-theme") === "dark";
      applyTheme(isDark ? "light" : "dark");
    });
  }

  function initNavigation() {
    $(".nav-toggle").on("click", function () {
      var $btn = $(this);
      var $nav = $("#primary-nav");
      var isOpen = $nav.toggleClass("open").hasClass("open");
      $btn.attr("aria-expanded", String(isOpen));
    });

    $(window).on("scroll", function () {
      if ($(this).scrollTop() > 260) {
        $("#back-to-top").fadeIn(150);
      } else {
        $("#back-to-top").fadeOut(150);
      }
    });

    $("#back-to-top").on("click", function () {
      $("html, body").animate({ scrollTop: 0 }, 350);
    });

    $(".btn-print").on("click", function () {
      window.print();
    });
  }

  function initHomePage() {
    $(".role-switcher .chip").on("click", function () {
      var $chip = $(this);
      var key = $chip.data("focus");
      $(".role-switcher .chip").removeClass("active");
      $chip.addClass("active");
      $("#focus-description").fadeOut(100, function () {
        $(this).text(FOCUS_TEXT[key] || "").fadeIn(140);
      });
    });

    $(".metric-value").each(function () {
      var $el = $(this);
      var target = parseInt($el.data("count"), 10) || 0;
      $({ val: 0 }).animate(
        { val: target },
        {
          duration: 900,
          easing: "swing",
          step: function () {
            $el.text(Math.floor(this.val));
          },
          complete: function () {
            $el.text(target);
          }
        }
      );
    });
  }

  function initResumePage() {
    $(".skill-fill").each(function () {
      var width = $(this).data("width");
      $(this).css("width", width + "%");
    });

    $("[data-skill-cat]").on("click", function () {
      var cat = $(this).data("skill-cat");
      $("[data-skill-cat]").removeClass("active");
      $(this).addClass("active");

      if (cat === "all") {
        $("#skill-list .skill-item").slideDown(180);
      } else {
        $("#skill-list .skill-item").each(function () {
          var $item = $(this);
          if ($item.data("cat") === cat) {
            $item.slideDown(180);
          } else {
            $item.slideUp(180);
          }
        });
      }
    });

    $("#toggle-compact").on("click", function () {
      var $sheet = $("#resume-sheet");
      var isCompact = $sheet.toggleClass("compact").hasClass("compact");
      $(this).text(isCompact ? "Detailed View" : "Compact View");
    });
  }

  function initBiodataPage() {
    $(".section-collapse-btn").on("click", function () {
      var $btn = $(this);
      var expanded = $btn.attr("aria-expanded") === "true";
      $btn.attr("aria-expanded", String(!expanded));
      $btn.next(".section-body").slideToggle(200);
    });

    var allCollapsed = false;
    $("#toggle-all-sections").on("click", function () {
      allCollapsed = !allCollapsed;
      $(".section-collapse-btn").attr("aria-expanded", String(!allCollapsed));
      if (allCollapsed) {
        $(".section-body").slideUp(200);
        $(this).text("Expand All");
      } else {
        $(".section-body").slideDown(200);
        $(this).text("Collapse All");
      }
    });

    $("#biodata-search").on("input", function () {
      var q = $.trim($(this).val()).toLowerCase();
      $(".biodata-table tbody tr, .academic-table tbody tr, .biodata-dl .dl-row").each(function () {
        var text = $(this).text().toLowerCase();
        $(this).toggle(q === "" || text.indexOf(q) !== -1);
      });
    });
  }

  function initContactPage() {
    $("[data-project-cat]").on("click", function () {
      var cat = $(this).data("project-cat");
      $("[data-project-cat]").removeClass("active");
      $(this).addClass("active");

      $("#project-grid .project-card").each(function () {
        var $card = $(this);
        var match = cat === "all" || $card.data("project-cat") === cat;
        if (match) {
          $card.fadeIn(180);
        } else {
          $card.fadeOut(150);
        }
      });
    });

    $(".btn-open-modal").on("click", function () {
      var $btn = $(this);
      $("#modal-title").text($btn.data("title"));
      $("#modal-stack").text("Stack: " + $btn.data("stack"));
      $("#modal-details").text($btn.data("details"));
      $("#project-modal")
        .prop("hidden", false)
        .css({ display: "grid", opacity: 0 })
        .animate({ opacity: 1 }, 160);
    });

    function closeModal() {
      $("#project-modal").fadeOut(140, function () {
        $(this).prop("hidden", true).css("display", "");
      });
    }

    $("#modal-close, #modal-ok").on("click", closeModal);
    $("#project-modal").on("click", function (e) {
      if (e.target === this) {
        closeModal();
      }
    });
    $(document).on("keydown", function (e) {
      if (e.key === "Escape" && !$("#project-modal").prop("hidden")) {
        closeModal();
      }
    });

    $("#sender-message").on("input", function () {
      $("#char-count").text($(this).val().length + " / 500");
    });

    $("#contact-form").on("submit", function (e) {
      e.preventDefault();
      $(".field-error").text("");
      var $status = $("#form-status");
      $status.prop("hidden", true).removeClass("success error");

      var name = $.trim($("#sender-name").val());
      var email = $.trim($("#sender-email").val());
      var phone = $.trim($("#sender-phone").val());
      var message = $.trim($("#sender-message").val());
      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      var phoneRegex = /^[0-9+\-\s()]{7,20}$/;
      var valid = true;

      if (name.length < 2) {
        $("#err-name").text("Please enter your full name (at least 2 characters).");
        valid = false;
      }
      if (!emailRegex.test(email)) {
        $("#err-email").text("Please enter a valid email address.");
        valid = false;
      }
      if (phone !== "" && !phoneRegex.test(phone)) {
        $("#err-phone").text("Please enter a valid phone number.");
        valid = false;
      }
      if (message.length < 10) {
        $("#err-message").text("Please write a message of at least 10 characters.");
        valid = false;
      }

      if (!valid) {
        $status
          .addClass("error")
          .text("Please fix the highlighted fields before submitting.")
          .prop("hidden", false);
        return;
      }

      $status
        .addClass("success")
        .text("Thank you, " + name + "! Your inquiry has been validated and recorded locally.")
        .prop("hidden", false);
      this.reset();
      $("#char-count").text("0 / 500");
    });

    $("#contact-form").on("reset", function () {
      $(".field-error").text("");
      $("#char-count").text("0 / 500");
      $("#form-status").prop("hidden", true);
    });
  }

  $(function () {
    $("#current-year").text(new Date().getFullYear());
    initTheme();
    initNavigation();

    var page = $("body").data("page");
    if (page === "resume") initResumePage();
    if (page === "biodata") initBiodataPage();
    if (page === "contact") initContactPage();
  });
})(jQuery);
