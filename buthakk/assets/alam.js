(() => {
  "use strict";

  const icons = {
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 15l3 3 5-5"/>',
    people: '<circle cx="9" cy="7" r="3.5"/><path d="M2 21v-2a7 6 0 0 1 14 0v2M16 4a3.5 3.5 0 0 1 0 7m2 3q4 1 4 7"/>',
    check: '<path d="m4 12 5 5 11-11"/>',
    ticket: '<path d="M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6ZM15 5v2m0 4v2m0 4v2"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M15 6V3H3v12h3"/>',
    pin: '<path d="M20 10c0 5.5-8 12-8 12s-8-6.5-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
    flag: '<path d="M5 22V4c5-5 9 4 15 0v10c-6 4-10-5-15 0"/>',
    moon: '<path d="M21 13A9 9 0 1 1 11 3a7.5 7.5 0 0 0 10 10Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>',
    shield: '<path d="M12 2c-2 2-6 3-8 3v7q0 6 8 10 8-4 8-10V5c-2 0-6-1-8-3Z"/><path d="M9 12h6m-3-3v6"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    map: '<path d="m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2V5Zm6-2v15m8-12v15"/>',
    chart: '<path d="M2 4v16h20M5 15l4-5 3 3 5-7 5 8"/>',
    arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
    back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
    down: '<path d="M12 4v16m-7-7 7 7 7-7"/>',
    up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
    mountain: '<path d="m1 20 9-16 5 9 3-5 5 12H1Zm5-9 3 1 2-2 3 1"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7Zm-10 10 10 5 10-5M2 17l10 5 10-5"/>',
    route: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M15 6H6a3 3 0 0 0 0 6h12a3 3 0 0 1 0 6H9"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.25"/>',
    expand: '<path d="M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6"/>',
    collapse: '<path d="M10 4v6H4m16 0h-6V4m0 16v-6h6M4 14h6v6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    gps: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
    reset: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
    plus: '<path d="M4 12h16M12 4v16"/>',
    minus: '<path d="M4 12h16"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true" class="icon">' + icons[name] + '</svg>';
  document.querySelectorAll("[data-icon]").forEach(el => el.outerHTML = icon(el.dataset.icon));

  // Clip white pixels only when rendering the supplied MWL bitmap.
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <filter id="mwlAlpha" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -5 -5 -5 1 14"/>
    </filter>
  </svg>`);
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function paintTheme(night, spin) {
    root.classList.toggle("night", night);
    const logo = night ? "assets/basecamp-kelor.png" : "assets/mwl.png";
    const favicon = document.querySelector('link[rel="icon"]');
    if (favicon) favicon.href = logo;
    document.title = document.title.replace(/ · (MWL|Basecamp Kucur)$/, night ? " · Basecamp Kucur" : " · MWL");
    document.querySelectorAll(".brand").forEach(brand => {
      const image = brand.querySelector("img");
      const name = brand.querySelector("[data-brand-name]");
      if (image) {
        image.src = logo;
        image.style.filter = night ? "" : "url(#mwlAlpha)";
        image.alt = "";
      }
      if (name) name.textContent = night ? name.dataset.night : name.dataset.day;
    });
    for (const btn of document.querySelectorAll("[data-theme-btn]")) {
      btn.innerHTML = icon(night ? "sun" : "moon");
      btn.title = night ? "Mode siang" : "Mode malam";
      btn.setAttribute("aria-label", btn.title);
      if (spin) btn.querySelector(".icon")?.animate(
        [{ transform:"rotate(-130deg) scale(.5)", opacity:.3 }, { transform:"none", opacity:1 }],
        { duration:460, easing:"cubic-bezier(.34,1.4,.64,1)" }
      );
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = night ? "#19283d" : "#ffda90";
    const frame = document.querySelector("#gis");
    if (frame) {
      // Keep the embedded map in step with the snapshot used by the transition.
      try { frame.contentDocument?.documentElement.classList.toggle("night", night); } catch {}
      frame.contentWindow?.postMessage({ night }, "*");
    }
  }

  function veil(night, x, y) {
    const sheet = document.createElement("div");
    sheet.className = "theme-veil" + (night ? "" : " to-day");
    sheet.setAttribute("aria-hidden", "true");
    sheet.style.setProperty("--vx", x + "px");
    sheet.style.setProperty("--vy", y + "px");
    document.body.append(sheet);
    sheet.addEventListener("animationend", () => sheet.remove(), { once:true });
  }

  let nightState = false, running = null;
  function setNight(night, animate) {
    nightState = night;
    if (!animate || reduced || document.querySelector("#summitWalk")) { paintTheme(night); return; }
    const btn = document.querySelector("[data-theme-btn]");
    const box = btn?.getBoundingClientRect();
    const x = box?.width ? box.left + box.width / 2 : innerWidth - 42;
    const y = box?.height ? box.top + box.height / 2 : 32;
    if (!document.startViewTransition) {
      veil(night, x, y);
      paintTheme(night, true);
      return;
    }
    running?.skipTransition();
    const reveal = document.startViewTransition(() => paintTheme(night, true));
    running = reveal;
    reveal.finished.finally(() => { if (running === reveal) running = null; });
    reveal.ready.then(() => {
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 24;
      root.animate(
        { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + radius + "px at " + x + "px " + y + "px)"] },
        { duration:640, easing:"cubic-bezier(.42,0,.24,1)", pseudoElement:"::view-transition-new(root)" }
      );
    }).catch(() => {});
  }
  let savedTheme;
  try { savedTheme = localStorage.getItem("buthak-night"); } catch {}
  nightState = savedTheme === "true";
  paintTheme(nightState);
  for (const btn of document.querySelectorAll("[data-theme-btn]")) {
    btn.onclick = () => {
      nightState = !nightState;
      setNight(nightState, true);
      try { localStorage.setItem("buthak-night", String(nightState)); } catch {}
    };
  }

  const contacts = `<nav class="basecamp-links" aria-label="Kontak Basecamp Kucur">
    <a href="https://maps.app.goo.gl/aBUNSukccNX9dERP9?g_st=ic" target="_blank" rel="noopener noreferrer">Lokasi basecamp di Google Maps</a>
    <a href="https://wa.me/6285647441450" target="_blank" rel="noopener noreferrer">WhatsApp · +62 856-4744-1450</a>
    <a href="https://www.instagram.com/basecamp_buthak_kucur/" target="_blank" rel="noopener noreferrer">Instagram</a>
    <a href="https://www.tiktok.com/@basecampbuthakkucur" target="_blank" rel="noopener noreferrer">TikTok</a>
  </nav>`;
  document.querySelector("footer")?.insertAdjacentHTML("beforeend",contacts);

  // Both views use the same rules supplied by Basecamp Kucur.
  const rules = [
    ["Jam keberangkatan dan batas turun",[
      "Berkemah (camp) boleh berangkat pukul <strong>00.00–15.00 WIB</strong>.",
      "Pulang hari (tektok) boleh berangkat pukul <strong>00.00–03.00 WIB</strong>. Paling lambat pukul <strong>12.00 WIB</strong>, mulai turun dari posisi mana pun, termasuk bila belum mencapai puncak."
    ]],
    ["Pendaftaran dan perizinan",[
      "Daftar di basecamp atau pos registrasi sebelum mendaki. Jika mendaftar online, tunjukkan kode pengajuan kepada petugas.",
      "Tunjukkan KTP, SIM, atau kartu pelajar dan bawa surat keterangan sehat.",
      "Usia minimal 17 tahun. Pendaki di bawah 17 tahun wajib membawa surat izin orang tua.",
      "Rombongan minimal dua orang. Pendaki solo wajib menunjukkan riwayat pendakian yang cukup dan memperoleh izin petugas basecamp."
    ]],
    ["Perlengkapan wajib",[
      "Pasang GPX atau peta luring yang tersedia di basecamp sebelum berangkat.",
      "Bawa tenda dan flysheet, kantong tidur atau matras, jaket hangat, serta jas hujan.",
      "Siapkan headlamp atau senter dengan baterai cadangan, P3K pribadi, dan kantong sampah pribadi.",
      "Bawa logistik dan air minum yang cukup. Pendaki tektok juga wajib membawa makanan berat."
    ]],
    ["Kondisi fisik dan keselamatan",[
      "Sesuai ketentuan basecamp, pendaki tidak memiliki riwayat penyakit berat seperti asma akut, penyakit jantung, atau epilepsi.",
      "Lakukan pemanasan sebelum berangkat. Jangan memaksakan diri melanjutkan perjalanan bila kondisi fisik tidak memungkinkan.",
      "Ikuti jalur resmi dan jangan tinggalkan anggota rombongan. Jika terjadi hujan lebat, badai, atau kabut tebal, segera turun melalui jalur yang aman. Ketentuan ini juga berlaku untuk tektok."
    ]],
    ["Larangan dan kebersihan",[
      "Dilarang membawa minuman keras atau narkoba, memutar musik terlalu keras, dan membuat api unggun.",
      "Pendakian lintas jalur dilarang. Jangan berkemah sendirian tanpa memberi tahu petugas.",
      "Dilarang mendirikan tenda di Pos 5. Area ini terbuka dan rawan badai.",
      "Jaga kebersihan. Jangan membuang sampah sembarangan. Bawa kembali seluruh sampah dan kemasan."
    ]]
  ];
  const list = items => "<ul>" + items.map(item=>"<li>"+item+"</li>").join("") + "</ul>";
  const emergency = `<p>Hubungi <a href="tel:+6285647441450"><strong>Basecamp Kucur · +62 856-4744-1450</strong></a>. Sampaikan lokasi atau pos terdekat, jumlah anggota, kondisi rombongan, dan bantuan yang diperlukan.</p>`;
  document.querySelector(".faq")?.insertAdjacentHTML("afterbegin",
    rules.map(([title,items])=>`<details name="guide"><summary>${title}</summary>${list(items)}</details>`).join("")+
    `<details name="guide"><summary>Kontak darurat</summary>${emergency}</details>`);
  const dialog = document.createElement("dialog");
  dialog.id = "sopModal";
  dialog.setAttribute("aria-labelledby", "sopTitle");
  dialog.innerHTML = `
    <form method="dialog"><button class="icon-btn" aria-label="Tutup panduan">${icon("close")}</button></form>
    <p class="eyebrow">Buthak via Kucur</p>
    <h2 id="sopTitle">SOP &amp; Darurat</h2>
    <h3>Dalam keadaan darurat</h3>
    ${emergency}${contacts}
    ${rules.map(([title,items])=>`<h3>${title}</h3>${list(items)}`).join("")}
    <p class="note">Sumber aturan pendakian · Basecamp Kucur, Buthak via Kucur. Konfirmasikan kondisi dan izin keberangkatan kepada petugas.</p>`;
  document.body.append(dialog);
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  };
  document.querySelectorAll("[data-sop]").forEach(btn => btn.onclick = () => { dialog.showModal(); dialog.scrollTop=0; });


  const num = (value, digits = 0) => Number(value).toLocaleString("id-ID", {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  });
  // Chrome represents the origin of a file: message as "null" even when location.origin is "file://".
  function samePage(event, source) {
    if (event.source !== source) return false;
    return event.origin === location.origin || (location.protocol === "file:" && event.origin === "null");
  }
  window.ruang = { icon, num, setNight, samePage };

  const status = document.getElementById("offline");
  if (location.protocol === "file:") {
    if (status) status.textContent = "Berkas lokal · Buthak via Kucur";
  } else if ("serviceWorker" in navigator && window.top === window) {
    if (status) status.textContent = "Menyiapkan peta luring…";
    navigator.serviceWorker.register("service-worker.js").then(async registration => {
      const sw = registration.installing || registration.waiting;
      if (sw) {
        await new Promise((resolve, reject) => {
          const check = () => {
            if (sw.state === "activated") resolve();
            if (sw.state === "redundant") reject();
          };
          sw.addEventListener("statechange", check);
          check();
        });
      }
      await navigator.serviceWorker.ready;
      if (status) status.textContent = "Peta siap luring";
    }).catch(() => { if (status) status.textContent = "Peta belum tersimpan untuk akses luring"; });
  } else if (status) status.textContent = "Gunakan HTTPS atau localhost untuk akses luring";

})();
