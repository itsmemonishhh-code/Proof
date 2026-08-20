/**
 * Seeds a demo workspace with a campaign, testimonials in every status, an
 * insight report, and a widget — enough to click through every dashboard
 * screen without submitting testimonials by hand first.
 *
 * Requires real Supabase credentials (creates the demo login via the
 * Supabase Admin API so `demo@proof.app` / `ProofDemo123!` actually works).
 * Run with: npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import { createClient } from "@supabase/supabase-js";

const prisma = new PrismaClient();

const DEMO_EMAIL = "demo@proof.app";
const DEMO_PASSWORD = "ProofDemo123!";

async function getOrCreateDemoAuthUser(): Promise<string> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required to seed.");
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });

  const { data: created, error } = await admin.auth.admin.createUser({
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: { name: "Demo Owner" },
  });

  if (!error && created.user) return created.user.id;

  // Already exists — look it up.
  const { data: list, error: listError } = await admin.auth.admin.listUsers();
  if (listError) throw listError;
  const existing = list.users.find((u) => u.email === DEMO_EMAIL);
  if (!existing) throw new Error("Could not create or find demo auth user.");
  return existing.id;
}

const SAMPLE_TESTIMONIALS = [
  {
    customerName: "Maya Chen",
    customerCompany: "Loop Studio",
    customerRole: "Founder",
    rating: 5,
    content: "Proof took us from screenshotting DMs to a real testimonial pipeline in a single afternoon. The public wall alone paid for itself.",
    status: "approved",
  },
  {
    customerName: "Daniel Osei",
    customerCompany: "Northwind",
    customerRole: "Head of Growth",
    rating: 5,
    content: "The embeddable widget was live on our landing page in ten minutes. Conversion went up almost immediately.",
    status: "approved",
  },
  {
    customerName: "Priya Raman",
    customerCompany: "Priya Raman Coaching",
    customerRole: "Coach",
    rating: 5,
    content: "My clients love how quick the submission form is on mobile. I get twice as many testimonials as before.",
    status: "approved",
  },
  {
    customerName: "Jordan Lee",
    customerCompany: "Fenwick & Co",
    customerRole: "Operations Lead",
    rating: 4,
    content: "Solid tool, does exactly what it says. Would love more widget themes but overall very happy.",
    status: "approved",
  },
  {
    customerName: "Sam Rivera",
    customerCompany: "Brightline",
    customerRole: "CEO",
    rating: 5,
    content: "Support was fast and the AI insights genuinely surfaced phrases we now use in our own marketing copy.",
    status: "pending",
  },
  {
    customerName: "Alex Kim",
    customerCompany: null,
    customerRole: null,
    rating: 3,
    content: "Works well, though I wish there was a way to reorder testimonials on the wall manually.",
    status: "pending",
  },
  {
    customerName: "Taylor Brooks",
    customerCompany: "Brooks Consulting",
    customerRole: "Principal",
    rating: 2,
    content: "Had trouble uploading a video on an older browser — worked fine after switching to Chrome.",
    status: "rejected",
  },
];

async function main() {
  const userId = await getOrCreateDemoAuthUser();

  const user = await prisma.user.upsert({
    where: { id: userId },
    update: { email: DEMO_EMAIL, name: "Demo Owner" },
    create: { id: userId, email: DEMO_EMAIL, name: "Demo Owner" },
  });

  const workspace = await prisma.workspace.upsert({
    where: { slug: "demo" },
    update: {},
    create: {
      name: "Demo Workspace",
      slug: "demo",
      brandColor: "#4F46E5",
      members: { create: { userId: user.id, role: "owner" } },
      subscription: { create: { plan: "pro", status: "active" } },
    },
  });

  const campaign = await prisma.campaign.upsert({
    where: { slug: "customer-stories" },
    update: {},
    create: {
      workspaceId: workspace.id,
      name: "Customer Success Stories",
      slug: "customer-stories",
      description: "Tell us about your experience working with us.",
      brandColor: "#4F46E5",
      fieldsConfig: { rating: true, company: true, role: true, photo: true, video: true },
      thankYouTitle: "Thank you!",
      thankYouMsg: "We really appreciate you taking the time to share your experience.",
      shareOnTwitter: true,
      status: "active",
    },
  });

  for (const t of SAMPLE_TESTIMONIALS) {
    const existing = await prisma.testimonial.findFirst({
      where: { workspaceId: workspace.id, customerName: t.customerName },
    });
    if (existing) continue;
    await prisma.testimonial.create({
      data: {
        workspaceId: workspace.id,
        campaignId: campaign.id,
        customerName: t.customerName,
        customerCompany: t.customerCompany,
        customerRole: t.customerRole,
        rating: t.rating,
        content: t.content,
        consentGiven: true,
        status: t.status,
      },
    });
  }

  await prisma.widget.upsert({
    where: { id: "00000000-0000-0000-0000-000000000001" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000001",
      workspaceId: workspace.id,
      name: "Website grid",
      type: "grid",
      config: { campaignIds: "all", maxCount: 6, theme: "light" },
    },
  });

  console.log("Seeded demo workspace.");
  console.log(`Log in at /login with ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
