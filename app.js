/* VC Mobile Insights 2026 — client-side dashboard */
(() => {
  const DAYS_NEW = 90; // "NEW" badge threshold

  const state = {
    insights: [],
    sector: "all",
    query: "",
    sort: "date_desc",
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const escapeHTML = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const fmtDate = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso + "T00:00:00Z");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("ko-KR", { year: "numeric", month: "short", day: "numeric" });
  };

  const fmtDateShort = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso + "T00:00:00Z");
    if (isNaN(d)) return iso;
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    return `${y}.${m}.${day}`;
  };

  const daysSince = (iso) => {
    if (!iso) return Infinity;
    const d = new Date(iso + "T00:00:00Z");
    if (isNaN(d)) return Infinity;
    return Math.floor((Date.now() - d.getTime()) / 86400000);
  };

  const isNew = (iso) => daysSince(iso) <= DAYS_NEW;

  /* ---------------- Data load ---------------- */
  async function loadData() {
    try {
      const res = await fetch("./insights.json", { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.insights = Array.isArray(data) ? data : [];
    } catch (e) {
      console.error("Failed to load insights.json", e);
      state.insights = [];
    }
  }

  /* ---------------- KPIs ---------------- */
  function renderKPIs() {
    const total = state.insights.length;
    const firms = new Set(state.insights.map((i) => i.vc_firm)).size;
    const countSector = (s) => state.insights.filter((i) => (i.sectors || []).includes(s)).length;
    const latestIso = state.insights
      .map((i) => i.published_date)
      .filter(Boolean)
      .sort()
      .slice(-1)[0];

    $("#kpi-total").textContent = total;
    $("#kpi-ai").textContent = countSector("AI");
    $("#kpi-health").textContent = countSector("Healthcare");
    $("#kpi-consumer").textContent = countSector("Consumer");
    $("#kpi-fintech").textContent = countSector("Fintech");
    $("#kpi-latest").textContent = latestIso ? fmtDateShort(latestIso) : "—";
    $("#data-as-of").textContent = latestIso ? fmtDate(latestIso) : "—";
  }

  /* ---------------- Primary sector (for accent bar) ---------------- */
  /* Priority: AI > Healthcare > Consumer > Fintech > Other */
  const SECTOR_PRIORITY = ["AI", "Healthcare", "Consumer", "Fintech", "Other"];
  function primarySector(i) {
    for (const s of SECTOR_PRIORITY) if ((i.sectors || []).includes(s)) return s;
    return "Other";
  }

  /* Order sector badges inside a card by priority */
  function orderSectors(sectors) {
    const set = new Set(sectors || []);
    return SECTOR_PRIORITY.filter((s) => set.has(s));
  }

  /* ---------------- Filter + sort + search ---------------- */
  function filterAndSort() {
    const q = state.query.trim().toLowerCase();
    let list = state.insights.slice();

    if (state.sector !== "all") {
      list = list.filter((i) => (i.sectors || []).includes(state.sector));
    }

    if (q) {
      list = list.filter((i) => {
        const hay = [
          i.title,
          i.vc_firm,
          i.author,
          i.summary_ko,
          i.mobile_insight_ko,
          (i.tags || []).join(" "),
          (i.key_points_ko || []).join(" "),
          (i.sectors || []).join(" "),
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      });
    }

    const cmp = {
      date_desc: (a, b) => (b.published_date || "").localeCompare(a.published_date || ""),
      date_asc: (a, b) => (a.published_date || "").localeCompare(b.published_date || ""),
      firm: (a, b) => (a.vc_firm || "").localeCompare(b.vc_firm || "", "en"),
    };
    list.sort(cmp[state.sort] || cmp.date_desc);
    return list;
  }

  /* ---------------- Cards ---------------- */
  function cardHTML(i) {
    const primary = primarySector(i);
    const badges = orderSectors(i.sectors)
      .map((s) => `<span class="sector-badge" data-s="${escapeHTML(s)}">${escapeHTML(s)}</span>`)
      .join("");
    const tags = (i.tags || [])
      .slice(0, 5)
      .map((t) => `<span class="tag">${escapeHTML(t)}</span>`)
      .join("");
    const newBadge = isNew(i.published_date) ? `<span class="badge-new">New</span>` : "";

    return `
      <article class="card" data-id="${escapeHTML(i.id)}" data-primary="${escapeHTML(primary)}" tabindex="0" aria-label="${escapeHTML(i.title)}">
        <div class="card-top">
          <div class="card-firm">${escapeHTML(i.vc_firm || "")}</div>
          ${newBadge}
        </div>
        <h3 class="card-title">${escapeHTML(i.title || "")}</h3>
        <div class="card-meta">
          <span>${fmtDate(i.published_date)}</span>
          <span class="dot"></span>
          <span>${escapeHTML((i.author || "").split(",")[0].trim() || "—")}${(i.author || "").includes(",") ? " 외" : ""}</span>
        </div>
        <div class="sector-badges">${badges}</div>
        <div class="card-insight">
          <span class="card-insight-label">Mobile Insight</span>
          ${escapeHTML(i.mobile_insight_ko || i.summary_ko || "")}
        </div>
        ${tags ? `<div class="tag-row">${tags}</div>` : ""}
        <div class="card-cta">자세히 보기</div>
      </article>
    `;
  }

  function renderGrid() {
    const list = filterAndSort();
    const grid = $("#grid");
    const empty = $("#empty-state");

    if (list.length === 0) {
      grid.innerHTML = "";
      empty.hidden = false;
    } else {
      empty.hidden = true;
      grid.innerHTML = list.map(cardHTML).join("");
    }

    $("#result-count").textContent = `${list.length}개 인사이트`;
    const labelMap = { all: "전체 섹터", AI: "AI", Healthcare: "Healthcare", Consumer: "Consumer", Fintech: "Fintech", Other: "Other" };
    $("#active-filter-label").textContent = labelMap[state.sector] + (state.query ? ` · "${state.query}"` : "");
  }

  /* ---------------- Modal ---------------- */
  function openModal(id) {
    const i = state.insights.find((x) => x.id === id);
    if (!i) return;

    const list = (arr) => (arr || []).map((t) => `<li>${escapeHTML(t)}</li>`).join("");
    const badges = orderSectors(i.sectors)
      .map((s) => `<span class="sector-badge" data-s="${escapeHTML(s)}">${escapeHTML(s)}</span>`)
      .join("");
    const tags = (i.tags || [])
      .map((t) => `<span class="tag">${escapeHTML(t)}</span>`)
      .join("");

    $("#modal-body").innerHTML = `
      <div class="m-firm">${escapeHTML(i.vc_firm || "")}${isNew(i.published_date) ? ' · <span class="badge-new-inline">NEW</span>' : ""}</div>
      <h2 id="modal-title" class="m-title">${escapeHTML(i.title || "")}</h2>
      <div class="m-meta-row">
        <span>${fmtDate(i.published_date)}</span>
        <span>·</span>
        <span>${escapeHTML(i.author || "—")}</span>
      </div>
      <div class="sector-badges">${badges}</div>

      <div class="m-section">
        <h3>Summary · 에세이 요약</h3>
        <p>${escapeHTML(i.summary_ko || "")}</p>
      </div>

      <div class="m-section">
        <h3>Mobile Insight · 모바일 관점 인사이트</h3>
        <p>${escapeHTML(i.mobile_insight_ko || "")}</p>
      </div>

      <div class="m-section">
        <h3>Key Points · 핵심 포인트</h3>
        <ul>${list(i.key_points_ko)}</ul>
      </div>

      <div class="m-section m-opp">
        <h3>Opportunities · 투자 기회</h3>
        <ul>${list(i.opportunities_ko)}</ul>
      </div>

      <div class="m-section m-risk">
        <h3>Risks · 리스크</h3>
        <ul>${list(i.risks_ko)}</ul>
      </div>

      ${tags ? `<div class="m-section"><h3>Tags</h3><div class="tag-row" style="margin:0;padding:0;border:none;">${tags}</div></div>` : ""}

      <a class="m-link" href="${escapeHTML(i.url || "#")}" target="_blank" rel="noopener">원문 아티클 읽기</a>
    `;
    const modal = $("#modal");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    $("#modal").hidden = true;
    document.body.style.overflow = "";
  }

  /* ---------------- Events ---------------- */
  function wireEvents() {
    // Search (debounced)
    let tid;
    $("#search").addEventListener("input", (e) => {
      clearTimeout(tid);
      const v = e.target.value;
      tid = setTimeout(() => {
        state.query = v;
        renderGrid();
      }, 120);
    });

    // Sector chips
    $$(".chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.sector = btn.dataset.sector;
        renderGrid();
      });
    });

    // Sort
    $("#sort").addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderGrid();
    });

    // Reset
    $("#reset-btn").addEventListener("click", () => {
      state.sector = "all";
      state.query = "";
      state.sort = "date_desc";
      $("#search").value = "";
      $("#sort").value = "date_desc";
      $$(".chip").forEach((b) => b.classList.toggle("active", b.dataset.sector === "all"));
      renderGrid();
    });

    // Card click -> modal (delegated)
    $("#grid").addEventListener("click", (e) => {
      const card = e.target.closest(".card");
      if (card) openModal(card.dataset.id);
    });
    $("#grid").addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest(".card");
        if (card) {
          e.preventDefault();
          openModal(card.dataset.id);
        }
      }
    });

    // Modal close
    document.addEventListener("click", (e) => {
      if (e.target.matches("[data-close]") || e.target.closest("[data-close]")) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$("#modal").hidden) closeModal();
    });
  }

  /* ---------------- Init ---------------- */
  async function init() {
    await loadData();
    renderKPIs();
    renderGrid();
    wireEvents();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
