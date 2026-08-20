import { NextResponse, type NextRequest } from "next/server";
import { publicEnv } from "@/lib/env";

/**
 * Serves a small, dependency-free JS file per widget. It fetches the
 * widget's live approved-testimonial JSON and renders it into the host
 * page's target div with inline styles only, so it works unmodified on any
 * third-party site regardless of that site's own CSS.
 *
 * The widget id is parsed from the URL rather than typed route params:
 * Next's route-param type inference doesn't recognize a dynamic segment
 * with a literal ".js" suffix (folder "[widgetId].js"), so a typed second
 * argument here would fail Next's generated route-handler type check.
 */
export async function GET(request: NextRequest) {
  const lastSegment = request.nextUrl.pathname.split("/").pop() ?? "";
  const rawId = lastSegment.replace(/\.js$/, "");
  const apiUrl = `${publicEnv.appUrl}/api/public/widget/${rawId}`;

  const script = `(function () {
  var WIDGET_ID = ${JSON.stringify(rawId)};
  var API_URL = ${JSON.stringify(apiUrl)};
  var container = document.getElementById("proof-widget-" + WIDGET_ID);
  if (!container) return;

  container.style.fontFamily = "-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif";
  container.style.boxSizing = "border-box";
  container.innerHTML = '<div style="padding:16px;font-size:13px;color:#71717a;">Loading testimonials…</div>';

  function star(filled) {
    var s = document.createElement("span");
    s.textContent = "\\u2605";
    s.style.color = filled ? "#D97706" : "#d4d4d8";
    s.style.fontSize = "14px";
    return s;
  }

  function card(t, theme) {
    var isDark = theme === "dark";
    var el = document.createElement("div");
    el.style.cssText = [
      "box-sizing:border-box",
      "border:1px solid " + (isDark ? "#27272a" : "#e5e5e4"),
      "background:" + (isDark ? "#18181b" : "#ffffff"),
      "color:" + (isDark ? "#fafaf9" : "#0f172a"),
      "border-radius:12px",
      "padding:20px",
      "box-shadow:0 1px 2px rgba(0,0,0,0.04)",
      "min-width:0",
      "width:100%",
    ].join(";");

    if (t.rating) {
      var stars = document.createElement("div");
      stars.style.marginBottom = "8px";
      for (var i = 1; i <= 5; i++) stars.appendChild(star(i <= t.rating));
      el.appendChild(stars);
    }

    if (t.content) {
      var p = document.createElement("p");
      p.textContent = '"' + t.content + '"';
      p.style.cssText = "font-size:14px;line-height:1.6;margin:0 0 16px;color:inherit;";
      el.appendChild(p);
    }

    var footer = document.createElement("div");
    footer.style.cssText = "display:flex;align-items:center;gap:10px;";

    var avatar = document.createElement("div");
    var initial = (t.customerName || "?").trim().charAt(0).toUpperCase();
    avatar.textContent = initial;
    avatar.style.cssText = [
      "width:32px",
      "height:32px",
      "border-radius:9999px",
      "background:" + (isDark ? "#3730a3" : "#eef2ff"),
      "color:" + (isDark ? "#eef2ff" : "#4F46E5"),
      "display:flex",
      "align-items:center",
      "justify-content:center",
      "font-size:13px",
      "font-weight:600",
      "flex-shrink:0",
    ].join(";");
    footer.appendChild(avatar);

    var names = document.createElement("div");
    var nameEl = document.createElement("div");
    nameEl.textContent = t.customerName || "";
    nameEl.style.cssText = "font-size:13px;font-weight:600;";
    names.appendChild(nameEl);
    var sub = [t.customerRole, t.customerCompany].filter(Boolean).join(" · ");
    if (sub) {
      var subEl = document.createElement("div");
      subEl.textContent = sub;
      subEl.style.cssText = "font-size:12px;color:" + (isDark ? "#a1a1aa" : "#71717a") + ";";
      names.appendChild(subEl);
    }
    footer.appendChild(names);
    el.appendChild(footer);

    return el;
  }

  fetch(API_URL)
    .then(function (res) {
      if (!res.ok) throw new Error("Failed to load");
      return res.json();
    })
    .then(function (data) {
      container.innerHTML = "";
      var testimonials = data.testimonials || [];
      if (testimonials.length === 0) {
        container.innerHTML = '<div style="padding:16px;font-size:13px;color:#71717a;">No testimonials yet.</div>';
        return;
      }

      if (data.type === "single") {
        container.appendChild(card(testimonials[0], data.theme));
      } else if (data.type === "carousel") {
        var track = document.createElement("div");
        track.style.cssText = "display:flex;gap:16px;overflow-x:auto;padding-bottom:4px;scroll-snap-type:x mandatory;width:100%;";
        testimonials.forEach(function (t) {
          var wrap = document.createElement("div");
          wrap.style.cssText = "flex:0 0 85%;max-width:360px;scroll-snap-align:start;";
          wrap.appendChild(card(t, data.theme));
          track.appendChild(wrap);
        });
        container.appendChild(track);
      } else {
        var grid = document.createElement("div");
        grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;width:100%;";
        testimonials.forEach(function (t) {
          grid.appendChild(card(t, data.theme));
        });
        container.appendChild(grid);
      }
    })
    .catch(function () {
      container.innerHTML = '<div style="padding:16px;font-size:13px;color:#dc2626;">Could not load testimonials.</div>';
    });
})();
`;

  return new NextResponse(script, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
