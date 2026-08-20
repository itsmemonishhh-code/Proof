import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const FAQS = [
  {
    q: "Is Proof really free to start?",
    a: "Yes. The Free plan includes up to 25 testimonials and 1 campaign with unlimited widgets and your public wall — no credit card required.",
  },
  {
    q: "Who owns the testimonials I collect?",
    a: "You do. Testimonials belong to your workspace and you can export, edit, or delete them at any time.",
  },
  {
    q: "Do you support video testimonials?",
    a: "Yes, on Pro and Business plans. Customers can record directly in their browser or upload a video file.",
  },
  {
    q: "How do embeds work on my website?",
    a: "Each widget gives you a small snippet — a div and a script tag. Paste it anywhere and it renders live, auto-updating testimonials with no extra dependencies.",
  },
  {
    q: "Can I control which testimonials become public?",
    a: "Every submission starts as pending. Nothing appears on your wall or in widgets until you approve it.",
  },
  {
    q: "What happens if I cancel my subscription?",
    a: "You keep your data. Your workspace reverts to the Free plan's limits at the end of your current billing period.",
  },
  {
    q: "Do you offer usage-based billing?",
    a: "No — Proof uses simple flat monthly or annual pricing per workspace, managed through Stripe.",
  },
  {
    q: "Is my customers' data secure?",
    a: "Yes. All data is stored in Postgres with row-level security, and file uploads are validated for type and size before they're accepted.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground">Frequently asked questions</h2>
        </div>
        <Accordion type="single" collapsible className="mt-10">
          {FAQS.map((faq) => (
            <AccordionItem key={faq.q} value={faq.q}>
              <AccordionTrigger>{faq.q}</AccordionTrigger>
              <AccordionContent>{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
