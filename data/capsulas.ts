/**
 * Cápsulas: artículos armados alrededor de un problema de empresa, a partir de
 * un episodio del podcast MultiAsking (youtube.com/@MultiAsking-podcast).
 *
 * Reglas de contenido:
 * - El cuerpo sale solo de lo que se dice en el episodio. Sin citas, cifras ni
 *   clientes inventados. Un dato externo solo si está verificado y con fuente.
 * - No se nombran marcas ni clientes.
 * - El título es el problema como lo diría un gerente, no el título del video.
 * - Solo en español por ahora: viven en /es/capsulas.
 */

export type CapsulaArea = 'onboarding' | 'ventas' | 'operaciones' | 'datos' | 'ia';

export const CAPSULA_AREAS: Record<CapsulaArea, string> = {
  onboarding: 'Onboarding y conocimiento',
  ventas: 'Ventas',
  operaciones: 'Operaciones',
  datos: 'Datos y medición',
  ia: 'Adopción de IA',
};

export type CapsulaBlock =
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'steps'; items: Array<{ label: string; text: string }> }
  | { type: 'quote'; text: string; source?: string };

export interface CapsulaSection {
  heading: string;
  blocks: CapsulaBlock[];
}

export interface Capsula {
  slug: string;
  area: CapsulaArea;
  /** El problema, como lo diría un gerente. Es el H1 y el título SEO. */
  title: string;
  /** Meta descripción: 140 a 160 caracteres. */
  description: string;
  /** Tres líneas para quien no le da play al video. */
  summary: [string, string, string];
  episode: {
    label: string;
    title: string;
    youtubeId: string;
    /** Fecha de publicación del video (YYYY-MM-DD). */
    uploadDate: string;
    /** Duración en ISO 8601 (PT42M50S) y legible (42 min). */
    duration: string;
    durationLabel: string;
    hosts: string[];
  };
  /** Fecha de publicación de la cápsula en el sitio (YYYY-MM-DD). */
  datePublished: string;
  dateModified?: string;
  sections: CapsulaSection[];
  /** Pregunta para que el lector la responda sobre su propia empresa. */
  question: string;
  faq: Array<{ q: string; a: string }>;
  /** Fuentes externas citadas en el cuerpo. */
  sources?: Array<{ label: string; url: string }>;
  cta: { title: string; text: string };
}

