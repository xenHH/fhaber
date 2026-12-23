(() => {

'use strict';

/* ==========================================
   DÖNENCE - ATIK KATEGORİLERİ
========================================== */

const TYPES = {

  paper: [
    'İnşaat ve Yıkıntı Atıkları',
    '--paper'
  ],

  plastic: [
    'Tekstil Suyu ve Mikroplastikler',
    '--plastic'
  ],

  glass: [
    'Elektronik Atıklar',
    '--glass'
  ],

  metal: [
    'Sanayi ve Endüstriyel Atıklar',
    '--metal'
  ],

  organic: [
    'Evsel Atıklar',
    '--organic'
  ],

  hazard: [
    'Tehlikeli Atıklar',
    '--hazard'
  ],

  medical: [
    'Tıbbi Atıklar',
    '--medical'
  ],

  zero_waste: [
    'Sıfır Atık',
    '--zero-waste'
  ]

};

const $ = s => document.querySelector(s);

const root = document.documentElement;


/* ==========================================
   METİN VE BAĞLANTI KONTROLÜ
========================================== */

const esc = s => String(s ?? '').replace(
  /[&<>"']/g,
  c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c])
);

const safeUrl = v => {

  if (typeof v === 'object' && v)
    v = v.image || v.src || v.url || '';

  if (typeof v !== 'string')
    return '';

  v = v.trim();

  if (!v || /^(javascript|data|vbscript):/i.test(v))
    return '';

  if (/^https?:\/\//i.test(v))
    return v;

  if (v.startsWith('/fhaber/'))
    return v;

  if (v.startsWith('/'))
    return v;

  return v.replace(/^\.\//, '');

};


/* ==========================================
   KATEGORİ VE RENK EŞLEŞTİRMESİ
========================================== */

const catType = c => {

  const s = String(c || '')
    .toLocaleLowerCase('tr-TR')
    .trim();

  if (s === 'paper' || /inşaat|yıkıntı/.test(s))
    return 'paper';

  if (s === 'plastic' || /plastik|tekstil/.test(s))
    return 'plastic';

  if (s === 'glass' || /elektronik/.test(s))
    return 'glass';

  if (s === 'metal' || /sanayi|endüstri/.test(s))
    return 'metal';

  if (s === 'organic' || /evsel/.test(s))
    return 'organic';

  if (s === 'hazard' || /tehlike/.test(s))
    return 'hazard';

  if (s === 'medical' || /tıbbi|sağlık/.test(s))
    return 'medical';

  if (
    s === 'zero_waste' ||
    /sıfır atık|zero waste|zero-waste/.test(s)
  )
    return 'zero_waste';

  return 'organic';

};

function getCategoryName(value) {

  const type = catType(value);

  return TYPES[type][0];

}


/* ==========================================
   GERİ DÖNÜŞÜM KUTULARI
========================================== */

function bin(c, k) {

  const ic = `
    <text
      x="32"
      y="51"
      text-anchor="middle"
      dominant-baseline="middle"
      font-size="22"
      font-family="Arial, sans-serif"
      fill="#16803c">
      ♻︎
    </text>
  `;

  return `
    <svg viewBox="0 0 64 92" aria-hidden="true">

      <ellipse
        cx="32"
        cy="88"
        rx="26"
        ry="3"
        fill="#000"
        opacity=".4"/>

      <rect
        x="14"
        y="7"
        width="36"
        height="6"
        fill="${c}"/>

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

      ${ic}

      <rect
        x="4"
        y="12"
        width="56"
        height="11"
        fill="${c}"/>

      <circle
        cx="18"
        cy="84"
        r="4.5"
        fill="#111"/>

      <circle
        cx="46"
        cy="84"
        r="4.5"
        fill="#111"/>

    </svg>
  `;

}


/* ==========================================
   DÖNENCE RENK AYARLARI
========================================== */

function setup() {

  if ($('#bb')) {

    $('#bb').innerHTML = Object.entries(TYPES)
      .map(([k, v]) => bin(`var(${v[1]})`, k))
      .join('');

  }

  if ($('#ft')) {

    $('#ft').innerHTML = Object.values(TYPES)
      .map(v => `
        <li>
          <span
            class="sw"
            style="--c:var(${v[1]})">
          </span>
          ${v[0]}
        </li>
      `)
      .join('');

  }


  /* VARSAYILAN RENKLER */

  const DEF = {

    '--bg': '#dcd1cd',
    '--surface': '#f6f1ed',
    '--accent': '#205463',

    '--paper': '#bd793f',
    '--plastic': '#85b5ba',
    '--glass': '#426d7b',
    '--metal': '#193449',
    '--organic': '#efa937',
    '--hazard': '#9d402d',
    '--medical': '#e77948',
    '--zero-waste': '#17625f'

  };


  /* RENK PANELİ BAŞLIKLARI */

  const LBL = {

    '--bg': 'Arka plan',
    '--surface': 'Kart zemini',
    '--accent': 'Ana vurgu',

    '--paper': 'İnşaat ve Yıkıntı',
    '--plastic': 'Tekstil ve Mikroplastik',
    '--glass': 'Elektronik',
    '--metal': 'Sanayi ve Endüstriyel',
    '--organic': 'Evsel',
    '--hazard': 'Tehlikeli',
    '--medical': 'Tıbbi',
    '--zero-waste': 'Sıfır Atık'

  };

  let cur = { ...DEF };


  /* KAYITLI RENKLERİ YÜKLE */

  try {

    const saved = JSON.parse(
      localStorage.getItem('donence-colors') || '{}'
    );

    for (const k of Object.keys(DEF)) {

      if (/^#[0-9a-f]{6}$/i.test(saved[k]))
        cur[k] = saved[k];

    }

  } catch (e) {}


  /* RENKLERİ UYGULA */

  const apply = () => {

    root.classList.toggle(
      'default-bg',
      cur['--bg'] === DEF['--bg']
    );

    for (const k in cur)
      root.style.setProperty(k, cur[k]);

  };


  /* RENK PANELİNİ OLUŞTUR */

  const panel = () => {

    $('#pn').innerHTML = Object.keys(DEF)
      .map(k => `
        <label>

          ${LBL[k]}

          <input
            type="color"
            data-k="${k}"
            value="${cur[k]}">

        </label>
      `)
      .join('') +

      '<button id="rs">SIFIRLA</button>';

  };


  /* RENK PANELİ KONTROLLERİ */

  if ($('#pn') && $('#tg')) {

    panel();

    $('#tg').onclick = () =>
      $('#pn').classList.toggle('open');


    $('#pn').addEventListener('input', e => {

      const k = e.target.dataset.k;

      if (!Object.hasOwn(DEF, k))
        return;

      cur[k] = e.target.value;

      apply();

      try {

        localStorage.setItem(
          'donence-colors',
          JSON.stringify(cur)
        );

      } catch (_) {}

    });


    /* RENKLERİ SIFIRLA */

    $('#pn').addEventListener('click', e => {

      if (e.target.id === 'rs') {

        cur = { ...DEF };

        apply();

        panel();

        try {

          localStorage.removeItem(
            'donence-colors'
          );

        } catch (_) {}

      }

    });

  }

  apply();

}


/* ==========================================
   CMS HABER YÜKLEME SİSTEMİ
========================================== */

const api = './haberler.json';

async function loadNews() {

  const r = await fetch(api, {
    cache: 'no-cache'
  });

  if (!r.ok)
    throw Error(
      'Haber listesi alınamadı: ' + r.status
    );

  const items = await r.json();

  if (!Array.isArray(items))
    throw Error('Haber listesi bulunamadı');


  const results = items.map(f => {

    try {

      const raw = String(f.raw || '');

      const match = raw.match(
        /^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?/
      );

      if (!match || !window.jsyaml)
        return null;

      const data = window.jsyaml.load(
        match[1]
      ) || {};

      const slug = f.name.replace(/\.md$/i, '');

      const body = raw.slice(match[0].length);


      /* OTOMATİK HABER SIRALAMASI */

      const orderTime =
        Date.parse(data.date || '') ||
        Date.parse(f.date || '') ||
        0;

      const categoryType = catType(
        data.category
      );


      return {

        id: slug,

        h: String(
          data.title || 'Başlıksız Haber'
        ),

        s: String(data.spot || ''),

        category: getCategoryName(
          data.category
        ),

        categoryCode: categoryType,

        section: String(
          data.section ||
          data.content_type ||
          data.type ||
          ''
        ),

        t: categoryType,

        img: safeUrl(data.image),

        imageCaption: String(
          data.image_caption || ''
        ).trim(),

        video: safeUrl(data.video),

        youtube: String(data.youtube || ''),


        /* FOTOĞRAF GALERİLERİ */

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
            im?.caption || ''
          ).trim()

        })).filter(im => im.image),


        /* HABER METNİ */

        text: body,


        /* İKİ YANA YASLAMA AYARI */

        justify: data.justify !== false,

        orderTime,

        author: String(data.author || '')

      };

    } catch (e) {

      console.warn(f.name, e);

      return null;

    }

  });


  /* EN YENİ HABERİ İLK SIRAYA GETİR */

  return results

    .filter(Boolean)

    .sort(
      (a, b) =>
        (b.orderTime - a.orderTime) ||
        a.id.localeCompare(b.id, 'tr')
    );

}


