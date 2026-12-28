'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { CAL_BOOKING_URL } from '@/lib/links';

export default function Footer() {
  const t = useTranslations('contact.form');
  const locale = useLocale();
  const isEnglish = locale === 'en';

  return (
    <footer className="bg-background border-t border-white/5 py-12 md:py-20 relative z-10">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
          {/* Logo & Info */}
          <div className="col-span-1 md:col-span-2 space-y-6">
            <Image
              src="/abra-blanco.webp"
              alt="A:BRA Logo"
              width={100}
              height={32}
              className="h-8 w-auto opacity-100"
            />
            <p className="text-sm text-text-secondary max-w-xs font-light leading-relaxed">
              {isEnglish
                ? 'AI executes, judgment decides. A judgment and applied AI consultancy for Latin American companies.'
                : 'La IA ejecuta, el criterio decide. Consultora de criterio e IA aplicada para empresas de América Latina.'}
            </p>
            <Link
              href={`/${locale}/sobre-abra`}
              className="link-underline inline-flex items-center gap-2 text-sm text-aqua hover:text-white transition-colors"
            >
              {isEnglish ? 'A:BRA on one page' : 'A:BRA en una página'}
              <span aria-hidden="true">→</span>
            </Link>
            {!isEnglish && (
              <Link
                href="/es/capsulas"
                className="link-underline ml-6 inline-flex items-center gap-2 text-sm text-aqua hover:text-white transition-colors"
              >
                Cápsulas
                <span aria-hidden="true">→</span>
              </Link>
            )}
            <div className="flex gap-4 pt-4">
              <a
                href="https://www.linkedin.com/company/a-bra-latam/"
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline text-xs text-white/60 hover:text-primary transition-colors uppercase tracking-widest font-medium"
              >
                LinkedIn
              </a>
            </div>
          </div>

          {/* Locations */}
          <div>
            <h3 className="text-[10px] font-bold text-text-primary mb-6 tracking-[0.3em] uppercase">
              {isEnglish ? 'Based in' : 'Operamos desde'}
            </h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3 group">
                <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(0,122,255,0.5)]" />
                <p className="text-sm text-text-secondary font-light">Bogotá, Colombia</p>
              </div>
              <div className="flex items-center gap-3 group">
                <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(0,122,255,0.5)]" />
                <p className="text-sm text-text-secondary font-light">Buenos Aires, Argentina</p>
              </div>
            </div>
          </div>

          {/* Contact CTA */}
          <div>
            <h3 className="text-[10px] font-bold text-text-primary mb-6 tracking-[0.3em] uppercase">
              Newsletter
            </h3>
            <p className="text-xs text-white/60 font-light mb-4">
              {isEnglish ? 'Insights on judgment, AI and growth.' : 'Ideas sobre criterio, IA y growth.'}
            </p>
            <div className="flex border-b border-white/10 pb-2">
              <input
                type="email"
                placeholder={isEnglish ? 'you@email.com' : 'tu@email.com'}
                aria-label={isEnglish ? "Email" : "Correo electrónico"}
                className="bg-transparent border-none text-xs text-text-primary focus:outline-none w-full font-light"
              />
              <button type="button" aria-label={isEnglish ? "Subscribe" : "Suscribirme"} className="min-h-6 min-w-6 text-primary text-xs font-medium">→</button>
            </div>

            <a
              href={CAL_BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-primary mt-6 inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-[10px] font-medium uppercase tracking-widest text-background hover:bg-white/90"
            >
              {isEnglish ? 'Book a meeting' : 'Agendá una reunión'}
            </a>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[10px] text-white/60 font-light uppercase tracking-widest">
            © {new Date().getFullYear()} A:BRA Latam
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            {/* Insignia de verificación de TechBehemoths: el enlace tiene que ser follow para que verifiquen el perfil */}
            <a
              href="https://techbehemoths.com/company/abra-latam"
              target="_blank"
              rel="noopener"
              data-techbehemoths-verification
              className="inline-flex items-center opacity-80 hover:opacity-100 transition-opacity"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://cdn.techbehemoths.com/public/static/validation/tb-verified-logo.svg"
                alt="TechBehemoths Verification"
                width={110}
                height={32}
                loading="lazy"
                className="h-8 w-auto"
              />
            </a>
            <Link
              href={`/${locale}/privacy`}
              className="link-underline text-[10px] text-white/60 hover:text-primary transition-colors uppercase tracking-widest font-light"
            >
              {isEnglish ? 'Privacy Policy' : 'Política de Privacidad'}
            </Link>
            <Link
              href={`/${locale}/terms`}
              className="link-underline text-[10px] text-white/60 hover:text-primary transition-colors uppercase tracking-widest font-light"
            >
              {isEnglish ? 'Terms of Service' : 'Términos de Servicio'}
            </Link>
          </div>
        </div>
      </div>
    </footer>

  );
}

