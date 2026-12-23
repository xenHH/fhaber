(() => {

"use strict";

/* ==========================================
   DÖNENCE V2 - ATIK KATEGORİLERİ
========================================== */

const TYPES = {
  paper: ["İnşaat ve Yıkıntı Atıkları", "--paper"],
  plastic: ["Tekstil Suyu ve Mikroplastikler", "--plastic"],
  glass: ["Elektronik Atıklar", "--glass"],
  metal: ["Sanayi ve Endüstriyel Atıklar", "--metal"],
  organic: ["Evsel Atıklar", "--organic"],
  hazard: ["Tehlikeli Atıklar", "--hazard"],
  medical: ["Tıbbi Atıklar", "--medical"],
  zero_waste: ["Sıfır Atık", "--zero-waste"]
};

const $ = s => document.querySelector(s);
const root = document.documentElement;

const esc = s => String(s ?? "").replace(
  /[&<>"']/g,
  c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c])
);

function safeUrl(v) {

  if (typeof v === "object" && v) {
    v = v.image || v.src || v.url || "";
  }

  if (typeof v !== "string") return "";

  v = v.trim();

  if (!v) return "";

  try {

    const u = new URL(v, location.href);

    if (!["http:", "https:"].includes(u.protocol))
      return "";

    return u.href;

  } catch {

    return "";

  }

}


/* ==========================================
   KAYITLI KULLANICI TERCİHLERİ
========================================== */

function readPref(key) {

  try {
    return localStorage.getItem("dn-" + key);
  } catch {
    return null;
  }

}

function pref(key, value) {

  try {
    localStorage.setItem("dn-" + key, value);
  } catch {}

}


/* ==========================================
   KATEGORİ ALGILAMA
========================================== */

function catType(value) {

  const s = String(value || "")
    .toLocaleLowerCase("tr-TR")
    .trim();

  if (Object.hasOwn(TYPES, s)) return s;

  if (/inşaat|yıkıntı/.test(s)) return "paper";

  if (/tekstil|plastik/.test(s)) return "plastic";

  if (/elektronik/.test(s)) return "glass";

  if (/sanayi|endüstri/.test(s)) return "metal";

  if (/evsel/.test(s)) return "organic";

  if (/tehlike/.test(s)) return "hazard";

  if (/tıbbi|sağlık/.test(s)) return "medical";

  if (/sıfır atık|zero waste|zero-waste/.test(s))
    return "zero_waste";

  return "organic";

}


/* ==========================================
   HAREKETLİ GERİ DÖNÜŞÜM KUTULARI
========================================== */

function bin(c, k) {

  return `

    <svg
      viewBox="0 0 64 92"
      tabindex="0"
      role="img"
      aria-label="${TYPES[k][0]}">

      <title>${TYPES[k][0]}</title>

      <ellipse
        cx="32"
        cy="88"
        rx="26"
        ry="3"
        fill="#000"
        opacity=".25"/>

      <polygon
        points="9,22 55,22 50,81 14,81"
        fill="${c}"/>

      <polygon
        points="34,22 55,22 50,81 34,81"
        fill="#0003"/>

      <rect
        x="21"
        y="35"
        width="22"
        height="30"
        fill="#f4f4f0"/>

      <text
        x="32"
        y="51"
        text-anchor="middle"
        dominant-baseline="middle"
        font-size="22"
        font-family="Arial, sans-serif"
        fill="#17625f">

        ♻︎

      </text>

      <g class="lid">

        <rect
          x="14"
          y="7"
          width="36"
          height="6"
          fill="${c}"/>

        <rect
          x="4"
          y="12"
          width="56"
          height="11"
          fill="${c}"/>

      </g>

      <circle cx="18" cy="84" r="4.5" fill="#111"/>

      <circle cx="46" cy="84" r="4.5" fill="#111"/>

    </svg>

  `;

}


/* ==========================================
   RENK AYARLARI
========================================== */

function setup() {

  if ($("#bb")) {

    $("#bb").innerHTML = Object.entries(TYPES)
      .map(([k, v]) => bin(`var(${v[1]})`, k))
      .join("");

  }

  if ($("#ft")) {

    $("#ft").innerHTML = Object.values(TYPES)
      .map(v => `

        <li>
          <span
            class="sw"
            style="--c:var(${v[1]})">
          </span>

          ${v[0]}
        </li>

      `).join("");

  }


  const DEF = {

    "--bg": "#dcd1cd",
    "--surface": "#f6f1ed",
    "--accent": "#205463",

    "--paper": "#bd793f",
    "--plastic": "#85b5ba",
    "--glass": "#426d7b",
    "--metal": "#193449",
    "--organic": "#efa937",
    "--hazard": "#9d402d",
    "--medical": "#e77948",
    "--zero-waste": "#17625f"

  };


  const LBL = {

    "--bg": "Arka plan",
    "--surface": "Kart zemini",
    "--accent": "Ana vurgu",

    "--paper": "İnşaat ve Yıkıntı",
    "--plastic": "Tekstil ve Mikroplastik",
    "--glass": "Elektronik",
    "--metal": "Sanayi",
    "--organic": "Evsel",
    "--hazard": "Tehlikeli",
    "--medical": "Tıbbi",
    "--zero-waste": "Sıfır Atık"

  };


  let cur = { ...DEF };

  try {

    const saved = JSON.parse(
      localStorage.getItem("donence-colors") || "{}"
    );

    for (const k of Object.keys(DEF)) {

      if (/^#[0-9a-f]{6}$/i.test(saved[k]))
        cur[k] = saved[k];

    }

  } catch {}


  function apply() {

    root.classList.toggle(
      "default-bg",
      cur["--bg"] === DEF["--bg"]
    );

    for (const k in cur) {
      root.style.setProperty(k, cur[k]);
    }

  }


  function panel() {

    $("#pn").innerHTML = Object.keys(DEF)

      .map(k => `

        <label>

          ${LBL[k]}

          <input
            type="color"
            data-k="${k}"
            value="${cur[k]}">

        </label>

      `).join("") +

      '<button id="rs">SIFIRLA</button>';

  }


  if ($("#pn") && $("#tg")) {

    panel();

    $("#tg").onclick = () =>
      $("#pn").classList.toggle("open");


    $("#pn").addEventListener("input", e => {

      const k = e.target.dataset.k;

      if (!Object.hasOwn(DEF, k)) return;

      cur[k] = e.target.value;

      apply();

      try {

        localStorage.setItem(
          "donence-colors",
          JSON.stringify(cur)
        );

      } catch {}

    });


    $("#pn").addEventListener("click", e => {

      if (e.target.id === "rs") {

        cur = { ...DEF };

        apply();
        panel();

        try {
          localStorage.removeItem("donence-colors");
        } catch {}

      }

    });

  }

  apply();

}


/* ==========================================
   CMS HABER YÜKLEME SİSTEMİ
========================================== */

async function loadNews() {

  const response = await fetch("./haberler.json", {
    cache: "no-cache"
  });

  if (!response.ok)
    throw Error("Haber listesi alınamadı.");

  const items = await response.json();

  if (!Array.isArray(items))
    throw Error("Haber listesi geçersiz.");


  return items.map(f => {

    try {

      const raw = String(f.raw || "");

      const match = raw.match(
        /^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?/
      );

      if (!match || !window.jsyaml)
        return null;

      const data = window.jsyaml.load(match[1]) || {};

      const slug = f.name.replace(/\.md$/i, "");

      const category = catType(data.category);

      return {

        id: slug,

        h: String(data.title || "Başlıksız Haber"),

        s: String(data.spot || ""),

        category: TYPES[category][0],

        categoryCode: category,

        section: String(
          data.section ||
          data.content_type ||
          data.type ||
          ""
        ),

        t: category,

        img: safeUrl(data.image),

        imageCaption: String(
          data.image_caption || ""
        ).trim(),

        video: safeUrl(data.video),

        youtube: String(data.youtube || ""),

        audio: safeUrl(data.audio),

        imgs: [

          ...(Array.isArray(data.gallery)
            ? data.gallery
            : []),

          ...(Array.isArray(data.captioned_gallery)
            ? data.captioned_gallery
            : [])

        ].map(im => ({

          image: safeUrl(im),

          caption: String(
            im?.caption || ""
          ).trim()

        })).filter(im => im.image),

        text: raw.slice(match[0].length),

        justify: data.justify !== false,

        author: String(data.author || ""),

        orderTime:
          Date.parse(data.date || "") ||
          Date.parse(f.date || "") ||
          0

      };

    } catch (e) {

      console.warn(f.name, e);

      return null;

    }

  })

  .filter(Boolean)

  .sort((a, b) =>

    b.orderTime - a.orderTime ||

    a.id.localeCompare(b.id, "tr")

  );

}


/* ==========================================
   HABER KARTLARI
========================================== */

function card(n, hero = false) {

  const link =
    "f_haber_detay_sayfas.html?haber=" +
    encodeURIComponent(n.id);

  const type = catType(n.t);

  return `

    <a class="card ${hero ? "hero" : ""}"
       href="${link}"
       style="--c:var(${TYPES[type][1]})">

      ${hero
        ? '<span class="tag">Manşet Haber</span>'
        : ""}

      ${n.img

        ? `

          <img
            src="${esc(n.img)}"
            alt=""
            class="${hero ? "hero-img" : "card-img"}"
            loading="${hero ? "eager" : "lazy"}">

        `

        : `

          <span class="placeholder ${hero ? "hero-img" : "card-img"}">
            DÖNENCE
          </span>

        `}

      <h3 class="ed">

        ${esc(n.h)}

      </h3>

      <p>

        ${esc(n.s)}

      </p>

      <span class="more">

        ${n.section === "podcast"
          ? "PODCASTİ DİNLE →"
          : "HABERİ OKU →"}

      </span>

    </a>

  `;

}


/* ==========================================
   MANŞET SİSTEMİ
========================================== */

function home(N) {

  const app = $("#app");

  app.innerHTML = `

    <section
      class="cover"
      aria-label="Manşetler">

      <div id="headline"></div>

    </section>

  `;

  const cover = $(".cover");

  let index = 0;

  let paused = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;


  function draw() {

    $("#headline").innerHTML =
      card(N[index], true);

    if (N.length < 2) return;


    $("#count").textContent =
      (index + 1) + " / " + N.length;


    $("#dots").innerHTML = N.map((_, i) => `

      <i class="${i === index ? "now" : ""}"></i>

    `).join("");


    $("#pause").textContent =
      paused ? "Oynat" : "Duraklat";

  }


  function move(step) {

    index = (
      index + N.length + step
    ) % N.length;

    draw();

  }


  if (N.length > 1) {

    cover.insertAdjacentHTML("beforeend", `

      <div class="controls">

        <button
          id="prev"
          aria-label="Önceki manşet">

          ←

        </button>

        <span id="count"></span>

        <span
          id="dots"
          aria-hidden="true">
        </span>

        <button
          id="next"
          aria-label="Sonraki manşet">

          →

        </button>

        <button id="pause"></button>

      </div>

    `);


    app.insertAdjacentHTML("beforeend", `

      <h2 class="slider-title ed">

        Tüm Haberler

      </h2>

      <div class="news-slider">

        ${N.map(n => card(n, false)).join("")}

      </div>

    `);


    $("#prev").onclick = () => move(-1);

    $("#next").onclick = () => move(1);


    $("#pause").onclick = () => {

      paused = !paused;

      draw();

    };


    setInterval(() => {

      if (
        !paused &&
        !document.hidden &&
        !cover.matches(":hover")
      ) {

        move(1);

      }

    }, 7000);

  }


  draw();

}


/* ==========================================
   HABERLERİ LİSTELEME
========================================== */

async function listing(page) {

  const app = $("#app");

  if (!app) return;

  app.innerHTML = `

    <p class="site-message">
      Haberler yükleniyor...
    </p>

  `;


  try {

    const all = await loadNews();

    if (!all.length) {

      app.innerHTML = `

        <p class="site-message">
          Henüz yayımlanmış haber bulunmuyor.
        </p>

      `;

      return;

    }


    if (page === "home") {

      home(all);

      return;

    }


    const names = {

      tv: [
        "tv",
        "tv haberi",
        "televizyon"
      ],

      gazete: [
        "gazete",
        "gazete haberi"
      ],

      roportaj: [
        "röportaj",
        "roportaj"
      ],

      foto_roportaj: [
        "foto_roportaj",
        "foto_röportaj",
        "foto-roportaj",
        "foto-röportaj",
        "foto roportaj",
        "foto röportaj",
        "fotoröportaj",
        "fotor oportaj".replace(" ", ""),
        "fotoğraf röportajı"
      ],

      podcast: [
        "podcast"
      ]

    };


    const N = all.filter(n =>

      (names[page] || []).includes(

        n.section
          .toLocaleLowerCase("tr-TR")
          .trim()

      )

    );


    if (!N.length) {

      app.innerHTML = `

        <p class="site-message">
          Bu bölümde henüz haber bulunmuyor.
        </p>

      `;

      return;

    }


    app.innerHTML = `

      <div class="grid">

        ${N.map(
          (n, i) => card(n, i === 0)
        ).join("")}

      </div>

    `;


  } catch (e) {

    console.error(e);

    app.innerHTML = `

      <p class="site-message">

        Haberler şu anda yüklenemiyor.
        Lütfen daha sonra tekrar deneyin.

      </p>

    `;

  }

}


/* ==========================================
   GECE MODU VE ARAÇ ÇUBUĞU
========================================== */

function tools() {

  const nav = $("nav");

  if (!nav) return;


  nav.insertAdjacentHTML("afterend", `

    <div class="utilities">

      <button data-tool="waste">
        ♻ Atık Rehberi
      </button>

      <button data-tool="carbon">
        Karbon Ayak İzi
      </button>

      <button id="night"></button>

    </div>

  `);


  function theme(dark) {

    root.classList.toggle("night", dark);

    $("#night").textContent =
      dark
        ? "☀ Gündüz Modu"
        : "☾ Gece Modu";

    $("#night").setAttribute(
      "aria-pressed",
      String(dark)
    );

  }


  theme(readPref("theme") === "night");


  $("#night").onclick = () => {

    const dark =
      !root.classList.contains("night");

    theme(dark);

    pref("theme", dark ? "night" : "light");

  };


/* ==========================================
   BİLİYOR MUYDUNUZ?
========================================== */

  const sources = [

    "https://sifiratik.gov.tr/content/files/uploads/24/OSB.pdf",

    "https://enerji.gov.tr/Media/Dizin/EVCED/tr/%C3%87evreVe%C4%B0klim/%C4%B0klimDe%C4%9Fi%C5%9Fikli%C4%9Fi/EmisyonFaktorleri/El_urt_ve_Tuk_Nok_EF_Bilgi_Formu_-_2024.pdf",

    "https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle"

  ];


  const facts = [

    {
      text: "Kâğıt, cam, plastik ve metal bazı toplama noktalarında tek bir geri dönüşüm kutusunda biriktirilebilir.",
      source: 0
    },

    {
      text: "Geri dönüşüme gönderilen ambalajların temiz olması, diğer geri dönüştürülebilir malzemelerin kirlenmesini önlemeye yardımcı olur.",
      source: 0
    },

    {
      text: "Elektriğin üretildiği ve tüketildiği noktalardaki emisyon değerleri iletim ve dağıtım kayıpları nedeniyle farklılık gösterebilir.",
      source: 1
    },

    {
      text: "Bir litre benzinin yanması yaklaşık 2,35 kilogram karbondioksit açığa çıkarır.",
      source: 2
    },

    {
      text: "Bir litre dizel yakıtın yanması yaklaşık 2,69 kilogram karbondioksit açığa çıkarır.",
      source: 2
    },

    {
      text: "Yakıtın yanmasıyla ortaya çıkan karbondioksitin kütlesinin bir bölümü havadaki oksijenden gelir.",
      source: 2
    },

    {
      text: "Atıkları doğru şekilde ayırmak için bulunduğunuz yerdeki toplama kutularının üzerindeki işaretleri kontrol edebilirsiniz.",
      source: 0
    }

  ];


  const last = Number(
    readPref("fact") ?? -1
  );

  const index = last < 0

    ? Math.floor(Math.random() * facts.length)

    : (
        last +
        1 +
        Math.floor(Math.random() * (facts.length - 1))
      ) % facts.length;


  pref("fact", index);

  const fact = facts[index];


  $("footer")?.insertAdjacentHTML(
    "beforebegin",

    `

      <aside class="fact wrap">

        <strong>
          Biliyor muydunuz?
        </strong>

        ${fact.text}

        <a
          href="${sources[fact.source]}"
          target="_blank"
          rel="noopener">

          Kaynak ↗

        </a>

      </aside>

    `

  );


/* ==========================================
   ARAÇ PENCERESİ
========================================== */

  document.body.insertAdjacentHTML(
    "beforeend",

    `

      <dialog
        id="tool"
        aria-labelledby="tooltitle">

        <form method="dialog">

          <button aria-label="Kapat">
            ✕
          </button>

        </form>

        <div id="inside"></div>

      </dialog>

    `

  );


/* ==========================================
   ATIK REHBERİ
========================================== */

  const guide = [

    [
      "Kâğıt ve karton kutusu",
      "gazete|dergi|defter|karton kutu|koli|kağıt|karton|kitap|zarf"
    ],

    [
      "Plastik ambalaj kutusu",
      "pet şişe|plastik şişe|plastik kapak|şampuan şişesi|plastik ambalaj|deterjan şişesi|yoğurt kabı"
    ],

    [
      "Cam ambalaj kutusu",
      "kavanoz|cam şişe|soda şişesi|cam kavanoz|reçel kavanozu"
    ],

    [
      "Metal ambalaj kutusu",
      "konserve kutusu|alüminyum kutu|içecek kutusu|teneke kutu|metal kapak"
    ],

    [
      "Organik atık veya uygun kompost noktası",
      "elma kabuğu|muz kabuğu|meyve kabuğu|sebze kabuğu|kahve telvesi|çay posası|portakal kabuğu"
    ],

    [
      "Atık pil toplama noktası",
      "pil|kalem pil|düğme pil|atık pil"
    ],

    [
      "Elektronik atık toplama noktası",
      "telefon|bilgisayar|kulaklık|şarj aleti|kablo|televizyon|tablet|elektronik atık|klavye|fare|monitör"
    ],

    [
      "Bitkisel atık yağ toplama noktası",
      "kızartma yağı|atık bitkisel yağ|bitkisel yağ"
    ],

    [
      "Yerel tekstil toplama noktası",
      "kıyafet|giysi|tişört|pantolon|tekstil|gömlek|kazak"
    ]

  ];


  function normalize(text) {

    return String(text || "")

      .toLocaleLowerCase("tr-TR")

      .normalize("NFD")

      .replace(/[\u0300-\u036f]/g, "")

      .replaceAll("ı", "i")

      .trim()

      .replace(/\s+/g, " ");

  }


  function waste() {

    $("#inside").innerHTML = `

      <h2 id="tooltitle">
        Atık Rehberi
      </h2>

      <p>
        Atığını doğru yere gönder.
      </p>

      <label>

        Ne atmak istiyorsun?

        <input
          autofocus
          id="query"
          placeholder="Örn. pet şişe, pil, kavanoz">

      </label>

      <div
        id="answers"
        aria-live="polite">
      </div>

      <small>

        Temiz ve boş ambalajlar için kutu etiketini
        esas al. Yerel kabul koşullarını belediyenden
        doğrula.

        <a
          href="${sources[0]}"
          target="_blank"
          rel="noopener">

          Sıfır Atık ↗

        </a>

      </small>

    `;


    const input = $("#query");


    input.oninput = () => {

      const value = normalize(input.value);


      const all = guide.flatMap(

        ([destination, list]) =>

          list.split("|").map(name => [
            name,
            destination
          ])

      );


      const exact = all.filter(
        ([name]) => normalize(name) === value
      );


      const hits = exact.length

        ? exact

        : all.filter(
            ([name]) =>
              normalize(name).includes(value)
          );


      const results = value

        ? hits.slice(0, 10)

        : guide.map(([destination, list]) => [
            list.split("|")[0],
            destination
          ]);


      $("#answers").innerHTML = results.map(

        ([name, destination]) => `

          <p>

            <b>${esc(name)}</b>

            → ${esc(destination)}

          </p>

        `

      ).join("") ||

      `

        <p>
          Eşleşme bulunamadı.
          Belediyenin atık danışma birimine başvurabilirsin.
        </p>

      `;

    };


    input.oninput();

  }


/* ==========================================
   KARBON AYAK İZİ HESAPLAYICISI
========================================== */

  function carbon() {

    $("#inside").innerHTML = `

      <h2 id="tooltitle">

        Karbon Ayak İzi

      </h2>

      <p>

        Aylık elektrik ve araç yakıtı tüketiminden
        kaynaklanan tahmini emisyonunu hesapla.

      </p>

      <form id="calc">

        <label>

          Aylık elektrik tüketimi (kWh)

          <input
            type="number"
            min="0"
            max="1000000"
            step="any"
            placeholder="0">

        </label>

        <label>

          Aylık benzin tüketimi (Litre)

          <input
            type="number"
            min="0"
            max="1000000"
            step="any"
            placeholder="0">

        </label>

        <label>

          Aylık dizel tüketimi (Litre)

          <input
            type="number"
            min="0"
            max="1000000"
            step="any"
            placeholder="0">

        </label>

        <output
          id="result"
          aria-live="polite">
        </output>

      </form>

      <small>

        Hesaplama katsayıları<br><br>

        Elektrik: 0,462 kg CO₂e/kWh<br>

        Benzin: 2,348 kg CO₂/L<br>

        Dizel: 2,689 kg CO₂/L<br><br>

        Elektrik için Türkiye'nin 2024 dağıtım
        şebekesi verileri kullanılmıştır.

        Beslenme, uçuşlar ve diğer tüketimler
        hesaplamaya dahil değildir.

        <br><br>

        <a href="${sources[1]}"
           target="_blank"
           rel="noopener">
           ETKB
        </a>

        ·

        <a href="${sources[2]}"
           target="_blank"
           rel="noopener">
           EPA
        </a>

      </small>

    `;


    const form = $("#calc");

    form.onsubmit = e => e.preventDefault();


    form.oninput = () => {

      const [electricity, petrol, diesel] =

        Array.from(
          form.querySelectorAll("input"),
          input => Number(input.value)
        );


      if (!form.checkValidity()) {

        $("#result").textContent =
          "Lütfen geçerli bir değer gir.";

        return;

      }


      const total =

        electricity * 0.462 +

        petrol * 2.348 +

        diesel * 2.689;


      $("#result").textContent =

        total.toLocaleString("tr-TR", {
          maximumFractionDigits: 2
        }) +

        " kg CO₂e / ay";

    };


    form.oninput();

  }


  document.querySelectorAll(
    "[data-tool]"
  ).forEach(button => {

    button.onclick = () => {

      if (button.dataset.tool === "waste") {

        waste();

      } else {

        carbon();

      }

      $("#tool").showModal();

    };

  });

}


/* ==========================================
   YOUTUBE VİDEO SİSTEMİ
========================================== */

function youtubeId(value) {

  const raw = String(value || "").trim();

  if (!raw) return "";

  if (/^[a-zA-Z0-9_-]{11}$/.test(raw))
    return raw;

  try {

    const url = new URL(raw);

    const host = url.hostname.toLowerCase();

    let id = "";


    if (host === "youtu.be") {

      id = url.pathname
        .split("/")
        .filter(Boolean)[0] || "";

    }

    else if ([

      "youtube.com",
      "www.youtube.com",
      "m.youtube.com",
      "youtube-nocookie.com",
      "www.youtube-nocookie.com"

    ].includes(host)) {

      if (url.pathname === "/watch") {

        id = url.searchParams.get("v") || "";

      } else {

        const parts = url.pathname
          .split("/")
          .filter(Boolean);

        if (
          ["embed", "shorts", "live", "v"]
            .includes(parts[0])
        ) {

          id = parts[1] || "";

        }

      }

    }


    return /^[a-zA-Z0-9_-]{11}$/.test(id)
      ? id
      : "";

  } catch {

    return "";

  }

}


function renderVideo(n) {

  const id = youtubeId(n.youtube);

  if (id) {

    return `

      <div class="news-video">

        <iframe
          src="https://www.youtube-nocookie.com/embed/${id}"
          title="Haber videosu"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen>
        </iframe>

      </div>

    `;

  }


  const video = safeUrl(n.video);

  if (video) {

    return `

      <div class="news-video">

        <video
          controls
          playsinline
          preload="metadata"
          src="${esc(video)}">

          Tarayıcınız video oynatmayı desteklemiyor.

        </video>

      </div>

    `;

  }

  return "";

}


/* ==========================================
   DÖNENCE PODCAST OYNATICISI
========================================== */

function podcast(art, url) {

  const player = document.createElement("section");

  player.className = "pod";


  player.innerHTML = `

    <strong>
      DÖNENCE / PODCAST
    </strong>

    <canvas
      width="900"
      height="100"
      aria-hidden="true">
    </canvas>

    <audio
      preload="metadata"
      controls>
    </audio>

    <label>

      Oynatma hızı

      <select>

        <option value="0.5">0.5×</option>

        <option value="0.75">0.75×</option>

        <option value="1" selected>1×</option>

        <option value="1.25">1.25×</option>

        <option value="1.5">1.5×</option>

        <option value="1.75">1.75×</option>

        <option value="2">2×</option>

      </select>

    </label>

    <div role="status"></div>

  `;


  art.querySelector(".lead").after(player);


  const audio = player.querySelector("audio");

  const canvas = player.querySelector("canvas");

  const ctx = canvas.getContext("2d");

  const speed = player.querySelector("select");


  audio.onerror = () => {

    player.querySelector('[role="status"]')
      .textContent =
        "Ses dosyası yüklenemedi.";

  };


  audio.src = url;


  speed.onchange = () => {

    audio.playbackRate = Number(speed.value);

  };


  audio.onratechange = () => {

    speed.value = String(audio.playbackRate);

  };


  let analyser;

  let data;

  let audioContext;

  let frame;


  const reduce = matchMedia(
    "(prefers-reduced-motion: reduce)"
  );


  /* HAREKETLİ SES DALGASI */

  function draw() {

    ctx.clearRect(0, 0, 900, 100);

    if (analyser) {

      analyser.getByteTimeDomainData(data);

    }


    for (let i = 0; i < 100; i++) {

      const height = analyser && !reduce.matches

        ? Math.min(
            98,
            5 + Math.abs(data[i * 5] - 128) * 1.6
          )

        : 12 + 45 * Math.abs(
            Math.sin(i * .34) *
            Math.cos(i * .09)
          );


      const progress = audio.duration

        ? audio.currentTime / audio.duration * 100

        : 0;


      ctx.fillStyle = i < progress

        ? "#f8ab46"

        : "#92c6c7";


      ctx.fillRect(

        i * 9,

        50 - height / 2,

        5,

        height

      );

    }


    if (!audio.paused && !reduce.matches) {

      frame = requestAnimationFrame(draw);

    }

  }


  audio.onplay = () => {

    try {

      if (

        !audioContext &&

        window.AudioContext &&

        new URL(url, location.href).origin
          === location.origin

      ) {

        audioContext = new AudioContext();

        analyser = audioContext.createAnalyser();

        analyser.fftSize = 512;

        data = new Uint8Array(512);


        const source =
          audioContext.createMediaElementSource(audio);

        source.connect(audioContext.destination);

        source.connect(analyser);

      }

      audioContext?.resume();

    } catch (e) {

      console.warn(e);

    }


    cancelAnimationFrame(frame);

    draw();

  };


  audio.onpause = () => {

    cancelAnimationFrame(frame);

    draw();

  };


  audio.ontimeupdate = () => {

    if (audio.paused || reduce.matches)
      draw();

  };


  draw();

}


/* ==========================================
   HABER OKUMA ARAÇLARI
========================================== */

function reading(art, n) {

  art.insertAdjacentHTML("afterbegin", `

    <div class="reader">

      <a href="index.html">

        ← Ana sayfa

      </a>

      <button aria-label="Yazıyı küçült">

        A−

      </button>

      <button aria-label="Yazı boyutunu sıfırla">

        A

      </button>

      <button aria-label="Yazıyı büyüt">

        A+

      </button>

    </div>

  `);


  document.body.insertAdjacentHTML(
    "beforeend",

    `

      <progress
        id="progress"
        aria-label="Okuma ilerlemesi"
        max="100"
        value="0">
      </progress>

    `

  );


  let scale = Number(readPref("size")) || 100;


  /* OKUMA İLERLEME ÇUBUĞU */

  function progress() {

    const rect = art.getBoundingClientRect();

    $("#progress").value =

      rect.height <= innerHeight

        ? 100

        : Math.max(

            0,

            Math.min(

              100,

              -rect.top * 100 /
              (rect.height - innerHeight)

            )

          );

  }


  /* YAZI BOYUTU AYARLARI */

  function resize(value) {

    scale = Math.min(
      160,
      Math.max(80, value)
    );

    art.style.setProperty(
      "--scale",
      scale / 100
    );

    pref("size", scale);

    progress();

  }


  document.querySelectorAll(
    ".reader button"
  ).forEach((button, i) => {

    button.onclick = () => {

      resize(

        i === 1

          ? 100

          : scale + (i === 0 ? -10 : 10)

      );

    };

  });


  resize(scale);


  window.addEventListener(
    "scroll",
    progress,
    { passive: true }
  );


  window.addEventListener(
    "resize",
    progress
  );


  if ("ResizeObserver" in window) {

    new ResizeObserver(progress).observe(art);

  }


  if (n.audio) {

    podcast(art, n.audio);

  }

}


/* ==========================================
   TAM EKRAN FOTOĞRAF SLAYT GÖSTERİSİ
========================================== */

function slides(art, n) {

  const lb = $("#lb");

  const pics = Array.from(
    art.querySelectorAll("img")
  );

  if (!lb || !pics.length) return;


  const img = lb.querySelector("img");

  const close = lb.querySelector(".x");


  lb.setAttribute("role", "dialog");

  lb.setAttribute(
    "aria-label",
    "Fotoğraf gösterisi"
  );

  lb.setAttribute("aria-modal", "true");


  lb.insertAdjacentHTML("beforeend", `

    <div class="slideinfo">

      <div id="caption"></div>

      <button id="auto">

        Oynat

      </button>

      <button id="full">

        Tam ekran

      </button>

    </div>

  `);


  let index = 0;

  let timer;

  let opener;

  let touch;


  const play = $("#auto");


  function stop() {

    clearInterval(timer);

    timer = null;

    play.textContent = "Oynat";

  }


  function start() {

    stop();

    timer = setInterval(() => {

      show(index + 1);

    }, 4500);

    play.textContent = "Duraklat";

  }


  function show(i) {

    index = (
      i + pics.length
    ) % pics.length;


    const photo = pics[index];

    img.src = photo.currentSrc || photo.src;

    img.alt = photo.alt;


    const caption = photo
      .closest("figure")
      ?.querySelector("figcaption")
      ?.textContent.trim() || photo.alt;


    $("#caption").textContent =

      (index + 1) +

      " / " +

      pics.length +

      "   " +

      caption;

  }


  /* TAM EKRAN */

  function fullscreen() {

    if (document.fullscreenElement === lb) {

      document.exitFullscreen().catch(() => {});

    } else {

      lb.requestFullscreen?.().catch(() => {});

    }

  }


  document.addEventListener(
    "fullscreenchange",

    () => {

      $("#full").textContent =

        document.fullscreenElement === lb

          ? "Ekranı küçült"

          : "Tam ekran";

    }

  );


  if (!document.fullscreenEnabled) {

    $("#full").hidden = true;

  }


  /* SLAYTI AÇ */

  function open(i, auto = false) {

    opener = document.activeElement;

    stop();

    show(i);

    lb.classList.add("open");

    document.body.classList.add("viewing");

    close.focus();


    if (auto) {

      if (

        pics.length > 1 &&

        !matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches

      ) {

        start();

      }

      fullscreen();

    }

  }


  /* SLAYTI KAPAT */

  function exit() {

    stop();

    if (document.fullscreenElement === lb) {

      document.exitFullscreen().catch(() => {});

    }

    lb.classList.remove("open");

    document.body.classList.remove("viewing");

    opener?.focus();

  }


  /* SLAYT GÖSTERİSİ BUTONU */

  if (

    pics.length > 1 ||

    /foto/i.test(n.section || "")

  ) {

    art.querySelector(".reader")
      .insertAdjacentHTML("afterend", `

        <button class="launch">

          ⛶ Slayt Gösterisi · ${pics.length} Fotoğraf

        </button>

      `);

    $(".launch").onclick = () => open(0, true);

  }


  pics.forEach((photo, i) => {

    photo.tabIndex = 0;

    photo.onclick = e => {

      e.preventDefault();

      open(i);

    };


    photo.onkeydown = e => {

      if (e.key === "Enter") {

        e.preventDefault();

        open(i);

      }

    };

  });


  close.onclick = exit;


  lb.onclick = e => {

    if (e.target === lb) exit();

  };


  play.onclick = () =>
    timer ? stop() : start();


  $("#full").onclick = fullscreen;


  const prev = lb.querySelector(".pv");

  const next = lb.querySelector(".nx");


  prev.onclick = () => show(index - 1);

  next.onclick = () => show(index + 1);


  if (pics.length === 1) {

    prev.hidden = true;

    next.hidden = true;

    play.hidden = true;

  }


  /* TELEFONDA PARMAKLA KAYDIRMA */

  lb.ontouchstart = e => {

    touch = e.touches[0].clientX;

  };


  lb.ontouchend = e => {

    const dx =
      e.changedTouches[0].clientX - touch;

    if (Math.abs(dx) > 65) {

      show(index - Math.sign(dx));

    }

  };


  /* KLAVYE KONTROLLERİ */

  document.addEventListener("keydown", e => {

    if (!lb.classList.contains("open"))
      return;


    if (e.key === "Escape") exit();

    if (e.key === "ArrowLeft")
      show(index - 1);

    if (e.key === "ArrowRight")
      show(index + 1);


    if (e.key === "Tab") {

      const buttons = [

        ...lb.querySelectorAll(
          "button:not([hidden])"
        )

      ];

      e.preventDefault();

      const current = buttons.indexOf(
        document.activeElement
      );

      buttons[

        (current +

        (e.shiftKey ? -1 : 1) +

        buttons.length) % buttons.length

      ].focus();

    }

  });

}


/* ==========================================
   HABER DETAY SAYFASI
========================================== */

function renderDetail(n) {

  const art = $("#article-container");

  const title = n.h || n.title || "Haber";

  const body = String(n.text || n.body || "");

  const type = catType(
    n.t || n.categoryCode || n.category
  );


  art.style.setProperty(
    "--c",
    `var(${TYPES[type][1]})`
  );


  document.title = title + " | Dönence";


  const parsed = window.marked

    ? window.marked.parse(body)

    : "<p>" + esc(body) + "</p>";


  const safe = window.DOMPurify

    ? window.DOMPurify.sanitize(parsed)

    : "<p>" + esc(body) + "</p>";


  const images = Array.isArray(n.imgs)
    ? n.imgs
    : [];


  const videoHTML =
    n.audio ? "" : renderVideo(n);


  art.innerHTML = `

    <span class="tag">

      ${esc(TYPES[type][0])}

    </span>


    <h1 class="ed">

      ${esc(title)}

    </h1>


    <p class="lead">

      ${esc(n.s || n.spot || "")}

    </p>


    ${videoHTML}


    ${n.img

      ? `

        <figure class="news-figure">

          <img
            class="art-img"
            src="${esc(safeUrl(n.img))}"
            alt="${esc(title)}">

          ${n.imageCaption

            ? `

              <figcaption class="photo-caption">

                ${esc(n.imageCaption)}

              </figcaption>

            `

            : ""}

        </figure>

      `

      : ""}


    <div
      class="article-body"
      data-align="${n.justify === false
        ? "left"
        : "justify"}">

      ${safe}

    </div>


    ${images.length

      ? `

        <div class="gh">

          FOTOĞRAF GALERİSİ

        </div>


        <div class="gallery">

          ${images.map((im, i) => `

            <figure class="gallery-figure">

              <img
                src="${esc(safeUrl(im))}"
                alt="Haber fotoğrafı ${i + 1}"
                loading="lazy">

              ${im?.caption

                ? `

                  <figcaption class="photo-caption">

                    ${esc(im.caption)}

                  </figcaption>

                `

                : ""}

            </figure>

          `).join("")}

        </div>

      `

      : ""}

  `;


/* ==========================================
   METİN İÇİ FOTOĞRAF ALTYAZILARI
========================================== */

  art.querySelectorAll(
    ".article-body img"
  ).forEach(img => {

    const caption = (
      img.getAttribute("alt") || ""
    ).trim();


    if (!caption) return;

    if (img.closest("figure")) return;


    const figure =
      document.createElement("figure");

    figure.className = "inline-photo";


    const figcaption =
      document.createElement("figcaption");

    figcaption.className = "photo-caption";

    figcaption.textContent = caption;


    const parent = img.parentElement;


    if (

      parent.tagName === "P" &&

      parent.childNodes.length === 1

    ) {

      parent.replaceWith(figure);

    } else {

      img.before(figure);

    }


    figure.appendChild(img);

    figure.appendChild(figcaption);

  });


  /* OKUMA VE SLAYT ARAÇLARINI BAŞLAT */

  reading(art, n);

  slides(art, n);

}


/* ==========================================
   HABERİ AÇMA
========================================== */

async function detail() {

  const art = $("#article-container");

  if (!art) return;


  art.innerHTML = `
    <p>Haber yükleniyor...</p>
  `;


  const slug = new URLSearchParams(
    location.search
  ).get("haber");


  if (slug) {

    try {

      const all = await loadNews();

      const n = all.find(
        n => n.id === slug
      );


      if (n) {

        renderDetail(n);

        return;

      }

    } catch (e) {

      console.warn(e);

    }

  }


  let saved = null;


  try {

    saved = JSON.parse(

      localStorage.getItem(
        "fh-current-news"
      ) || "null"

    );

  } catch {}


  if (
    saved &&
    (!slug || saved.id === slug)
  ) {

    renderDetail(saved);

    return;

  }


  art.innerHTML = `

    <h1 class="ed">

      Haber bulunamadı

    </h1>

    <p>

      Haberin bağlantısı geçersiz veya içerik
      henüz yayımlanmamış olabilir.

    </p>

    <a href="index.html" class="back">

      ANA SAYFAYA DÖN

    </a>

  `;

}


/* ==========================================
   YATAY HABER KAYDIRMA SİSTEMİ
========================================== */

function horizontalScroll() {

  const app = $("#app");

  if (!app) return;


  let timer;


  app.addEventListener("wheel", e => {

    const slider = e.target.closest(
      ".news-slider"
    );


    if (!slider || e.ctrlKey) return;


    const max =
      slider.scrollWidth - slider.clientWidth;


    const delta =

      Math.abs(e.deltaX) > Math.abs(e.deltaY)

        ? e.deltaX

        : e.deltaY;


    if (

      max <= 0 ||

      (delta < 0 && slider.scrollLeft <= 0) ||

      (delta > 0 && slider.scrollLeft >= max - 1)

    ) {

      return;

    }


    e.preventDefault();

    slider.style.scrollSnapType = "none";

    slider.scrollLeft += delta;


    clearTimeout(timer);


    timer = setTimeout(() => {

      slider.style.scrollSnapType = "";

    }, 150);


  }, { passive: false });

}


/* ==========================================
   OTOMATİK ETİKET YAZI RENGİ
========================================== */

function tagColors() {

  document.querySelectorAll(".tag")
    .forEach(tag => {

      const values = getComputedStyle(tag)
        .backgroundColor
        .match(/[0-9.]+/g);

      if (!values || values.length < 3)
        return;


      const rgb = values
        .slice(0, 3)
        .map(Number)
        .map(c =>

          c <= 10

            ? c / 3294.6

            : ((c / 255 + .055) / 1.055) ** 2.4

        );


      const brightness =

        rgb[0] * .2126 +

        rgb[1] * .7152 +

        rgb[2] * .0722;


      tag.style.color =

        brightness > .179

          ? "black"

          : "white";

    });

}


/* ==========================================
   DÖNENCE V2 SİSTEMİNİ BAŞLAT
========================================== */

setup();

tools();


const page =
  document.body.dataset.page || "home";


if (page === "detail") {

  detail();

} else {

  listing(page);

}


if (page === "home") {

  horizontalScroll();

}


new MutationObserver(tagColors)
  .observe(document.body, {

    childList: true,

    subtree: true

  });


document.addEventListener("input", () => {

  requestAnimationFrame(tagColors);

});


tagColors();

})();
