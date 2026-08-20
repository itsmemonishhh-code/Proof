import Link from "next/link";
import { Star, Twitter, Linkedin, Github } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-8 sm:flex-row sm:items-start">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Star className="h-3.5 w-3.5 fill-current" />
              </div>
              <span className="font-semibold text-foreground">Proof</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Collect, manage, and showcase customer testimonials.
            </p>
          </div>

          <div className="flex flex-wrap gap-8 text-sm">
            <div className="space-y-2">
              <p className="font-medium text-foreground">Product</p>
              <a href="#features" className="block text-muted-foreground hover:text-foreground">
                Features
              </a>
              <a href="#pricing" className="block text-muted-foreground hover:text-foreground">
                Pricing
              </a>
              <a href="#faq" className="block text-muted-foreground hover:text-foreground">
                FAQ
              </a>
            </div>
            <div className="space-y-2">
              <p className="font-medium text-foreground">Legal</p>
              <Link href="/privacy" className="block text-muted-foreground hover:text-foreground">
                Privacy
              </Link>
              <Link href="/terms" className="block text-muted-foreground hover:text-foreground">
                Terms
              </Link>
            </div>
          </div>

          <div className="flex gap-4">
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground" aria-label="Twitter">
              <Twitter className="h-5 w-5" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground" aria-label="LinkedIn">
              <Linkedin className="h-5 w-5" />
            </a>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground" aria-label="GitHub">
              <Github className="h-5 w-5" />
            </a>
          </div>
        </div>

        <p className="mt-10 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Proof. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
