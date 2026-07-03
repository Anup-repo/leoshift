/**
 * City-specific content for the booking page.
 *
 * Each key matches the URL slug (lowercase).
 * Fields:
 *   name        – Display name
 *   state       – State name (used in keyword generation)
 *   tag         – Badge text shown in the hero & Why section
 *   desc        – Short area description shown under the hero title
 *
 *   seo.heading    – H2 in the SEO section
 *   seo.para1      – First paragraph (supports {name}, {state}, {desc0} placeholders)
 *   seo.para2      – Second paragraph
 *   seo.keywords   – Array of keyword pill strings
 *
 *   why.heading    – H2 in the Why Choose Us section
 *   why.cards      – Array of { icon, title, desc } — 3 cards recommended
 */

const cityContent = {
  odisha: {
    name: "Odisha",
    state: "Odisha",
    tag: "Odisha's Favourite",
    desc: "Bhubaneswar, Cuttack, Puri, Rourkela & beyond",

    seo: {
      heading: "Best Packers and Movers in Odisha",
      para1:
        "Looking for reliable and affordable packers and movers in Odisha? LeoShift has been the most trusted relocation partner across the state, serving Bhubaneswar, Cuttack, Puri, Rourkela and every major district. We handle both residential and commercial moves with full transit insurance.",
      para2:
        "From shifting a single bedroom apartment in Cuttack to relocating an entire corporate office in Bhubaneswar, our background-verified crews and GPS-tracked vehicles ensure a smooth, secure and on-time delivery — every single time.",
      keywords: [
        "Packers and Movers in Odisha",
        "Best Packers & Movers Odisha",
        "Affordable Movers Odisha",
        "Home Shifting Odisha",
        "Office Relocation Odisha",
        "Top Relocation Services Odisha",
      ],
    },

    why: {
      heading: "Why LeoShift in Odisha?",
      cards: [
        {
          icon: "🛡️",
          title: "100% Insured",
          desc: "Every move across Odisha comes with full transit insurance. Your belongings are fully covered.",
        },
        {
          icon: "💰",
          title: "Transparent Pricing",
          desc: "No hidden charges. We give you a detailed quote upfront and stick to it.",
        },
        {
          icon: "⚡",
          title: "Fast Response",
          desc: "Our Odisha team confirms bookings and assigns trained crews within minutes of your request.",
        },
      ],
    },
  },

  bhubaneswar: {
    name: "Bhubaneswar",
    state: "Odisha",
    tag: "Capital's Choice",
    desc: "Patia, Khandagiri, Rasulgarh, Saheed Nagar & beyond",

    seo: {
      heading: "Best Packers and Movers in Bhubaneswar",
      para1:
        "Searching for the most trusted packers and movers in Bhubaneswar? LeoShift is the capital city's premier relocation service, covering Patia, Khandagiri, Rasulgarh, Saheed Nagar, Infocity, and every corner of Bhubaneswar. We offer fully insured, stress-free moving experiences at competitive rates.",
      para2:
        "Whether you are moving to a new flat in Patia or shifting your office from Janpath to Infocity, our experienced team handles packing, loading, transport, and unloading — so you can focus on your new beginning.",
      keywords: [
        "Packers and Movers in Bhubaneswar",
        "Best Packers Movers Bhubaneswar",
        "Home Shifting Bhubaneswar",
        "Office Relocation Bhubaneswar",
        "Affordable Movers Bhubaneswar",
        "Flat Shifting Bhubaneswar",
      ],
    },

    why: {
      heading: "Why LeoShift in Bhubaneswar?",
      cards: [
        {
          icon: "🛡️",
          title: "100% Insured",
          desc: "Every Bhubaneswar move is covered by full transit insurance, giving you complete peace of mind.",
        },
        {
          icon: "💰",
          title: "Transparent Pricing",
          desc: "No surprise charges. What we quote for your Bhubaneswar move is exactly what you pay.",
        },
        {
          icon: "⚡",
          title: "City-Wide Coverage",
          desc: "From Patia to Khandagiri to Rasulgarh — our crew is always nearby and ready to move.",
        },
      ],
    },
  },

  kolkata: {
    name: "Kolkata",
    state: "West Bengal",
    tag: "Kolkata's Finest",
    desc: "Salt Lake, New Town, Alipore, Howrah & beyond",

    seo: {
      heading: "Best Packers and Movers in Kolkata",
      para1:
        "Looking for the best packers and movers in Kolkata? LeoShift serves Salt Lake, New Town, Alipore, Howrah, Rajarhat and all major localities across the city of joy. We combine professional packing, safe transport, and 100% insurance to deliver a hassle-free move every time.",
      para2:
        "Kolkata's traffic and narrow lanes demand experienced movers. Our local teams know every route, every lift restriction, and every building regulation across the city — so your move goes exactly as planned, without delays or damage.",
      keywords: [
        "Packers and Movers in Kolkata",
        "Best Packers Movers Kolkata",
        "Home Shifting Kolkata",
        "Office Relocation Kolkata",
        "Affordable Movers Kolkata",
        "Salt Lake Movers Kolkata",
        "New Town Shifting Kolkata",
      ],
    },

    why: {
      heading: "Why LeoShift in Kolkata?",
      cards: [
        {
          icon: "🛡️",
          title: "100% Insured",
          desc: "All Kolkata moves come with full transit insurance. Your valuables are completely protected.",
        },
        {
          icon: "🗺️",
          title: "Local Expertise",
          desc: "Our Kolkata crews know every lane, every building and every traffic pattern across the city.",
        },
        {
          icon: "⚡",
          title: "Fast Response",
          desc: "We confirm your Kolkata booking and assign a crew within minutes — any day, any time.",
        },
      ],
    },
  },

  // ─── ADD MORE CITIES BELOW ───────────────────────────────────────────────────
  //
  // cuttack: {
  //   name: 'Cuttack',
  //   state: 'Odisha',
  //   tag: "Silver City's Best",
  //   desc: 'Badambadi, Mangalabag, Chauliaganj & beyond',
  //   seo: { heading: '...', para1: '...', para2: '...', keywords: [] },
  //   why: { heading: '...', cards: [{ icon, title, desc }, ...] },
  // },
  //
  // ─────────────────────────────────────────────────────────────────────────────
};

