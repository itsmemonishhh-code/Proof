import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy — Proof" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-foreground">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {new Date().getFullYear()}</p>
      <div className="prose prose-neutral mt-8 max-w-none space-y-6 text-sm leading-relaxed text-muted-foreground">
        <p>
          Proof (&quot;we&quot;, &quot;us&quot;) collects account information you provide (name, email) and the
          testimonial content submitted through your campaigns, including any photos or videos your customers
          choose to upload.
        </p>
        <p>
          Testimonial submitters explicitly consent to public use of their testimonial before it can be submitted.
          You control whether a testimonial is ever approved and made public.
        </p>
        <p>
          We use Supabase for authentication and storage, and Stripe for billing. We do not sell your data or your
          customers&apos; data to third parties.
        </p>
        <p>
          You may request deletion of your workspace and all associated data at any time from Settings, or by
          contacting us.
        </p>
      </div>
    </div>
  );
}
