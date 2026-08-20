"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function WallFilters({ campaigns }: { campaigns: { id: string; name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value !== "all") params.set(key, value);
    else params.delete(key);
    router.push(`${pathname}?${params.toString()}`);
  }

  if (campaigns.length <= 1) return null;

  return (
    <div className="mb-8 flex flex-wrap justify-center gap-3">
      <Select value={searchParams.get("campaignId") ?? "all"} onValueChange={(v) => updateParam("campaignId", v)}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Campaign" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All campaigns</SelectItem>
          {campaigns.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={searchParams.get("rating") ?? "all"} onValueChange={(v) => updateParam("rating", v)}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="Rating" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All ratings</SelectItem>
          {[5, 4, 3, 2, 1].map((r) => (
            <SelectItem key={r} value={String(r)}>
              {r} star{r === 1 ? "" : "s"}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