/**
 * Returns content for a given city slug.
 * Falls back to auto-generated content for any unlisted city.
 */
export function getCityContent(slug) {
  const key = slug.toLowerCase();
  if (cityContent[key]) return cityContent[key];

  // Generic fallback for any city not listed above
  const name = key.charAt(0).toUpperCase() + key.slice(1);
  return {
    name,
    state: name,
    tag: "Top Choice",
    desc: "all major neighborhoods & beyond",
    seo: {
      heading: `Best Packers and Movers in ${name}`,
      para1: `Looking for the quickest and most affordable packers and movers in ${name}? LeoShift provides top-rated relocation services tailored for both residential and commercial needs. As leading shifting experts, we ensure a hassle-free, fully insured, and secure moving experience.`,
      para2: `Whether you are relocating locally within ${name} or planning an intercity move, choosing the best packer and mover is essential. Our background-verified staff and modern transport fleet guarantee your belongings are in safe hands from start to finish.`,
      keywords: [
        `Packers and Movers in ${name}`,
        `Best Packers & Movers ${name}`,
        `Affordable Movers ${name}`,
        `Home Shifting ${name}`,
        `Top Relocation Services ${name}`,
      ],
    },
    why: {
      heading: `Why LeoShift in ${name}?`,
      cards: [
        {
          icon: "🛡️",
          title: "100% Insured",
          desc: "Every move comes with full transit insurance. Complete peace of mind.",
        },
        {
          icon: "💰",
          title: "Transparent Pricing",
          desc: "No hidden fees or surprise charges. What we quote is what you pay.",
        },
        {
          icon: "⚡",
          title: "Fast Response",
          desc: "We confirm your booking and assign a crew within minutes of request.",
        },
      ],
    },
  };
}

export default cityContent;
