import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

/** Decorative neighborhood illustration, never presented as live report data. */
export function HeroIllustration() {
  return (
    <div className="neighborhood-art relative flex min-w-0 flex-col">
      <svg viewBox="0 0 560 410" className="h-64 w-full md:h-auto md:flex-1" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a neighborhood with homes, trees, streets and location pins">
        <path d="M-30 285L590 60M120-30L300 440M-20 115L590 330" stroke="#FFFCF2" strokeWidth="46" />
        <path d="M-30 285L590 60M120-30L300 440M-20 115L590 330" stroke="#C5BCA8" strokeWidth="2" strokeDasharray="8 8" />
        <g fill="#DDD5C4" stroke="#C4BAA7" strokeWidth="2">
          <rect x="55" y="30" width="65" height="58" rx="8" transform="rotate(-20 55 30)" />
          <rect x="235" y="22" width="92" height="65" rx="8" transform="rotate(-20 235 22)" />
          <rect x="365" y="130" width="100" height="68" rx="8" transform="rotate(-20 365 130)" />
          <rect x="55" y="316" width="102" height="65" rx="8" transform="rotate(-20 55 316)" />
          <rect x="355" y="320" width="86" height="60" rx="8" transform="rotate(20 355 320)" />
        </g>
        <g stroke="#FFFCF2" strokeWidth="6"><path d="M73 36L88 76M255 30L270 70M288 18L303 58M387 137L401 176M421 126L435 165M80 322L94 360M116 309L130 347M378 334L365 369M413 346L400 380" /></g>
        <g fill="#96AD85"><circle cx="60" cy="185" r="24"/><circle cx="98" cy="199" r="18"/><circle cx="456" cy="240" r="28"/><circle cx="490" cy="261" r="20"/><circle cx="340" cy="228" r="17"/><circle cx="184" cy="338" r="18"/></g>
        <g fill="#658665"><circle cx="60" cy="179" r="15"/><circle cx="456" cy="233" r="18"/><circle cx="184" cy="333" r="11"/></g>
        <g transform="translate(260 133)"><circle cy="56" r="30" fill="#006446" opacity=".12"/><path d="M0 50S-26 22-26 5a26 26 0 1152 0C26 22 0 50 0 50Z" fill="#006446" stroke="#FFFFFF" strokeWidth="4"/><circle cy="4" r="9" fill="#FFFFFF"/></g>
        <g transform="translate(131 257)"><path d="M0 24S-17 7-17-4a17 17 0 1134 0C17 7 0 24 0 24Z" fill="#23694E" stroke="#FFFFFF" strokeWidth="3"/><circle cy="-4" r="5" fill="#FFFFFF"/></g>
        <g transform="translate(454 70)"><path d="M0 24S-17 7-17-4a17 17 0 1134 0C17 7 0 24 0 24Z" fill="#006446" stroke="#FFFFFF" strokeWidth="3"/><circle cy="-4" r="5" fill="#FFFFFF"/></g>
      </svg>
      <Link href="/map" className="frosted-panel map-caption absolute inset-x-3 bottom-3 flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-base font-semibold hover:underline sm:inset-x-5 sm:bottom-5 sm:px-5 sm:py-4 sm:text-lg">
        Explore the community map <ArrowUpRight className="size-5 shrink-0" aria-hidden="true" />
      </Link>
    </div>
  );
}