/* ==========================================
   HABER KARTLARI
========================================== */

function card(n, hero) {

  const link =
    'f_haber_detay_sayfas.html?haber=' +
    encodeURIComponent(n.id);

  const type = TYPES[n.t]
    ? n.t
    : catType(n.category);


  return `

    <a class="card ${hero ? 'hero' : ''}"
       href="${link}"
       style="--c:var(${TYPES[type][1]})">

      ${hero
        ? '<span class="tag">Manşet Haber</span>'
        : ''}

      ${n.img
        ? `
          <img
            src="${esc(n.img)}"
            alt=""
            class="${hero ? 'hero-img' : 'card-img'}"
            loading="lazy">
        `
        : ''}

      <h3 class="ed">
        ${esc(n.h)}
      </h3>

      <p>
        ${esc(n.s)}
      </p>

      <span class="more">
        HABERİ OKU →
      </span>

    </a>

  `;

}


/* ==========================================
   HATA MESAJLARI
========================================== */

function error(msg) {

  $('#app').innerHTML = `
    <p class="site-message">
      ${esc(msg)}
    </p>
  `;

}


/* ==========================================
   ANA SAYFA VE HABER LİSTELERİ
========================================== */

async function listing(page) {

  $('#app').innerHTML = `
    <p class="site-message">
      Haberler yükleniyor...
    </p>
  `;

  try {

    const all = await loadNews();

    if (!all.length) {

      error(
        'Henüz yayımlanmış haber bulunmuyor.'
      );

      return;

    }

    let N = all;


    /* YAYIN TÜRLERİNİ AYIR */

    if (page !== 'home') {

      const names = {

        tv: [
          'tv',
          'tv haberi',
          'televizyon'
        ],

        gazete: [
          'gazete',
          'gazete haberi'
        ],

        roportaj: [
          'röportaj',
          'roportaj'
        ],

        foto_roportaj: [
          'foto_roportaj',
          'foto_röportaj',
          'foto-roportaj',
          'foto-röportaj',
          'foto roportaj',
          'foto röportaj',
          'fotoröportaj',
          'fotor oportaj'.replace(' ', ''),
          'fotoğraf röportajı'
        ],

        podcast: [
          'podcast'
        ]

      };


      N = all.filter(n =>

        (names[page] || []).includes(

          n.section
            .toLocaleLowerCase('tr-TR')
            .trim()

        )

      );


      if (!N.length) {

        error(
          'Bu bölümde henüz haber bulunmuyor. Decap CMS üzerinden haber yayımlayabilirsiniz.'
        );

        return;

      }

    }


    /* ======================================
       OTOMATİK MANŞET SİSTEMİ
    ====================================== */

    if (page === 'home') {

      let heroIndex = 0;

      const draw = () => {

        $('#app').innerHTML =

          card(N[heroIndex], true) +

          (N.length > 1

            ? '<h2 class="slider-title ed">Tüm Haberler</h2>' +

              '<div class="news-slider">' +

              N.map((n, i) =>

                i !== heroIndex
                  ? card(n, false)
                  : ''

              ).join('') +

              '</div>'

            : '');

      };


      draw();


      /* 7 SANİYEDE BİR MANŞET DEĞİŞTİR */

      if (N.length > 1) {

        setInterval(() => {

          if (
            document.querySelector(
              '.news-slider:hover'
            )
          )
            return;

          heroIndex =
            (heroIndex + 1) % N.length;

          draw();

        }, 7000);

      }

    } else {


      /* DİĞER KATEGORİ SAYFALARI */

      $('#app').innerHTML =

        '<div class="grid">' +

        N.map(
          (n, i) => card(n, i === 0)
        ).join('') +

        '</div>';

    }

  } catch (e) {

    console.error(e);

    error(
      'Haberler şu anda yüklenemiyor. Haber listesi henüz oluşturulmamış olabilir. Lütfen daha sonra tekrar deneyin.'
    );

  }

}


