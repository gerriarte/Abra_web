import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CAL_BOOKING_URL } from "@/lib/links";
import { generateSEOMetadata } from "@/lib/utils/seo";

// Página solo en español: /en/gerardo-riarte declara como canónica la versión /es.
export function generateMetadata(): Metadata {
  return generateSEOMetadata({
    title: "Gerardo Riarte, fundador de A:BRA Latam",
    description:
      "Gerardo Riarte es el fundador de A:BRA Latam y autor de \"La IA ejecuta, el criterio decide\". Ayuda a empresas de América Latina a decidir dónde usar IA y a construirla con el criterio de su mejor gente.",
    image: "/Gerardo%20Riarte.webp",
    type: "website",
    locale: "es",
    url: "/es/gerardo-riarte",
    availableLocales: ["es"],
  });
}

export default function GerardoRiarteLandingPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#0A2D4D_0%,_#020C17_38%,_#01080F_100%)] text-white">
      <div className="mx-auto w-full max-w-2xl px-5 pb-10 pt-8 sm:px-8 sm:pb-14 sm:pt-12">
        <section className="flex flex-col items-center text-center">
          <div className="mb-6 rounded-full border border-white/10 bg-white/5 p-1.5">
            <Image
              src="/Gerardo Riarte.webp"
              alt="Gerardo Riarte"
              width={176}
              height={176}
              priority
              className="h-36 w-36 rounded-full object-cover sm:h-44 sm:w-44"
            />
          </div>
          <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl">Gerardo Riarte</h1>
          <p className="mt-3 text-lg font-medium text-white/90 sm:text-xl">Criterio × IA aplicada</p>
          <p className="mt-3 max-w-xl text-sm text-white/70 sm:text-base">
            Ayudo a empresas a decidir dónde usar IA y a construirla con el criterio de su mejor gente.
          </p>
        </section>

        <section className="mt-8 text-center sm:mt-10">
          <p className="text-2xl font-semibold text-white sm:text-3xl">Contactos rápidos</p>
          <div className="mt-5 flex flex-col gap-2.5 text-base text-white/85">
            <a
              href={CAL_BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-primary rounded-full bg-white px-4 py-2.5 font-semibold text-[#020C17] hover:bg-white/90"
            >
              Agendar una reunión
            </a>
            <a
              href="https://www.linkedin.com/in/gerardoriarte/"
              target="_blank"
              rel="noopener noreferrer"
              className="cta-ghost rounded-full border border-white/20 bg-white/[0.03] px-4 py-2.5 font-medium text-white/90 hover:bg-white/[0.08]"
            >
              LinkedIn
            </a>
            <a
              href="mailto:business@abralatam.com"
              className="cta-ghost rounded-full border border-white/20 bg-white/[0.03] px-4 py-2.5 font-medium text-white/90 hover:bg-white/[0.08]"
            >
              business@abralatam.com
            </a>
            <a
              href="https://wa.me/573242110636"
              target="_blank"
              rel="noopener noreferrer"
              className="cta-ghost rounded-full border border-white/20 bg-white/[0.03] px-4 py-2.5 font-medium text-white/90 hover:bg-white/[0.08]"
            >
              WhatsApp Business (+573242110636)
            </a>
          </div>
        </section>

        <section className="py-10">
          <p className="text-base leading-relaxed text-white/80 sm:text-lg">
            Fundador de A:BRA Latam, consultora de criterio e IA aplicada con sede en Bogotá. Vengo del
            growth marketing (pauta, SEO, analítica y automatización) y hoy ayudo a empresas a ordenar cómo
            deciden antes de automatizar. Autor de &ldquo;La IA ejecuta, el criterio decide&rdquo;. Argentino
            convencido de que LATAM tiene el mejor mercado para escalar con tecnología.
          </p>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 py-8 sm:p-8">
          <h2 className="text-3xl font-semibold text-white sm:text-4xl">A:BRA Latam</h2>
          <p className="mt-3 text-base leading-relaxed text-white/80 sm:text-lg">
            Consultora de criterio e IA aplicada. Ordenamos cómo decide tu empresa y después construimos
            la IA que lo aplica.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            <li className="rounded-full border border-white/20 bg-white/[0.03] px-3.5 py-1.5 text-sm text-white/90">
              -&gt; Judgment Audit: diagnóstico de 5 días
            </li>
            <li className="rounded-full border border-white/20 bg-white/[0.03] px-3.5 py-1.5 text-sm text-white/90">
              -&gt; Herramientas con IA
            </li>
            <li className="rounded-full border border-white/20 bg-white/[0.03] px-3.5 py-1.5 text-sm text-white/90">
              -&gt; Growth, SEO y automatización
            </li>
          </ul>
          <Link
            href="/es"
            className="cta-primary mt-7 inline-block rounded-full bg-white px-6 py-3.5 text-base font-semibold text-[#020C17] hover:bg-white/90"
          >
            -&gt; Conocer A:BRA
          </Link>
        </section>
      </div>
      <footer className="pb-8 text-center text-xs text-white/40">© 2026 Gerardo Riarte</footer>
    </div>
  );
}
