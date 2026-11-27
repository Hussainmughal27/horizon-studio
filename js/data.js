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

  // Add more lines to "features" when you have your real lists
  packages: [
    { id: "essential", name: "Essential", price: 25000, bundle: 20000, features: ["Professional standard websites."] },
    { id: "professional", name: "Professional", price: 55000, bundle: 44000, features: ["Interactive websites with medium-level animations."] },
    { id: "signature-3d", name: "Signature 3D", price: 125000, bundle: 100000, features: ["Advanced 3D and immersive website experiences."], featured: true }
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
