// =====================================================================
// Bloom — shared app shell (left sidebar), loaded by every page AFTER
// auth.js. Pure navigation + layout: it reads BloomAuth but changes no
// auth logic. It injects one sidebar so navigation lives in ONE place.
//   * The sidebar is [data-protected] -> auth.js shows it only once a
//     team member is signed in (identical gate to page content).
//   * The Upload Manager item is [data-admin] -> auth.js shows it only
//     to admins (same gate as the page itself).
//   * Merge Suppliers stays team-wide (the page lets anyone view groups;
//     only admins can merge — its own gate is unchanged).
// =====================================================================
(function () {
  "use strict";

  // Lucide-style icons (24x24, stroke=currentColor)
  const P = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9"/><path d="M9 20v-6h6v6"/>',
    supplier: '<path d="M3 21V7l9-4 9 4v14"/><path d="M9 21v-6h6v6"/><path d="M9 10h.01M15 10h.01"/>',
    trending: '<path d="M3 17l6-6 4 4 7-7"/><path d="M17 8h4v4"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h2l2.4 12.4a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L21 7H5.2"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
    activity: '<path d="M3 12h4l3 8 4-16 3 8h4"/>',
    upload: '<path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
    calclock: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><path d="M15.5 15.5 14 14.3V12"/>',
    package: '<path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    bag: '<path d="M6 7h12l1 14H5L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 8v4l3 2"/>',
    wrench: '<path d="M14.5 6a3.5 3.5 0 0 0-4.6 4.3L3 17.2 6.8 21l6.9-6.9A3.5 3.5 0 0 0 18 9.5l-2.5 2.5-2-2L16 7.5"/>',
    merge: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="12" r="2.5"/><path d="M8.5 6H12a3 3 0 0 1 3 3v.5M8.5 18H12a3 3 0 0 0 3-3v-.5"/>',
    rail: '<path d="M9 6l-4 6 4 6"/><path d="M15 6l4 6-4 6"/>',
    chev: '<path d="M6 9l6 6 6-6"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
  };
  const svg = (name) =>
    `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ""}</svg>`;

  // Navigation map (href -> label -> icon), grouped. `admin: true` marks
  // an item gated with [data-admin] (shown to admins only).
  const GROUPS = [
    { id: "analytics", label: "Analytics & Reports", items: [
      { href: "index.html",        label: "Dashboard",       icon: "dashboard" },
      { href: "branches.html",     label: "Branch Report",   icon: "store" },
      { href: "suppliers.html",    label: "Supplier Report", icon: "supplier" },
      { href: "trends.html",       label: "Trends",          icon: "trending" },
      { href: "purchases.html",    label: "Purchases",       icon: "cart" },
      { href: "daily.html",        label: "Daily Insights",  icon: "calendar" },
      { href: "stock-health.html", label: "Stock Health",    icon: "activity" },
    ]},
    { id: "uploads", label: "Data Uploads", items: [
      { href: "sales-upload.html",     label: "Upload Sales",     icon: "upload" },
      { href: "history-upload.html",   label: "Upload 2025",      icon: "calclock" },
      { href: "upload.html",           label: "Upload Stock",     icon: "package" },
      { href: "purchases-upload.html", label: "Upload Purchases", icon: "bag" },
      { href: "daily-upload.html",     label: "Upload Daily",     icon: "file" },
    ]},
    { id: "admin", label: "Administration", items: [
      { href: "history.html",       label: "Upload History",  icon: "history" },
      { href: "uploads-admin.html", label: "Upload Manager",  icon: "wrench", admin: true },
      { href: "supplier-merge.html",label: "Merge Suppliers", icon: "merge" },
    ]},
  ];

  const current = (location.pathname.split("/").pop() || "index.html").toLowerCase() || "index.html";
  const LS_RAIL = "bloom.rail";
  const LS_GROUPS = "bloom.collapsedGroups";
  const collapsed = new Set(JSON.parse(localStorage.getItem(LS_GROUPS) || "[]"));

  // ---- build the sidebar ----
  const aside = document.createElement("aside");
  aside.className = "bloom-sidebar";
  aside.setAttribute("data-protected", "");
  aside.hidden = true;
  aside.setAttribute("aria-label", "Main navigation");

  const groupsHtml = GROUPS.map((g) => {
    const isCollapsed = collapsed.has(g.id);
    const items = g.items.map((it) => {
      const active = it.href.toLowerCase() === current ? " active" : "";
      const adminAttr = it.admin ? ' data-admin hidden' : "";
      return `<a class="bloom-item${active}" href="${it.href}"${adminAttr} title="${it.label}">`
           + `${svg(it.icon)}<span class="lbl">${it.label}</span></a>`;
    }).join("");
    return `<div class="bloom-group${isCollapsed ? " collapsed" : ""}" data-group="${g.id}">`
         + `<button class="bloom-group-label" type="button" aria-expanded="${!isCollapsed}">`
         + `<span class="gl-text">${g.label}</span><span class="chev">${svg("chev")}</span></button>`
         + `<div class="bloom-items">${items}</div></div>`;
  }).join("");

  aside.innerHTML =
    `<button class="bloom-rail-toggle" type="button" aria-label="Collapse sidebar">${svg("rail")}</button>`
  + `<div class="bloom-brand"><div class="mark">B</div><div class="bt"><b>Bloom</b><span>Procurement &amp; Inventory</span></div></div>`
  + `<nav class="bloom-nav">${groupsHtml}</nav>`
  + `<div class="bloom-foot">`
  +   `<div class="bloom-user"><div class="av" id="bloomAv">·</div>`
  +     `<div class="ut"><b id="bloomUserName">Signed in</b><span class="role" id="bloomUserRole">—</span></div></div>`
  +   `<button class="signout" type="button" id="bloomSignOut">${svg("logout")}<span class="lbl">Sign out</span></button>`
  + `</div>`;

  const hamburger = document.createElement("button");
  hamburger.className = "bloom-hamburger"; hamburger.type = "button";
  hamburger.setAttribute("aria-label", "Open menu");
  hamburger.setAttribute("data-protected", ""); hamburger.hidden = true;
  hamburger.innerHTML = svg("menu");

  const backdrop = document.createElement("button");
  backdrop.className = "bloom-backdrop"; backdrop.type = "button";
  backdrop.setAttribute("aria-label", "Close menu"); backdrop.tabIndex = -1;
  backdrop.setAttribute("data-protected", ""); backdrop.hidden = true;

  document.body.appendChild(aside);
  document.body.appendChild(hamburger);
  document.body.appendChild(backdrop);
  document.body.classList.add("bloom-has-sidebar");
  if (localStorage.getItem(LS_RAIL) === "1") document.body.classList.add("bloom-rail");

  // ---- behaviours ----
  aside.querySelector(".bloom-rail-toggle").addEventListener("click", () => {
    const rail = document.body.classList.toggle("bloom-rail");
    localStorage.setItem(LS_RAIL, rail ? "1" : "0");
  });

  aside.querySelectorAll(".bloom-group-label").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (document.body.classList.contains("bloom-rail")) return;   // no collapse while railed
      const group = btn.closest(".bloom-group");
      const id = group.getAttribute("data-group");
      const nowCollapsed = group.classList.toggle("collapsed");
      btn.setAttribute("aria-expanded", String(!nowCollapsed));
      nowCollapsed ? collapsed.add(id) : collapsed.delete(id);
      localStorage.setItem(LS_GROUPS, JSON.stringify([...collapsed]));
    });
  });

  const closeDrawer = () => document.body.classList.remove("bloom-drawer-open");
  hamburger.addEventListener("click", () => document.body.classList.toggle("bloom-drawer-open"));
  backdrop.addEventListener("click", closeDrawer);
  aside.querySelectorAll(".bloom-item").forEach((a) => a.addEventListener("click", closeDrawer));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

  aside.querySelector("#bloomSignOut").addEventListener("click", () => {
    if (window.BloomAuth && BloomAuth.signOut) BloomAuth.signOut();
  });

  // ---- user footer, from BloomAuth (no auth logic changed) ----
  const ROLE_NAME = { admin: "Admin", uploader: "Uploader", viewer: "Viewer" };
  function fillUser(profile) {
    if (!profile) return;
    const name = profile.full_name || profile.email || "Signed in";
    document.getElementById("bloomUserName").textContent = name;
    document.getElementById("bloomUserName").title = profile.email || name;
    document.getElementById("bloomUserRole").textContent = ROLE_NAME[profile.role] || profile.role || "";
    document.getElementById("bloomAv").textContent = (name.trim()[0] || "·").toUpperCase();
  }
  if (window.BloomAuth && BloomAuth.onReady) BloomAuth.onReady(fillUser);
})();
