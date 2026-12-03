/**
 * Interactive Book-Format Cartographic Atlas, Spatial Journey Map, Tamil Nadu AQI Showcase,
 * GeoNotes Blog & Full Client-Side Admin Studio — Sudhersen S
 */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    data: "sudhersen_atlas_data_v1",
    theme: "sudhersen_theme_v2",
    passphrase: "sudhersen_admin_key_v1",
    unlocked: "sudhersen_admin_session_v1"
  };

  const DEFAULT_ADMIN_KEY = "cutn-geo-2026";
  const DB_NAME = "sudhersen_atlas_media_v1";
  const DB_STORE = "media";

  const STATE = {
    theme: "light",
    currentPage: "home",
    activeAdminTab: "profile",
    adminUnlocked: false,
    adminToast: "",
    activeProjectCategory: "All",
    activeBlogCategory: "All",
    blogSearchQuery: "",
    activeBasemap: "positron",
    userPickedCustomBasemap: false,
    activeStationId: null,
    map: null,
    tileLayerGroup: null,
    routeLayer: null,
    markersById: {},
    mediaCache: {},
    db: null,
    lastFocusedElement: null
  };

  const BASEMAPS = {
    positron: {
      layers: [
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
          attribution: "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ",
          maxZoom: 16
        },
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
          attribution: "",
          maxZoom: 16
        }
      ],
      label: "Esri Light Gray Canvas"
    },
    dark: {
      layers: [
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
          attribution: "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ",
          maxZoom: 16
        },
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
          attribution: "",
          maxZoom: 16
        }
      ],
      label: "Esri Dark Gray Canvas"
    },
    satellite: {
      layers: [
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
          maxZoom: 18
        }
      ],
      label: "Esri World Imagery"
    },
    topo: {
      layers: [
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
          attribution: "Tiles &copy; Esri &mdash; Esri, USGS, NOAA",
          maxZoom: 18
        }
      ],
      label: "Esri World Topo Map"
    }
  };

  /* ==========================================================================
     Utilities
     ========================================================================== */
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHTML(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    if (!url) return "";
    const trimmed = String(url).trim();
    if (
      trimmed.startsWith("https://") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("mailto:") ||
      trimmed.startsWith("data:image/") ||
      trimmed.startsWith("data:application/pdf") ||
      trimmed.startsWith("blob:") ||
      trimmed.startsWith("#") ||
      (/^[a-zA-Z0-9_./-]+$/.test(trimmed) && !trimmed.startsWith("//"))
    ) {
      return trimmed;
    }
    return "";
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function getStoredPassphrase() {
    try {
      return localStorage.getItem(STORAGE_KEYS.passphrase) || DEFAULT_ADMIN_KEY;
    } catch (_e) {
      return DEFAULT_ADMIN_KEY;
    }
  }

  /* ==========================================================================
     IndexedDB Media Vault (Images & Work PDFs)
     ========================================================================== */
  function openMediaDB() {
    return new Promise(function (resolve) {
      if (!window.indexedDB) {
        resolve(null);
        return;
      }
      try {
        const req = window.indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = function (evt) {
          const db = evt.target.result;
          if (!db.objectStoreNames.contains(DB_STORE)) {
            db.createObjectStore(DB_STORE, { keyPath: "id" });
          }
        };
        req.onsuccess = function (evt) {
          STATE.db = evt.target.result;
          resolve(STATE.db);
        };
        req.onerror = function () {
          resolve(null);
        };
      } catch (_e) {
        resolve(null);
      }
    });
  }

  function loadAllMediaFromDB() {
    return openMediaDB().then(function (db) {
      if (!db) return;
      return new Promise(function (resolve) {
        try {
          const tx = db.transaction(DB_STORE, "readonly");
          const store = tx.objectStore(DB_STORE);
          const req = store.getAll();
          req.onsuccess = function () {
            (req.result || []).forEach(function (item) {
              STATE.mediaCache[item.id] = item;
            });
            resolve();
          };
          req.onerror = function () {
            resolve();
          };
        } catch (_e) {
          resolve();
        }
      });
    });
  }

  function putMediaInDB(record) {
    STATE.mediaCache[record.id] = record;
    return openMediaDB().then(function (db) {
      if (!db) return record;
      return new Promise(function (resolve) {
        try {
          const tx = db.transaction(DB_STORE, "readwrite");
          tx.objectStore(DB_STORE).put(record);
          tx.oncomplete = function () {
            resolve(record);
          };
          tx.onerror = function () {
            resolve(record);
          };
        } catch (_e) {
          resolve(record);
        }
      });
    });
  }

  function deleteMediaFromDB(mediaId) {
    if (!mediaId) return Promise.resolve();
    delete STATE.mediaCache[mediaId];
    return openMediaDB().then(function (db) {
      if (!db) return;
      return new Promise(function (resolve) {
        try {
          const tx = db.transaction(DB_STORE, "readwrite");
          tx.objectStore(DB_STORE).delete(mediaId);
          tx.oncomplete = function () {
            resolve();
          };
          tx.onerror = function () {
            resolve();
          };
        } catch (_e) {
          resolve();
        }
      });
    });
  }

  function clearAllMediaDB() {
    STATE.mediaCache = {};
    return openMediaDB().then(function (db) {
      if (!db) return;
      return new Promise(function (resolve) {
        try {
          const tx = db.transaction(DB_STORE, "readwrite");
          tx.objectStore(DB_STORE).clear();
          tx.oncomplete = function () {
            resolve();
          };
          tx.onerror = function () {
            resolve();
          };
        } catch (_e) {
          resolve();
        }
      });
    });
  }

  function compressImageFile(file, maxDim) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
          const dataUrl = canvas.toDataURL(mime, 0.86);
          resolve({ dataUrl: dataUrl, mime: mime });
        };
        img.onerror = function () {
          reject(new Error("Could not decode image file"));
        };
        img.src = e.target.result;
      };
      reader.onerror = function () {
        reject(new Error("Could not read image file"));
      };
      reader.readAsDataURL(file);
    });
  }

  function readPdfAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function (e) {
        resolve({ dataUrl: e.target.result, mime: "application/pdf" });
      };
      reader.onerror = function () {
        reject(new Error("Could not read PDF file"));
      };
      reader.readAsDataURL(file);
    });
  }

  function processAndStoreUpload(file, kind, maxDim) {
    const id = "media_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
    const promise =
      kind === "image" ? compressImageFile(file, maxDim || 1200) : readPdfAsDataUrl(file);
    return promise.then(function (res) {
      const record = {
        id: id,
        name: file.name,
        kind: kind,
        mime: res.mime,
        dataUrl: res.dataUrl,
        createdAt: new Date().toISOString()
      };
      return putMediaInDB(record);
    });
  }

  function getMediaUrl(mediaId) {
    const rec = mediaId ? STATE.mediaCache[mediaId] : null;
    return rec && rec.dataUrl ? rec.dataUrl : "";
  }

  function openMediaInViewer(mediaId, title) {
    const rec = STATE.mediaCache[mediaId];
    if (!rec || !rec.dataUrl) return;
    if (rec.kind === "pdf") {
      const bodyHtml =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.85rem;">' +
        '<span class="mono-text" style="font-size:0.78rem;">' +
        escapeHTML(rec.name) +
        "</span>" +
        '<a href="' +
        rec.dataUrl +
        '" download="' +
        escapeHTML(rec.name || "work-document.pdf") +
        '" class="btn btn-sm btn-primary"><i data-lucide="download"></i><span>Download PDF</span></a>' +
        "</div>" +
        '<iframe src="' +
        rec.dataUrl +
        '" style="width:100%;height:62vh;border:1px solid var(--border-subtle);border-radius:8px;" title="PDF Preview"></iframe>';

      showModal({
        category: "Uploaded Work PDF",
        meta: rec.name,
        title: title || rec.name,
        tags: ["PDF Document"],
        bodyHtml: bodyHtml,
        showCopyLink: false
      });
    } else {
      const bodyHtml =
        '<div class="modal-media-preview"><img src="' +
        rec.dataUrl +
        '" alt="' +
        escapeHTML(title || rec.name) +
        '" style="width:100%;height:auto;" /></div>' +
        '<p style="margin-top:0.85rem;"><a href="' +
        rec.dataUrl +
        '" download="' +
        escapeHTML(rec.name || "map-image.jpg") +
        '" class="btn btn-sm btn-outline"><i data-lucide="download"></i><span>Download Image</span></a></p>';

      showModal({
        category: "Uploaded Map / Image",
        meta: rec.name,
        title: title || rec.name,
        tags: ["Cartography Plate"],
        bodyHtml: bodyHtml,
        showCopyLink: false
      });
    }
  }

  /* ==========================================================================
     Data Persistence (localStorage Overrides over DEFAULT_SITE_DATA)
     ========================================================================== */
  function hydrateSiteData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.data);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return;
      Object.keys(saved).forEach(function (key) {
        if (key in SITE_DATA && saved[key] !== undefined) {
          SITE_DATA[key] = saved[key];
        }
      });
    } catch (_e) {
      // Ignore corrupt storage gracefully
    }
  }

  function saveSiteDataToLocal(toastMsg) {
    try {
      localStorage.setItem(STORAGE_KEYS.data, JSON.stringify(SITE_DATA));
      if (toastMsg) {
        STATE.adminToast = toastMsg;
      }
      renderEverything();
    } catch (_e) {
      STATE.adminToast = "Saved in memory (localStorage quota reached—export data.js to keep permanently).";
      renderAdminPage();
    }
  }

  function resetAllOverrides() {
    const fresh = deepClone(DEFAULT_SITE_DATA);
    Object.keys(fresh).forEach(function (k) {
      SITE_DATA[k] = fresh[k];
    });
    try {
      localStorage.removeItem(STORAGE_KEYS.data);
    } catch (_e) {
      // Ignore
    }
    return clearAllMediaDB().then(function () {
      STATE.adminToast = "Restored original resume & portfolio content.";
      renderEverything();
    });
  }

  /* ==========================================================================
     Theme Management (Light Geography Default <-> Optional Dark Mode)
     ========================================================================== */
  function applyTheme(theme, syncBasemap) {
    STATE.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", STATE.theme);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, STATE.theme);
    } catch (_e) {
      // Ignore
    }

    const toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      const isDark = STATE.theme === "dark";
      toggleBtn.setAttribute("aria-pressed", String(isDark));
      toggleBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      const labelEl = toggleBtn.querySelector(".theme-label");
      if (labelEl) {
        labelEl.textContent = isDark ? "Light" : "Dark";
      }
    }

    if (syncBasemap && !STATE.userPickedCustomBasemap && STATE.map) {
      setBasemap(STATE.theme === "dark" ? "dark" : "positron", false);
    }
  }

  function initTheme() {
    let saved = "light";
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.theme);
      if (stored === "dark" || stored === "light") {
        saved = stored;
      }
    } catch (_e) {
      saved = "light";
    }
    applyTheme(saved, false);

    const toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        applyTheme(STATE.theme === "light" ? "dark" : "light", true);
      });
    }
  }

  /* ==========================================================================
     Book-Format Multi-Page Navigation & Header Menu Bar
     ========================================================================== */
  function getVisibleChapters() {
    return (SITE_DATA.navMenu || []).filter(function (item) {
      return item.visible !== false;
    });
  }

  function getActiveBookPages() {
    return getVisibleChapters().map(function (c) {
      return c.id;
    });
  }

  function renderHeaderAndNav() {
    const cfg = SITE_DATA.siteConfig;
    const brandName = document.getElementById("brand-name-text");
    const brandSub = document.getElementById("brand-sub-text");
    const colophonName = document.getElementById("colophon-name");
    if (brandName) brandName.textContent = cfg.shortName || cfg.name;
    if (brandSub) brandSub.textContent = cfg.brandSub || "";
    if (colophonName) colophonName.textContent = cfg.name;

    // Header mini avatar sync if profile photo uploaded
    const headerAvatar = document.getElementById("header-brand-avatar");
    const uploadedPhotoUrl = getMediaUrl(cfg.profilePhotoMediaId) || safeUrl(cfg.profilePhoto);
    if (headerAvatar && uploadedPhotoUrl) {
      headerAvatar.innerHTML =
        '<img src="' + escapeHTML(uploadedPhotoUrl) + '" alt="" class="brand-avatar-img" />';
    }

    const chapters = getVisibleChapters();
    const navEl = document.getElementById("primary-nav");
    const mobileLinksEl = document.getElementById("mobile-nav-links");

    if (navEl) {
      const chapterButtons = chapters
        .map(function (ch) {
          const active = STATE.currentPage === ch.id ? " active" : "";
          return (
            '<button type="button" class="nav-link' +
            active +
            '" data-page-target="' +
            escapeHTML(ch.id) +
            '">' +
            escapeHTML(ch.label) +
            "</button>"
          );
        })
        .join("");

      const adminActive = STATE.currentPage === "admin" ? " active" : "";
      const adminIcon = STATE.adminUnlocked ? "unlock" : "lock";
      const adminBtn =
        '<button type="button" class="nav-link nav-admin-btn' +
        adminActive +
        '" data-page-target="admin" title="Open Admin Login & Content Editor">' +
        '<i data-lucide="' +
        adminIcon +
        '"></i><span>Admin</span></button>';

      navEl.innerHTML = chapterButtons + adminBtn;
      navEl.querySelectorAll("[data-page-target]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          switchPage(btn.dataset.pageTarget, true);
        });
      });
    }

    if (mobileLinksEl) {
      const mobileItems = chapters
        .map(function (ch, idx) {
          const active = STATE.currentPage === ch.id ? " active" : "";
          const num = String(idx + 1).padStart(2, "0");
          return (
            '<button type="button" class="mobile-nav-link' +
            active +
            '" data-page-target="' +
            escapeHTML(ch.id) +
            '">' +
            "<span>" +
            num +
            " · " +
            escapeHTML(ch.label) +
            "</span>" +
            '<i data-lucide="chevron-right"></i>' +
            "</button>"
          );
        })
        .join("");

      const adminActive = STATE.currentPage === "admin" ? " active" : "";
      const mobileAdmin =
        '<button type="button" class="mobile-nav-link' +
        adminActive +
        '" data-page-target="admin">' +
        '<span>Admin Login &amp; Studio</span><i data-lucide="' +
        (STATE.adminUnlocked ? "unlock" : "lock") +
        '"></i></button>';

      mobileLinksEl.innerHTML = mobileItems + mobileAdmin;
      mobileLinksEl.querySelectorAll("[data-page-target]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          switchPage(btn.dataset.pageTarget, true);
          closeMobileDrawer();
        });
      });
    }

    refreshIcons();
  }

  function updateBookPaginationUI() {
    const chapters = getVisibleChapters();
    const currentIdx = chapters.findIndex(function (c) {
      return c.id === STATE.currentPage;
    });

    const folioEl = document.getElementById("book-folio-title");
    const statusEl = document.getElementById("book-chapter-status");
    const newTabLink = document.getElementById("open-page-new-tab");
    const paginationBar = document.getElementById("book-pagination-bar");
    const dotsEl = document.getElementById("book-page-dots");
    const prevBtn = document.getElementById("prev-page-btn");
    const nextBtn = document.getElementById("next-page-btn");
    const prevLabel = document.getElementById("prev-page-label");
    const nextLabel = document.getElementById("next-page-label");

    if (newTabLink) {
      newTabLink.href = "#page=" + encodeURIComponent(STATE.currentPage);
    }

    if (STATE.currentPage === "admin") {
      if (folioEl) {
        folioEl.innerHTML = '<i data-lucide="settings"></i><span>ADMIN STUDIO · SITE CONTENT &amp; MEDIA EDITOR</span>';
      }
      if (statusEl) {
        statusEl.textContent = "ADMIN EDITOR · LOCAL STUDIO";
      }
      if (paginationBar) paginationBar.hidden = true;
      refreshIcons();
      return;
    }

    if (paginationBar) paginationBar.hidden = false;
    const activeChapter = chapters[currentIdx >= 0 ? currentIdx : 0];
    const total = chapters.length;
    const pageNum = currentIdx >= 0 ? currentIdx + 1 : 1;

    if (folioEl && activeChapter) {
      folioEl.innerHTML =
        '<i data-lucide="book-open"></i><span>' +
        escapeHTML(activeChapter.chapterTitle || activeChapter.label) +
        "</span>";
    }

    if (statusEl && activeChapter) {
      statusEl.textContent =
        "PAGE " + String(pageNum).padStart(2, "0") + " / " + String(total).padStart(2, "0") + " · " + activeChapter.label.toUpperCase();
    }

    if (dotsEl) {
      dotsEl.innerHTML = chapters
        .map(function (ch, idx) {
          const active = ch.id === STATE.currentPage ? " active" : "";
          return (
            '<button type="button" class="page-dot-btn' +
            active +
            '" data-page-dot="' +
            escapeHTML(ch.id) +
            '" title="' +
            escapeHTML(ch.label) +
            '">' +
            (idx + 1) +
            "</button>"
          );
        })
        .join("");

      dotsEl.querySelectorAll("[data-page-dot]").forEach(function (dot) {
        dot.addEventListener("click", function () {
          switchPage(dot.dataset.pageDot, true);
        });
      });
    }

    if (prevBtn && prevLabel) {
      const hasPrev = currentIdx > 0;
      prevBtn.disabled = !hasPrev;
      prevBtn.style.opacity = hasPrev ? "1" : "0.45";
      prevLabel.textContent = hasPrev ? chapters[currentIdx - 1].label : "Start";
      prevBtn.onclick = function () {
        if (hasPrev) switchPage(chapters[currentIdx - 1].id, true);
      };
    }

    if (nextBtn && nextLabel) {
      const hasNext = currentIdx >= 0 && currentIdx < total - 1;
      nextBtn.disabled = !hasNext;
      nextBtn.style.opacity = hasNext ? "1" : "0.45";
      nextLabel.textContent = hasNext ? chapters[currentIdx + 1].label : "End of Book";
      nextBtn.onclick = function () {
        if (hasNext) switchPage(chapters[currentIdx + 1].id, true);
      };
    }

    refreshIcons();
  }

  function switchPage(pageId, updateHash) {
    const validIds = getActiveBookPages().concat(["admin"]);
    const targetId = validIds.indexOf(pageId) !== -1 ? pageId : "home";
    STATE.currentPage = targetId;

    document.querySelectorAll(".book-page").forEach(function (sec) {
      const isTarget = sec.dataset.page === targetId;
      sec.hidden = !isTarget;
      sec.classList.toggle("is-active", isTarget);
    });

    if (updateHash) {
      const targetHash = "#page=" + targetId;
      if (window.location.hash !== targetHash) {
        try {
          history.pushState(null, "", targetHash);
        } catch (_e) {
          window.location.hash = targetHash;
        }
      }
    }

    renderHeaderAndNav();
    updateBookPaginationUI();
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (targetId === "journey" && STATE.map) {
      setTimeout(function () {
        STATE.map.invalidateSize();
      }, 80);
    }

    if (targetId === "aqi") {
      activateAqiIframe();
    }

    if (targetId === "admin") {
      renderAdminPage();
    }
  }

  function closeMobileDrawer() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-nav-drawer");
    if (!menuBtn || !drawer) return;
    drawer.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open chapter menu");
    menuBtn.innerHTML = '<i data-lucide="menu"></i>';
    refreshIcons();
  }

  function initNavigationShell() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-nav-drawer");

    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", function () {
        const opening = drawer.hidden;
        drawer.hidden = !opening;
        menuBtn.setAttribute("aria-expanded", String(opening));
        menuBtn.setAttribute("aria-label", opening ? "Close chapter menu" : "Open chapter menu");
        menuBtn.innerHTML = opening ? '<i data-lucide="x"></i>' : '<i data-lucide="menu"></i>';
        refreshIcons();
      });
    }

    const brandLink = document.querySelector("[data-page-nav='home']");
    if (brandLink) {
      brandLink.addEventListener("click", function (evt) {
        evt.preventDefault();
        switchPage("home", true);
        closeMobileDrawer();
      });
    }

    const quickSearchBtn = document.getElementById("quick-search-btn");
    if (quickSearchBtn) {
      quickSearchBtn.addEventListener("click", function () {
        switchPage("blog", true);
        setTimeout(function () {
          const searchInput = document.getElementById("blog-search");
          if (searchInput) searchInput.focus({ preventScroll: true });
        }, 120);
      });
    }

    document.querySelectorAll("[data-page-jump]").forEach(function (el) {
      el.addEventListener("click", function () {
        switchPage(el.dataset.pageJump, true);
      });
    });
  }

  /* ==========================================================================
     Chapter 01: Home / Profile Rendering
     ========================================================================== */
  function renderHomePage() {
    const cfg = SITE_DATA.siteConfig;
    const frame = document.getElementById("portrait-frame");
    const photoUrl = getMediaUrl(cfg.profilePhotoMediaId) || safeUrl(cfg.profilePhoto);

    if (frame) {
      if (photoUrl) {
        frame.innerHTML =
          '<img src="' +
          escapeHTML(photoUrl) +
          '" alt="' +
          escapeHTML(cfg.name) +
          ' portrait" class="portrait-photo" />';
      } else {
        frame.innerHTML =
          '<svg viewBox="0 0 260 280" class="portrait-svg" role="img" aria-label="Cartographic researcher profile emblem">' +
          '<defs><linearGradient id="portraitBgLight" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="#0f766e" /><stop offset="100%" stop-color="#0f172a" />' +
          "</linearGradient></defs>" +
          '<rect width="260" height="280" rx="12" fill="url(#portraitBgLight)" />' +
          '<g stroke="#5eead4" stroke-opacity="0.18" stroke-width="1">' +
          '<line x1="0" y1="70" x2="260" y2="70"/><line x1="0" y1="140" x2="260" y2="140"/><line x1="0" y1="210" x2="260" y2="210"/>' +
          '<line x1="65" y1="0" x2="65" y2="280"/><line x1="130" y1="0" x2="130" y2="280"/><line x1="195" y1="0" x2="195" y2="280"/>' +
          "</g>" +
          '<circle cx="130" cy="126" r="88" fill="none" stroke="#2dd4bf" stroke-width="1.2" stroke-opacity="0.4"/>' +
          '<circle cx="130" cy="126" r="68" fill="none" stroke="#10b981" stroke-width="1.2" stroke-dasharray="5 4" stroke-opacity="0.5"/>' +
          '<circle cx="130" cy="126" r="48" fill="#0d9488" fill-opacity="0.22" stroke="#99f6e4" stroke-width="1.5"/>' +
          '<polygon points="130,26 135,40 125,40" fill="#f59e0b"/>' +
          '<text x="130" y="21" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#fbbf24" font-weight="600">N</text>' +
          '<text x="130" y="138" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-size="38" font-weight="700" fill="#f8fafc" letter-spacing="2">' +
          escapeHTML(cfg.monogram || "SS") +
          "</text>" +
          '<rect x="18" y="218" width="224" height="44" rx="8" fill="#0f172a" fill-opacity="0.78" stroke="#2dd4bf" stroke-opacity="0.4"/>' +
          '<text x="130" y="236" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-size="12" font-weight="600" fill="#f8fafc">' +
          escapeHTML((cfg.name || "SUDHERSEN S").toUpperCase()) +
          "</text>" +
          '<text x="130" y="252" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#5eead4">' +
          escapeHTML((cfg.brandSub || "M.Sc. GEOGRAPHY · CUTN").toUpperCase()) +
          "</text></svg>";
      }
    }

    const cvHref = getMediaUrl(cfg.cvMediaId) || safeUrl(cfg.cvPath) || "SUDHERSEN_S_Resume.pdf";
    const cvBtn = document.getElementById("hero-cv-btn");
    const cvLabel = document.getElementById("hero-cv-label");
    const colophonCv = document.getElementById("colophon-cv-link");
    if (cvBtn) cvBtn.href = cvHref;
    if (cvLabel) cvLabel.textContent = cfg.cvButtonLabel || "Download CV (PDF)";
    if (colophonCv) colophonCv.href = cvHref;

    const setElText = function (id, text) {
      const el = document.getElementById(id);
      if (el) el.textContent = text || "";
    };

    setElText("hero-portrait-location", cfg.portraitLocation);
    setElText("hero-portrait-status", cfg.portraitStatus);
    setElText("hero-kicker-text", cfg.heroKicker);
    setElText("hero-name-title", cfg.name);
    setElText("hero-role-text", cfg.heroRole);
    setElText("hero-bio-1", cfg.heroBio1);
    setElText("hero-bio-2", cfg.heroBio2);

    const badgesEl = document.getElementById("hero-highlights-badges");
    if (badgesEl) {
      const styles = ["badge-teal", "badge-emerald", "badge-slate", "badge-amber"];
      const icons = ["check", "layers", "graduation-cap", "award"];
      badgesEl.innerHTML = (cfg.highlights || [])
        .map(function (item, idx) {
          return (
            '<span class="badge ' +
            styles[idx % styles.length] +
            '"><i data-lucide="' +
            icons[idx % icons.length] +
            '"></i>' +
            escapeHTML(item) +
            "</span>"
          );
        })
        .join("");
    }

    const emailLink = document.getElementById("identity-email-link");
    const emailVal = document.getElementById("identity-email-val");
    if (emailLink) emailLink.href = "mailto:" + (cfg.email || "");
    if (emailVal) emailVal.textContent = cfg.email || "";

    const liLink = document.getElementById("identity-linkedin-link");
    const liVal = document.getElementById("identity-linkedin-val");
    if (liLink) liLink.href = safeUrl(cfg.linkedin) || "#";
    if (liVal) liVal.textContent = (cfg.linkedin || "").replace(/^https?:\/\//, "");

    const ghLink = document.getElementById("identity-github-link");
    const ghVal = document.getElementById("identity-github-val");
    if (ghLink) ghLink.href = safeUrl(cfg.github) || "#";
    if (ghVal) ghVal.textContent = (cfg.github || "").replace(/^https?:\/\//, "");

    // Table of Contents Cards on Page 01
    const indexGrid = document.getElementById("chapter-index-grid");
    if (indexGrid) {
      const chapters = getVisibleChapters().filter(function (c) {
        return c.id !== "home";
      });
      indexGrid.innerHTML = chapters
        .map(function (ch, idx) {
          const num = String(idx + 2).padStart(2, "0");
          return (
            '<button type="button" class="chapter-card" data-toc-page="' +
            escapeHTML(ch.id) +
            '">' +
            "<div>" +
            '<span class="chapter-card-num">CHAPTER ' +
            num +
            "</span>" +
            '<span class="chapter-card-title">' +
            escapeHTML(ch.label) +
            "</span>" +
            "</div>" +
            '<i data-lucide="arrow-right"></i>' +
            "</button>"
          );
        })
        .join("");

      indexGrid.querySelectorAll("[data-toc-page]").forEach(function (card) {
        card.addEventListener("click", function () {
          switchPage(card.dataset.tocPage, true);
        });
      });
    }

    refreshIcons();
  }

  function renderSectionCopy() {
    const copy = SITE_DATA.sectionCopy || {};
    const map = {
      "copy-journey-eyebrow": copy.journeyEyebrow,
      "copy-journey-title": copy.journeyTitle,
      "copy-journey-subtitle": copy.journeySubtitle,
      "copy-projects-eyebrow": copy.projectsEyebrow,
      "copy-projects-title": copy.projectsTitle,
      "copy-projects-subtitle": copy.projectsSubtitle,
      "copy-aqi-eyebrow": copy.aqiEyebrow,
      "copy-aqi-title": copy.aqiTitle,
      "copy-aqi-subtitle": copy.aqiSubtitle,
      "copy-blog-eyebrow": copy.blogEyebrow,
      "copy-blog-title": copy.blogTitle,
      "copy-blog-subtitle": copy.blogSubtitle,
      "copy-credentials-eyebrow": copy.credentialsEyebrow,
      "copy-credentials-title": copy.credentialsTitle,
      "copy-credentials-subtitle": copy.credentialsSubtitle,
      "copy-references-eyebrow": copy.referencesEyebrow,
      "copy-references-title": copy.referencesTitle,
      "copy-references-subtitle": copy.referencesSubtitle
    };
    Object.keys(map).forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.textContent = map[id] || "";
    });
  }

  /* ==========================================================================
     Coordinate Telemetry
     ========================================================================== */
  function updateCoordsReadout(lat, lng, label) {
    const readout = document.getElementById("live-coords-readout");
    if (!readout) return;
    const latDir = lat >= 0 ? "N" : "S";
    const lngDir = lng >= 0 ? "E" : "W";
    readout.textContent =
      Math.abs(lat).toFixed(4) +
      "° " +
      latDir +
      ", " +
      Math.abs(lng).toFixed(4) +
      "° " +
      lngDir +
      (label ? " · " + label : "");
  }

  function initHeroCoordinateTelemetry() {
    const stage = document.getElementById("book-stage");
    if (!stage) return;
    stage.addEventListener("mousemove", function (evt) {
      if (STATE.currentPage !== "home") return;
      const base = SITE_DATA.siteConfig.defaultCoords;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (evt.clientX - rect.left) / rect.width - 0.5;
      const ny = 0.5 - (evt.clientY - rect.top) / rect.height;
      updateCoordsReadout(base.lat + ny * 3.2, base.lng + nx * 3.8, "ATLAS TRACE");
    });
  }

  /* ==========================================================================
     Chapter 02: Spatial Journey Leaflet Map
     ========================================================================== */
  function setBasemap(key, userAction) {
    if (!BASEMAPS[key] || !STATE.map) return;
    STATE.activeBasemap = key;
    if (userAction) {
      STATE.userPickedCustomBasemap = key === "satellite" || key === "topo";
    }
    if (STATE.tileLayerGroup) {
      STATE.map.removeLayer(STATE.tileLayerGroup);
    }
    const tileLayers = BASEMAPS[key].layers.map(function (cfg) {
      return L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        maxZoom: cfg.maxZoom || 18
      });
    });
    STATE.tileLayerGroup = L.layerGroup(tileLayers).addTo(STATE.map);

    document.querySelectorAll(".basemap-btn[data-basemap]").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.basemap === key);
    });
    const labelEl = document.getElementById("map-basemap-label");
    if (labelEl) {
      labelEl.textContent = "Basemap: " + BASEMAPS[key].label;
    }
  }

  function buildMarkerIcon(order, isActive) {
    return L.divIcon({
      className: "custom-map-pin",
      html: '<div class="pin-marker' + (isActive ? " active" : "") + '"><span>' + escapeHTML(order) + "</span></div>",
      iconSize: [28, 34],
      iconAnchor: [14, 32],
      popupAnchor: [0, -30]
    });
  }

  function highlightStation(stationId) {
    STATE.activeStationId = stationId;
    document.querySelectorAll(".milestone-card").forEach(function (card) {
      card.classList.toggle("active", card.dataset.locationId === stationId);
    });
    (SITE_DATA.journeyLocations || []).forEach(function (loc) {
      const marker = STATE.markersById[loc.id];
      if (marker) marker.setIcon(buildMarkerIcon(loc.order, loc.id === stationId));
    });
    const activeLoc = (SITE_DATA.journeyLocations || []).find(function (l) {
      return l.id === stationId;
    });
    const footerReadout = document.getElementById("map-active-station");
    if (activeLoc && footerReadout) {
      footerReadout.textContent =
        "Active Station: " +
        activeLoc.city +
        " · " +
        Number(activeLoc.coords[0]).toFixed(4) +
        "° N, " +
        Number(activeLoc.coords[1]).toFixed(4) +
        "° E";
      updateCoordsReadout(Number(activeLoc.coords[0]), Number(activeLoc.coords[1]), activeLoc.city.toUpperCase());
    }
  }

  function focusLocation(stationId) {
    const loc = (SITE_DATA.journeyLocations || []).find(function (l) {
      return l.id === stationId;
    });
    if (!loc) return;
    highlightStation(stationId);
    if (STATE.map) {
      STATE.map.flyTo(loc.coords, loc.zoom || 12, { duration: 1.1, easeLinearity: 0.25 });
      const marker = STATE.markersById[loc.id];
      if (marker) {
        setTimeout(function () {
          marker.openPopup();
        }, 420);
      }
    }
  }

  function renderSpatialJourney() {
    const locations = SITE_DATA.journeyLocations || [];
    const sidebar = document.getElementById("journey-sidebar");
    if (sidebar) {
      sidebar.innerHTML = locations
        .map(function (loc, idx) {
          const isFirst = idx === 0;
          return (
            '<button type="button" class="milestone-card' +
            (isFirst ? " active" : "") +
            '" data-location-id="' +
            escapeHTML(loc.id) +
            '" role="listitem">' +
            '<div class="milestone-top">' +
            '<span class="milestone-order">STATION ' +
            escapeHTML(loc.order) +
            "</span>" +
            '<span class="milestone-period">' +
            escapeHTML(loc.period) +
            "</span>" +
            "</div>" +
            '<div class="milestone-city">' +
            escapeHTML(loc.city) +
            "</div>" +
            '<div class="milestone-title">' +
            escapeHTML(loc.title) +
            "</div>" +
            '<div class="milestone-coords">' +
            Number(loc.coords[0]).toFixed(4) +
            "° N, " +
            Number(loc.coords[1]).toFixed(4) +
            "° E</div></button>"
          );
        })
        .join("");

      sidebar.querySelectorAll(".milestone-card").forEach(function (card) {
        card.addEventListener("click", function () {
          focusLocation(card.dataset.locationId);
        });
      });
    }

    const mapEl = document.getElementById("spatial-journey-map");
    if (!mapEl || typeof window.L === "undefined") return;

    if (!STATE.map) {
      STATE.map = L.map(mapEl, {
        center: [10.85, 78.35],
        zoom: 7,
        scrollWheelZoom: false
      });

      setBasemap(STATE.theme === "dark" ? "dark" : "positron", false);

      STATE.map.on("mousemove", function (e) {
        updateCoordsReadout(e.latlng.lat, e.latlng.lng, "MAP VIEWPORT");
      });

      document.querySelectorAll(".basemap-btn[data-basemap]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          setBasemap(btn.dataset.basemap, true);
        });
      });
    }

    // Clear old markers & polyline before re-plotting
    Object.keys(STATE.markersById).forEach(function (id) {
      STATE.map.removeLayer(STATE.markersById[id]);
    });
    STATE.markersById = {};
    if (STATE.routeLayer) {
      STATE.map.removeLayer(STATE.routeLayer);
    }

    if (locations.length) {
      const routeCoords = locations.map(function (l) {
        return l.coords;
      });
      STATE.routeLayer = L.polyline(routeCoords, {
        color: "#0d9488",
        weight: 2.2,
        opacity: 0.6,
        dashArray: "6 6"
      }).addTo(STATE.map);

      const bounds = L.latLngBounds();
      locations.forEach(function (loc, idx) {
        const popupHtml =
          '<div class="popup-card">' +
          '<span class="popup-badge">' +
          escapeHTML(loc.badge) +
          " · " +
          escapeHTML(loc.period) +
          "</span>" +
          '<div class="popup-title">' +
          escapeHTML(loc.city) +
          "</div>" +
          '<div class="popup-inst">' +
          escapeHTML(loc.institution) +
          "</div>" +
          '<div class="popup-desc">' +
          escapeHTML(loc.summary) +
          "</div>" +
          '<div class="popup-coords">' +
          Number(loc.coords[0]).toFixed(4) +
          "° N, " +
          Number(loc.coords[1]).toFixed(4) +
          "° E</div></div>";

        const marker = L.marker(loc.coords, {
          icon: buildMarkerIcon(loc.order, idx === 0),
          title: loc.city
        })
          .addTo(STATE.map)
          .bindPopup(popupHtml);

        marker.on("click", function () {
          highlightStation(loc.id);
        });

        STATE.markersById[loc.id] = marker;
        bounds.extend(loc.coords);
      });

      STATE.map.fitBounds(bounds, { padding: [36, 36] });
      highlightStation(locations[0].id);

      const resetBtn = document.getElementById("reset-map-btn");
      if (resetBtn) {
        resetBtn.onclick = function () {
          STATE.map.closePopup();
          STATE.map.fitBounds(bounds, { padding: [36, 36] });
          const footerReadout = document.getElementById("map-active-station");
          if (footerReadout) {
            footerReadout.textContent = "Overview: All " + locations.length + " Academic & Fieldwork Stations";
          }
        };
      }
    }
  }

  /* ==========================================================================
     Chapter 03: Works, Internships & Uploaded Media Gallery
     ========================================================================== */
  function getProjectBannerSVG(variant) {
    switch (variant) {
      case "aqi-gis":
        return (
          '<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
          '<rect width="400" height="150" fill="#0f172a"/>' +
          '<circle cx="110" cy="80" r="42" fill="#10b981" fill-opacity="0.2" stroke="#34d399" stroke-width="1.3"/>' +
          '<circle cx="205" cy="68" r="52" fill="#f59e0b" fill-opacity="0.16" stroke="#fbbf24" stroke-width="1.3" stroke-dasharray="4 3"/>' +
          '<circle cx="295" cy="84" r="36" fill="#0d9488" fill-opacity="0.22" stroke="#5eead4" stroke-width="1.3"/>' +
          '<path d="M40 112 Q120 40 205 68 T365 72" fill="none" stroke="#5eead4" stroke-width="1.5"/>' +
          "</svg>"
        );
      case "coastal-dem":
        return (
          '<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
          '<rect width="400" height="150" fill="#0f172a"/>' +
          '<path d="M0 95 Q80 65 160 92 T320 82 L400 88 L400 150 L0 150 Z" fill="#14b8a6" fill-opacity="0.2"/>' +
          '<path d="M0 112 Q95 88 185 112 T400 105 L400 150 L0 150 Z" fill="#10b981" fill-opacity="0.24"/>' +
          '<path d="M0 78 Q70 50 150 74 T310 66 T400 72" fill="none" stroke="#5eead4" stroke-width="1.4" stroke-dasharray="5 4"/>' +
          '<path d="M0 96 Q80 68 160 92 T320 82 T400 88" fill="none" stroke="#f59e0b" stroke-width="1.6"/>' +
          "</svg>"
        );
      case "watershed-ahp":
        return (
          '<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
          '<rect width="400" height="150" fill="#0b1528"/>' +
          '<polygon points="40,120 110,30 225,22 335,45 365,125 190,138" fill="#0d9488" fill-opacity="0.14" stroke="#2dd4bf" stroke-width="1.2" stroke-dasharray="4 3"/>' +
          '<path d="M120 35 L155 68 L195 84 L265 112 M155 68 L135 102 M195 84 L225 46 M195 84 L182 122 M265 112 L310 72" fill="none" stroke="#34d399" stroke-width="1.8"/>' +
          '<circle cx="155" cy="68" r="3.5" fill="#f59e0b"/><circle cx="195" cy="84" r="4" fill="#f59e0b"/><circle cx="265" cy="112" r="3.5" fill="#5eead4"/>' +
          "</svg>"
        );
      case "terrain-3d":
        return (
          '<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
          '<rect width="400" height="150" fill="#0f172a"/>' +
          '<g fill="none" stroke="#14b8a6" stroke-width="1.2" opacity="0.65">' +
          '<path d="M20 115 L100 85 L180 96 L270 52 L380 86"/>' +
          '<path d="M20 100 L100 66 L180 78 L270 36 L380 70"/>' +
          '<path d="M20 85 L100 50 L180 62 L270 22 L380 54" stroke="#f59e0b"/>' +
          "</g></svg>"
        );
      case "field-water":
        return (
          '<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
          '<rect width="400" height="150" fill="#0e1b2d"/>' +
          '<g stroke="#2dd4bf" stroke-opacity="0.18" stroke-width="1"><circle cx="200" cy="75" r="24" fill="none"/><circle cx="200" cy="75" r="48" fill="none"/><circle cx="200" cy="75" r="72" fill="none" stroke-dasharray="4 4"/></g>' +
          '<circle cx="200" cy="75" r="5" fill="#14b8a6"/><circle cx="136" cy="54" r="4" fill="#10b981"/><circle cx="258" cy="48" r="4" fill="#f59e0b"/><circle cx="238" cy="108" r="4" fill="#10b981"/>' +
          "</svg>"
        );
      default:
        return (
          '<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
          '<rect width="400" height="150" fill="#0f172a"/>' +
          '<circle cx="200" cy="72" r="46" fill="none" stroke="#2dd4bf" stroke-width="1.3" stroke-opacity="0.4"/>' +
          '<polygon points="200,24 207,65 248,72 207,79 200,120 193,79 152,72 193,65" fill="#14b8a6" fill-opacity="0.3" stroke="#5eead4" stroke-width="1.1"/>' +
          "</svg>"
        );
    }
  }

  function renderProjectsAndGallery() {
    // 1. Highlighted Experience Cards
    const expGrid = document.getElementById("experience-highlights-grid");
    if (expGrid) {
      expGrid.innerHTML = (SITE_DATA.experienceHighlights || [])
        .map(function (exp) {
          return (
            '<article class="exp-highlight-card">' +
            '<div class="exp-head">' +
            '<span class="exp-badge ' +
            escapeHTML(exp.badgeStyle || "badge-teal") +
            '">' +
            escapeHTML(exp.badge) +
            "</span>" +
            '<span class="exp-date mono-text">' +
            escapeHTML(exp.date) +
            "</span>" +
            "</div>" +
            "<h3>" +
            escapeHTML(exp.institution) +
            "</h3>" +
            '<p class="exp-role">' +
            escapeHTML(exp.role) +
            "</p>" +
            '<p class="exp-desc">' +
            escapeHTML(exp.description) +
            "</p></article>"
          );
        })
        .join("");
    }

    // 2. Projects Grid
    const grid = document.getElementById("projects-grid");
    if (grid) {
      const filtered = (SITE_DATA.projects || []).filter(function (item) {
        return STATE.activeProjectCategory === "All" || item.category === STATE.activeProjectCategory;
      });

      grid.innerHTML = filtered
        .map(function (project) {
          const uploadedImgUrl = getMediaUrl(project.imageId);
          const bannerVisual = uploadedImgUrl
            ? '<img src="' + escapeHTML(uploadedImgUrl) + '" alt="' + escapeHTML(project.title) + '" />'
            : getProjectBannerSVG(project.svgVariant);

          const toolsHtml = (project.tools || [])
            .map(function (t) {
              return '<span class="tech-tag">' + escapeHTML(t) + "</span>";
            })
            .join("");

          const liveBtn = safeUrl(project.liveDemoUrl)
            ? '<a href="' +
              escapeHTML(safeUrl(project.liveDemoUrl)) +
              '" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary">' +
              '<i data-lucide="external-link"></i><span>Live Demo</span></a>'
            : "";

          const githubBtn = safeUrl(project.githubUrl)
            ? '<a href="' +
              escapeHTML(safeUrl(project.githubUrl)) +
              '" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline">' +
              '<i data-lucide="code"></i><span>GitHub Repo</span></a>'
            : "";

          const pdfBtn =
            project.pdfId && getMediaUrl(project.pdfId)
              ? '<button type="button" class="btn btn-sm btn-amber js-open-project-pdf" data-pdf-id="' +
                escapeHTML(project.pdfId) +
                '" data-pdf-title="' +
                escapeHTML(project.pdfTitle || project.title) +
                '"><i data-lucide="file-text"></i><span>Work PDF</span></button>'
              : "";

          const caseBtn =
            '<button type="button" class="btn btn-sm btn-secondary js-open-case-study" data-project-id="' +
            escapeHTML(project.id) +
            '"><i data-lucide="book-open"></i><span>Read Case Study</span></button>';

          return (
            '<article class="project-card">' +
            '<div class="project-banner">' +
            bannerVisual +
            '<div class="project-banner-meta">' +
            '<span class="project-cat-tag">' +
            escapeHTML(project.category) +
            "</span>" +
            '<span class="project-period-tag">' +
            escapeHTML(project.period) +
            "</span></div></div>" +
            '<div class="project-body">' +
            '<div class="project-inst">' +
            escapeHTML(project.institution) +
            "</div>" +
            '<h3 class="project-title">' +
            escapeHTML(project.title) +
            "</h3>" +
            '<p class="project-summary">' +
            escapeHTML(project.summary) +
            "</p>" +
            '<div class="tech-tags">' +
            toolsHtml +
            "</div>" +
            '<div class="project-actions">' +
            liveBtn +
            githubBtn +
            pdfBtn +
            caseBtn +
            "</div></div></article>"
          );
        })
        .join("");

      grid.querySelectorAll(".js-open-case-study").forEach(function (btn) {
        btn.addEventListener("click", function () {
          openProjectCaseStudy(btn.dataset.projectId, btn);
        });
      });

      grid.querySelectorAll(".js-open-project-pdf").forEach(function (btn) {
        btn.addEventListener("click", function () {
          openMediaInViewer(btn.dataset.pdfId, btn.dataset.pdfTitle);
        });
      });
    }

    // 3. Uploaded Gallery (Maps, Images & Work PDFs uploaded in Admin)
    const gallerySec = document.getElementById("uploaded-gallery-section");
    const galleryGrid = document.getElementById("uploaded-gallery-grid");
    const galleryItems = SITE_DATA.uploadedGallery || [];

    if (gallerySec && galleryGrid) {
      if (!galleryItems.length) {
        gallerySec.hidden = true;
      } else {
        gallerySec.hidden = false;
        galleryGrid.innerHTML = galleryItems
          .map(function (item) {
            const mediaUrl = getMediaUrl(item.mediaId);
            if (!mediaUrl) return "";
            const thumbHtml =
              item.kind === "pdf"
                ? '<div class="gallery-pdf-badge"><i data-lucide="file-text"></i><span>WORK PDF DOCUMENT</span></div>'
                : '<img src="' + escapeHTML(mediaUrl) + '" alt="' + escapeHTML(item.title) + '" />';

            return (
              '<article class="gallery-card">' +
              '<div class="gallery-thumb">' +
              thumbHtml +
              "</div>" +
              '<div class="gallery-info">' +
              '<span class="mono-text" style="font-size:0.7rem;color:var(--accent-primary);">' +
              escapeHTML(item.category || "Uploaded Asset") +
              "</span>" +
              "<h4>" +
              escapeHTML(item.title) +
              "</h4>" +
              "<p>" +
              escapeHTML(item.description || "") +
              "</p>" +
              '<div><button type="button" class="btn btn-sm btn-outline js-view-media" data-media-id="' +
              escapeHTML(item.mediaId) +
              '" data-media-title="' +
              escapeHTML(item.title) +
              '">' +
              '<i data-lucide="eye"></i><span>Open ' +
              (item.kind === "pdf" ? "PDF" : "Full Map") +
              "</span></button></div></div></article>"
            );
          })
          .join("");

        galleryGrid.querySelectorAll(".js-view-media").forEach(function (btn) {
          btn.addEventListener("click", function () {
            openMediaInViewer(btn.dataset.mediaId, btn.dataset.mediaTitle);
          });
        });
      }
    }

    refreshIcons();
  }

  function initProjectFilters() {
    const filterContainer = document.getElementById("project-filters");
    if (!filterContainer) return;
    filterContainer.querySelectorAll(".filter-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        STATE.activeProjectCategory = chip.dataset.category || "All";
        filterContainer.querySelectorAll(".filter-chip").forEach(function (btn) {
          const isSelected = btn === chip;
          btn.classList.toggle("active", isSelected);
          btn.setAttribute("aria-selected", String(isSelected));
        });
        renderProjectsAndGallery();
      });
    });
  }

  /* ==========================================================================
     Chapter 04: Tamil Nadu AQI Web-GIS Portal Showcase
     ========================================================================== */
  function activateAqiIframe() {
    const iframe = document.getElementById("aqi-live-iframe");
    if (!iframe) return;
    const targetSrc = iframe.getAttribute("data-src");
    if (targetSrc && iframe.getAttribute("src") !== targetSrc) {
      iframe.setAttribute("src", targetSrc);
    }
  }

  function renderAqiShowcase() {
    const container = document.getElementById("aqi-showcase-container");
    const aqi = SITE_DATA.aqiShowcase;
    if (!container || !aqi) return;

    const liveUrl = safeUrl(aqi.liveUrl) || "https://sen1012-tech.github.io/tamilnadu-aqi-gis/";
    const repoUrl = safeUrl(aqi.repoUrl);
    const customImgUrl = getMediaUrl(aqi.mapImageId);
    const pdfUrl = getMediaUrl(aqi.pdfId);

    const highlightsHtml = (aqi.highlights || [])
      .map(function (h) {
        return "<li>" + escapeHTML(h) + "</li>";
      })
      .join("");

    const pdfBtn = pdfUrl
      ? '<button type="button" class="btn btn-amber btn-sm" id="aqi-open-pdf-btn">' +
        '<i data-lucide="file-text"></i><span>' +
        escapeHTML(aqi.pdfTitle || "Open AQI Report PDF") +
        "</span></button>"
      : "";

    const customImageHtml = customImgUrl
      ? '<div class="aqi-custom-image"><img src="' +
        escapeHTML(customImgUrl) +
        '" alt="Uploaded Tamil Nadu AQI Map Plate" /></div>'
      : "";

    container.innerHTML =
      '<div class="aqi-meta-panel">' +
      "<div>" +
      '<div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.55rem;">' +
      '<span class="badge badge-teal">' +
      escapeHTML(aqi.badge || "Live Web-GIS") +
      "</span>" +
      '<span class="badge badge-slate mono-text">' +
      escapeHTML(aqi.period || "2026") +
      "</span></div>" +
      '<h3 style="font-size:1.2rem;margin-bottom:0.45rem;">' +
      escapeHTML(aqi.title) +
      "</h3>" +
      '<p style="color:var(--text-secondary);font-size:0.92rem;">' +
      escapeHTML(aqi.summary) +
      "</p>" +
      '<ul class="aqi-highlights-list">' +
      highlightsHtml +
      "</ul></div>" +
      '<div class="aqi-actions-box">' +
      '<a href="' +
      escapeHTML(liveUrl) +
      '" target="_blank" rel="noopener noreferrer" class="btn btn-primary">' +
      '<i data-lucide="external-link"></i><span>Open Full Live Portal</span></a>' +
      (repoUrl
        ? '<a href="' +
          escapeHTML(repoUrl) +
          '" target="_blank" rel="noopener noreferrer" class="btn btn-outline">' +
          '<i data-lucide="code"></i><span>View GitHub Repo</span></a>'
        : "") +
      pdfBtn +
      "</div></div>" +
      customImageHtml +
      '<div class="aqi-iframe-shell">' +
      '<div class="aqi-iframe-bar mono-text">' +
      "<span>LIVE EMBED · " +
      escapeHTML(liveUrl.replace(/^https?:\/\//, "")) +
      "</span>" +
      "<span>38 DISTRICTS · TAMIL NADU AQI</span>" +
      "</div>" +
      '<iframe id="aqi-live-iframe" class="aqi-iframe" data-src="' +
      escapeHTML(liveUrl) +
      '" title="' +
      escapeHTML(aqi.title) +
      '" loading="lazy"></iframe>' +
      "</div>";

    const aqiPdfBtn = document.getElementById("aqi-open-pdf-btn");
    if (aqiPdfBtn) {
      aqiPdfBtn.addEventListener("click", function () {
        openMediaInViewer(aqi.pdfId, aqi.pdfTitle || "Tamil Nadu AQI Report");
      });
    }

    if (STATE.currentPage === "aqi") {
      activateAqiIframe();
    }
    refreshIcons();
  }

  /* ==========================================================================
     Chapter 05: GeoNotes Blog & Modal Reader
     ========================================================================== */
  function postMatchesQuery(post, query) {
    if (!query) return true;
    const q = query.toLowerCase();
    const haystack = [
      post.title,
      post.category,
      post.summary,
      (post.tags || []).join(" "),
      (post.sections || [])
        .map(function (s) {
          return (s.heading || "") + " " + (s.paragraphs || []).join(" ") + " " + (s.bullets || []).join(" ");
        })
        .join(" ")
    ]
      .join(" ")
      .toLowerCase();
    return haystack.indexOf(q) !== -1;
  }

  function renderBlogPosts() {
    const grid = document.getElementById("blog-grid");
    if (!grid) return;

    const filtered = (SITE_DATA.blogPosts || []).filter(function (post) {
      const catMatch = STATE.activeBlogCategory === "All" || post.category === STATE.activeBlogCategory;
      return catMatch && postMatchesQuery(post, STATE.blogSearchQuery.trim());
    });

    if (!filtered.length) {
      grid.innerHTML =
        '<div class="empty-state-card">' +
        "<h3>No GeoNotes articles match this filter yet</h3>" +
        "<p>Field notebooks from Settikari Panchayat and upcoming surveys are being formatted for publication. Reset the filter to read existing articles or switch to Works &amp; Internships.</p>" +
        '<div class="empty-state-actions">' +
        '<button type="button" class="btn btn-sm btn-primary" id="reset-blog-filters-btn">Show All Articles</button>' +
        '<button type="button" class="btn btn-sm btn-outline" id="jump-fieldwork-btn">View Fieldwork Works</button>' +
        "</div></div>";

      const resetBtn = document.getElementById("reset-blog-filters-btn");
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          STATE.activeBlogCategory = "All";
          STATE.blogSearchQuery = "";
          const searchInput = document.getElementById("blog-search");
          if (searchInput) searchInput.value = "";
          document.querySelectorAll("#blog-filters .filter-chip").forEach(function (btn) {
            const isAll = btn.dataset.blogCategory === "All";
            btn.classList.toggle("active", isAll);
            btn.setAttribute("aria-selected", String(isAll));
          });
          renderBlogPosts();
        });
      }
      const jumpBtn = document.getElementById("jump-fieldwork-btn");
      if (jumpBtn) {
        jumpBtn.addEventListener("click", function () {
          switchPage("projects", true);
        });
      }
      return;
    }

    grid.innerHTML = filtered
      .map(function (post) {
        const tagsHtml = (post.tags || [])
          .slice(0, 3)
          .map(function (t) {
            return '<span class="tech-tag">' + escapeHTML(t) + "</span>";
          })
          .join("");

        return (
          '<article class="blog-card">' +
          '<div class="blog-card-top">' +
          '<span class="blog-cat-pill">' +
          escapeHTML(post.category) +
          "</span>" +
          '<span class="blog-meta-date">' +
          escapeHTML(post.date) +
          "</span></div>" +
          '<h3 class="blog-title">' +
          escapeHTML(post.title) +
          "</h3>" +
          '<p class="blog-summary">' +
          escapeHTML(post.summary) +
          "</p>" +
          '<div class="tech-tags">' +
          tagsHtml +
          "</div>" +
          '<div class="blog-card-footer">' +
          '<span class="read-time"><i data-lucide="clock"></i><span>' +
          escapeHTML(post.readTime) +
          "</span></span>" +
          '<button type="button" class="btn btn-sm btn-primary js-read-post" data-post-slug="' +
          escapeHTML(post.slug) +
          '"><span>Read Article</span><i data-lucide="arrow-right"></i></button>' +
          "</div></article>"
        );
      })
      .join("");

    grid.querySelectorAll(".js-read-post").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openBlogPost(btn.dataset.postSlug, btn, true);
      });
    });

    refreshIcons();
  }

  function initBlogControls() {
    const filterContainer = document.getElementById("blog-filters");
    const searchInput = document.getElementById("blog-search");

    if (filterContainer) {
      filterContainer.querySelectorAll(".filter-chip").forEach(function (chip) {
        chip.addEventListener("click", function () {
          STATE.activeBlogCategory = chip.dataset.blogCategory || "All";
          filterContainer.querySelectorAll(".filter-chip").forEach(function (btn) {
            const selected = btn === chip;
            btn.classList.toggle("active", selected);
            btn.setAttribute("aria-selected", String(selected));
          });
          renderBlogPosts();
        });
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        STATE.blogSearchQuery = searchInput.value;
        renderBlogPosts();
      });
    }
  }

  /* ==========================================================================
     Chapter 06 & 07: Credentials, Personal Data & Academic References
     ========================================================================== */
  function renderCredentialsAndReferences() {
    const res = SITE_DATA.resumeData || {};
    const cfg = SITE_DATA.siteConfig || {};

    const timelineEl = document.getElementById("education-timeline");
    if (timelineEl) {
      timelineEl.innerHTML = (res.education || [])
        .map(function (item) {
          return (
            '<div class="timeline-item">' +
            '<div class="timeline-top">' +
            '<span class="timeline-degree">' +
            escapeHTML(item.degree) +
            "</span>" +
            '<span class="timeline-period">' +
            escapeHTML(item.period) +
            "</span></div>" +
            '<div class="timeline-inst">' +
            escapeHTML(item.institution) +
            "</div>" +
            '<div class="timeline-score">' +
            escapeHTML(item.score) +
            "</div>" +
            '<p class="timeline-note">' +
            escapeHTML(item.highlight) +
            "</p></div>"
          );
        })
        .join("");
    }

    const honorsEl = document.getElementById("honors-list");
    if (honorsEl) {
      honorsEl.innerHTML = (res.honors || [])
        .map(function (h) {
          return (
            '<div class="honor-item' +
            (h.featured ? " honor-featured" : "") +
            '">' +
            '<div class="honor-top">' +
            '<span class="honor-title">' +
            escapeHTML(h.title) +
            "</span>" +
            '<span class="mono-text honor-date">' +
            escapeHTML(h.date) +
            "</span></div>" +
            '<p class="honor-sub">' +
            escapeHTML(h.subtitle) +
            "</p></div>"
          );
        })
        .join("");
    }

    const pdGrid = document.getElementById("personal-data-grid");
    const pd = res.personalData || {};
    if (pdGrid) {
      const langsHtml = (pd.languages || [])
        .map(function (l) {
          return (
            '<span class="lang-pill">' +
            escapeHTML(l.name) +
            " <em>(" +
            escapeHTML(l.level) +
            ")</em></span>"
          );
        })
        .join("");

      pdGrid.innerHTML =
        '<div class="pd-item"><dt>Full Name</dt><dd>' +
        escapeHTML(pd.fullName || cfg.name) +
        "</dd></div>" +
        '<div class="pd-item"><dt>Home District</dt><dd>' +
        escapeHTML(pd.homeDistrict) +
        "</dd></div>" +
        '<div class="pd-item"><dt>Academic Base</dt><dd>' +
        escapeHTML(pd.academicBase) +
        "</dd></div>" +
        '<div class="pd-item"><dt>Research Focus</dt><dd>' +
        escapeHTML(pd.researchFocus) +
        "</dd></div>" +
        '<div class="pd-item pd-full"><dt>Languages</dt><dd class="lang-pills">' +
        langsHtml +
        "</dd></div>";
    }

    const skillsEl = document.getElementById("skills-grid");
    if (skillsEl) {
      skillsEl.innerHTML = (res.skillsGroups || [])
        .map(function (group) {
          const itemsHtml = (group.items || [])
            .map(function (s) {
              return "<li>" + escapeHTML(s) + "</li>";
            })
            .join("");
          return (
            '<div class="skill-group-card">' +
            '<div class="skill-group-head">' +
            '<i data-lucide="' +
            escapeHTML(group.icon || "layers") +
            '"></i><h4>' +
            escapeHTML(group.title) +
            "</h4></div>" +
            '<ul class="skill-list">' +
            itemsHtml +
            "</ul></div>"
          );
        })
        .join("");
    }

    const workshopsEl = document.getElementById("workshops-grid");
    if (workshopsEl) {
      workshopsEl.innerHTML = (res.workshops || [])
        .map(function (ws) {
          return (
            '<article class="workshop-card">' +
            "<div><div class=\"workshop-top\">" +
            '<span class="workshop-type">' +
            escapeHTML(ws.type) +
            "</span>" +
            '<span class="workshop-date">' +
            escapeHTML(ws.date) +
            "</span></div>" +
            '<h4 class="workshop-title" style="margin-top:0.4rem;">' +
            escapeHTML(ws.title) +
            "</h4></div>" +
            '<div class="workshop-org">' +
            escapeHTML(ws.organizer) +
            "</div></article>"
          );
        })
        .join("");
    }

    const contactListEl = document.getElementById("contact-list");
    if (contactListEl) {
      contactListEl.innerHTML =
        '<li><a href="mailto:' +
        escapeHTML(cfg.email) +
        '" class="contact-link"><i data-lucide="mail"></i><span>' +
        escapeHTML(cfg.email) +
        "</span></a></li>" +
        '<li><a href="' +
        escapeHTML(safeUrl(cfg.linkedin)) +
        '" target="_blank" rel="noopener noreferrer" class="contact-link"><i data-lucide="globe"></i><span>' +
        escapeHTML((cfg.linkedin || "").replace(/^https?:\/\//, "")) +
        "</span></a></li>" +
        '<li><a href="' +
        escapeHTML(safeUrl(cfg.github)) +
        '" target="_blank" rel="noopener noreferrer" class="contact-link"><i data-lucide="code"></i><span>' +
        escapeHTML((cfg.github || "").replace(/^https?:\/\//, "")) +
        "</span></a></li>" +
        '<li><span class="contact-link"><i data-lucide="map-pin"></i><span>' +
        escapeHTML(cfg.location) +
        "</span></span></li>";
    }

    const refsEl = document.getElementById("references-grid");
    if (refsEl) {
      refsEl.innerHTML = (res.references || [])
        .map(function (ref) {
          return (
            '<div class="ref-card">' +
            '<div class="ref-name">' +
            escapeHTML(ref.name) +
            "</div>" +
            '<div class="ref-role">' +
            escapeHTML(ref.role) +
            "</div>" +
            '<div class="ref-dept">' +
            escapeHTML(ref.department) +
            "<br />" +
            escapeHTML(ref.institution) +
            "</div>" +
            '<a href="mailto:' +
            escapeHTML(ref.email) +
            '" class="ref-email"><i data-lucide="mail"></i><span>' +
            escapeHTML(ref.email) +
            "</span></a></div>"
          );
        })
        .join("");
    }

    const refsNoteEl = document.getElementById("refs-note-text");
    if (refsNoteEl && res.referencesNote) {
      refsNoteEl.textContent = res.referencesNote;
    }

    refreshIcons();
  }

  /* ==========================================================================
     Modal Reader & Hash Routing (#page=... & #post=...)
     ========================================================================== */
  function showModal(options) {
    const modal = document.getElementById("article-modal");
    const categoryEl = document.getElementById("modal-category");
    const metaInfoEl = document.getElementById("modal-meta-info");
    const titleEl = document.getElementById("modal-title");
    const tagsEl = document.getElementById("modal-tags");
    const contentEl = document.getElementById("modal-content");
    const copyBtn = document.getElementById("modal-copy-link");
    const copyLabel = document.getElementById("copy-link-label");
    const bodyEl = document.getElementById("modal-body");
    if (!modal || !titleEl || !contentEl) return;

    STATE.lastFocusedElement = options.triggerEl || document.activeElement;
    categoryEl.textContent = options.category || "";
    metaInfoEl.textContent = options.meta || "";
    titleEl.textContent = options.title || "";
    tagsEl.innerHTML = (options.tags || [])
      .map(function (t) {
        return '<span class="tech-tag">' + escapeHTML(t) + "</span>";
      })
      .join("");
    contentEl.innerHTML = options.bodyHtml || "";

    if (copyBtn) {
      copyBtn.hidden = !options.showCopyLink;
      if (copyLabel) copyLabel.textContent = "Copy Link";
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (bodyEl) bodyEl.scrollTop = 0;

    const closeBtn = document.getElementById("modal-close-btn");
    if (closeBtn) closeBtn.focus();
    refreshIcons();
  }

  function closeModal(restorePageHash) {
    const modal = document.getElementById("article-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";

    if (restorePageHash && window.location.hash.indexOf("#post=") === 0) {
      try {
        history.replaceState(null, "", "#page=" + STATE.currentPage);
      } catch (_e) {
        window.location.hash = "#page=" + STATE.currentPage;
      }
    }

    if (STATE.lastFocusedElement && typeof STATE.lastFocusedElement.focus === "function") {
      STATE.lastFocusedElement.focus();
    }
  }

  function openBlogPost(slug, triggerEl, updateHash) {
    const post = (SITE_DATA.blogPosts || []).find(function (p) {
      return p.slug === slug;
    });
    if (!post) return;

    if (updateHash) {
      const targetHash = "#post=" + post.slug;
      if (window.location.hash !== targetHash) {
        try {
          history.replaceState(null, "", targetHash);
        } catch (_e) {
          window.location.hash = targetHash;
        }
      }
    }

    const bodyHtml = (post.sections || [])
      .map(function (sec) {
        const headingHtml = sec.heading ? "<h3>" + escapeHTML(sec.heading) + "</h3>" : "";
        const parasHtml = (sec.paragraphs || [])
          .map(function (p) {
            return "<p>" + escapeHTML(p) + "</p>";
          })
          .join("");
        const bulletsHtml =
          sec.bullets && sec.bullets.length
            ? "<ul>" +
              sec.bullets
                .map(function (b) {
                  return "<li>" + escapeHTML(b) + "</li>";
                })
                .join("") +
              "</ul>"
            : "";
        const codeHtml = sec.codeNote ? '<div class="modal-code-note">' + escapeHTML(sec.codeNote) + "</div>" : "";
        return headingHtml + parasHtml + bulletsHtml + codeHtml;
      })
      .join("");

    showModal({
      category: post.category,
      meta: post.date + " · " + post.readTime,
      title: post.title,
      tags: post.tags,
      bodyHtml: bodyHtml,
      showCopyLink: true,
      triggerEl: triggerEl
    });
  }

  function openProjectCaseStudy(projectId, triggerEl) {
    const project = (SITE_DATA.projects || []).find(function (p) {
      return p.id === projectId;
    });
    if (!project || !project.caseStudy) return;

    const cs = project.caseStudy;
    const methodItems = (cs.methodology || [])
      .map(function (s) {
        return "<li>" + escapeHTML(s) + "</li>";
      })
      .join("");
    const outcomeItems = (cs.outcomes || [])
      .map(function (o) {
        return "<li>" + escapeHTML(o) + "</li>";
      })
      .join("");

    const imgUrl = getMediaUrl(project.imageId);
    const imgHtml = imgUrl
      ? '<div class="modal-media-preview"><img src="' +
        escapeHTML(imgUrl) +
        '" alt="' +
        escapeHTML(project.title) +
        '" /></div>'
      : "";

    const pdfBtn =
      project.pdfId && getMediaUrl(project.pdfId)
        ? '<button type="button" class="btn btn-sm btn-amber" id="modal-case-pdf-btn"><i data-lucide="file-text"></i><span>Open Work PDF</span></button>'
        : "";

    const demoBtn = safeUrl(project.liveDemoUrl)
      ? '<a href="' +
        escapeHTML(safeUrl(project.liveDemoUrl)) +
        '" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary"><i data-lucide="external-link"></i><span>Launch Live Map</span></a>'
      : "";

    const bodyHtml =
      '<p class="exp-role" style="margin-bottom:0.85rem;">' +
      escapeHTML(cs.subtitle) +
      "</p>" +
      imgHtml +
      '<h3 style="margin-top:1.1rem;">Overview</h3><p>' +
      escapeHTML(cs.overview) +
      "</p><h3>Geospatial Methodology</h3><ul>" +
      methodItems +
      "</ul><h3>Key Outputs &amp; Takeaways</h3><ul>" +
      outcomeItems +
      '</ul><div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:1.25rem;">' +
      demoBtn +
      pdfBtn +
      "</div>";

    showModal({
      category: project.category,
      meta: project.period + " · " + project.badge,
      title: project.title,
      tags: project.tools,
      bodyHtml: bodyHtml,
      showCopyLink: false,
      triggerEl: triggerEl
    });

    const casePdfBtn = document.getElementById("modal-case-pdf-btn");
    if (casePdfBtn) {
      casePdfBtn.addEventListener("click", function () {
        openMediaInViewer(project.pdfId, project.pdfTitle || project.title);
      });
    }
  }

  function fallbackCopyText(text) {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(textarea);
      return copied;
    } catch (_e) {
      return false;
    }
  }

  function handleHashRouting() {
    const hash = window.location.hash || "";
    if (hash.indexOf("#post=") === 0) {
      const slug = decodeURIComponent(hash.slice("#post=".length));
      switchPage("blog", false);
      openBlogPost(slug, null, false);
      return;
    }
    if (hash.indexOf("#page=") === 0) {
      const page = decodeURIComponent(hash.slice("#page=".length));
      closeModal(false);
      switchPage(page, false);
      return;
    }
    switchPage("home", false);
  }

  function initModal() {
    const backdrop = document.getElementById("modal-backdrop");
    const closeBtn = document.getElementById("modal-close-btn");
    const copyBtn = document.getElementById("modal-copy-link");

    if (backdrop) {
      backdrop.addEventListener("click", function () {
        closeModal(true);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        closeModal(true);
      });
    }
    document.addEventListener("keydown", function (evt) {
      if (evt.key === "Escape") closeModal(true);
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        const label = document.getElementById("copy-link-label");
        const url = window.location.href;
        const showCopied = function (ok) {
          if (!label) return;
          label.textContent = ok ? "Copied Link!" : "Share URL Ready";
          setTimeout(function () {
            label.textContent = "Copy Link";
          }, 2200);
        };
        if (navigator.clipboard && window.isSecureContext && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard
            .writeText(url)
            .then(function () {
              showCopied(true);
            })
            .catch(function () {
              showCopied(fallbackCopyText(url));
            });
        } else {
          showCopied(fallbackCopyText(url));
        }
      });
    }

    window.addEventListener("hashchange", handleHashRouting);
  }

  /* ==========================================================================
     ADMIN LOGIN & FULL CONTENT EDITOR STUDIO
     ========================================================================== */
  function checkAdminSession() {
    try {
      STATE.adminUnlocked = sessionStorage.getItem(STORAGE_KEYS.unlocked) === "true";
    } catch (_e) {
      STATE.adminUnlocked = false;
    }
  }

  function exportUpdatedDataJS() {
    // Prepare clean exportable clone (embeds uploaded profile photo Data URL if set!)
    const exported = deepClone(SITE_DATA);
    if (exported.siteConfig.profilePhotoMediaId && STATE.mediaCache[exported.siteConfig.profilePhotoMediaId]) {
      exported.siteConfig.profilePhoto = STATE.mediaCache[exported.siteConfig.profilePhotoMediaId].dataUrl;
    }
    const content =
      "/**\n" +
      " * Exported from Sudhersen S Admin Studio — replace data.js in your GitHub repository.\n" +
      " */\n\n" +
      "const DEFAULT_SITE_DATA = " +
      JSON.stringify(exported, null, 2) +
      ";\n\nconst SITE_DATA = JSON.parse(JSON.stringify(DEFAULT_SITE_DATA));\n";

    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.js";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    STATE.adminToast = "Exported data.js! Upload this file directly to your GitHub repository root to publish globally.";
    renderAdminPage();
  }

  function exportJsonBackup() {
    const payload = {
      siteData: SITE_DATA,
      media: STATE.mediaCache
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sudhersen-portfolio-backup.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    STATE.adminToast = "Downloaded full JSON backup (including uploaded images & Work PDFs).";
    renderAdminPage();
  }

  function renderAdminLogin(root) {
    root.innerHTML =
      '<div class="admin-login-card">' +
      '<div class="admin-login-head"><i data-lucide="lock"></i><h2>Admin Studio Login</h2></div>' +
      '<p style="color:var(--text-secondary);font-size:0.9rem;">Sign in to upload your portrait photo, edit the navigation menu bar, customize all sections and wording, and attach maps or Work PDFs.</p>' +
      '<form id="admin-login-form" style="margin-top:1rem;">' +
      '<div class="admin-field"><label for="admin-pass-input">Admin Access Key</label>' +
      '<input type="password" id="admin-pass-input" class="admin-input" placeholder="Enter access key" autocomplete="current-password" required /></div>' +
      '<div style="display:flex;gap:0.6rem;margin-top:1rem;">' +
      '<button type="submit" class="btn btn-primary"><i data-lucide="unlock"></i><span>Unlock Editor Studio</span></button>' +
      '<button type="button" class="btn btn-outline" id="admin-cancel-btn">Return to Home</button>' +
      "</div>" +
      '<div id="admin-login-error" class="admin-error-msg" hidden></div>' +
      "</form>" +
      '<div class="admin-notice-box">' +
      "<strong>Static Site Note:</strong> Edits save locally in your browser (<code>localStorage</code> + <code>IndexedDB</code>). Click <strong>Export data.js</strong> inside Admin Studio to publish changes permanently on GitHub Pages.<br/>" +
      '<span class="mono-text" style="font-size:0.75rem;">Initial default key: cutn-geo-2026 (changeable once unlocked)</span>' +
      "</div></div>";

    document.getElementById("admin-cancel-btn").addEventListener("click", function () {
      switchPage("home", true);
    });

    document.getElementById("admin-login-form").addEventListener("submit", function (evt) {
      evt.preventDefault();
      const input = document.getElementById("admin-pass-input");
      const errEl = document.getElementById("admin-login-error");
      if (input && input.value.trim() === getStoredPassphrase()) {
        STATE.adminUnlocked = true;
        try {
          sessionStorage.setItem(STORAGE_KEYS.unlocked, "true");
        } catch (_e) {
          // Ignore
        }
        STATE.adminToast = "Admin Studio unlocked. Edit any section below or upload photos, maps, and PDFs.";
        renderHeaderAndNav();
        renderAdminPage();
      } else if (errEl) {
        errEl.textContent = "Incorrect access key. Default initial key is cutn-geo-2026.";
        errEl.hidden = false;
      }
    });
    refreshIcons();
  }

  function renderAdminProfileTab() {
    const cfg = SITE_DATA.siteConfig;
    const currentPhoto = getMediaUrl(cfg.profilePhotoMediaId) || safeUrl(cfg.profilePhoto);
    return (
      '<div class="admin-form-grid">' +
      '<div class="admin-field admin-field-full">' +
      "<label>Profile Portrait Photo (Add / Replace Photo)</label>" +
      '<div class="admin-upload-box">' +
      (currentPhoto
        ? '<img src="' + escapeHTML(currentPhoto) + '" alt="Current portrait" style="width:56px;height:56px;border-radius:8px;object-fit:cover;" />'
        : "") +
      '<input type="file" id="adm-photo-upload" accept="image/*" />' +
      '<button type="button" class="btn btn-sm btn-outline" id="adm-photo-clear">Use Default Monogram</button>' +
      "</div></div>" +
      '<div class="admin-field admin-field-full">' +
      "<label>Upload Updated Resume / CV PDF</label>" +
      '<div class="admin-upload-box">' +
      '<input type="file" id="adm-cv-upload" accept="application/pdf" />' +
      (cfg.cvMediaId ? '<span class="mono-text" style="font-size:0.75rem;color:var(--accent-emerald);">Custom CV PDF Active</span>' : "") +
      "</div></div>" +
      '<div class="admin-field"><label>Full Name</label><input class="admin-input" id="adm-cfg-name" value="' + escapeHTML(cfg.name) + '" /></div>' +
      '<div class="admin-field"><label>Header Subtitle</label><input class="admin-input" id="adm-cfg-brandsub" value="' + escapeHTML(cfg.brandSub) + '" /></div>' +
      '<div class="admin-field admin-field-full"><label>Role / Tagline</label><input class="admin-input" id="adm-cfg-role" value="' + escapeHTML(cfg.heroRole) + '" /></div>' +
      '<div class="admin-field admin-field-full"><label>Bio Paragraph 1</label><textarea class="admin-textarea" id="adm-cfg-bio1">' + escapeHTML(cfg.heroBio1) + "</textarea></div>" +
      '<div class="admin-field admin-field-full"><label>Bio Paragraph 2</label><textarea class="admin-textarea" id="adm-cfg-bio2">' + escapeHTML(cfg.heroBio2) + "</textarea></div>" +
      '<div class="admin-field admin-field-full"><label>Quick Highlight Badges (comma separated)</label><input class="admin-input" id="adm-cfg-highlights" value="' + escapeHTML((cfg.highlights || []).join(", ")) + '" /></div>' +
      '<div class="admin-field"><label>Email</label><input class="admin-input" id="adm-cfg-email" value="' + escapeHTML(cfg.email) + '" /></div>' +
      '<div class="admin-field"><label>Location</label><input class="admin-input" id="adm-cfg-location" value="' + escapeHTML(cfg.location) + '" /></div>' +
      '<div class="admin-field"><label>LinkedIn URL</label><input class="admin-input" id="adm-cfg-linkedin" value="' + escapeHTML(cfg.linkedin) + '" /></div>' +
      '<div class="admin-field"><label>GitHub URL</label><input class="admin-input" id="adm-cfg-github" value="' + escapeHTML(cfg.github) + '" /></div>' +
      '<div class="admin-field admin-field-full"><button type="button" class="btn btn-primary" id="adm-save-profile"><i data-lucide="save"></i><span>Save Profile &amp; Hero Changes</span></button></div>' +
      "</div>"
    );
  }

  function renderAdminMenuTab() {
    const menuItemsHtml = (SITE_DATA.navMenu || [])
      .map(function (ch, idx) {
        return (
          '<div class="admin-item-card" data-menu-idx="' +
          idx +
          '">' +
          '<div class="admin-item-head">' +
          '<strong class="mono-text">Page ID: ' +
          escapeHTML(ch.id) +
          "</strong>" +
          '<div style="display:flex;gap:0.4rem;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-sm btn-outline js-menu-up" data-idx="' + idx + '" ' + (idx === 0 ? "disabled" : "") + ">↑ Up</button>" +
          '<button type="button" class="btn btn-sm btn-outline js-menu-down" data-idx="' + idx + '" ' + (idx === SITE_DATA.navMenu.length - 1 ? "disabled" : "") + ">↓ Down</button>" +
          "</div></div>" +
          '<div class="admin-form-grid">' +
          '<div class="admin-field"><label>Menu Label</label><input class="admin-input js-menu-label" data-idx="' + idx + '" value="' + escapeHTML(ch.label) + '" /></div>' +
          '<div class="admin-field"><label>Book Folio Banner Title</label><input class="admin-input js-menu-chapter" data-idx="' + idx + '" value="' + escapeHTML(ch.chapterTitle) + '" /></div>' +
          '<div class="admin-field"><label><input type="checkbox" class="js-menu-visible" data-idx="' + idx + '" ' + (ch.visible !== false ? "checked" : "") + (ch.id === "home" ? " disabled" : "") + " /> Visible in Menu Bar</label></div>" +
          "</div></div>"
        );
      })
      .join("");

    const sc = SITE_DATA.sectionCopy || {};
    const sectionFields = [
      ["journey", "Spatial Journey"],
      ["projects", "Works & Internships"],
      ["aqi", "TN AQI Map"],
      ["blog", "GeoNotes Blog"],
      ["credentials", "Credentials & Workshops"],
      ["references", "Contact & References"]
    ]
      .map(function (pair) {
        const key = pair[0];
        return (
          '<div class="admin-item-card">' +
          "<h4>" +
          escapeHTML(pair[1]) +
          " Section Wording</h4>" +
          '<div class="admin-form-grid" style="margin-top:0.65rem;">' +
          '<div class="admin-field"><label>Eyebrow</label><input class="admin-input" id="adm-sc-' + key + '-eyebrow" value="' + escapeHTML(sc[key + "Eyebrow"]) + '" /></div>' +
          '<div class="admin-field"><label>Heading Title</label><input class="admin-input" id="adm-sc-' + key + '-title" value="' + escapeHTML(sc[key + "Title"]) + '" /></div>' +
          '<div class="admin-field admin-field-full"><label>Subtitle</label><textarea class="admin-textarea" id="adm-sc-' + key + '-subtitle">' + escapeHTML(sc[key + "Subtitle"]) + "</textarea></div>" +
          "</div></div>"
        );
      })
      .join("");

    return (
      '<h3 style="margin-bottom:0.85rem;">Edit Menu Bar Order, Labels &amp; Visibility</h3>' +
      menuItemsHtml +
      '<h3 style="margin:1.5rem 0 0.85rem;">Edit All Section Headings &amp; Subtitles</h3>' +
      sectionFields +
      '<button type="button" class="btn btn-primary" id="adm-save-menu-sections"><i data-lucide="save"></i><span>Save Menu Bar &amp; Section Words</span></button>'
    );
  }

  function renderAdminProjectsTab() {
    const cardsHtml = (SITE_DATA.projects || [])
      .map(function (p, idx) {
        const imgUrl = getMediaUrl(p.imageId);
        const pdfUrl = getMediaUrl(p.pdfId);
        return (
          '<div class="admin-item-card">' +
          '<div class="admin-item-head">' +
          "<strong>" +
          escapeHTML(p.title) +
          "</strong>" +
          '<button type="button" class="btn btn-sm btn-danger js-del-project" data-idx="' + idx + '">Delete</button>' +
          "</div>" +
          '<div class="admin-form-grid">' +
          '<div class="admin-field"><label>Title</label><input class="admin-input js-proj-title" data-idx="' + idx + '" value="' + escapeHTML(p.title) + '" /></div>' +
          '<div class="admin-field"><label>Category</label><select class="admin-select js-proj-cat" data-idx="' + idx + '">' +
          ["Web-GIS Apps", "Research & Publications", "Cartography & Fieldwork"]
            .map(function (c) {
              return '<option value="' + escapeHTML(c) + '"' + (p.category === c ? " selected" : "") + ">" + escapeHTML(c) + "</option>";
            })
            .join("") +
          "</select></div>" +
          '<div class="admin-field"><label>Period</label><input class="admin-input js-proj-period" data-idx="' + idx + '" value="' + escapeHTML(p.period) + '" /></div>' +
          '<div class="admin-field"><label>Institution / Host</label><input class="admin-input js-proj-inst" data-idx="' + idx + '" value="' + escapeHTML(p.institution) + '" /></div>' +
          '<div class="admin-field"><label>Live Demo URL (optional)</label><input class="admin-input js-proj-live" data-idx="' + idx + '" value="' + escapeHTML(p.liveDemoUrl || "") + '" /></div>' +
          '<div class="admin-field"><label>GitHub Repo URL (optional)</label><input class="admin-input js-proj-gh" data-idx="' + idx + '" value="' + escapeHTML(p.githubUrl || "") + '" /></div>' +
          '<div class="admin-field admin-field-full"><label>Summary</label><textarea class="admin-textarea js-proj-summary" data-idx="' + idx + '">' + escapeHTML(p.summary) + "</textarea></div>" +
          '<div class="admin-field admin-field-full"><label>Case Study Overview</label><textarea class="admin-textarea js-proj-overview" data-idx="' + idx + '">' + escapeHTML((p.caseStudy && p.caseStudy.overview) || "") + "</textarea></div>" +
          '<div class="admin-field admin-field-full"><label>Tools / Keywords (comma separated)</label><input class="admin-input js-proj-tools" data-idx="' + idx + '" value="' + escapeHTML((p.tools || []).join(", ")) + '" /></div>' +
          '<div class="admin-field"><label>Upload Map / Work Image</label><div class="admin-upload-box">' +
          (imgUrl ? '<img src="' + escapeHTML(imgUrl) + '" alt="" style="width:48px;height:36px;object-fit:cover;border-radius:4px;" />' : "") +
          '<input type="file" accept="image/*" class="js-proj-img-up" data-idx="' + idx + '" /></div></div>' +
          '<div class="admin-field"><label>Upload Work PDF</label><div class="admin-upload-box">' +
          (pdfUrl ? '<span class="mono-text" style="font-size:0.72rem;color:var(--accent-emerald);">PDF Attached</span>' : "") +
          '<input type="file" accept="application/pdf" class="js-proj-pdf-up" data-idx="' + idx + '" /></div></div>' +
          "</div></div>"
        );
      })
      .join("");

    return (
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;">' +
      "<h3>Edit Works, Internships, Uploaded Maps &amp; Work PDFs</h3>" +
      '<button type="button" class="btn btn-sm btn-secondary" id="adm-add-project">+ Add New Work</button>' +
      "</div>" +
      cardsHtml +
      '<button type="button" class="btn btn-primary" id="adm-save-projects"><i data-lucide="save"></i><span>Save All Works Changes</span></button>'
    );
  }

  function renderAdminAqiBlogTab() {
    const aqi = SITE_DATA.aqiShowcase || {};
    const postsHtml = (SITE_DATA.blogPosts || [])
      .map(function (b, idx) {
        const bodyText = (b.sections || [])
          .map(function (s) {
            return (s.heading ? "## " + s.heading + "\n" : "") + (s.paragraphs || []).join("\n\n");
          })
          .join("\n\n");

        return (
          '<div class="admin-item-card">' +
          '<div class="admin-item-head"><strong>' +
          escapeHTML(b.title) +
          '</strong><button type="button" class="btn btn-sm btn-danger js-del-post" data-idx="' + idx + '">Delete</button></div>' +
          '<div class="admin-form-grid">' +
          '<div class="admin-field"><label>Article Title</label><input class="admin-input js-blog-title" data-idx="' + idx + '" value="' + escapeHTML(b.title) + '" /></div>' +
          '<div class="admin-field"><label>Category</label><select class="admin-select js-blog-cat" data-idx="' + idx + '">' +
          ["GIS & Remote Sensing", "Geomorphology", "Fieldwork", "Web-GIS"]
            .map(function (c) {
              return '<option value="' + escapeHTML(c) + '"' + (b.category === c ? " selected" : "") + ">" + escapeHTML(c) + "</option>";
            })
            .join("") +
          "</select></div>" +
          '<div class="admin-field"><label>Date</label><input class="admin-input js-blog-date" data-idx="' + idx + '" value="' + escapeHTML(b.date) + '" /></div>' +
          '<div class="admin-field"><label>Read Time</label><input class="admin-input js-blog-time" data-idx="' + idx + '" value="' + escapeHTML(b.readTime) + '" /></div>' +
          '<div class="admin-field admin-field-full"><label>Summary</label><textarea class="admin-textarea js-blog-summary" data-idx="' + idx + '">' + escapeHTML(b.summary) + "</textarea></div>" +
          '<div class="admin-field admin-field-full"><label>Article Body (use ## Heading for subheadings)</label><textarea class="admin-textarea js-blog-body" data-idx="' + idx + '" style="min-height:140px;">' + escapeHTML(bodyText) + "</textarea></div>" +
          "</div></div>"
        );
      })
      .join("");

    return (
      '<div class="admin-item-card">' +
      "<h3>Tamil Nadu AQI Web-GIS Showcase Settings</h3>" +
      '<div class="admin-form-grid" style="margin-top:0.75rem;">' +
      '<div class="admin-field"><label>AQI Portal Title</label><input class="admin-input" id="adm-aqi-title" value="' + escapeHTML(aqi.title) + '" /></div>' +
      '<div class="admin-field"><label>Live Portal URL</label><input class="admin-input" id="adm-aqi-live" value="' + escapeHTML(aqi.liveUrl) + '" /></div>' +
      '<div class="admin-field"><label>GitHub Repo URL</label><input class="admin-input" id="adm-aqi-repo" value="' + escapeHTML(aqi.repoUrl || "") + '" /></div>' +
      '<div class="admin-field"><label>Period / Badge</label><input class="admin-input" id="adm-aqi-period" value="' + escapeHTML(aqi.period || "") + '" /></div>' +
      '<div class="admin-field admin-field-full"><label>Summary</label><textarea class="admin-textarea" id="adm-aqi-summary">' + escapeHTML(aqi.summary) + "</textarea></div>" +
      '<div class="admin-field"><label>Upload AQI Map Image</label><div class="admin-upload-box"><input type="file" id="adm-aqi-img-up" accept="image/*" /></div></div>' +
      '<div class="admin-field"><label>Upload AQI Report PDF</label><div class="admin-upload-box"><input type="file" id="adm-aqi-pdf-up" accept="application/pdf" /></div></div>' +
      "</div></div>" +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin:1.25rem 0 0.85rem;">' +
      "<h3>GeoNotes Blog Articles</h3>" +
      '<button type="button" class="btn btn-sm btn-secondary" id="adm-add-post">+ Add New Article</button></div>' +
      postsHtml +
      '<button type="button" class="btn btn-primary" id="adm-save-aqi-blog"><i data-lucide="save"></i><span>Save AQI &amp; Blog Changes</span></button>'
    );
  }

  function renderAdminJourneyCredsTab() {
    const stationsHtml = (SITE_DATA.journeyLocations || [])
      .map(function (loc, idx) {
        return (
          '<div class="admin-item-card">' +
          '<div class="admin-item-head"><strong>Station ' +
          escapeHTML(loc.order) +
          ": " +
          escapeHTML(loc.city) +
          '</strong><button type="button" class="btn btn-sm btn-danger js-del-station" data-idx="' + idx + '">Delete</button></div>' +
          '<div class="admin-form-grid">' +
          '<div class="admin-field"><label>City / Label</label><input class="admin-input js-st-city" data-idx="' + idx + '" value="' + escapeHTML(loc.city) + '" /></div>' +
          '<div class="admin-field"><label>Institution</label><input class="admin-input js-st-inst" data-idx="' + idx + '" value="' + escapeHTML(loc.institution) + '" /></div>' +
          '<div class="admin-field"><label>Title</label><input class="admin-input js-st-title" data-idx="' + idx + '" value="' + escapeHTML(loc.title) + '" /></div>' +
          '<div class="admin-field"><label>Period</label><input class="admin-input js-st-period" data-idx="' + idx + '" value="' + escapeHTML(loc.period) + '" /></div>' +
          '<div class="admin-field"><label>Latitude</label><input class="admin-input js-st-lat" data-idx="' + idx + '" value="' + escapeHTML(loc.coords[0]) + '" /></div>' +
          '<div class="admin-field"><label>Longitude</label><input class="admin-input js-st-lng" data-idx="' + idx + '" value="' + escapeHTML(loc.coords[1]) + '" /></div>' +
          '<div class="admin-field admin-field-full"><label>Popup Summary</label><textarea class="admin-textarea js-st-summary" data-idx="' + idx + '">' + escapeHTML(loc.summary) + "</textarea></div>" +
          "</div></div>"
        );
      })
      .join("");

    const eduHtml = (SITE_DATA.resumeData.education || [])
      .map(function (ed, idx) {
        return (
          '<div class="admin-item-card"><div class="admin-form-grid">' +
          '<div class="admin-field"><label>Degree</label><input class="admin-input js-ed-deg" data-idx="' + idx + '" value="' + escapeHTML(ed.degree) + '" /></div>' +
          '<div class="admin-field"><label>Institution</label><input class="admin-input js-ed-inst" data-idx="' + idx + '" value="' + escapeHTML(ed.institution) + '" /></div>' +
          '<div class="admin-field"><label>Period</label><input class="admin-input js-ed-period" data-idx="' + idx + '" value="' + escapeHTML(ed.period) + '" /></div>' +
          '<div class="admin-field"><label>Score / CGPA</label><input class="admin-input js-ed-score" data-idx="' + idx + '" value="' + escapeHTML(ed.score) + '" /></div>' +
          "</div></div>"
        );
      })
      .join("");

    const wsHtml = (SITE_DATA.resumeData.workshops || [])
      .map(function (w, idx) {
        return (
          '<div class="admin-item-card"><div class="admin-form-grid">' +
          '<div class="admin-field admin-field-full"><label>Workshop Title</label><input class="admin-input js-ws-title" data-idx="' + idx + '" value="' + escapeHTML(w.title) + '" /></div>' +
          '<div class="admin-field"><label>Organizer</label><input class="admin-input js-ws-org" data-idx="' + idx + '" value="' + escapeHTML(w.organizer) + '" /></div>' +
          '<div class="admin-field"><label>Date</label><input class="admin-input js-ws-date" data-idx="' + idx + '" value="' + escapeHTML(w.date) + '" /></div>' +
          "</div></div>"
        );
      })
      .join("");

    const skillsHtml = (SITE_DATA.resumeData.skillsGroups || [])
      .map(function (sg, idx) {
        return (
          '<div class="admin-item-card"><div class="admin-form-grid">' +
          '<div class="admin-field"><label>Skill Group Title</label><input class="admin-input js-sg-title" data-idx="' + idx + '" value="' + escapeHTML(sg.title) + '" /></div>' +
          '<div class="admin-field"><label>Skills (comma separated)</label><input class="admin-input js-sg-items" data-idx="' + idx + '" value="' + escapeHTML((sg.items || []).join(", ")) + '" /></div>' +
          "</div></div>"
        );
      })
      .join("");

    const refsHtml = (SITE_DATA.resumeData.references || [])
      .map(function (rf, idx) {
        return (
          '<div class="admin-item-card"><div class="admin-form-grid">' +
          '<div class="admin-field"><label>Faculty Name</label><input class="admin-input js-rf-name" data-idx="' + idx + '" value="' + escapeHTML(rf.name) + '" /></div>' +
          '<div class="admin-field"><label>Designation</label><input class="admin-input js-rf-role" data-idx="' + idx + '" value="' + escapeHTML(rf.role) + '" /></div>' +
          '<div class="admin-field"><label>Department</label><input class="admin-input js-rf-dept" data-idx="' + idx + '" value="' + escapeHTML(rf.department) + '" /></div>' +
          '<div class="admin-field"><label>Academic Email</label><input class="admin-input js-rf-email" data-idx="' + idx + '" value="' + escapeHTML(rf.email) + '" /></div>' +
          "</div></div>"
        );
      })
      .join("");

    const pd = SITE_DATA.resumeData.personalData || {};
    return (
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;">' +
      "<h3>Spatial Journey Map Stations</h3>" +
      '<button type="button" class="btn btn-sm btn-secondary" id="adm-add-station">+ Add Map Station</button></div>' +
      stationsHtml +
      '<h3 style="margin:1.25rem 0 0.75rem;">Personal Data &amp; Education</h3>' +
      '<div class="admin-item-card"><div class="admin-form-grid">' +
      '<div class="admin-field"><label>Home District</label><input class="admin-input" id="adm-pd-home" value="' + escapeHTML(pd.homeDistrict) + '" /></div>' +
      '<div class="admin-field"><label>Academic Base</label><input class="admin-input" id="adm-pd-base" value="' + escapeHTML(pd.academicBase) + '" /></div>' +
      '<div class="admin-field admin-field-full"><label>Research Focus</label><input class="admin-input" id="adm-pd-focus" value="' + escapeHTML(pd.researchFocus) + '" /></div>' +
      "</div></div>" +
      eduHtml +
      '<h3 style="margin:1.25rem 0 0.75rem;">Technical &amp; Analytical Skills</h3>' +
      skillsHtml +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin:1.25rem 0 0.75rem;">' +
      "<h3>Workshops &amp; Certifications</h3>" +
      '<button type="button" class="btn btn-sm btn-secondary" id="adm-add-ws">+ Add Workshop</button></div>' +
      wsHtml +
      '<h3 style="margin:1.25rem 0 0.75rem;">Academic References</h3>' +
      refsHtml +
      '<button type="button" class="btn btn-primary" id="adm-save-journey-creds"><i data-lucide="save"></i><span>Save Journey, Credentials &amp; References</span></button>'
    );
  }

  function renderAdminMediaVaultTab() {
    const items = (SITE_DATA.uploadedGallery || [])
      .map(function (g, idx) {
        return (
          '<div class="admin-item-card">' +
          '<div class="admin-item-head"><strong>' +
          escapeHTML(g.title) +
          ' (' +
          escapeHTML(g.kind.toUpperCase()) +
          ')</strong><button type="button" class="btn btn-sm btn-danger js-del-gallery" data-idx="' + idx + '">Remove</button></div>' +
          '<p style="font-size:0.84rem;color:var(--text-secondary);">' +
          escapeHTML(g.description || "") +
          "</p></div>"
        );
      })
      .join("");

    return (
      '<div class="admin-item-card">' +
      "<h3>Upload Maps, Cartography Images &amp; Work PDFs</h3>" +
      '<p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:0.85rem;">Uploaded items appear automatically in Chapter 03 ("Uploaded Maps, Visual Plates &amp; Work PDFs").</p>' +
      '<div class="admin-form-grid">' +
      '<div class="admin-field"><label>Title</label><input class="admin-input" id="adm-gal-title" placeholder="e.g., Vaniyar Basin AHP Map Plate" /></div>' +
      '<div class="admin-field"><label>Category Label</label><input class="admin-input" id="adm-gal-cat" value="Cartography & Fieldwork" /></div>' +
      '<div class="admin-field admin-field-full"><label>Description</label><textarea class="admin-textarea" id="adm-gal-desc" placeholder="Brief geospatial caption or abstract..."></textarea></div>' +
      '<div class="admin-field admin-field-full"><label>Select Image or PDF File</label><input type="file" id="adm-gal-file" accept="image/*,application/pdf" /></div>' +
      '<div class="admin-field admin-field-full"><button type="button" class="btn btn-primary" id="adm-gal-upload-btn"><i data-lucide="upload"></i><span>Upload to Portfolio Gallery</span></button></div>' +
      "</div></div>" +
      items +
      '<div class="admin-item-card" style="margin-top:1.25rem;">' +
      "<h3>Change Local Admin Access Key</h3>" +
      '<div class="admin-form-grid" style="margin-top:0.6rem;">' +
      '<div class="admin-field"><label>New Passphrase</label><input type="password" class="admin-input" id="adm-new-key" placeholder="Minimum 6 characters" /></div>' +
      '<div class="admin-field" style="justify-content:flex-end;"><button type="button" class="btn btn-outline" id="adm-change-key-btn">Update Access Key</button></div>' +
      "</div></div>"
    );
  }

  function bindAdminHandlers() {
    // Top Toolbar Actions
    const lockBtn = document.getElementById("adm-lock-btn");
    if (lockBtn) {
      lockBtn.addEventListener("click", function () {
        STATE.adminUnlocked = false;
        try {
          sessionStorage.removeItem(STORAGE_KEYS.unlocked);
        } catch (_e) {
          // Ignore
        }
        renderHeaderAndNav();
        renderAdminPage();
      });
    }

    const expJsBtn = document.getElementById("adm-export-js-btn");
    if (expJsBtn) expJsBtn.addEventListener("click", exportUpdatedDataJS);

    const expJsonBtn = document.getElementById("adm-export-json-btn");
    if (expJsonBtn) expJsonBtn.addEventListener("click", exportJsonBackup);

    const impInput = document.getElementById("adm-import-json-input");
    if (impInput) {
      impInput.addEventListener("change", function (evt) {
        const file = evt.target.files && evt.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (e) {
          try {
            const parsed = JSON.parse(e.target.result);
            if (parsed.siteData) {
              Object.keys(parsed.siteData).forEach(function (k) {
                if (k in SITE_DATA) SITE_DATA[k] = parsed.siteData[k];
              });
            }
            const mediaSaves = [];
            if (parsed.media) {
              Object.keys(parsed.media).forEach(function (id) {
                mediaSaves.push(putMediaInDB(parsed.media[id]));
              });
            }
            Promise.all(mediaSaves).then(function () {
              saveSiteDataToLocal("Restored JSON backup successfully.");
            });
          } catch (_err) {
            STATE.adminToast = "Invalid JSON backup file.";
            renderAdminPage();
          }
        };
        reader.readAsText(file);
      });
    }

    const resetAllBtn = document.getElementById("adm-reset-defaults-btn");
    if (resetAllBtn) {
      resetAllBtn.addEventListener("click", function () {
        resetAllOverrides();
      });
    }

    document.querySelectorAll(".admin-tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        STATE.activeAdminTab = btn.dataset.adminTab;
        renderAdminPage();
      });
    });

    // Tab 1: Profile & Photo
    const photoInput = document.getElementById("adm-photo-upload");
    if (photoInput) {
      photoInput.addEventListener("change", function (evt) {
        const file = evt.target.files && evt.target.files[0];
        if (!file) return;
        processAndStoreUpload(file, "image", 640).then(function (rec) {
          SITE_DATA.siteConfig.profilePhotoMediaId = rec.id;
          saveSiteDataToLocal("Portrait photo updated across Hero & Header.");
        });
      });
    }

    const photoClear = document.getElementById("adm-photo-clear");
    if (photoClear) {
      photoClear.addEventListener("click", function () {
        delete SITE_DATA.siteConfig.profilePhotoMediaId;
        SITE_DATA.siteConfig.profilePhoto = null;
        saveSiteDataToLocal("Reverted to default cartographic monogram.");
      });
    }

    const cvUp = document.getElementById("adm-cv-upload");
    if (cvUp) {
      cvUp.addEventListener("change", function (evt) {
        const file = evt.target.files && evt.target.files[0];
        if (!file) return;
        processAndStoreUpload(file, "pdf").then(function (rec) {
          SITE_DATA.siteConfig.cvMediaId = rec.id;
          saveSiteDataToLocal("Updated CV PDF attached to Download buttons.");
        });
      });
    }

    const saveProfileBtn = document.getElementById("adm-save-profile");
    if (saveProfileBtn) {
      saveProfileBtn.addEventListener("click", function () {
        const cfg = SITE_DATA.siteConfig;
        cfg.name = document.getElementById("adm-cfg-name").value.trim() || cfg.name;
        cfg.shortName = cfg.name;
        cfg.brandSub = document.getElementById("adm-cfg-brandsub").value.trim();
        cfg.heroRole = document.getElementById("adm-cfg-role").value.trim();
        cfg.heroBio1 = document.getElementById("adm-cfg-bio1").value.trim();
        cfg.heroBio2 = document.getElementById("adm-cfg-bio2").value.trim();
        cfg.highlights = document
          .getElementById("adm-cfg-highlights")
          .value.split(",")
          .map(function (s) {
            return s.trim();
          })
          .filter(Boolean);
        cfg.email = document.getElementById("adm-cfg-email").value.trim();
        cfg.location = document.getElementById("adm-cfg-location").value.trim();
        cfg.linkedin = document.getElementById("adm-cfg-linkedin").value.trim();
        cfg.github = document.getElementById("adm-cfg-github").value.trim();
        saveSiteDataToLocal("Profile & Hero text saved.");
      });
    }

    // Tab 2: Menu Bar & Section Copy
    document.querySelectorAll(".js-menu-up").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const idx = Number(btn.dataset.idx);
        if (idx > 0) {
          const temp = SITE_DATA.navMenu[idx - 1];
          SITE_DATA.navMenu[idx - 1] = SITE_DATA.navMenu[idx];
          SITE_DATA.navMenu[idx] = temp;
          saveSiteDataToLocal("Moved menu item up.");
        }
      });
    });

    document.querySelectorAll(".js-menu-down").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const idx = Number(btn.dataset.idx);
        if (idx < SITE_DATA.navMenu.length - 1) {
          const temp = SITE_DATA.navMenu[idx + 1];
          SITE_DATA.navMenu[idx + 1] = SITE_DATA.navMenu[idx];
          SITE_DATA.navMenu[idx] = temp;
          saveSiteDataToLocal("Moved menu item down.");
        }
      });
    });

    const saveMenuBtn = document.getElementById("adm-save-menu-sections");
    if (saveMenuBtn) {
      saveMenuBtn.addEventListener("click", function () {
        document.querySelectorAll(".js-menu-label").forEach(function (el) {
          const idx = Number(el.dataset.idx);
          SITE_DATA.navMenu[idx].label = el.value.trim() || SITE_DATA.navMenu[idx].label;
        });
        document.querySelectorAll(".js-menu-chapter").forEach(function (el) {
          const idx = Number(el.dataset.idx);
          SITE_DATA.navMenu[idx].chapterTitle = el.value.trim();
        });
        document.querySelectorAll(".js-menu-visible").forEach(function (el) {
          const idx = Number(el.dataset.idx);
          SITE_DATA.navMenu[idx].visible = el.checked;
        });

        ["journey", "projects", "aqi", "blog", "credentials", "references"].forEach(function (k) {
          SITE_DATA.sectionCopy[k + "Eyebrow"] = document.getElementById("adm-sc-" + k + "-eyebrow").value.trim();
          SITE_DATA.sectionCopy[k + "Title"] = document.getElementById("adm-sc-" + k + "-title").value.trim();
          SITE_DATA.sectionCopy[k + "Subtitle"] = document.getElementById("adm-sc-" + k + "-subtitle").value.trim();
        });

        saveSiteDataToLocal("Menu bar & section titles updated.");
      });
    }

    // Tab 3: Works & Projects
    const addProjBtn = document.getElementById("adm-add-project");
    if (addProjBtn) {
      addProjBtn.addEventListener("click", function () {
        SITE_DATA.projects.unshift({
          id: "work-" + Date.now(),
          title: "New GIS Research Work",
          category: "Web-GIS Apps",
          badge: "Featured Project",
          period: "2026",
          institution: "Central University of Tamil Nadu (CUTN)",
          svgVariant: "coastal-dem",
          imageId: null,
          pdfId: null,
          pdfTitle: "",
          summary: "Describe your spatial methodology, dataset, and outcomes here.",
          tools: ["QGIS", "GIS Analysis"],
          liveDemoUrl: null,
          githubUrl: null,
          caseStudy: {
            subtitle: "Geospatial Case Study",
            overview: "Detailed project overview.",
            methodology: ["Data preprocessing", "Spatial analysis"],
            outcomes: ["Key findings"]
          }
        });
        saveSiteDataToLocal("Added new project card—edit details below.");
      });
    }

    document.querySelectorAll(".js-del-project").forEach(function (btn) {
      btn.addEventListener("click", function () {
        SITE_DATA.projects.splice(Number(btn.dataset.idx), 1);
        saveSiteDataToLocal("Removed project card.");
      });
    });

    document.querySelectorAll(".js-proj-img-up").forEach(function (input) {
      input.addEventListener("change", function (evt) {
        const file = evt.target.files && evt.target.files[0];
        if (!file) return;
        const idx = Number(input.dataset.idx);
        processAndStoreUpload(file, "image", 1100).then(function (rec) {
          SITE_DATA.projects[idx].imageId = rec.id;
          saveSiteDataToLocal("Uploaded map image for project card.");
        });
      });
    });

    document.querySelectorAll(".js-proj-pdf-up").forEach(function (input) {
      input.addEventListener("change", function (evt) {
        const file = evt.target.files && evt.target.files[0];
        if (!file) return;
        const idx = Number(input.dataset.idx);
        processAndStoreUpload(file, "pdf").then(function (rec) {
          SITE_DATA.projects[idx].pdfId = rec.id;
          SITE_DATA.projects[idx].pdfTitle = file.name;
          saveSiteDataToLocal("Attached Work PDF (" + file.name + ") to project.");
        });
      });
    });

    const saveProjBtn = document.getElementById("adm-save-projects");
    if (saveProjBtn) {
      saveProjBtn.addEventListener("click", function () {
        document.querySelectorAll(".js-proj-title").forEach(function (el) {
          SITE_DATA.projects[Number(el.dataset.idx)].title = el.value.trim();
        });
        document.querySelectorAll(".js-proj-cat").forEach(function (el) {
          SITE_DATA.projects[Number(el.dataset.idx)].category = el.value;
        });
        document.querySelectorAll(".js-proj-period").forEach(function (el) {
          SITE_DATA.projects[Number(el.dataset.idx)].period = el.value.trim();
        });
        document.querySelectorAll(".js-proj-inst").forEach(function (el) {
          SITE_DATA.projects[Number(el.dataset.idx)].institution = el.value.trim();
        });
        document.querySelectorAll(".js-proj-live").forEach(function (el) {
          SITE_DATA.projects[Number(el.dataset.idx)].liveDemoUrl = el.value.trim() || null;
        });
        document.querySelectorAll(".js-proj-gh").forEach(function (el) {
          SITE_DATA.projects[Number(el.dataset.idx)].githubUrl = el.value.trim() || null;
        });
        document.querySelectorAll(".js-proj-summary").forEach(function (el) {
          SITE_DATA.projects[Number(el.dataset.idx)].summary = el.value.trim();
        });
        document.querySelectorAll(".js-proj-overview").forEach(function (el) {
          const p = SITE_DATA.projects[Number(el.dataset.idx)];
          if (!p.caseStudy) p.caseStudy = { subtitle: "", overview: "", methodology: [], outcomes: [] };
          p.caseStudy.overview = el.value.trim();
        });
        document.querySelectorAll(".js-proj-tools").forEach(function (el) {
          SITE_DATA.projects[Number(el.dataset.idx)].tools = el.value
            .split(",")
            .map(function (s) {
              return s.trim();
            })
            .filter(Boolean);
        });
        saveSiteDataToLocal("Saved all Works & Projects edits.");
      });
    }

    // Tab 4: AQI & Blog
    const aqiImgUp = document.getElementById("adm-aqi-img-up");
    if (aqiImgUp) {
      aqiImgUp.addEventListener("change", function (evt) {
        const file = evt.target.files && evt.target.files[0];
        if (!file) return;
        processAndStoreUpload(file, "image", 1200).then(function (rec) {
          SITE_DATA.aqiShowcase.mapImageId = rec.id;
          saveSiteDataToLocal("Uploaded Tamil Nadu AQI map image.");
        });
      });
    }

    const aqiPdfUp = document.getElementById("adm-aqi-pdf-up");
    if (aqiPdfUp) {
      aqiPdfUp.addEventListener("change", function (evt) {
        const file = evt.target.files && evt.target.files[0];
        if (!file) return;
        processAndStoreUpload(file, "pdf").then(function (rec) {
          SITE_DATA.aqiShowcase.pdfId = rec.id;
          SITE_DATA.aqiShowcase.pdfTitle = file.name;
          saveSiteDataToLocal("Attached AQI Report PDF (" + file.name + ").");
        });
      });
    }

    const addPostBtn = document.getElementById("adm-add-post");
    if (addPostBtn) {
      addPostBtn.addEventListener("click", function () {
        SITE_DATA.blogPosts.unshift({
          slug: "geonote-" + Date.now(),
          title: "New Field & GIS Note",
          category: "Fieldwork",
          date: "December 2026",
          readTime: "4 min read",
          tags: ["Fieldwork", "GIS"],
          summary: "Summary of field observation or spatial methodology.",
          sections: [
            {
              heading: "Field Overview",
              paragraphs: ["Write full article paragraphs here."]
            }
          ]
        });
        saveSiteDataToLocal("Added new GeoNotes article.");
      });
    }

    document.querySelectorAll(".js-del-post").forEach(function (btn) {
      btn.addEventListener("click", function () {
        SITE_DATA.blogPosts.splice(Number(btn.dataset.idx), 1);
        saveSiteDataToLocal("Deleted blog article.");
      });
    });

    const saveAqiBlogBtn = document.getElementById("adm-save-aqi-blog");
    if (saveAqiBlogBtn) {
      saveAqiBlogBtn.addEventListener("click", function () {
        SITE_DATA.aqiShowcase.title = document.getElementById("adm-aqi-title").value.trim();
        SITE_DATA.aqiShowcase.liveUrl = document.getElementById("adm-aqi-live").value.trim();
        SITE_DATA.aqiShowcase.repoUrl = document.getElementById("adm-aqi-repo").value.trim();
        SITE_DATA.aqiShowcase.period = document.getElementById("adm-aqi-period").value.trim();
        SITE_DATA.aqiShowcase.summary = document.getElementById("adm-aqi-summary").value.trim();

        document.querySelectorAll(".js-blog-title").forEach(function (el) {
          SITE_DATA.blogPosts[Number(el.dataset.idx)].title = el.value.trim();
        });
        document.querySelectorAll(".js-blog-cat").forEach(function (el) {
          SITE_DATA.blogPosts[Number(el.dataset.idx)].category = el.value;
        });
        document.querySelectorAll(".js-blog-date").forEach(function (el) {
          SITE_DATA.blogPosts[Number(el.dataset.idx)].date = el.value.trim();
        });
        document.querySelectorAll(".js-blog-time").forEach(function (el) {
          SITE_DATA.blogPosts[Number(el.dataset.idx)].readTime = el.value.trim();
        });
        document.querySelectorAll(".js-blog-summary").forEach(function (el) {
          SITE_DATA.blogPosts[Number(el.dataset.idx)].summary = el.value.trim();
        });
        document.querySelectorAll(".js-blog-body").forEach(function (el) {
          const blocks = el.value.split(/\n{2,}/).filter(Boolean);
          const sections = [];
          let currentSec = { heading: "", paragraphs: [] };
          blocks.forEach(function (blk) {
            if (blk.indexOf("## ") === 0) {
              if (currentSec.heading || currentSec.paragraphs.length) sections.push(currentSec);
              const lines = blk.split("\n");
              currentSec = {
                heading: lines[0].slice(3).trim(),
                paragraphs: lines.slice(1).join("\n").trim() ? [lines.slice(1).join("\n").trim()] : []
              };
            } else {
              currentSec.paragraphs.push(blk.trim());
            }
          });
          if (currentSec.heading || currentSec.paragraphs.length) sections.push(currentSec);
          SITE_DATA.blogPosts[Number(el.dataset.idx)].sections = sections;
        });

        saveSiteDataToLocal("Saved AQI Showcase & GeoNotes articles.");
      });
    }

    // Tab 5: Spatial Journey & Credentials
    const addStationBtn = document.getElementById("adm-add-station");
    if (addStationBtn) {
      addStationBtn.addEventListener("click", function () {
        const nextNum = String(SITE_DATA.journeyLocations.length + 1).padStart(2, "0");
        SITE_DATA.journeyLocations.push({
          id: "station-" + Date.now(),
          order: nextNum,
          city: "New Field Site",
          institution: "Field Survey / Academic Site",
          title: "Field Research Milestone",
          period: "2026",
          coords: [11.0, 78.0],
          zoom: 12,
          badge: "Field Station",
          summary: "Description of geospatial activity at this site.",
          tags: ["Fieldwork"]
        });
        saveSiteDataToLocal("Added new Spatial Journey station.");
      });
    }

    document.querySelectorAll(".js-del-station").forEach(function (btn) {
      btn.addEventListener("click", function () {
        SITE_DATA.journeyLocations.splice(Number(btn.dataset.idx), 1);
        saveSiteDataToLocal("Removed station.");
      });
    });

    const addWsBtn = document.getElementById("adm-add-ws");
    if (addWsBtn) {
      addWsBtn.addEventListener("click", function () {
        SITE_DATA.resumeData.workshops.unshift({
          title: "New Geospatial Workshop",
          organizer: "Academic Institute",
          date: "2026",
          type: "Workshop"
        });
        saveSiteDataToLocal("Added new workshop entry.");
      });
    }

    const saveJcBtn = document.getElementById("adm-save-journey-creds");
    if (saveJcBtn) {
      saveJcBtn.addEventListener("click", function () {
        document.querySelectorAll(".js-st-city").forEach(function (el) {
          SITE_DATA.journeyLocations[Number(el.dataset.idx)].city = el.value.trim();
        });
        document.querySelectorAll(".js-st-inst").forEach(function (el) {
          SITE_DATA.journeyLocations[Number(el.dataset.idx)].institution = el.value.trim();
        });
        document.querySelectorAll(".js-st-title").forEach(function (el) {
          SITE_DATA.journeyLocations[Number(el.dataset.idx)].title = el.value.trim();
        });
        document.querySelectorAll(".js-st-period").forEach(function (el) {
          SITE_DATA.journeyLocations[Number(el.dataset.idx)].period = el.value.trim();
        });
        document.querySelectorAll(".js-st-lat").forEach(function (el) {
          const val = parseFloat(el.value);
          if (!isNaN(val)) SITE_DATA.journeyLocations[Number(el.dataset.idx)].coords[0] = val;
        });
        document.querySelectorAll(".js-st-lng").forEach(function (el) {
          const val = parseFloat(el.value);
          if (!isNaN(val)) SITE_DATA.journeyLocations[Number(el.dataset.idx)].coords[1] = val;
        });
        document.querySelectorAll(".js-st-summary").forEach(function (el) {
          SITE_DATA.journeyLocations[Number(el.dataset.idx)].summary = el.value.trim();
        });

        SITE_DATA.resumeData.personalData.homeDistrict = document.getElementById("adm-pd-home").value.trim();
        SITE_DATA.resumeData.personalData.academicBase = document.getElementById("adm-pd-base").value.trim();
        SITE_DATA.resumeData.personalData.researchFocus = document.getElementById("adm-pd-focus").value.trim();

        document.querySelectorAll(".js-ed-deg").forEach(function (el) {
          SITE_DATA.resumeData.education[Number(el.dataset.idx)].degree = el.value.trim();
        });
        document.querySelectorAll(".js-ed-inst").forEach(function (el) {
          SITE_DATA.resumeData.education[Number(el.dataset.idx)].institution = el.value.trim();
        });
        document.querySelectorAll(".js-ed-period").forEach(function (el) {
          SITE_DATA.resumeData.education[Number(el.dataset.idx)].period = el.value.trim();
        });
        document.querySelectorAll(".js-ed-score").forEach(function (el) {
          SITE_DATA.resumeData.education[Number(el.dataset.idx)].score = el.value.trim();
        });

        document.querySelectorAll(".js-ws-title").forEach(function (el) {
          SITE_DATA.resumeData.workshops[Number(el.dataset.idx)].title = el.value.trim();
        });
        document.querySelectorAll(".js-ws-org").forEach(function (el) {
          SITE_DATA.resumeData.workshops[Number(el.dataset.idx)].organizer = el.value.trim();
        });
        document.querySelectorAll(".js-ws-date").forEach(function (el) {
          SITE_DATA.resumeData.workshops[Number(el.dataset.idx)].date = el.value.trim();
        });

        document.querySelectorAll(".js-sg-title").forEach(function (el) {
          SITE_DATA.resumeData.skillsGroups[Number(el.dataset.idx)].title = el.value.trim();
        });
        document.querySelectorAll(".js-sg-items").forEach(function (el) {
          SITE_DATA.resumeData.skillsGroups[Number(el.dataset.idx)].items = el.value
            .split(",")
            .map(function (s) {
              return s.trim();
            })
            .filter(Boolean);
        });

        document.querySelectorAll(".js-rf-name").forEach(function (el) {
          SITE_DATA.resumeData.references[Number(el.dataset.idx)].name = el.value.trim();
        });
        document.querySelectorAll(".js-rf-role").forEach(function (el) {
          SITE_DATA.resumeData.references[Number(el.dataset.idx)].role = el.value.trim();
        });
        document.querySelectorAll(".js-rf-dept").forEach(function (el) {
          SITE_DATA.resumeData.references[Number(el.dataset.idx)].department = el.value.trim();
        });
        document.querySelectorAll(".js-rf-email").forEach(function (el) {
          SITE_DATA.resumeData.references[Number(el.dataset.idx)].email = el.value.trim();
        });

        saveSiteDataToLocal("Saved Spatial Journey, Personal Data, Skills, Workshops & References.");
      });
    }

    // Tab 6: Media & PDF Vault
    const galUpBtn = document.getElementById("adm-gal-upload-btn");
    if (galUpBtn) {
      galUpBtn.addEventListener("click", function () {
        const fileEl = document.getElementById("adm-gal-file");
        const titleEl = document.getElementById("adm-gal-title");
        const catEl = document.getElementById("adm-gal-cat");
        const descEl = document.getElementById("adm-gal-desc");
        const file = fileEl && fileEl.files && fileEl.files[0];
        if (!file) {
          STATE.adminToast = "Select an image or PDF file first.";
          renderAdminPage();
          return;
        }
        const kind = file.type === "application/pdf" ? "pdf" : "image";
        processAndStoreUpload(file, kind, 1400).then(function (rec) {
          SITE_DATA.uploadedGallery.unshift({
            id: "gal-" + Date.now(),
            mediaId: rec.id,
            kind: kind,
            title: (titleEl && titleEl.value.trim()) || file.name,
            category: (catEl && catEl.value.trim()) || "Uploaded Work",
            description: (descEl && descEl.value.trim()) || ""
          });
          saveSiteDataToLocal("Uploaded " + file.name + " to Chapter 03 Gallery!");
        });
      });
    }

    document.querySelectorAll(".js-del-gallery").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const idx = Number(btn.dataset.idx);
        const removed = SITE_DATA.uploadedGallery.splice(idx, 1)[0];
        if (removed && removed.mediaId) {
          deleteMediaFromDB(removed.mediaId).then(function () {
            saveSiteDataToLocal("Removed gallery item.");
          });
        } else {
          saveSiteDataToLocal("Removed gallery item.");
        }
      });
    });

    const changeKeyBtn = document.getElementById("adm-change-key-btn");
    if (changeKeyBtn) {
      changeKeyBtn.addEventListener("click", function () {
        const newKeyEl = document.getElementById("adm-new-key");
        const val = newKeyEl ? newKeyEl.value.trim() : "";
        if (val.length < 6) {
          STATE.adminToast = "Passphrase must be at least 6 characters.";
          renderAdminPage();
          return;
        }
        try {
          localStorage.setItem(STORAGE_KEYS.passphrase, val);
          STATE.adminToast = "Updated local Admin access key.";
        } catch (_e) {
          STATE.adminToast = "Could not save passphrase in localStorage.";
        }
        renderAdminPage();
      });
    }
  }

  function renderAdminPage() {
    const root = document.getElementById("admin-root");
    if (!root) return;
    if (!STATE.adminUnlocked) {
      renderAdminLogin(root);
      return;
    }

    const tabs = [
      { id: "profile", label: "Profile & Photo" },
      { id: "menu", label: "Menu Bar & Headings" },
      { id: "projects", label: "Works, Maps & PDFs" },
      { id: "aqi_blog", label: "AQI Map & Blog" },
      { id: "journey", label: "Journey & Credentials" },
      { id: "vault", label: "Media & PDF Vault" }
    ];

    const tabsHtml = tabs
      .map(function (t) {
        const active = STATE.activeAdminTab === t.id ? " active" : "";
        return (
          '<button type="button" class="admin-tab-btn' +
          active +
          '" data-admin-tab="' +
          t.id +
          '">' +
          escapeHTML(t.label) +
          "</button>"
        );
      })
      .join("");

    let panelHtml = "";
    if (STATE.activeAdminTab === "profile") panelHtml = renderAdminProfileTab();
    else if (STATE.activeAdminTab === "menu") panelHtml = renderAdminMenuTab();
    else if (STATE.activeAdminTab === "projects") panelHtml = renderAdminProjectsTab();
    else if (STATE.activeAdminTab === "aqi_blog") panelHtml = renderAdminAqiBlogTab();
    else if (STATE.activeAdminTab === "journey") panelHtml = renderAdminJourneyCredsTab();
    else panelHtml = renderAdminMediaVaultTab();

    const toastHtml = STATE.adminToast
      ? '<div class="admin-status-toast" role="status">' + escapeHTML(STATE.adminToast) + "</div>"
      : "";

    root.innerHTML =
      '<div class="admin-toolbar">' +
      '<div><strong style="font-family:var(--font-display);font-size:1.1rem;">Admin Content Studio</strong>' +
      '<div class="mono-text" style="font-size:0.72rem;color:var(--text-muted);">Local live edits · Export data.js to commit on GitHub Pages</div></div>' +
      '<div class="admin-toolbar-actions">' +
      '<button type="button" class="btn btn-sm btn-primary" id="adm-export-js-btn"><i data-lucide="download"></i><span>Export data.js</span></button>' +
      '<button type="button" class="btn btn-sm btn-outline" id="adm-export-json-btn">Export JSON</button>' +
      '<label class="btn btn-sm btn-outline" style="margin:0;cursor:pointer;">Import JSON<input type="file" id="adm-import-json-input" accept="application/json" hidden /></label>' +
      '<button type="button" class="btn btn-sm btn-danger" id="adm-reset-defaults-btn">Reset Defaults</button>' +
      '<button type="button" class="btn btn-sm btn-amber" id="adm-lock-btn"><i data-lucide="lock"></i><span>Lock</span></button>' +
      "</div></div>" +
      toastHtml +
      '<div class="admin-tabs">' +
      tabsHtml +
      "</div>" +
      '<div class="admin-panel">' +
      panelHtml +
      "</div>";

    bindAdminHandlers();
    refreshIcons();
  }

  /* ==========================================================================
     Full Render Orchestrator & Boot
     ========================================================================== */
  function renderEverything() {
    renderHeaderAndNav();
    renderHomePage();
    renderSectionCopy();
    renderSpatialJourney();
    renderProjectsAndGallery();
    renderAqiShowcase();
    renderBlogPosts();
    renderCredentialsAndReferences();
    updateBookPaginationUI();
    if (STATE.currentPage === "admin") {
      renderAdminPage();
    }
    refreshIcons();
  }

  document.addEventListener("DOMContentLoaded", function () {
    hydrateSiteData();
    checkAdminSession();
    initTheme();
    initNavigationShell();
    initHeroCoordinateTelemetry();
    initProjectFilters();
    initBlogControls();
    initModal();

    loadAllMediaFromDB().then(function () {
      renderEverything();
      handleHashRouting();
    });
  });
})();
