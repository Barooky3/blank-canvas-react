// Renders the EvixCard-on-Kinguin checkout tutorials:
//   VARIANT=card   -> public/videos/checkout-tutorial-evixcard.mp4         (Add to cart -> Apple Pay / card / Google Pay)
//   VARIANT=paypal -> public/videos/checkout-tutorial-evixcard-paypal.mp4  (Buy with PayPal)
// Layout follows the Kinguin listing (EvixCard EUR values, price ascending), product page,
// checkout payment grid and "Claim here" delivery email (screenshots provided 2026-12-02).
//
// Tooling lives outside the repo (installed into /tmp/ff):
//   npm i --prefix /tmp/ff satori@0.10 @resvg/resvg-js @napi-rs/canvas @fontsource/inter ffmpeg-static
//   VARIANT=card node scripts/tutorial-video/render-kinguin-tutorial.mjs
//   VARIANT=paypal node scripts/tutorial-video/render-kinguin-tutorial.mjs
import { createRequire } from 'module'
import { spawn } from 'child_process'
import fs from 'fs'
import path from 'path'

const TOOLS = process.env.TUTORIAL_TOOLS_DIR || '/tmp/ff/'
const require = createRequire(TOOLS)
const satori = require('satori').default
const { Resvg } = require('@resvg/resvg-js')
const { createCanvas, loadImage } = require('@napi-rs/canvas')
const ffmpegPath = require('ffmpeg-static')

const VARIANT = process.env.VARIANT === 'paypal' ? 'paypal' : 'card'
const IS_PP = VARIANT === 'paypal'
const W = 1920
const H = 1080
const FPS = 30
const OUT = path.resolve(
  process.argv[2] || (IS_PP ? 'public/videos/checkout-tutorial-evixcard-paypal.mp4' : 'public/videos/checkout-tutorial-evixcard.mp4'),
)
const PREVIEW_DIR = process.env.TUTORIAL_PREVIEW_DIR

const fontFile = (w) => fs.readFileSync(path.join(TOOLS, `node_modules/@fontsource/inter/files/inter-latin-${w}-normal.woff`))
const fonts = [400, 500, 600, 700, 800].map((weight) => ({ name: 'Inter', data: fontFile(weight), weight, style: 'normal' }))

// ---------- tiny element helpers ----------
const clean = (children) => children.flat(Infinity).filter((c) => c !== null && c !== false && c !== undefined)
const h = (style, ...children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children: clean(children) } })
const abs = (left, top, width, height, style, ...children) =>
  h({ position: 'absolute', left, top, ...(width != null ? { width } : {}), ...(height != null ? { height } : {}), ...style }, ...children)
