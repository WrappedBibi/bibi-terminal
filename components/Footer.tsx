import { Github, Globe } from "lucide-react";

// Footer with attribution and outbound links.
export default function Footer() {
  return (
    <footer className="mt-8 border-t border-line">
      <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-3 px-5 py-6 text-xs text-cream-dim sm:flex-row sm:items-center">
        <div className="font-mono">
          Bibi Desk Terminal · monitoring layer for the bibi-desk engine.
          Forecasts via the open-source Kronos model. Not financial advice.
        </div>
        <div className="flex items-center gap-5">
          <a
            href="https://wrappedbibi.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 transition-colors hover:text-gold"
          >
            <Globe size={14} />
            wrappedbibi.com
          </a>
          <a
            href="https://github.com/wrappedbibi/bibi-desk"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 transition-colors hover:text-gold"
          >
            <Github size={14} />
            github
          </a>
        </div>
      </div>
    </footer>
  );
}
