'use client';
import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Logo from '../icons/logo';
import LogoImg from '../../assets/logo.png';

const navLinks = [
  { href: '/club', label: 'Le club' },
  { href: '/teams', label: 'Équipes' },
  { href: '/galerie', label: 'Galerie' },
  { href: '/nos-pratiques', label: 'Pratiques' },
  { href: '/formations', label: 'Formation' },
  { href: '/ecole-de-basket', label: 'École' },
  { href: '/boutique', label: 'Boutique' },
];

// Le PNG du logo (2048×2048) contient beaucoup de marge transparente :
// on n'affiche que la zone utile (x 243→1843, y 467→1508).
function HeaderLogo({ compact }: { compact: boolean }) {
  return (
    <span
      className={`relative block overflow-hidden transition-[width] duration-300 ease-out ${
        compact ? 'w-[78px] md:w-[92px]' : 'w-[88px] md:w-[124px]'
      }`}
      style={{ aspectRatio: '1600 / 1041' }}
    >
      <Image
        src={LogoImg}
        alt="USD Charonne"
        priority
        sizes="160px"
        className="absolute max-w-none"
        style={{ width: '128%', height: 'auto', left: '-15.19%', top: '-44.86%' }}
      />
    </span>
  );
}

function NavLink({
  href,
  label,
  pathname,
  solid,
}: {
  href: string;
  label: string;
  pathname: string;
  solid: boolean;
}) {
  const isActive =
    pathname === href || (href !== '/' && pathname.startsWith(href));

  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={`group relative whitespace-nowrap font-display font-medium text-13 xl:text-14 uppercase tracking-[0.1em] xl:tracking-[0.12em] transition-colors duration-200 py-1 ${
        isActive
          ? 'text-white'
          : solid
            ? 'text-white/70 hover:text-white'
            : 'text-white/90 hover:text-white'
      }`}
    >
      {label}
      <span
        className={`absolute -bottom-0.25 left-0 h-[2px] w-full origin-left rounded-full bg-red transition-transform duration-300 ease-out ${
          isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
        }`}
      />
    </Link>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isHome = pathname === '/';
  const solid = scrolled || !isHome;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const leftLinks = navLinks.slice(0, 4);
  const rightLinks = navLinks.slice(4);

  return (
    <>
      <header
        className={`fixed top-[40px] left-0 z-40 w-full transition-all duration-300 ${
          solid ? 'header-scrolled py-1.5' : 'py-2 md:py-3 header-transparent'
        }`}
      >
        <div className="w-[90%] max-w-container mx-auto">
          <nav className="hidden md:grid grid-cols-[1fr_auto_1fr] gap-4 xl:gap-8 items-center">
            <ul className="flex items-center justify-end gap-3 xl:gap-6">
              {leftLinks.map((link) => (
                <li key={link.href}>
                  <NavLink {...link} pathname={pathname} solid={solid} />
                </li>
              ))}
            </ul>

            <Link
              href="/"
              aria-label="Accueil USD Charonne"
              className="flex items-center justify-center transition-transform duration-300 hover:scale-105"
            >
              <HeaderLogo compact={solid} />
            </Link>

            <div className="flex items-center justify-start gap-3 xl:gap-6">
              <ul className="flex items-center gap-3 xl:gap-6">
                {rightLinks.map((link) => (
                  <li key={link.href}>
                    <NavLink {...link} pathname={pathname} solid={solid} />
                  </li>
                ))}
              </ul>
              <Link
                href="/nous-rejoindre"
                className="group/cta ml-auto xl:ml-2 inline-flex items-center gap-1 h-[40px] pl-[18px] pr-[6px] rounded-full bg-red text-white font-display font-medium text-13 uppercase tracking-[0.12em] whitespace-nowrap shadow-[0_6px_20px_-6px_rgba(225,6,0,0.7),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-300 hover:shadow-glow hover:-translate-y-px active:translate-y-0"
              >
                Rejoindre
                <span className="flex items-center justify-center w-[28px] h-[28px] rounded-full bg-white/15 transition-colors duration-300 group-hover/cta:bg-white group-hover/cta:text-red">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.75}
                    className="transition-transform duration-300 group-hover/cta:translate-x-[2px]"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </div>
          </nav>

          <div className="md:hidden flex items-center justify-between gap-3">
            <Link href="/" aria-label="Accueil USD Charonne">
              <HeaderLogo compact={solid} />
            </Link>
            <button
              type="button"
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={menuOpen}
              className="h-6 w-6 bg-red/90 box_menu rounded-md flex items-center flex-col justify-center gap-[3px] shrink-0"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span
                className={`h-[1.5px] w-4 bg-white rounded-full transition-all duration-300 ${
                  menuOpen ? 'rotate-45 translate-y-[4.5px]' : ''
                }`}
              />
              <span
                className={`h-[1.5px] w-4 bg-white rounded-full transition-all duration-300 ${
                  menuOpen ? 'opacity-0 scale-x-0' : ''
                }`}
              />
              <span
                className={`h-[1.5px] w-4 bg-white rounded-full transition-all duration-300 ${
                  menuOpen ? '-rotate-45 -translate-y-[4.5px]' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] bg-dark-1/98 backdrop-blur-lg md:hidden"
          >
            <button
              type="button"
              aria-label="Fermer le menu"
              className="absolute top-5 right-5 z-10 h-6 w-6 bg-red/90 box_menu rounded-md flex items-center justify-center text-white hover:bg-red transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <div className="flex flex-col h-full pt-24 px-6">
              <div className="flex justify-center mb-6">
                <Logo />
              </div>
              <nav className="flex-1 flex flex-col items-center justify-center gap-0">
                {navLinks.map((link, i) => {
                  const isActive =
                    pathname === link.href ||
                    (link.href !== '/' && pathname.startsWith(link.href));
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="w-full"
                    >
                      <Link
                        href={link.href}
                        className={`font-display text-xl uppercase tracking-widest py-3.5 block text-center transition-colors border-b border-white/5 ${
                          isActive ? 'text-red' : 'text-white hover:text-red'
                        }`}
                        onClick={() => setMenuOpen(false)}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="pb-10 flex flex-col gap-3 items-center"
              >
                <Link
                  href="/nous-rejoindre"
                  className="font-display text-16 uppercase tracking-wider bg-red text-white px-8 py-3 rounded-basic w-full text-center max-w-xs hover:bg-blue transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  Nous rejoindre
                </Link>
                <a
                  href="https://www.instagram.com/usd.charonne/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-13 text-gray-4 hover:text-white transition-colors"
                >
                  @usd.charonne
                </a>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
