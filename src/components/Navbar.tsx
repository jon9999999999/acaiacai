'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import './Navbar.css';

const destinations = [
  ['/menu', 'Menu'],
  ['/community', 'Community'],
  ['/about', 'About'],
  ['/locations', 'Locations'],
  ['/contact', 'Contact'],
] as const;

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);
  const toggleRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (menuRef.current?.open) return;
      const currentScrollY = window.scrollY;

      // Background change on scroll
      setScrolled(currentScrollY > 50);

      // Hide/Show logic (ignore iOS negative rubber-band bounce at top)
      if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        setVisible(false);
      } else {
        setVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const mobile = window.matchMedia('(max-width: 900px)');
    const close = () => { menu.open = false; };
    const closeOnResize = () => { if (!mobile.matches) close(); };
    const handleKey = (event: KeyboardEvent) => {
      if (!menu.open) return;
      if (event.key === 'Escape') {
        close();
        toggleRef.current?.focus();
      }
      if (event.key !== 'Tab') return;
      const last = menu.querySelector<HTMLElement>('.nav-link-contact');
      if (event.shiftKey && document.activeElement === toggleRef.current) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        toggleRef.current?.focus();
      }
    };
    mobile.addEventListener('change', closeOnResize);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('pageshow', close);
    window.addEventListener('popstate', close);
    return () => {
      mobile.removeEventListener('change', closeOnResize);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('pageshow', close);
      window.removeEventListener('popstate', close);
    };
  }, []);

  function links() {
    return destinations.map(([href, label]) => (
      <Link key={href} href={href} className={href === '/contact' ? 'nav-link nav-link-contact' : 'nav-link'}
        onClick={() => { if (menuRef.current) menuRef.current.open = false; }}>
        {label}
      </Link>
    ));
  }

  return (
    <nav aria-label="Main navigation" className={`navbar ${scrolled ? 'scrolled' : ''} ${!visible ? 'hidden' : ''}`}>
      <div className="container navbar-container">
        <div className="nav-logo">
          <Link href="/" className="nav-logo-link">
            <Image
              src="/logo-highres.png"
              alt="Açaí Club Logo"
              className="nav-logo-img"
              width={740}
              height={740}
              priority
            />
          </Link>
        </div>

        <div className="nav-links desktop-links">{links()}</div>
        <details ref={menuRef} className="mobile-navigation">
          <summary ref={toggleRef} className="mobile-menu-btn" aria-label="Main menu" aria-controls="primary-links">
            <span></span>
            <span></span>
            <span></span>
          </summary>
          <div id="primary-links" className="nav-links">{links()}</div>
        </details>
      </div>
    </nav>
  );
}
