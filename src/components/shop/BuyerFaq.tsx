import { SectionHead } from "@/components/shop/SectionHead";
import { BUYER_FAQ } from "@/lib/faq";

export function BuyerFaq({
  id = "faq",
  kicker = "Buyer questions",
}: {
  id?: string;
  kicker?: string;
}) {
  return (
    <section id={id} className="ghx-section ghx-faq" aria-labelledby={`${id}-title`}>
      <div className="ghx-wrap">
        <SectionHead
          kicker={kicker}
          title={
            <>
              Buying RC in <em>Muscat.</em>
            </>
          }
          text="Delivery in Oman and the GCC, Bausher pickup and service, genuine parts, and WhatsApp support from Gearhead RC Hub."
        />
        <div className="ghx-faq-list">
          {BUYER_FAQ.map((item) => (
            <details key={item.question} className="ghx-faq-item">
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
