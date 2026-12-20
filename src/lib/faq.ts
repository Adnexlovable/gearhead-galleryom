export type BuyerFaqItem = {
  question: string;
  answer: string;
};

export const BUYER_FAQ: BuyerFaqItem[] = [
  {
    question: "Do you deliver RC cars and parts in Oman and the GCC?",
    answer:
      "Yes. Gearhead RC Hub arranges delivery across Muscat and Oman, and can discuss GCC shipping on WhatsApp. Pickup at the Bausher shop is also available once stock and price are confirmed.",
  },
  {
    question: "Can I pick up or book RC service in Bausher, Muscat?",
    answer:
      "Yes. Visit Gearhead RC Hub at Budha sand dunes, near Al Maha Petrol Station, Bausher, Muscat, Oman. WhatsApp +968 9867 5132 before you come so we can confirm stock, pickup time, or a service slot.",
  },
  {
    question: "Do you stock genuine RC parts, LiPo batteries and upgrades?",
    answer:
      "Yes. The shop carries model-matched spare parts, LiPo batteries, chargers, tyres, gears, servos and upgrades for crawlers, drift cars and bashers. We confirm fit for your exact RC before you buy.",
  },
  {
    question: "How do I get WhatsApp support or place an order?",
    answer:
      "Message Gearhead RC Hub on WhatsApp at +968 9867 5132. We confirm price, stock, pickup and delivery there. This website does not take online card payments.",
  },
  {
    question: "Can you repair, tune or upgrade my RC car in Muscat?",
    answer:
      "Yes. The Bausher service bench handles repairs, tuning and custom upgrades. Send your model on WhatsApp and we will check parts and the next available service time.",
  },
  {
    question: "Can I try a crawler on the indoor track before I buy?",
    answer:
      "Yes. Ask on WhatsApp to visit the indoor track at Gearhead RC Hub in Bausher and test a scale crawler, or bring your own RC to drive.",
  },
];

export function faqStructuredData(path = "/store") {
  const url = path === "/" ? "https://www.gearheadrc.store/" : `https://www.gearheadrc.store${path}`;
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    mainEntity: BUYER_FAQ.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
