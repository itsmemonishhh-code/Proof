import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of Service — Proof" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-foreground">Terms of Service</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {new Date().getFullYear()}</p>
      <div className="prose prose-neutral mt-8 max-w-none space-y-6 text-sm leading-relaxed text-muted-foreground">
        <p>
          By using Proof, you agree to use the service to collect and display testimonials you have obtained
          consent for, and not to submit fraudulent or misleading testimonials.
        </p>
        <p>
          Subscriptions are billed in advance on a monthly or annual basis through Stripe. You may cancel at any
          time from Billing; access to paid features continues until the end of the current billing period.
        </p>
        <p>
          Embed widgets fetch live data from your workspace and may be placed on any website you control. You are
          responsible for the content you choose to approve and publish.
        </p>
        <p>We may update these terms from time to time; continued use of Proof constitutes acceptance of changes.</p>
      </div>
    </div>
  );
}