export const CAPSULAS: Capsula[] = [
  {
    slug: 'que-se-lleva-tu-mejor-empleado-si-renuncia',
    area: 'onboarding',
    title: '¿Qué se lleva tu mejor empleado si renuncia mañana?',
    description:
      'Cuando todo pasa por una persona, su renuncia se lleva el criterio de la empresa. Cómo detectarlo y convertirlo en un proceso vivo en cuatro semanas.',
    summary: [
      'En muchas empresas hay una persona a la que todos le preguntan: resuelve los incendios y conoce las excepciones que no están escritas en ningún lado.',
      'Cuando se va, no se lleva solo sus tareas, se lleva el criterio. Se nota en errores, en decisiones que se frenan y en gente nueva que al mes sigue sin entender su trabajo.',
      'En este episodio, Gerardo Riarte y Mauricio Pardo proponen cómo sacar ese conocimiento de una sola cabeza y volverlo un proceso vivo en cuatro semanas.',
    ],
    episode: {
      label: 'MultiAsking EP05',
      title: 'Si tu mejor empleado renuncia mañana, ¿qué se lleva?',
      youtubeId: 'ViU96DJib08',
      uploadDate: '2026-11-23',
      duration: 'PT42M50S',
      durationLabel: '42 min',
      hosts: ['Gerardo Riarte', 'Mauricio Pardo'],
    },
    datePublished: '2026-12-15',
    sections: [
      {
        heading: 'El problema',
        blocks: [
          {
            type: 'p',
            text: 'Casi todas las empresas tienen a alguien así. Cuando aparece una duda, la respuesta es siempre la misma: "pregúntale a ella" o "pregúntale a él". Esa persona apaga los incendios, sabe qué cliente necesita un trato distinto y sabe cuándo un paso del proceso se puede saltar. En el episodio la llaman "el especialista en caos".',
          },
          {
            type: 'p',
            text: 'Mientras está, todo funciona. El problema aparece el día que renuncia. Ahí la empresa descubre que el proceso escrito era solo una parte. La otra parte eran sus excepciones, las señales que miraba y su forma de decidir.',
          },
          {
            type: 'p',
            text: 'Perder a esa persona tampoco es barato. Gallup estima que reemplazar a un empleado cuesta entre la mitad y el doble de su salario anual.',
          },
        ],
      },
      {
        heading: 'Lo explícito y lo tácito',
        blocks: [
          {
            type: 'p',
            text: 'El conocimiento explícito es el paso a paso: lo que se puede escribir en un procedimiento. El conocimiento tácito es lo que alguien sabe por experiencia y le cuesta poner en palabras. Por ejemplo, darse cuenta de que un cliente está por irse, o de que un prospecto sí va a comprar.',
          },
          {
            type: 'quote',
            text: 'Sabemos más de lo que podemos decir.',
            source: 'Michael Polanyi, La dimensión tácita',
          },
          {
            type: 'p',
            text: 'Lo tácito no siempre se puede documentar, pero sí se puede transferir. Pasa de una persona a otra trabajando al lado, en el uno a uno. Y es justo la parte que la IA no trae de fábrica: trabaja con lo que está escrito, no con lo que tu mejor gente sabe y nunca escribió.',
          },
        ],
      },
      {
        heading: 'Lo que suele salir mal',
        blocks: [
          {
            type: 'list',
            items: [
              'Todo pasa por una persona. Las decisiones esperan a que esa persona tenga tiempo y la empresa se frena.',
              'La empresa premia a quien resuelve y no a quien documenta. Apagar un incendio se ve; dejar escrito cómo evitarlo, no. Por eso los mismos errores vuelven.',
              'Los manuales se escriben para la auditoría. Quedan documentos largos que conocen quien los escribió y quien los firmó, y que nadie usa en el día a día.',
              'El onboarding lo delata. La persona nueva lleva un mes y todavía no sabe bien qué tiene que hacer ni cómo.',
              'Se le carga a la IA documentación suelta y desordenada. La IA no ordena el desorden: lo amplifica.',
              'Se entrevista sin observar. En la entrevista todos cuentan la versión ideal; el trabajo real es otro.',
            ],
          },
        ],
      },
      {
        heading: 'Cómo lo leemos con criterio',
        blocks: [
          {
            type: 'p',
            text: 'La pregunta útil no es si tu empresa tiene manuales. Casi todas los tienen. La pregunta es si son procesos vivos: si cualquier persona nueva puede entenderlos, sabe para qué sirve cada paso y los usa en su trabajo diario. Si alguien nuevo no lo entiende, el proceso no funciona.',
          },
          {
            type: 'p',
            text: 'Documentar no es escribir un manual técnico. Es contar los casos, con las decisiones y las excepciones, de forma que todos los entiendan. Muchas veces el resultado cabe en una sola infografía. El episodio propone hacerlo en cuatro semanas:',
          },
          {
            type: 'steps',
            items: [
              {
                label: 'Semana 1',
                text: 'Identificar, en cada proceso, a las personas a las que todos les preguntan y que apagan los incendios.',
              },
              {
                label: 'Semana 2',
                text: 'Entrevistarlas y acompañarlas en su trabajo real. Preguntar por qué deciden lo que deciden y qué señales miran, con foco en los casos difíciles.',
              },
              {
                label: 'Semana 3',
                text: 'Ordenar todo en reglas y rutas claras, y que la misma persona lo revise y lo corrija.',
              },
              {
                label: 'Semana 4',
                text: 'Probarlo con alguien de otra área: que resuelva casos reales usando solo lo documentado.',
              },
            ],
          },
          {
            type: 'p',
            text: 'Ese primer mes resuelve la parte explícita. La parte tácita necesita además a alguien que acompañe a la persona nueva durante semanas o meses. Con el proceso ya ordenado, la IA sí suma: un asistente que conoce cada procedimiento le quita carga operativa al equipo para que se concentre en los clientes y en los problemas. No se trata de reemplazar a nadie. Es lo que en A:BRA resumimos como la IA ejecuta, el criterio decide.',
          },
        ],
      },
    ],
    question: 'Si una persona de tu equipo renuncia mañana, ¿qué parte de tu empresa se va con ella?',
    faq: [
      {
        q: '¿Qué es el conocimiento tácito en una empresa?',
        a: 'Es lo que una persona sabe por experiencia y no está escrito: las excepciones del proceso, las señales que mira para decidir y cómo trata a cada cliente. Se transfiere sobre todo trabajando al lado de quien lo tiene.',
      },
      {
        q: '¿Cómo sé si mi empresa depende de una sola persona?',
        a: 'La señal más clara es que todos le consultan a la misma persona y las decisiones esperan por ella. Otra es que, cuando falta, aparecen errores o demoras, y que la gente nueva tarda meses en entender su rol.',
      },
      {
        q: '¿Qué es un proceso vivo?',
        a: 'Un proceso que cualquier persona nueva puede entender y ejecutar, que explica para qué sirve cada paso y que se usa en el trabajo diario, no solo cuando llega una auditoría.',
      },
      {
        q: '¿La IA puede reemplazar a esa persona?',
        a: 'No. La IA trabaja con lo que está escrito. Sirve para ordenar, consultar y aplicar lo documentado, pero el criterio se captura entrevistando y observando a quien lo tiene. El objetivo es quitarle carga operativa, no reemplazarla.',
      },
    ],
    sources: [
      {
        label: 'Gallup: This Fixable Problem Costs U.S. Businesses $1 Trillion (2019)',
        url: 'https://www.gallup.com/workplace/247391/fixable-problem-costs-businesses-trillion.aspx',
      },
    ],
    cta: {
      title: '¿Qué se lleva tu empresa si esa persona se va?',
      text: 'El Judgment Audit mapea en 5 días hábiles cómo decide un área: qué señales mira, qué reglas aplica y qué depende hoy de una sola cabeza. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
];

export function getCapsula(slug: string): Capsula | undefined {
  return CAPSULAS.find((c) => c.slug === slug);
}

export function youtubeThumbnail(id: string) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function youtubeWatchUrl(id: string) {
  return `https://www.youtube.com/watch?v=${id}`;
}