/* ==========================================
   YOUTUBE BAĞLANTISI TANIMA
========================================== */

function youtubeId(value) {

  const raw = String(value || '').trim();

  if (!raw)
    return '';

  if (/^[a-zA-Z0-9_-]{11}$/.test(raw))
    return raw;


  try {

    const url = new URL(raw);

    if (
      !['http:', 'https:'].includes(url.protocol)
    )
      return '';

    const host = url.hostname.toLowerCase();

    let id = '';


    if (host === 'youtu.be') {

      id = url.pathname
        .split('/')
        .filter(Boolean)[0] || '';

    }

    else if ([

      'youtube.com',
      'www.youtube.com',
      'm.youtube.com',
      'youtube-nocookie.com',
      'www.youtube-nocookie.com'

    ].includes(host)) {

      if (url.pathname === '/watch') {

        id = url.searchParams.get('v') || '';

      } else {

        const parts = url.pathname
          .split('/')
          .filter(Boolean);

        if ([

          'embed',
          'shorts',
          'live',
          'v'

        ].includes(parts[0])) {

          id = parts[1] || '';

        }

      }

    }


    return /^[a-zA-Z0-9_-]{11}$/.test(id)
      ? id
      : '';

  } catch (e) {

    return '';

  }

}


/* ==========================================
   VİDEO OYNATICI
========================================== */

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


  /* MP4 VİDEO DESTEĞİ */

  const video = safeUrl(n.video);

  if (video) {

    try {

      const url = new URL(
        video,
        location.href
      );

      if (
        !['http:', 'https:'].includes(url.protocol)
      )
        return '';


      return `

        <div class="news-video">

          <video
            controls
            playsinline
            preload="metadata"
            src="${esc(url.href)}">

            Tarayıcınız video oynatmayı desteklemiyor.

          </video>

        </div>

      `;

    } catch (e) {

      console.warn(
        'Video bağlantısı geçersiz.',
        e
      );

    }

  }

  return '';

}


