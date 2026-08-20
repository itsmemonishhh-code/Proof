"use client";

import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StarRating } from "@/components/shared/star-rating";
import { initials } from "@/lib/utils/format";

interface WallTestimonial {
  id: string;
  customerName: string;
  customerCompany: string | null;
  customerRole: string | null;
  content: string | null;
  rating: number | null;
  photoUrl: string | null;
  videoUrl: string | null;
}

export function TestimonialWallCard({ testimonial, index }: { testimonial: WallTestimonial; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.2, delay: Math.min(index, 8) * 0.03, ease: "easeOut" }}
      whileHover={{ y: -2 }}
      className="mb-4 break-inside-avoid rounded-xl border border-neutral-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
    >
      {testimonial.videoUrl ? (
        <div className="relative mb-4 aspect-video overflow-hidden rounded-lg bg-black">
          <video src={testimonial.videoUrl} className="h-full w-full object-cover" muted preload="metadata" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90">
              <Play className="h-5 w-5 fill-current text-foreground" />
            </div>
          </div>
        </div>
      ) : testimonial.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={testimonial.photoUrl} alt="" className="mb-4 w-full rounded-lg object-cover" />
      ) : null}

      {testimonial.rating && <StarRating rating={testimonial.rating} size={16} className="mb-3" />}

      {testimonial.content && (
        <p className="text-sm leading-relaxed text-foreground">&ldquo;{testimonial.content}&rdquo;</p>
      )}

      <div className="mt-4 flex items-center gap-3">
        <Avatar className="h-9 w-9">
          <AvatarImage src={testimonial.photoUrl ?? undefined} />
          <AvatarFallback>{initials(testimonial.customerName)}</AvatarFallback>
        </Avatar>
        <div>
          <p className="text-sm font-medium text-foreground">{testimonial.customerName}</p>
          {(testimonial.customerRole || testimonial.customerCompany) && (
            <p className="text-xs text-muted-foreground">
              {[testimonial.customerRole, testimonial.customerCompany].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
