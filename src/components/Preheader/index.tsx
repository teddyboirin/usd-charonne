'use client';
import { memo, useEffect, useMemo, useState, Fragment } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';

const FALLBACK = 'USD Charonne — Club de basket Paris 20e';
const EMAIL_RE = /([\w.+-]+@[\w-]+\.[\w.]+)/g;

// Les annonces du CMS contiennent des retours à la ligne : on les remet sur une seule ligne.
function normalize(text: string) {
  return text
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .join(' · ');
}

function withLinks(text: string) {
  return text.split(EMAIL_RE).map((part, i) =>
    i % 2 === 1 ? (
      <a
        key={i}
        href={`mailto:${part.toLowerCase()}`}
        className="text-white underline decoration-red/70 underline-offset-2 hover:decoration-red transition-colors"
      >
        {part}
      </a>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function Preheader({ data }) {
  const messages = useMemo<string[]>(() => {
    const list = (data ?? [])
      .map((item) => normalize(item?.attributes?.texte ?? ''))
      .filter(Boolean);
    return list.length ? list : [FALLBACK];
  }, [data]);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (messages.length < 2 || paused) return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % messages.length),
      5000,
    );
    return () => clearInterval(id);
  }, [messages.length, paused]);

  const current = messages[index % messages.length];

  return (
    <div
      className="fixed top-0 z-50 w-full h-[40px] bg-dark-2 text-white border-b border-white/10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-red/60 to-transparent" />
      <div className="w-[90%] max-w-container h-full mx-auto flex items-center gap-4">
        <span className="hidden md:inline-flex items-center gap-1 shrink-0 h-[24px] pl-[10px] pr-[12px] rounded-full border border-accent/25 bg-gradient-to-r from-accent/15 to-accent/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          <span className="relative flex w-[6px] h-[6px]">
            <span className="absolute inset-0 rounded-full bg-red opacity-75 animate-ping" />
            <span className="relative w-[6px] h-[6px] rounded-full bg-red shadow-[0_0_6px_rgba(225,6,0,0.8)]" />
          </span>
          <span className="font-display font-medium uppercase tracking-[0.14em] text-accent text-[10px] leading-none translate-y-[0.5px]">
            Pré-National
          </span>
        </span>

        <div
          className="relative flex-1 min-w-0 h-full overflow-hidden"
          aria-live="polite"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              title={current}
              className="absolute inset-0 flex items-center justify-center"
            >
              <span className="truncate text-12 md:text-13 text-gray-5">
                {withLinks(current)}
              </span>
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          {messages.length > 1 && (
            <div className="flex items-center gap-1" aria-hidden>
              {messages.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  tabIndex={-1}
                  onClick={() => setIndex(i)}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    i === index % messages.length
                      ? 'w-3 bg-red'
                      : 'w-1 bg-white/25 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>
          )}
          <span className="w-px h-3 bg-white/15" />
          <Link
            href="/nous-rejoindre"
            className="font-display uppercase tracking-wider text-11 text-white/70 hover:text-accent transition-colors"
          >
            Contact
          </Link>
          <a
            href="https://www.instagram.com/usd.charonne/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram USD Charonne"
            className="text-white/70 hover:text-accent transition-colors"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
export default memo(Preheader);