/* ==========================================
   HABER DETAY SAYFASI
========================================== */

function renderDetail(n) {

  const art = $('#article-container');

  const title = n.h || n.title || 'Haber';

  const body = String(
    n.text || n.body || ''
  );

  const type = TYPES[n.t]

    ? n.t

    : catType(
        n.categoryCode || n.category
      );

  const categoryLabel = TYPES[type][0];


  /* HABERİN KATEGORİ RENGİ */

  art.style.setProperty(
    '--c',
    `var(${TYPES[type][1]})`
  );


  /* TARAYICI SEKME BAŞLIĞI */

  document.title = title + ' | Dönence';


  /* MARKDOWN METNİNİ HTML'E ÇEVİR */

  const parsed = window.marked

    ? window.marked.parse(body)

    : '<p>' + esc(body) + '</p>';


  /* HTML GÜVENLİK KONTROLÜ */

  const safe = window.DOMPurify

    ? window.DOMPurify.sanitize(parsed)

    : '<p>' + esc(body) + '</p>';


  const images = Array.isArray(n.imgs)
    ? n.imgs
    : [];

  const videoHTML = renderVideo(n);


  /* HABER İÇERİĞİNİ OLUŞTUR */

  art.innerHTML = `

    <span class="tag">

      ${esc(categoryLabel)}

    </span>


    <h1 class="ed">

      ${esc(title)}

    </h1>


    <p class="lead">

      ${esc(n.s || n.spot || '')}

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

            : ''}

        </figure>

      `

      : ''}


    <!-- GAZETE TİPİ İKİ YANA YASLAMA -->

    <div
      class="article-body"
      data-align="${n.justify === false ? 'left' : 'justify'}">

      ${safe}

    </div>


    <!-- FOTOĞRAF GALERİSİ -->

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

                : ''}

            </figure>

          `).join('')}

        </div>

      `

      : ''}

  `;


/* ==========================================
   METİN İÇİ FOTOĞRAF ALTYAZILARI
========================================== */

  art.querySelectorAll(
    '.article-body img'
  ).forEach(img => {

    const caption = (
      img.getAttribute('alt') || ''
    ).trim();

    if (!caption)
      return;

    if (img.closest('figure'))
      return;


    const figure =
      document.createElement('figure');

    figure.className = 'inline-photo';


    const figcaption =
      document.createElement('figcaption');

    figcaption.className = 'photo-caption';

    figcaption.textContent = caption;


    const parent = img.parentElement;


    if (
      parent.tagName === 'P' &&
      parent.childNodes.length === 1
    ) {

      parent.replaceWith(figure);

    } else {

      img.before(figure);

    }

    figure.appendChild(img);

    figure.appendChild(figcaption);

  });


/* ==========================================
   FOTOĞRAF BÜYÜTME SİSTEMİ
========================================== */

  const lb = $('#lb');

  if (lb) {

    const img = lb.querySelector('img');

    let idx = 0;

    let imgs = [];


    function show(i) {

      imgs = [
        ...art.querySelectorAll('img')
      ];

      if (!imgs.length)
        return;

      idx = (
        i + imgs.length
      ) % imgs.length;

      img.src = imgs[idx].src;

      lb.classList.add('open');

    }


    /* FOTOĞRAFA TIKLANDIĞINDA BÜYÜT */

    art.addEventListener('click', e => {

      if (e.target.matches('img')) {

        show(

          [...art.querySelectorAll('img')]
            .indexOf(e.target)

        );

      }

    });


    /* FOTOĞRAFI KAPAT */

    lb.querySelector('.x').onclick = () =>
      lb.classList.remove('open');


    /* ÖNCEKİ FOTOĞRAF */

    lb.querySelector('.pv').onclick = () =>
      show(idx - 1);


    /* SONRAKİ FOTOĞRAF */

    lb.querySelector('.nx').onclick = () =>
      show(idx + 1);


    /* BOŞ ALANA TIKLAYINCA KAPAT */

    lb.addEventListener('click', e => {

      if (e.target === lb)
        lb.classList.remove('open');

    });


    /* KLAVYE KONTROLLERİ */

    document.addEventListener('keydown', e => {

      if (!lb.classList.contains('open'))
        return;

      if (e.key === 'Escape')
        lb.classList.remove('open');

      if (e.key === 'ArrowLeft')
        show(idx - 1);

      if (e.key === 'ArrowRight')
        show(idx + 1);

    });

  }

}


/* ==========================================
   HABERİ AÇMA SİSTEMİ
========================================== */

async function detail() {

  const art = $('#article-container');

  art.innerHTML = `
    <p>Haber yükleniyor...</p>
  `;


  const slug = new URLSearchParams(
    location.search
  ).get('haber');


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


  /* KAYITLI HABER KONTROLÜ */

  let saved = null;

  try {

    saved = JSON.parse(

      localStorage.getItem(
        'fh-current-news'
      ) || 'null'

    );

  } catch (e) {}


  if (
    saved &&
    (!slug || saved.id === slug)
  ) {

    renderDetail(saved);

    return;

  }


  /* HABER BULUNAMADI */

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
   SİTEYİ BAŞLAT
========================================== */

setup();

const page =
  document.body.dataset.page || 'home';

if (page === 'detail') {

  detail();

} else {

  listing(page);

}

})();


/* ==========================================
   ANA SAYFA YATAY KAYDIRMA SİSTEMİ
========================================== */

if (document.body.dataset.page === 'home') {

  let timer;

  document.querySelector('#app')
    .addEventListener('wheel', e => {

      const s = e.target.closest(
        '.news-slider'
      );

      if (!s || e.ctrlKey)
        return;

      const max =
        s.scrollWidth - s.clientWidth;

      const d =
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
          ? e.deltaX
          : e.deltaY;


      if (

        max <= 0 ||

        (d < 0 && s.scrollLeft <= 0) ||

        (d > 0 && s.scrollLeft >= max - 1)

      )
        return;


      e.preventDefault();

      s.style.scrollSnapType = 'none';

      s.scrollLeft += d;

      clearTimeout(timer);

      timer = setTimeout(() => {

        s.style.scrollSnapType = '';

      }, 150);

    }, { passive: false });

}


/* ==========================================
   KATEGORİ ETİKETLERİ OTOMATİK YAZI RENGİ
========================================== */

function tagColors() {

  document.querySelectorAll('.tag')
    .forEach(t => {

      const rgb = getComputedStyle(t)
        .backgroundColor
        .match(/[0-9.]+/g)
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


      t.style.color =
        brightness > .179
          ? 'black'
          : 'white';

    });

}


/* YENİ HABERLER GELDİĞİNDE RENKLERİ GÜNCELLE */

new MutationObserver(tagColors)
  .observe(document.body, {

    childList: true,
    subtree: true

  });


document.addEventListener('input', () => {

  requestAnimationFrame(tagColors);

});


tagColors();
