/* GEOwallah consent gate: GA4 + Intercom load ONLY after the visitor accepts.
   Reject is equally prominent; a "Cookie settings" link in the footer re-opens
   the choice. No third-party script is requested until Accept. */
(function () {
  "use strict";
  var KEY = "geo_consent";
  var GA_ID = "G-4SELDD1S1X";
  var booted = false;

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadGA() {
    if (window.__geoGA) return;
    window.__geoGA = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
  }
  function loadIntercom() { document.dispatchEvent(new Event("geo-consent-accepted")); }

  function apply() {
    if (booted) return;
    booted = true;
    if (get() === "accepted") { loadGA(); loadIntercom(); }
  }

  function banner() {
    if (get() === "accepted" || get() === "rejected") return;
    var d = document.createElement("div");
    d.className = "consent-banner";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-label", "Cookie consent");
    d.innerHTML =
      '<p>We use cookies for analytics and live chat to improve your experience. ' +
      'Accept or reject non-essential cookies.</p>' +
      '<div class="consent-actions">' +
      '<button type="button" class="consent-reject">Reject</button>' +
      '<button type="button" class="consent-accept">Accept</button>' +
      '</div>';
    document.body.appendChild(d);
    d.querySelector(".consent-accept").addEventListener("click", function () {
      set("accepted"); d.remove(); apply();
    });
    d.querySelector(".consent-reject").addEventListener("click", function () {
      set("rejected"); d.remove();
    });
  }

  function addCookieLink() {
    if (document.querySelector("[data-cookie-settings]")) return;
    var host = document.querySelector(".foot-bottom");
    if (!host) return;
    var a = document.createElement("a");
    a.href = "#";
    a.textContent = "Cookie settings";
    a.setAttribute("data-cookie-settings", "");
    a.style.marginLeft = "10px";
    a.addEventListener("click", function (e) {
      e.preventDefault();
      try { localStorage.removeItem(KEY); } catch (err) {}
      location.reload();
    });
    host.appendChild(a);
  }

  function init() { apply(); banner(); addCookieLink(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.GEOwallahConsent = {
    get: get,
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); }
  };
})();