const T = (text, style = {}) => h(style, text)
const svgImg = (svg, size) => ({
  type: 'img',
  props: { src: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`, width: size, height: size },
})

// ---------- shared data ----------
const CODE = 'K7QM2X9PLT4ZR8WN'
const CART = '20.00'
const PICK = 20
const PRODUCT = `EvixCard PayPal EUR ${PICK} Gift Card`
const VALUES = [
  [6, '€6.46'],
  [7, '€7.53'],
  [8, '€8.61'],
  [9, '€9.68'],
  [10, '€10.76'],
  [15, '€16.14'],
  [20, '€21.52'],
]
const PRICE = Object.fromEntries(VALUES)
const FEE = '€2.15'
const TOTAL = '€23.67'

function frame({ step, label, url, bg, content }) {
  return h(
    { width: W, height: H, position: 'relative', background: '#0a0f17', fontFamily: 'Inter' },
    abs(160, 100, 1600, 920, { background: bg, borderRadius: 18, border: '2px solid #222c3b' }),
    abs(
      160,
      100,
      1600,
      52,
      { background: '#1a2230', borderTopLeftRadius: 18, borderTopRightRadius: 18, alignItems: 'center', paddingLeft: 24, gap: 10 },
      ['#ef4444', '#f59e0b', '#22c55e'].map((c) => h({ width: 14, height: 14, borderRadius: 7, background: c })),
      h(
        { marginLeft: 20, marginRight: 24, flexGrow: 1, height: 32, borderRadius: 16, background: '#0f1520', alignItems: 'center', paddingLeft: 18, color: '#8b95a7', fontSize: 18 },
        url,
      ),
    ),
    content,
    abs(
      48,
      30,
      null,
      84,
      { borderRadius: 42, background: '#0f1724', border: '2px solid #243044', alignItems: 'center', paddingLeft: 14, paddingRight: 36, gap: 18 },
      h(
        { width: 56, height: 56, borderRadius: 28, background: '#3b82f6', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 30, fontWeight: 700 },
        String(step),
      ),
      T(label, { color: '#fff', fontSize: 34, fontWeight: 600 }),
    ),
  )
}

const warnIcon = (bg = '#f59e0b') =>
  h({ width: 28, height: 28, borderRadius: 14, background: bg, alignItems: 'center', justifyContent: 'center', color: '#1a1a1a', fontSize: 18, fontWeight: 800, flexShrink: 0 }, '!')

const ACCENT = IS_PP ? '#0070BA' : '#7C3AED'
const numCircle = (n) =>
  h({ width: 38, height: 38, borderRadius: 19, background: ACCENT, alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 20, fontWeight: 700, flexShrink: 0 }, String(n))

// ---------- Parforium site (dark) ----------
function sitePayPage({ hover }) {
  const chips = IS_PP ? ['PayPal'] : ['Visa', 'Mastercard', 'Apple Pay', 'Google Pay', '& more']
  return [
    abs(560, 176, 800, 60, { justifyContent: 'center', color: '#f5f5f5', fontSize: 44, fontWeight: 700 }, IS_PP ? 'Pay with PayPal' : 'Pay with EvixCard'),
    abs(
      580,
      256,
      760,
      128,
      { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 16, border: `2px solid ${ACCENT}88`, background: `${ACCENT}22` },
      T('Order amount', { fontSize: 22, color: '#a3a3a3' }),
      T(`€${CART}`, { fontSize: 56, fontWeight: 700, color: '#fff' }),
    ),
    abs(
      580,
      402,
      760,
      62,
      { alignItems: 'center', gap: 14, paddingLeft: 20, borderRadius: 12, border: '2px solid rgba(245,158,11,0.45)', background: 'rgba(245,158,11,0.10)' },
      warnIcon(),
      T('Please follow the payment instructions carefully.', { fontSize: 21, color: '#fcd34d' }),
    ),
    abs(
      580,
      482,
      760,
      410,
      { flexDirection: 'column', borderRadius: 16, border: '2px solid #353535', background: '#272727' },
      h(
        { height: 62, alignItems: 'center', paddingLeft: 24, borderBottom: '2px solid #353535', background: '#2c2c2c', borderTopLeftRadius: 16, borderTopRightRadius: 16, fontSize: 23, fontWeight: 600, color: '#f5f5f5' },
        'Payment instructions',
      ),
      h(
        { padding: '22px 24px', gap: 16 },
        numCircle(1),
        h(
          { flexDirection: 'column', gap: 14, width: 640 },
          T('Buy an EvixCard gift card on Kinguin', { fontSize: 25, fontWeight: 700, color: '#fff' }),
          T(
            IS_PP
              ? `Your total is €${CART}. Open the EvixCard list on Kinguin, pick a EUR card that covers it and press "Buy with PayPal".`
              : `Your total is €${CART}. Open the EvixCard list on Kinguin, pick a EUR card that covers it and press "Add to cart".`,
            { fontSize: 20, color: '#a8a8a8', lineHeight: 1.45 },
          ),
          h(
            { gap: 10, flexWrap: 'wrap' },
            chips.map((c) => h({ padding: '6px 12px', borderRadius: 8, background: '#363636', color: '#c4c4c4', fontSize: 17 }, c)),
          ),
        ),
      ),
    ),
    abs(
      658,
      912,
      400,
      62,
      {
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        border: `2px solid ${hover ? '#fb923c' : '#4d4d4d'}`,
        background: hover ? '#4a2e14' : '#303030',
        color: '#fff',
        fontSize: 22,
        fontWeight: 600,
      },
      'Open EvixCard on Kinguin',
    ),
  ]
}

function siteCodePage({ typed, focused, hover }) {
  const empty = typed.length === 0
  return [
    abs(
      580,
      176,
      760,
      110,
      { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 16, border: `2px solid ${ACCENT}88`, background: `${ACCENT}22` },
      T('Order amount', { fontSize: 20, color: '#a3a3a3' }),
      T(`€${CART}`, { fontSize: 46, fontWeight: 700, color: '#fff' }),
    ),
    abs(580, 312, 760, 420, { borderRadius: 16, border: '2px solid #353535', background: '#272727' }),
    abs(
      580,
      312,
      760,
      62,
      { alignItems: 'center', paddingLeft: 24, borderBottom: '2px solid #353535', background: '#2c2c2c', borderTopLeftRadius: 16, borderTopRightRadius: 16, fontSize: 23, fontWeight: 600, color: '#f5f5f5' },
      'Enter your code',
    ),
    abs(612, 398, 600, 28, { fontSize: 18, fontWeight: 600, letterSpacing: 2, color: '#a3a3a3' }, 'EVIXCARD CODE'),
    abs(
      612,
      432,
      696,
      76,
      {
        alignItems: 'center',
        paddingLeft: 24,
        borderRadius: 12,
        border: focused ? '3px solid #8b5cf6' : '2px solid #444',
        background: '#1b1b1b',
        fontSize: 30,
        letterSpacing: 2,
        color: empty ? '#6b6b6b' : '#fff',
      },
      empty && !focused ? 'Paste your code here' : typed,
      focused ? h({ width: 3, height: 36, marginLeft: 3, background: '#a78bfa' }) : null,
    ),
    abs(612, 528, 696, 56, { alignItems: 'center', justifyContent: 'center', borderRadius: 10, border: '2px solid #3a3a3a', color: '#a78bfa', fontSize: 20, fontWeight: 600 }, '+ Add another code'),
    abs(
      580,
      762,
      760,
      82,
      {
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 14,
        background: hover ? '#15803d' : '#16a34a',
        color: '#fff',
        fontSize: 27,
        fontWeight: 700,
        boxShadow: '0 10px 30px rgba(22,163,74,0.35)',
      },
      'Confirm Payment',
    ),
  ]
}

function siteThanks() {
  const check = svgImg(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#8b5a3c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/></svg>',
    54,
  )
  return [
    abs(
      650,
      190,
      620,
      780,
      { flexDirection: 'column', alignItems: 'center', gap: 18, padding: '44px 46px', borderRadius: 24, border: '2px solid #ececec', background: '#fff', boxShadow: '0 20px 50px rgba(0,0,0,0.06)' },
      h({ width: 104, height: 104, borderRadius: 52, background: '#efe6e1', alignItems: 'center', justifyContent: 'center' }, check),
      T('Thank you!', { fontSize: 48, fontWeight: 600, color: '#111' }),
      T('Order #1247', { fontSize: 21, fontWeight: 700, color: '#8b5a3c' }),
      T('Your order has been received. You will receive the order confirmation email as soon as the code is verified.', {
        fontSize: 21,
        color: '#555',
        lineHeight: 1.5,
        textAlign: 'center',
      }),
      h(
        { flexDirection: 'column', gap: 10, width: 528, padding: '20px 24px', borderRadius: 14, border: '2px solid #ead9cf', background: '#fbf7f4' },
        T('CHECK YOUR EMAIL AFTER APPROVAL', { fontSize: 18, fontWeight: 700, letterSpacing: 1.5, color: '#222' }),
        T('Once your order is approved, your confirmation and order details are sent to your inbox.', { fontSize: 19, color: '#555', lineHeight: 1.45 }),
      ),
      h(
        { width: 528, height: 68, marginTop: 6, borderRadius: 10, background: '#111', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 19, fontWeight: 700, letterSpacing: 2 },
        'CONTINUE SHOPPING',
      ),
    ),
  ]
}

// ---------- Kinguin (dark grey + orange) ----------
const KG_BG = '#2b2b2b'
const KG_HEAD = '#1f1f1f'
const KG_PANEL = '#353535'
const ORANGE = '#ff8a1f'
const PP_BLUE = '#0070BA'

const kinguinHeader = () =>
  abs(
    162,
    152,
    1596,
    90,
    { background: KG_HEAD, alignItems: 'center', paddingLeft: 60, paddingRight: 60, gap: 60 },
    h({ alignItems: 'center', gap: 12 }, h({ width: 40, height: 46, borderRadius: 20, background: '#fff', border: '6px solid #111' }), T('KINGUIN', { fontSize: 38, fontWeight: 700, color: '#fff', letterSpacing: 3 })),
    h({ width: 620, height: 52, borderRadius: 26, background: '#2f2f2f', alignItems: 'center', paddingLeft: 26, color: '#8a8a8a', fontSize: 20 }, 'Search...'),
    h({ marginLeft: 'auto', gap: 34, color: '#fff', fontSize: 21, fontWeight: 600, alignItems: 'center' }, T('Cart'), T('Sign in')),
  )

// White "evixcard / PayPal" gift-card art on the pastel gradient used by the Kinguin listing.
const cardArt = (x, y, w, hgt, value, big = true) =>
  abs(
    x,
    y,
    w,
    hgt,
    { alignItems: 'center', justifyContent: 'center', borderRadius: big ? 12 : 8, background: 'linear-gradient(135deg, #8fa2ff 0%, #d9b8f5 50%, #f2c9e8 100%)' },
    h(
      { width: big ? w * 0.42 : w * 0.5, height: big ? hgt * 0.72 : hgt * 0.78, borderRadius: big ? 20 : 6, background: '#fff', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: big ? 14 : 2 },
      T('evixcard', { fontSize: big ? 34 : 10, fontWeight: 700, color: '#1f1f1f' }),
      T('PayPal', { fontSize: big ? 18 : 6, fontWeight: 800, fontStyle: 'italic', color: '#1d4ed8', marginLeft: big ? 90 : 20 }),
      T(`€${value}`, { fontSize: big ? 56 : 14, fontWeight: 500, color: '#1f1f1f', marginTop: big ? 26 : 2 }),
    ),
  )

function kinguinListing({ hoverRow }) {
  return [
    kinguinHeader(),
    abs(300, 262, 900, 36, { color: '#fff', fontSize: 26, fontWeight: 700 }, 'Results for "evixcard euro"'),
    abs(1360, 258, 300, 44, { alignItems: 'center', paddingLeft: 18, borderRadius: 22, background: KG_PANEL, color: '#ddd', fontSize: 18 }, 'Price ascending'),
    VALUES.map(([v, price], i) => {
      const y = 318 + i * 98
      const hot = hoverRow === v
      return abs(
        300,
        y,
        1360,
        86,
        { alignItems: 'center', borderRadius: 12, background: hot ? '#3d3d3d' : '#333', border: hot ? `2px solid ${ORANGE}` : '2px solid #3d3d3d' },
        cardArt(0, 0, 150, 82, v, false),
        T(`EvixCard PayPal EUR ${v} Gift Card`, { marginLeft: 176, color: '#fff', fontSize: 22 }),
        h(
          { marginLeft: 'auto', marginRight: 24, flexDirection: 'column', alignItems: 'flex-end', gap: 2 },
          T('From', { color: '#9a9a9a', fontSize: 14 }),
          h({ width: 170, height: 46, borderRadius: 8, border: `2px solid ${ORANGE}`, background: hot ? ORANGE : 'transparent', alignItems: 'center', justifyContent: 'center', color: hot ? '#1a1a1a' : ORANGE, fontSize: 22, fontWeight: 700 }, price),
        ),
      )
    }),
  ]
}

function kinguinProduct({ hoverBtn }) {
  return [
    kinguinHeader(),
    abs(220, 272, 880, 700, { borderRadius: 14, background: KG_PANEL }),
    abs(250, 296, 400, 30, { color: '#bbb', fontSize: 18 }, '(0 Reviews)'),
    cardArt(220, 344, 880, 540, PICK),
    abs(1130, 272, 580, 700, { borderRadius: 14, background: KG_PANEL }),
    abs(1130, 296, 580, 30, { justifyContent: 'center', alignItems: 'center', gap: 10, color: '#fff', fontSize: 17, fontWeight: 700 }, h({ width: 22, height: 22, borderRadius: 11, background: '#22c55e' }), 'CAN BE ACTIVATED IN: YOUR COUNTRY'),
    abs(1130, 352, 580, 80, { justifyContent: 'center', textAlign: 'center', color: '#fff', fontSize: 30, fontWeight: 700, lineHeight: 1.25 }, PRODUCT),
    abs(1130, 444, 580, 50, { flexDirection: 'column', alignItems: 'center', color: '#ccc', fontSize: 16 }, T('Sold by CdKeyMarkt'), T('99.44% of ratings are superb!', { color: '#4ade80' })),
    abs(
      1170,
      508,
      500,
      100,
      { alignItems: 'center', gap: 18, paddingLeft: 24, borderRadius: 14, border: `2px solid ${ORANGE}`, background: '#2a2a2a' },
      h({ width: 22, height: 22, borderRadius: 11, border: `6px solid ${ORANGE}`, background: '#fff' }),
      T(PRICE[PICK], { color: '#fff', fontSize: 48, fontWeight: 800 }),
    ),
    abs(
      1170,
      640,
      500,
      80,
      {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        borderRadius: 40,
        background: hoverBtn === 'paypal' ? '#005a96' : PP_BLUE,
        border: hoverBtn === 'paypal' ? '3px solid #fff' : '3px solid transparent',
        color: '#fff',
      },
      T('BUY WITH', { fontSize: 24, fontWeight: 700 }),
      T('PayPal', { fontSize: 30, fontWeight: 800, fontStyle: 'italic' }),
    ),
    abs(
      1170,
      746,
      500,
      80,
      {
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 40,
        background: hoverBtn === 'cart' ? '#ff9f45' : ORANGE,
        border: hoverBtn === 'cart' ? '3px solid #fff' : '3px solid transparent',
        color: '#fff',
        fontSize: 26,
        fontWeight: 800,
      },
      'ADD TO CART',
    ),
    abs(1130, 856, 580, 30, { justifyContent: 'center', color: '#4ade80', fontSize: 17 }, 'YOUR TRANSACTION IS SECURE'),
  ]
}

const METHODS = [
  ['Apple Pay', '#111'],
  ['VISA  MC', '#1a1f71'],
  ['PayPal', '#003087'],
  ['paysafecard', '#d62e2e'],
  ['bitcoin', '#f7931a'],
  ['ethereum', '#444'],
  ['litecoin', '#345d9d'],
  ['tether', '#26a17b'],
  ['SOLANA', '#111'],
  ['G Pay', '#3c4043'],
]
const PICK_METHOD = 1

function kinguinCheckout({ selected, terms, hoverPay, paid }) {
  return [
    kinguinHeader(),
    abs(200, 262, 980, 160, { flexDirection: 'column', borderRadius: 12, background: KG_PANEL, padding: '18px 24px', gap: 14 }, T('Check your Cart', { color: '#fff', fontSize: 24, fontWeight: 700 })),
    cardArt(224, 316, 120, 84, PICK, false),
    abs(364, 330, 520, 60, { flexDirection: 'column', gap: 4 }, T(PRODUCT, { color: '#fff', fontSize: 20, fontWeight: 600 }), T('CdKeyMarkt', { color: '#9a9a9a', fontSize: 16 })),
    abs(930, 344, 220, 30, { justifyContent: 'flex-end', color: '#fff', fontSize: 24, fontWeight: 700 }, PRICE[PICK]),
    abs(200, 440, 980, 470, { borderRadius: 12, border: `2px solid ${ORANGE}`, background: KG_PANEL }),
    abs(226, 462, 900, 34, { color: '#fff', fontSize: 24, fontWeight: 700 }, 'Choose payment method'),
    METHODS.map(([name, color], i) => {
      const sel = selected && i === PICK_METHOD
      const highlight = i === 0 || i === 1 || i === 9
      return abs(
        226 + (i % 5) * 188,
        520 + Math.floor(i / 5) * 116,
        174,
        100,
        {
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 8,
          background: sel ? '#fff' : '#e4e4e4',
          border: sel ? `4px solid ${ORANGE}` : highlight ? '3px solid #ffbf80' : '3px solid transparent',
          color,
          fontSize: 22,
          fontWeight: 800,
          fontStyle: name === 'PayPal' || name === 'VISA  MC' ? 'italic' : 'normal',
        },
        name,
      )
    }),
    abs(226, 770, 930, 120, { flexDirection: 'column', gap: 8, color: '#ffbf80', fontSize: 19, lineHeight: 1.4 }, T('Apple Pay, Visa / Mastercard and Google Pay all work.'), T('The code is delivered to your email right after payment.', { color: '#bbb' })),
    abs(1210, 262, 510, 648, { borderRadius: 12, background: KG_PANEL }),
    abs(1240, 288, 450, 34, { justifyContent: 'center', color: '#fff', fontSize: 24, fontWeight: 700 }, 'Order summary'),
    abs(1240, 350, 450, 28, { justifyContent: 'space-between', color: '#ddd', fontSize: 20 }, T('Subtotal'), T(PRICE[PICK])),
    abs(1240, 392, 450, 28, { justifyContent: 'space-between', color: '#ddd', fontSize: 20 }, T('Service fee'), T(FEE)),
    abs(1240, 434, 450, 28, { justifyContent: 'space-between', color: '#ddd', fontSize: 20 }, T('Tax included'), T('€0.00')),
    abs(1240, 478, 450, 2, { background: '#4a4a4a' }),
    abs(1240, 498, 450, 40, { justifyContent: 'space-between', color: '#fff', fontSize: 26, fontWeight: 800 }, T('Grand total'), T(TOTAL)),
    abs(
      1240,
      566,
      450,
      60,
      { alignItems: 'center', gap: 14, color: '#ddd', fontSize: 18, lineHeight: 1.35 },
      h({ width: 30, height: 30, flexShrink: 0, borderRadius: 4, border: '2px solid #bbb', background: terms ? ORANGE : 'transparent', alignItems: 'center', justifyContent: 'center', color: '#1a1a1a', fontSize: 20, fontWeight: 800 }, terms ? '✓' : ''),
      T('I accept Terms & Conditions and confirm I am over 18 years old'),
    ),
    abs(
      1240,
      660,
      450,
      76,
      { alignItems: 'center', justifyContent: 'center', borderRadius: 38, background: paid ? '#22c55e' : hoverPay ? '#ff9f45' : ORANGE, color: '#fff', fontSize: 25, fontWeight: 800 },
      paid ? 'PAYMENT SUCCESSFUL' : 'PAY NOW',
    ),
  ]
}

function paypalPopup({ hover, paid }) {
  return [
    ...kinguinProduct({}),
    abs(162, 152, 1596, 866, { background: 'rgba(0,0,0,0.6)', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }),
    abs(
      660,
      210,
      600,
      770,
      { flexDirection: 'column', alignItems: 'center', gap: 22, padding: '40px 48px', borderRadius: 16, background: '#fff' },
      h({ gap: 0 }, T('Pay', { fontSize: 46, fontWeight: 800, fontStyle: 'italic', color: '#003087' }), T('Pal', { fontSize: 46, fontWeight: 800, fontStyle: 'italic', color: '#009cde' })),
      T('Pay with PayPal', { fontSize: 28, fontWeight: 700, color: '#111' }),
      h(
        { width: 504, flexDirection: 'column', gap: 8, padding: '18px 22px', borderRadius: 12, border: '2px solid #e5e7eb' },
        T('Kinguin', { fontSize: 18, color: '#6b7280' }),
        T(PRODUCT, { fontSize: 20, fontWeight: 700, color: '#111' }),
        h({ justifyContent: 'space-between', fontSize: 22, color: '#111', fontWeight: 700 }, T('Total'), T(TOTAL)),
      ),
      h(
        { width: 504, flexDirection: 'column', gap: 8, padding: '18px 22px', borderRadius: 12, border: '2px solid #e5e7eb' },
        T('Pay with', { fontSize: 18, color: '#6b7280' }),
        T('PayPal balance or linked card / bank', { fontSize: 20, color: '#111' }),
      ),
      T('Logged in to your PayPal account', { fontSize: 18, color: '#6b7280' }),
    ),
    abs(
      720,
      780,
      480,
      72,
      { alignItems: 'center', justifyContent: 'center', borderRadius: 36, background: paid ? '#22c55e' : hover ? '#005ea6' : PP_BLUE, color: '#fff', fontSize: 25, fontWeight: 700 },
      paid ? 'Payment complete' : 'Complete Purchase',
    ),
  ]
}

function kinguinKey({ copied }) {
  return [
    kinguinHeader(),
    abs(260, 272, 1000, 56, { color: '#fff', fontSize: 40, fontWeight: 700 }, 'Your product'),
    abs(260, 330, 1200, 30, { color: '#9a9a9a', fontSize: 19 }, 'Order number KG-48201937 (this is NOT your code)'),
    abs(360, 386, 1200, 470, { borderRadius: 14, background: KG_PANEL }),
    cardArt(400, 414, 150, 100, PICK, false),
    abs(576, 428, 900, 34, { color: '#fff', fontSize: 26, fontWeight: 700 }, PRODUCT),
    abs(576, 470, 700, 28, { color: '#4ade80', fontSize: 19, fontWeight: 600 }, 'Delivered  ·  Sold by CdKeyMarkt'),
    abs(400, 562, 600, 28, { color: '#ccc', fontSize: 19, fontWeight: 700, letterSpacing: 2 }, 'YOUR EVIXCARD CODE'),
    abs(
      400,
      600,
      860,
      104,
      { alignItems: 'center', paddingLeft: 34, borderRadius: 14, border: `3px solid ${ORANGE}`, background: '#1e1e1e', color: '#fff', fontSize: 50, fontWeight: 700, letterSpacing: 5 },
      CODE,
    ),
    abs(
      1280,
      600,
      240,
      104,
      { alignItems: 'center', justifyContent: 'center', borderRadius: 14, background: copied ? '#22c55e' : ORANGE, color: '#1a1a1a', fontSize: 28, fontWeight: 800 },
      copied ? 'Copied' : 'Copy',
    ),
    abs(
      400,
      736,
      1120,
      64,
      { alignItems: 'center', gap: 14, paddingLeft: 20, borderRadius: 12, border: '2px solid rgba(245,158,11,0.45)', background: 'rgba(245,158,11,0.10)', color: '#fcd34d', fontSize: 20 },
      warnIcon(),
      'Copy the EvixCard code above, not the order number.',
    ),
  ]
}

// ---------- Mail ----------
const mailSidebar = () => [
  abs(162, 152, 260, 866, { background: '#f6f8fc', borderBottomLeftRadius: 18 }),
  abs(182, 176, 214, 54, { alignItems: 'center', paddingLeft: 22, borderRadius: 27, background: '#d3e3fd', color: '#0b1f44', fontSize: 21, fontWeight: 700 }, 'Inbox'),
  ['Starred', 'Sent', 'Drafts'].map((t, i) => abs(204, 254 + i * 50, 200, 30, { color: '#444', fontSize: 20 }, t)),
]

function mailInbox({ hover }) {
  const rows = [
    ['Kinguin', 'Your product is ready for access', '10:02 PM', true],
    ['Newsletter', 'Weekly digest: top picks for you', '1h', false],
    ['GitHub', 'Security alert: new sign-in', '3h', false],
    ['Spotify', 'Your daily mix is ready', '5h', false],
  ]
  return [
    mailSidebar(),
    rows.map(([from, subject, time, unread], i) =>
      abs(
        440,
        172 + i * 72,
        1300,
        72,
        { alignItems: 'center', paddingLeft: 20, paddingRight: 24, borderBottom: '2px solid #eef0f4', background: i === 0 && hover ? '#eef3fd' : '#fff', fontSize: 20, color: '#1f2937' },
        T(from, { width: 170, fontWeight: unread ? 800 : 400 }),
        T(subject, { fontWeight: unread ? 700 : 400 }),
        T(time, { marginLeft: 'auto', fontWeight: unread ? 700 : 400, color: unread ? '#111' : '#6b7280' }),
      ),
    ),
  ]
}

function mailEmail({ hover }) {
  return [
    mailSidebar(),
    abs(440, 152, 1318, 866, { background: '#ebebeb', borderBottomRightRadius: 18 }),
    abs(440, 182, 1318, 60, { justifyContent: 'center', alignItems: 'center', gap: 14 }, h({ width: 40, height: 46, borderRadius: 20, background: '#fff', border: '6px solid #111' }), T('KINGUIN', { fontSize: 40, fontWeight: 700, color: '#111', letterSpacing: 3 })),
    abs(
      640,
      272,
      920,
      700,
      { flexDirection: 'column', gap: 26, padding: '44px 52px', borderTopLeftRadius: 40, borderTopRightRadius: 40, background: '#fff', borderBottom: '10px solid #f5d24b' },
      T('Hello!', { fontSize: 26, color: '#111' }),
      T('Thank you for your recent order with Kinguin! We’re delighted to inform you that your product is now ready for access.', { fontSize: 23, color: '#222', lineHeight: 1.5 }),
      T('To retrieve your product, simply click on the link below:', { fontSize: 23, color: '#222' }),
      h(
        { width: 200, height: 50, alignItems: 'center', paddingLeft: 10, marginLeft: -10, borderRadius: 8, background: hover ? '#fff1e3' : '#ffffff', color: '#f08a24', fontSize: 28, textDecoration: hover ? 'underline' : 'none' },
        'Claim here',
      ),
      T('If you encounter any issues with the product, please contact customer support through help@kinguin.net', { fontSize: 21, color: '#444', lineHeight: 1.5 }),
      h({ justifyContent: 'flex-end', fontSize: 22, color: '#222' }, 'Kinguin Team'),
    ),
  ]
}

// ---------- scene states ----------
const SITE_BG = '#202020'
const SITE_URL = IS_PP ? 'parforium.net/paypal' : 'parforium.net/evixcard'
const LIST_URL = 'kinguin.net/listing?phrase=evixcard euro&sort=price.lowestOffer,ASC'
const STEPS = IS_PP
  ? {
      1: { label: 'Open the PayPal payment page', url: SITE_URL, bg: SITE_BG },
      2: { label: 'Pick a EUR card that covers your total', url: LIST_URL, bg: KG_BG },
      3: { label: 'Press "Buy with PayPal" & pay', url: 'kinguin.net/evixcard-paypal-eur-20', bg: KG_BG },
      4: { label: 'Open the Kinguin email & press Claim here', url: 'mail.google.com', bg: '#ffffff' },
      5: { label: 'Copy your EvixCard code', url: 'kinguin.net/claim', bg: KG_BG },
      6: { label: 'Paste the code & press Confirm Payment', url: SITE_URL, bg: SITE_BG },
      7: { label: 'Order received', url: 'parforium.net/checkout', bg: '#f5f5f5' },
    }
  : {
      1: { label: 'Open the EvixCard payment page', url: SITE_URL, bg: SITE_BG },
      2: { label: 'Pick a EUR card that covers your total', url: LIST_URL, bg: KG_BG },
      3: { label: 'Press "Add to cart"', url: 'kinguin.net/evixcard-paypal-eur-20', bg: KG_BG },
      4: { label: 'Pay with Apple Pay, card or Google Pay', url: 'kinguin.net/checkout', bg: KG_BG },
      5: { label: 'Open the Kinguin email & press Claim here', url: 'mail.google.com', bg: '#ffffff' },
      6: { label: 'Copy your EvixCard code', url: 'kinguin.net/claim', bg: KG_BG },
      7: { label: 'Paste the code & press Confirm Payment', url: SITE_URL, bg: SITE_BG },
      8: { label: 'Order received', url: 'parforium.net/checkout', bg: '#f5f5f5' },
    }
const S = IS_PP ? { mail: 4, key: 5, code: 6, thanks: 7 } : { mail: 5, key: 6, code: 7, thanks: 8 }

const STATES = {
  pay: [1, () => sitePayPage({ hover: false })],
  payHover: [1, () => sitePayPage({ hover: true })],
  list: [2, () => kinguinListing({})],
  listHover: [2, () => kinguinListing({ hoverRow: PICK })],
  prod: [3, () => kinguinProduct({})],
  prodHover: [3, () => kinguinProduct({ hoverBtn: IS_PP ? 'paypal' : 'cart' })],
  inbox: [S.mail, () => mailInbox({})],
  inboxHover: [S.mail, () => mailInbox({ hover: true })],
  email: [S.mail, () => mailEmail({})],
  emailHover: [S.mail, () => mailEmail({ hover: true })],
  key: [S.key, () => kinguinKey({})],
  keyCopied: [S.key, () => kinguinKey({ copied: true })],
  code: [S.code, () => siteCodePage({ typed: '', focused: false })],
  codeHover: [S.code, () => siteCodePage({ typed: CODE, focused: false, hover: true })],
  thanks: [S.thanks, () => siteThanks()],
}
if (IS_PP) {
  STATES.pp = [3, () => paypalPopup({})]
  STATES.ppHover = [3, () => paypalPopup({ hover: true })]
  STATES.ppPaid = [3, () => paypalPopup({ paid: true })]
} else {
  STATES.co = [4, () => kinguinCheckout({})]
  STATES.coSel = [4, () => kinguinCheckout({ selected: true })]
  STATES.coTerms = [4, () => kinguinCheckout({ selected: true, terms: true })]
  STATES.coHover = [4, () => kinguinCheckout({ selected: true, terms: true, hoverPay: true })]
  STATES.coPaid = [4, () => kinguinCheckout({ selected: true, terms: true, paid: true })]
}
for (let i = 0; i <= CODE.length; i++) STATES[`type${i}`] = [S.code, () => siteCodePage({ typed: CODE.slice(0, i), focused: true })]

// ---------- timeline ----------
// Each shot: [stateKey, seconds, cursorTo?, opts]. Cursor eases from its previous position to cursorTo.
const P = {
  openBtn: [858, 943],
  row20: [1546, 950],
  ppBtn: [1420, 680],
  cartBtn: [1420, 786],
  visa: [538, 570],
  terms: [1255, 596],
  payNow: [1465, 698],
  ppComplete: [960, 816],
  mailRow: [1000, 208],
  claim: [770, 550],
  copy: [1400, 652],
  input: [960, 470],
  confirm: [960, 803],
}
const typing = Array.from({ length: CODE.length }, (_, i) => [`type${i + 1}`, 0.06])

const buyScenes = IS_PP
  ? [
      {
        start: [1300, 420],
        shots: [
          ['prod', 0.6],
          ['prod', 1.0, P.ppBtn],
          ['prodHover', 0.45, null, { click: true }],
          ['pp', 0.8, [960, 600], { fade: true }],
          ['pp', 0.8, P.ppComplete],
          ['ppHover', 0.4, null, { click: true }],
          ['ppPaid', 1.2],
        ],
      },
    ]
  : [
      { start: [1300, 420], shots: [['prod', 0.6], ['prod', 1.0, P.cartBtn], ['prodHover', 0.9, null, { click: true }]] },
      {
        start: P.cartBtn,
        shots: [
          ['co', 0.8],
          ['co', 1.0, P.visa],
          ['coSel', 0.6, null, { click: true }],
          ['coSel', 0.9, P.terms],
          ['coTerms', 0.5, null, { click: true }],
          ['coTerms', 0.7, P.payNow],
          ['coHover', 0.35, null, { click: true }],
          ['coPaid', 1.2],
        ],
      },
    ]

const SCENES = [
  { start: [1260, 780], shots: [['pay', 0.9], ['pay', 1.2, P.openBtn], ['payHover', 0.9, null, { click: true }]] },
  { start: [900, 400], shots: [['list', 0.9], ['list', 1.2, P.row20], ['listHover', 1.0, null, { click: true }]] },
  ...buyScenes,
  {
    start: [1300, 560],
    shots: [
      ['inbox', 0.6],
      ['inbox', 0.9, P.mailRow],
      ['inboxHover', 0.35, null, { click: true }],
      ['email', 0.8, [1100, 480], { fade: true }],
      ['email', 0.9, P.claim],
      ['emailHover', 0.8, null, { click: true }],
    ],
  },
  { start: [900, 900], shots: [['key', 0.8], ['key', 1.0, P.copy], ['keyCopied', 1.4, null, { click: true }]] },
  {
    start: [1250, 920],
    shots: [
      ['code', 0.5],
      ['code', 0.8, P.input],
      ['type0', 0.3, null, { click: true }],
      ...typing,
      [`type${CODE.length}`, 0.5],
      [`type${CODE.length}`, 0.8, P.confirm],
      ['codeHover', 0.7, null, { click: true }],
    ],
  },
  { start: P.confirm, shots: [['thanks', 2.8, [1180, 880]]] },
]

const SCENE_FADE = 0.35
const SHOT_FADE = 0.25
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

// ---------- render ----------
async function renderState(key) {
  const [step, build] = STATES[key]
  const s = STEPS[step]
  const svg = await satori(frame({ step, label: s.label, url: s.url, bg: s.bg, content: build() }), { width: W, height: H, fonts })
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng()
  return loadImage(png)
}

function drawCursor(ctx, x, y, scale) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(0, 27)
  ctx.lineTo(7, 21)
  ctx.lineTo(12, 32)
  ctx.lineTo(16.5, 30)
  ctx.lineTo(11.5, 19.5)
  ctx.lineTo(20, 19.5)
  ctx.closePath()
  ctx.fillStyle = '#ffffff'
  ctx.strokeStyle = '#000000'
  ctx.lineWidth = 1.6
  ctx.lineJoin = 'round'
  ctx.shadowColor = 'rgba(0,0,0,0.35)'
  ctx.shadowBlur = 6
  ctx.shadowOffsetY = 2
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.stroke()
  ctx.restore()
}

async function main() {
  const images = {}
  if (PREVIEW_DIR) fs.mkdirSync(PREVIEW_DIR, { recursive: true })
  for (const key of Object.keys(STATES)) {
    images[key] = await renderState(key)
    if (process.env.TUTORIAL_STATES_ONLY) {
      const c = createCanvas(W, H)
      c.getContext('2d').drawImage(images[key], 0, 0)
      fs.writeFileSync(`${PREVIEW_DIR}/${VARIANT}-${key}.png`, c.toBuffer('image/png'))
    }
  }
  if (process.env.TUTORIAL_STATES_ONLY) return
  console.log(`rendered ${Object.keys(images).length} states (${VARIANT})`)

  const shots = []
  let t = 0
  SCENES.forEach((scene, si) => {
    let cur = scene.start
    scene.shots.forEach(([key, dur, to, opts = {}], i) => {
      const from = cur
      const target = to || cur
      shots.push({ key, t0: t, t1: t + dur, from, to: target, scene: si, sceneStart: i === 0, prevKey: i > 0 ? scene.shots[i - 1][0] : null, ...opts })
      cur = target
      t += dur
    })
  })
  const frames = Math.round(t * FPS)
  console.log(`duration ${t.toFixed(2)}s, ${frames} frames`)

  const canvas = createCanvas(W, H)
  const ctx = canvas.getContext('2d')
  const prev = createCanvas(W, H)
  const pctx = prev.getContext('2d')

  const composeShot = (c, shot, time) => {
    const local = (time - shot.t0) / (shot.t1 - shot.t0)
    if (shot.fade && shot.prevKey && time - shot.t0 < SHOT_FADE) {
      c.globalAlpha = 1
      c.drawImage(images[shot.prevKey], 0, 0)
      c.globalAlpha = (time - shot.t0) / SHOT_FADE
      c.drawImage(images[shot.key], 0, 0)
      c.globalAlpha = 1
    } else {
      c.drawImage(images[shot.key], 0, 0)
    }
    const e = ease(Math.min(1, Math.max(0, local)))
    const x = shot.from[0] + (shot.to[0] - shot.from[0]) * e
    const y = shot.from[1] + (shot.to[1] - shot.from[1]) * e
    let scale = 1.7
    if (shot.click) {
      const ct = time - shot.t0
      if (ct < 0.5) {
        const p = ct / 0.5
        c.beginPath()
        c.arc(x, y, 12 + p * 46, 0, Math.PI * 2)
        c.fillStyle = `rgba(59,130,246,${0.45 * (1 - p)})`
        c.fill()
        c.lineWidth = 3
        c.strokeStyle = `rgba(59,130,246,${0.8 * (1 - p)})`
        c.stroke()
      }
      if (ct < 0.14) scale = 1.45
    }
    drawCursor(c, x, y, scale)
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  const ff = spawn(
    ffmpegPath,
    ['-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )

  let si = 0
  for (let f = 0; f < frames; f++) {
    const time = f / FPS
    while (si < shots.length - 1 && time >= shots[si].t1) si++
    const shot = shots[si]
    composeShot(ctx, shot, time)

    if (shot.sceneStart && shot.scene > 0 && time - shot.t0 < SCENE_FADE) {
      const before = shots[si - 1]
      composeShot(pctx, before, before.t1 - 0.001)
      const cur = createCanvas(W, H)
      cur.getContext('2d').putImageData(ctx.getImageData(0, 0, W, H), 0, 0)
      pctx.globalAlpha = (time - shot.t0) / SCENE_FADE
      pctx.drawImage(cur, 0, 0)
      pctx.globalAlpha = 1
      ctx.drawImage(prev, 0, 0)
    }

    const buf = Buffer.from(ctx.getImageData(0, 0, W, H).data.buffer)
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r))
  }
  ff.stdin.end()
  await new Promise((r, j) => ff.on('close', (code) => (code === 0 ? r() : j(new Error(`ffmpeg exited ${code}`)))))
  console.log(`wrote ${OUT} (${(fs.statSync(OUT).size / 1e6).toFixed(2)} MB)`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
