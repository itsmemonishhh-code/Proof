import { NextResponse } from "next/server";
import { getApprovedTestimonialsForWidget } from "@/lib/queries/public";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(_request: Request, { params }: { params: Promise<{ widgetId: string }> }) {
  const { widgetId } = await params;
  const data = await getApprovedTestimonialsForWidget(widgetId);

  if (!data) {
    return NextResponse.json({ error: "Widget not found" }, { status: 404, headers: CORS_HEADERS });
  }

  return NextResponse.json(
    {
      type: data.widget.type,
      theme: data.config.theme,
      testimonials: data.testimonials.map((t) => ({
        id: t.id,
        customerName: t.customerName,
        customerCompany: t.customerCompany,
        customerRole: t.customerRole,
        content: t.content,
        rating: t.rating,
        photoUrl: t.photoUrl,
      })),
    },
    { headers: { ...CORS_HEADERS, "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } }
  );
}
