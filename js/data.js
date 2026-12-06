/* All editable content: contacts, projects, packages and lists. */
window.SITE = {
  // Real sending service. FormSubmit emails each enquiry to this address.
  // It needs a one-time activation: submit once from the live site, then click the link it emails you.
  formEndpoint: "https://formsubmit.co/ajax/hussainmugal10@gmail.com",

  contact: {
    email: "hussainmugal10@gmail.com",
    phone: "0341 1044227",
    whatsapp: "https://wa.me/923411044227",
    socials: [
      ["GitHub", "https://github.com/Hussainmughal27"],
      ["Instagram", "https://www.instagram.com/husain.mugal27"],
      ["Facebook", "https://www.facebook.com/hussainmughal2712"],
      ["YouTube", "https://www.youtube.com/@Tech-spree"]
    ]
  },

  // width and height are the real image sizes, so screenshots are never cropped or stretched
  projects: [
    { slug: "spider-web", title: "Spider Web", image: "assets/projects/spider_web_png.png", width: 1490, height: 735,
      description: "A creative personal portfolio featuring a spider-inspired visual identity, interactive cursor effects, and an immersive dark interface.",
      live: "https://hussainmughal27.github.io/Spiderweb-portfolio/", source: "" },
    { slug: "horizon", title: "Horizon", image: "assets/projects/web_horizon.png", width: 1535, height: 863,
      description: "A cinematic web experience inspired by the event horizon, combining creative visuals and modern web design.",
      live: "https://hussainmughal27.github.io/horizon-web-studio/", source: "" },
    { slug: "ahmed-homeo", title: "Ahmed Homeo", image: "assets/projects/ahemedhomeo.png", width: 1202, height: 652,
      description: "A professional website for a homeopathic pharmacy, designed to present its business and services online.",
      live: "https://hussainmughal27.github.io/ahmed-pharmacy/", source: "https://github.com/Hussainmughal27/ahmed-pharmacy/" }
  ],

  services: [
    { label: "01", title: "Essential Websites", text: "Professional, responsive websites for businesses, portfolios, and personal brands." },
    { label: "02", title: "Professional Websites", text: "Interactive websites with smooth animations, refined transitions, and engaging experiences." },
    { label: "03", title: "Signature 3D Experiences", text: "Advanced websites featuring cinematic visuals, immersive environments, and custom interactions." },
    // description taken from your existing App.jsx
    { label: "Additional service", title: "Website Maintenance", text: "Continuous UI refinements, speed optimization, accessibility upgrades, and reliable technical care for existing websites." }
  ],

  // ---------- PRICES ----------
  // Every visitor sees US dollars (USD) first. A visitor from another country also gets ONE extra
  // button with their own currency (Italy: EUR, Canada: CAD, Pakistan: PKR ...). Visitors in the
  // USA, and anywhere not listed below, see USD only.
  //
  // 1) "price" and "bundle" are in USD. Change them here.
  // 2) A local price is worked out as: USD price x "rate", rounded to the nearest "step".
  // 3) Want an exact price for one country? Add it to that package under "prices" (see PKR and GBP).
  currencies: {
    PKR: { rate: 280,  step: 500 },
    GBP: { rate: 0.78, step: 5 },
    EUR: { rate: 0.92, step: 5 },
    CAD: { rate: 1.37, step: 5 },
    AUD: { rate: 1.52, step: 5 },
    NZD: { rate: 1.65, step: 5 },
    SGD: { rate: 1.34, step: 5 },
    AED: { rate: 3.67, step: 5 },
    SAR: { rate: 3.75, step: 5 },
    INR: { rate: 85,   step: 100 },
    JPY: { rate: 150,  step: 500 },
    CHF: { rate: 0.88, step: 5 }
  },

  // Which country gets which extra currency. Add or remove lines freely (two-letter country codes).
  countryCurrency: {
    PK: "PKR",
    GB: "GBP", IM: "GBP", JE: "GBP", GG: "GBP",
    CA: "CAD", AU: "AUD", NZ: "NZD", SG: "SGD", AE: "AED", SA: "SAR", IN: "INR", JP: "JPY", CH: "CHF",
    AT: "EUR", BE: "EUR", BG: "EUR", HR: "EUR", CY: "EUR", EE: "EUR", FI: "EUR", FR: "EUR", DE: "EUR", GR: "EUR",
    IE: "EUR", IT: "EUR", LV: "EUR", LT: "EUR", LU: "EUR", MT: "EUR", NL: "EUR", PT: "EUR", SK: "EUR", SI: "EUR", ES: "EUR"
  },

  // false: everyone starts on USD (visitors can switch). true: visitors start on their own currency.
  startWithLocalCurrency: false,

  // Add more lines to "features" when you have your real lists
  packages: [
    { id: "essential", name: "Essential", price: 89, bundle: 69,
      prices: { PKR: { price: 25000, bundle: 20000 }, GBP: { price: 69, bundle: 55 } },
      features: ["Professional standard websites."] },
    { id: "professional", name: "Professional", price: 199, bundle: 159,
      prices: { PKR: { price: 55000, bundle: 44000 }, GBP: { price: 149, bundle: 119 } },
      features: ["Interactive websites with medium-level animations."] },
    { id: "signature-3d", name: "Signature 3D", price: 449, bundle: 359,
      prices: { PKR: { price: 125000, bundle: 100000 }, GBP: { price: 339, bundle: 269 } },
      features: ["Advanced 3D and immersive website experiences."], featured: true }
  ],

  process: [
    { title: "Discovery", text: "Understanding your business, audience, and project goals." },
    { title: "Strategy & Design", text: "Planning the structure, experience, and visual direction." },
    { title: "Development", text: "Building, refining, and optimizing the website." },
    { title: "Launch", text: "Testing, final review, and deployment." }
  ],

  highlights: [
    { title: "Design That Makes an Impact", text: "Thoughtful visuals and carefully crafted interfaces." },
    { title: "Performance Without Compromise", text: "Responsive, optimized, and smooth digital experiences." },
    { title: "Experiences Built Around People", text: "Websites designed with usability and clarity in mind." }
  ]
};
