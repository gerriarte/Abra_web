/**
 * Cápsulas: artículos armados alrededor de un problema de empresa. La mayoría
 * parte de un episodio del podcast MultiAsking (youtube.com/@MultiAsking-podcast);
 * otras son marcos propios de A:BRA y no tienen video (sin `episode`).
 *
 * Reglas de contenido:
 * - Si hay episodio, el cuerpo sale solo de lo que se dice en él. Sin citas,
 *   cifras ni clientes inventados. Un dato externo solo si está verificado y
 *   con fuente.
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
  | { type: 'quote'; text: string; source?: string }
  | { type: 'figura'; figura: CapsulaFigura; caption: string };

/**
 * Figuras: diagramas en el medio del texto para mostrar procesos, flujos y
 * caminos esperados. Se dibujan solas en el build (lib/capsulas/figuras.tsx)
 * con la gramática de abra-diagramas: la forma dice qué es cada cosa (óvalo =
 * inicio o final, rombo = decisión, caja = acción, caja punteada = causa) y el
 * color tiene un solo significado (aqua = camino esperado, cálido = camino que
 * sale mal). Dos formatos: ancho para pantalla grande y alto para el celular,
 * en /figuras/capsulas/<slug>--<id>-<ancho|alto>.png.
 *
 * Tipos:
 * - decision: un pedido entra, pasa por preguntas (rombos) y lo que pasa todas
 *   llega a `final`. Cada pregunta tiene una salida al costado: `sale` dice si
 *   se sale con SÍ o con NO, y `salida` qué pasa. `foco` marca la pregunta que
 *   más importa (una sola).
 * - caminos: un punto de partida, una causa opcional y dos caminos lado a lado
 *   (uno que sale mal y uno esperado), cada uno con 1 a 3 acciones y su final.
 *   `titulo` del camino va como rótulo corto en la flecha.
 *
 * Lectura en 3 segundos: 2 a 5 palabras por nodo, sin rótulos de relleno.
 * Los textos salen solo de la cápsula, sin cifras ni clientes nuevos. `id` es
 * único dentro de la cápsula y forma parte del nombre del archivo. `remate` es
 * la idea en una línea que va al pie de la figura.
 */
export type CapsulaFigura =
  | {
      tipo: 'decision';
      id: string;
      /** Rótulo corto en mayúsculas de la cabecera, como "TRES PREGUNTAS". */
      etiqueta: string;
      titulo: string;
      entrada: string;
      pasos: Array<{ pregunta: string; sale: 'si' | 'no'; salida: string; foco?: boolean }>;
      final: string;
      remate?: string;
    }
  | {
      tipo: 'caminos';
      id: string;
      etiqueta: string;
      titulo: string;
      inicio: string;
      causa?: string;
      caminos: [FiguraCamino, FiguraCamino];
      remate?: string;
    };

export interface FiguraCamino {
  /** Rótulo corto en la flecha, 2 o 3 palabras. */
  titulo: string;
  /** mal: el camino que suele pasar y no resuelve. bien: el camino esperado. */
  tono: 'mal' | 'bien';
  pasos: string[];
  resultado: string;
}

/** Un nodo del dibujo de portada: etiqueta corta en mayúsculas y texto breve. */
export interface CoverNode {
  /** 1 a 3 palabras, se muestra en mayúsculas. */
  eyebrow: string;
  /** 1 a 4 palabras, hasta unos 22 caracteres para que la etiqueta entre. */
  label: string;
}

/**
 * Portada de las cápsulas sin video. Se dibuja sola (1200×630) en
 * /portadas/capsulas/<slug>.png con el título, el área y una ilustración del
 * tema en estilo psicodélico (lib/capsulas/escenas.tsx).
 *
 * Cada cápsula usa una escena que ninguna otra cápsula use (el build falla si
 * se repite), para que cada portada se vea distinta y cuente su tema de un
 * vistazo. Elegí la metáfora que mejor represente el problema de la cápsula:
 * - prisma: un mismo caso entra como un haz y sale partido en dos decisiones (entra, a, b).
 * - puerta: alguien nuevo entra por una puerta y del otro lado alguien espera (entra, falta, espera).
 * - embudo: entra mucho, sale poco y algo se escapa por una grieta (entra, sale, fuga).
 * - reloj: reloj de arena, lo que llega pierde valor mientras espera (llega, espera, pierde).
 * - balanza: dos opciones en los platos, dónde poner plata o esfuerzo (a, b, decide).
 * - iceberg: lo que se ve es poco y lo que no queda a la vista es enorme (seVe, noSeVe).
 * - camino: un camino que va de lo que quedó atrás a un sol que sale en el horizonte,
 *   con un mojón a mitad de camino (atras, mojon, horizonte). Sirve para un cambio de año o de etapa.
 * Si ninguna representa el tema con claridad, sumá una escena nueva: su
 * variante acá, su texto en `capsulaCoverAlt` y su dibujo en escenas.tsx.
 * Los textos salen solo de la cápsula (sin cifras ni clientes que no estén en
 * el texto). `nota` es una línea corta bajo el título (frase de la cápsula,
 * sin punto final).
 */
export type CapsulaCover =
  | { escena: 'prisma'; entra: CoverNode; a: CoverNode; b: CoverNode; nota?: string }
  | { escena: 'puerta'; entra: CoverNode; falta: CoverNode; espera: CoverNode; nota?: string }
  | { escena: 'embudo'; entra: CoverNode; sale: CoverNode; fuga: CoverNode; nota?: string }
  | { escena: 'reloj'; llega: CoverNode; espera: CoverNode; pierde: CoverNode; nota?: string }
  | { escena: 'balanza'; a: CoverNode; b: CoverNode; decide: CoverNode; nota?: string }
  | { escena: 'iceberg'; seVe: CoverNode; noSeVe: CoverNode; nota?: string }
  | { escena: 'camino'; atras: CoverNode; mojon: CoverNode; horizonte: CoverNode; nota?: string };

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
  /** Episodio de MultiAsking. Opcional: las cápsulas sin video no lo llevan. */
  episode?: {
    label: string;
    title: string;
    youtubeId: string;
    /** Fecha de publicación del video (YYYY-MM-DD). */
    uploadDate: string;
    /** Duración en ISO 8601 (PT42M50S) y legible (42 min). */
    duration: string;
    durationLabel: string;
    hosts: string[];
    /** Invitados que el episodio nombra en su título o descripción. */
    guests?: string[];
  };
  /** Esquema de la portada. Toda cápsula sin video debería tenerlo. */
  cover?: CapsulaCover;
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
    slug: 'mi-empresa-necesita-un-chatbot-o-responder-mas-rapido',
    area: 'ia',
    title: '¿Mi empresa necesita un chatbot o necesita responder más rápido?',
    description:
      'Antes de pagar un chatbot, revisa por qué tu empresa responde lento. Muchas veces se arregla con una regla o un proceso. Tres preguntas para decidir.',
    summary: [
      'Llega la queja de siempre: los clientes esperan demasiado una respuesta. Y la primera solución que aparece es "pongamos un chatbot".',
      'Muchas veces la demora no viene de que falte IA. Viene de que nadie es dueño del canal, de que las respuestas no están escritas o de que todo espera una aprobación.',
      'Esta cápsula te da tres preguntas para saber si tu problema merece IA antes de pagar un desarrollo, y qué pedirle a quien te lo propone.',
    ],
    cover: {
      escena: 'embudo',
      entra: { eyebrow: 'El pedido', label: 'Queremos un chatbot' },
      sale: { eyebrow: 'Pasa el filtro', label: 'Lo que pide IA' },
      fuga: { eyebrow: 'Se resuelve', label: 'Con una regla' },
      nota: 'Primero mira por qué se tarda la respuesta',
    },
    datePublished: '2026-12-30',
    sections: [
      {
        heading: 'El problema',
        blocks: [
          {
            type: 'p',
            text: 'Un cliente escribe por WhatsApp un viernes en la tarde. Pregunta un precio, si hay stock o cómo va su pedido. La respuesta llega el lunes, o no llega. El dueño se entera por una queja, o porque el cliente terminó comprándole a otro.',
          },
          {
            type: 'p',
            text: 'La reacción es entendible: "necesitamos un chatbot". Alguien pide una cotización, el proveedor muestra una demo que contesta en segundos y el proyecto arranca. Casi nadie pregunta antes por qué se tardaba la respuesta.',
          },
          {
            type: 'p',
            text: 'Cuando se revisa, la causa pocas veces es que faltaba alguien que escribiera rápido. Nadie tenía asignado el canal. Las preguntas que más llegan no tenían una respuesta escrita en ningún lado. El precio dependía de que el gerente aprobara un descuento. El estado del pedido estaba en un sistema que el vendedor no podía ver.',
          },
          {
            type: 'p',
            text: 'Si le pones un chatbot encima a eso, el chatbot hereda los mismos huecos. Contesta rápido, pero contesta "un asesor te va a escribir" y el asesor sigue sin aparecer. O peor: inventa una respuesta porque nadie le dio la correcta. Pagaste un desarrollo y el cliente sigue esperando.',
          },
          {
            type: 'figura',
            figura: {
              tipo: 'caminos',
              id: 'dos-caminos',
              etiqueta: 'Dos caminos',
              titulo: 'El mismo hueco, dos arreglos',
              inicio: 'Un cliente escribe el viernes',
              causa: 'Nadie tiene asignado el canal',
              caminos: [
                {
                  titulo: 'Chatbot encima',
                  tono: 'mal',
                  pasos: ['El chatbot contesta', '"Un asesor te escribe"'],
                  resultado: 'Sigue esperando',
                },
                {
                  titulo: 'Primero el proceso',
                  tono: 'bien',
                  pasos: ['Se asigna un responsable', 'Responde con lo escrito'],
                  resultado: 'Tiene su respuesta',
                },
              ],
              remate: 'Arreglar el proceso cuesta menos que taparlo.',
            },
            caption: 'Si la demora viene de un hueco en el proceso, el chatbot lo hereda. Arreglar el proceso primero cuesta menos y muchas veces alcanza.',
          },
        ],
      },
      {
        heading: 'Lo que suele salir mal',
        blocks: [
          {
            type: 'list',
            items: [
              'Se pide "IA" antes de describir el problema. El pedido es la herramienta, no lo que tiene que cambiar.',
              'Nadie midió cuánto se tarda hoy en responder ni dónde se traba. Sin ese punto de partida, no hay forma de saber si el chatbot mejoró algo.',
              'Las buenas respuestas viven en la cabeza de dos o tres personas. El chatbot no las puede leer.',
              'Las preguntas que más llegan necesitan un dato de otro sistema, como el inventario o los pedidos, y nadie conectó ese sistema.',
              'La demo se hace con preguntas fáciles. Las difíciles, como reclamos, excepciones o negociaciones, son las que más tiempo le quitan al equipo.',
              'Se acuerda qué se va a construir, pero no qué tiene que pasar para decir que funcionó.',
            ],
          },
        ],
      },
      {
        heading: 'Cómo lo leemos con criterio',
        blocks: [
          {
            type: 'p',
            text: 'Cuando alguien en tu empresa pide IA, en realidad está proponiendo una apuesta: "si tuviéramos esto, pasaría tal cosa". Antes de construir, hay que ver si la apuesta se sostiene. Para un dueño, eso se resume en tres preguntas que puedes hacerle a tu equipo o a tu proveedor antes de aprobar el gasto:',
          },
          {
            type: 'steps',
            items: [
              {
                label: '1. ¿Qué tiene que cambiar y cómo lo vamos a ver?',
                text: 'Pide que el problema se escriba sin nombrar la herramienta. No "queremos un chatbot", sino "los clientes esperan hasta el día siguiente para saber si hay stock". Y que diga cómo se mide hoy: cuánto tarda la primera respuesta y cuántas consultas quedan sin contestar. Si nadie puede escribir eso, todavía no hay proyecto.',
              },
              {
                label: '2. ¿Se arregla con una regla o un proceso?',
                text: 'Prueba primero lo barato. Asigna un responsable por turno, escribe las respuestas a las preguntas que más se repiten y define qué descuento puede dar el vendedor sin preguntar. Si con eso la demora baja, te ahorraste un desarrollo. Si no baja, ya sabes que el problema está en otro lado.',
              },
              {
                label: '3. ¿La IA tiene con qué responder?',
                text: 'La IA ayuda cuando llegan muchas consultas, se parecen entre sí y la respuesta correcta existe en algún lado: un catálogo, una política escrita, el sistema de pedidos. Si la respuesta depende de que alguien decida caso por caso y ese criterio no está escrito, el chatbot va a adivinar.',
              },
            ],
          },
          {
            type: 'figura',
            figura: {
              tipo: 'decision',
              id: 'tres-preguntas',
              etiqueta: 'Tres preguntas',
              titulo: 'Antes de aprobar el gasto',
              entrada: 'Queremos un chatbot',
              pasos: [
                { pregunta: '¿Se puede medir hoy?', sale: 'no', salida: 'Todavía no hay proyecto' },
                { pregunta: '¿Alcanza una regla?', sale: 'si', salida: 'Se resuelve sin IA', foco: true },
                { pregunta: '¿Hay con qué responder?', sale: 'no', salida: 'La IA adivinaría' },
              ],
              final: 'Construir con IA',
              remate: 'La IA ejecuta, el criterio decide.',
            },
            caption: 'Cada pregunta puede frenar el pedido o resolverlo sin IA. Lo que pasa las tres llega a construirse con lo que el proveedor necesita para hacerlo bien.',
          },
          {
            type: 'p',
            text: 'Si el pedido pasa las tres preguntas, ahí sí tiene sentido construir. Y llegas con lo que cualquier proveedor necesita para hacerlo bien: el problema escrito, cómo se mide hoy y las respuestas que el asistente tiene que dar. Ese punto de partida también es lo que vas a necesitar después, cuando te entreguen el asistente y tengas que decidir si funciona bien. Sin él, esa pregunta no tiene respuesta. En A:BRA lo decimos así: la IA ejecuta, el criterio decide.',
          },
        ],
      },
    ],
    question: 'La última vez que alguien en tu empresa pidió "meterle IA" a algo, ¿pudo decir qué iba a cambiar y cómo se veía eso antes de empezar?',
    faq: [
      {
        q: '¿Cuándo sí conviene un chatbot?',
        a: 'Cuando llegan muchas consultas parecidas, las respuestas están escritas o salen de un sistema y el cliente necesita respuesta fuera del horario del equipo. Funciona mejor si además sabe cuándo pasarle la conversación a una persona.',
      },
      {
        q: '¿Qué le pido a un proveedor antes de aprobar un desarrollo con IA?',
        a: 'Que describa el problema sin nombrar la herramienta, que diga cómo se mide hoy y qué tiene que mejorar para darlo por bueno, y qué información de tu empresa necesita para responder bien. Si solo trae una demo, falta lo más importante.',
      },
      {
        q: '¿Y si mi equipo responde bien pero no da abasto?',
        a: 'Ahí la IA puede ayudar: contesta las preguntas repetidas y le deja a la gente las difíciles. Igual conviene escribir antes esas respuestas y decidir qué casos tienen que pasar siempre a una persona.',
      },
      {
        q: '¿Un chatbot puede reemplazar al equipo de atención?',
        a: 'Puede encargarse de lo repetido. Los reclamos, las excepciones y las negociaciones siguen necesitando a alguien con criterio. Un buen diseño define desde el principio qué casos pasan a una persona y en qué momento.',
      },
    ],
    cta: {
      title: '¿Sabes qué problemas de tu empresa merecen IA y cuáles no?',
      text: 'El Judgment Audit revisa en 5 días hábiles cómo decide un área: qué mira cada persona, qué reglas faltan escribir y dónde la IA ayudaría de verdad. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
  {
    slug: 'cuando-doy-por-perdida-una-oportunidad',
    area: 'ventas',
    title: '¿Cuándo doy por perdida una oportunidad?',
    description:
      'Un CRM lleno de oportunidades que nadie cierra infla el pronóstico y esconde por qué pierdes ventas. Cómo definir cuándo una oportunidad está perdida.',
    summary: [
      'En casi todos los CRM hay oportunidades que llevan meses en "negociación". El cliente no contesta, pero nadie la marca como perdida.',
      'Cada vendedor decide a su manera cuándo cerrarla, y casi siempre escribe "precio" u "otro" como motivo. El pronóstico se ve lleno y no sirve para planear.',
      'Esta cápsula muestra cómo poner una regla clara para dar por perdida una oportunidad y cómo registrarla para aprender de cada venta que no se hizo.',
    ],
    cover: {
      escena: 'balanza',
      a: { eyebrow: 'Seguir', label: 'Insistir otro mes' },
      b: { eyebrow: 'Cerrar', label: 'Darla por perdida' },
      decide: { eyebrow: 'Decide', label: 'Una regla escrita' },
      nota: 'Una oportunidad muerta también ocupa lugar',
    },
    datePublished: '2026-12-30',
    sections: [
      {
        heading: 'El problema',
        blocks: [
          {
            type: 'p',
            text: 'Abre tu CRM y busca las oportunidades que llevan más de tres meses en la misma etapa. En la mayoría de las empresas aparece una lista larga: cotizaciones enviadas que nadie respondió, reuniones que se iban a reagendar, clientes que dijeron "lo vemos el próximo trimestre" hace dos trimestres.',
          },
          {
            type: 'p',
            text: 'Ninguna está cerrada. Siguen sumando en el pronóstico de ventas como si fueran a entrar. El gerente comercial presenta un embudo lleno, el dueño planea compras y contrataciones con ese número, y a fin de mes la plata no llega.',
          },
          {
            type: 'p',
            text: 'Nadie las cierra por razones entendibles. Al vendedor le cuesta admitir que perdió una venta. A veces su meta mide cuánto tiene en el embudo y no cuánto vende. Y como no hay una regla, cada uno decide cuándo rendirse: uno cierra a las dos semanas sin respuesta, otro espera seis meses por si acaso.',
          },
          {
            type: 'p',
            text: 'Cuando por fin la cierra, en el motivo pone "precio" o "otro". Ese dato no sirve para nada. No dice si perdiste contra un competidor, si el cliente no tenía presupuesto, si llegaste tarde o si nunca fue un cliente para tu empresa. Pierdes la venta y también lo que podías aprender de ella.',
          },
        ],
      },
      {
        heading: 'Lo que suele salir mal',
        blocks: [
          {
            type: 'list',
            items: [
              'No hay una definición de "perdida". Cada vendedor la cierra cuando le parece.',
              'Las etapas del CRM no tienen un tiempo máximo. Una oportunidad puede quedarse quieta un año sin que nadie lo note.',
              'Los motivos de pérdida son texto libre, o una lista donde "otro" es la opción más elegida.',
              'Se confunde una oportunidad en pausa con una perdida. El cliente que dijo "en marzo" queda igual que el que dejó de contestar.',
              'Las oportunidades perdidas no se revisan nunca. Se cierran y se olvidan.',
              'Al vendedor se le reprocha cada venta perdida, así que aprende a no cerrarlas.',
            ],
          },
        ],
      },
      {
        heading: 'Cómo lo leemos con criterio',
        blocks: [
          {
            type: 'p',
            text: 'Para nosotros, dar por perdida una oportunidad no es un fracaso del vendedor. Es una decisión que la empresa tiene que tomar igual cada vez, con las mismas señales, y dejar registrada. Lo armamos en cinco pasos:',
          },
          {
            type: 'steps',
            items: [
              {
                label: '1. Escribe qué cuenta como perdida',
                text: 'Junta a tus vendedores y acuerden las señales concretas. Por ejemplo: el cliente compró a otro, dijo que no de forma clara, no tiene presupuesto este año o no respondió a varios contactos seguidos en un plazo que ustedes definan. Si pasa una de esas cosas, la oportunidad se cierra.',
              },
              {
                label: '2. Ponle un tiempo máximo a cada etapa',
                text: 'Define cuánto puede quedarse una oportunidad en cada etapa antes de revisarla. Cuando se pasa del plazo, el vendedor tiene que moverla: avanza, se pone en pausa con fecha o se da por perdida. No puede quedar donde está.',
              },
              {
                label: '3. Separa "en pausa" de "perdida"',
                text: 'Si el cliente pidió retomar más adelante, la oportunidad va a pausa con una fecha y una persona responsable de volver a llamar. Así no infla el pronóstico de este mes y tampoco se olvida.',
              },
              {
                label: '4. Usa una lista corta de motivos',
                text: 'Entre cinco y siete motivos que tu equipo entienda igual, sin "otro". Por ejemplo: perdimos contra un competidor, no tenía presupuesto, llegamos tarde, no era el cliente para nosotros, el cliente dejó de responder. Si un motivo nuevo aparece seguido, se suma a la lista.',
              },
              {
                label: '5. Revisa las perdidas una vez al mes',
                text: 'En la reunión comercial, mira las oportunidades cerradas como perdidas y sus motivos. Si la mayoría se pierde por llegar tarde, el problema está en la respuesta. Si se pierden por "no era el cliente", el problema está en a quién le estás vendiendo.',
              },
            ],
          },
          {
            type: 'p',
            text: 'Con esta regla, el pronóstico muestra lo que de verdad puede entrar y las ventas perdidas te dicen qué corregir. También prepara el terreno para la IA: un asistente puede avisarte qué oportunidades se pasaron del plazo o proponer el motivo según la conversación con el cliente, pero solo si la empresa escribió antes qué cuenta como perdida y por qué. Sin esa regla, la IA no tiene con qué decidir. En A:BRA lo decimos así: la IA ejecuta, el criterio decide.',
          },
        ],
      },
    ],
    question: 'Si hoy filtras tu CRM por las oportunidades que no se movieron en tres meses, ¿cuántas siguen contando en tu pronóstico de ventas?',
    faq: [
      {
        q: '¿Cuánto tiempo hay que esperar para dar por perdida una oportunidad?',
        a: 'Depende de cuánto dura tu venta normal. Una venta que se cierra en dos semanas no puede esperar lo mismo que una que tarda seis meses. Lo importante es que el plazo esté escrito y sea igual para todo el equipo.',
      },
      {
        q: '¿Qué motivos de pérdida debería tener el CRM?',
        a: 'Una lista corta y cerrada, de cinco a siete opciones, que todos entiendan igual. Evita "otro" y "precio" a secas: pide que se diga si se perdió contra un competidor, por presupuesto, por tiempo o porque no era un buen cliente para tu empresa.',
      },
      {
        q: '¿Una oportunidad perdida se puede volver a abrir?',
        a: 'Sí. Si el cliente vuelve, se abre una oportunidad nueva o se reactiva la anterior con fecha. Lo que no conviene es dejarla abierta por si acaso, porque infla el pronóstico.',
      },
      {
        q: '¿Cómo ayuda la IA a mantener el CRM al día?',
        a: 'Puede avisar qué oportunidades se pasaron del plazo, resumir la última conversación con el cliente y sugerir un motivo de pérdida. Para eso la empresa tiene que haber definido antes las reglas y los motivos.',
      },
    ],
    cta: {
      title: '¿Tu equipo comercial decide igual cuándo una venta está perdida?',
      text: 'El Judgment Audit revisa en 5 días hábiles cómo decide un área: qué mira cada persona, dónde se separan los criterios y qué falta escribir para que el CRM muestre lo que de verdad pasa. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
  {
    slug: 'que-cambio-la-ia-en-2026-y-como-preparo-mi-empresa-para-2027',
    area: 'ia',
    title: '¿Qué cambió la IA en 2026 y cómo preparo mi empresa para 2027?',
    description:
      'Lo que pasó con la IA en 2026 que toca a cualquier empresa, lo que creemos que viene en 2027 y cinco pasos para empezar el año con tu empresa preparada.',
    summary: [
      'En 2026 casi todas las empresas ya usaban IA. Muy pocas lograron que eso se notara en sus resultados.',
      'Los agentes salieron del demo y empezaron a comprar, cotizar y hacer trabajo de oficina. Tus clientes empezaron a leer una respuesta de IA antes de llegar a tu web.',
      'Esta cápsula repasa los hechos del año con fuentes, propone cinco hipótesis para 2027 y cinco pasos para preparar tu empresa en enero.',
    ],
    cover: {
      escena: 'camino',
      atras: { eyebrow: '2026', label: 'Todos usan IA' },
      mojon: { eyebrow: 'Lo que falta', label: 'Criterio escrito' },
      horizonte: { eyebrow: '2027', label: 'Agentes que deciden' },
      nota: 'La herramienta ya llegó, falta el criterio',
    },
    datePublished: '2026-12-28',
    sections: [
      {
        heading: 'Lo que pasó en 2026',
        blocks: [
          {
            type: 'p',
            text: 'Fue un año con mucho ruido: un modelo nuevo cada semana y una promesa nueva cada día. Si dejamos de lado los anuncios, quedan seis hechos que tocan a cualquier empresa, venda lo que venda.',
          },
          {
            type: 'steps',
            items: [
              {
                label: 'Casi todos usan IA, pocos ganan con ella',
                text: 'En la encuesta global de McKinsey de 2026, casi nueve de cada diez empresas dicen usar IA en al menos un área. Solo el 37% ve algún efecto en su utilidad operativa, y las que sacan mucho valor siguen siendo cerca del 6%, igual que en 2025.',
              },
              {
                label: 'Los agentes pasaron del demo al trabajo',
                text: 'Un agente no solo responde: hace la tarea. Llena el formulario, busca el dato, manda el correo. En la misma encuesta, unas dos de cada diez empresas dicen que ya los usan en toda la organización. Entre las grandes, cuatro de cada diez.',
              },
              {
                label: 'Se puso en duda pagar por usuario',
                text: 'En febrero aparecieron agentes que hacen trabajo de oficina y las acciones de las empresas de software cayeron cerca de 25% desde sus máximos. La pregunta de fondo: si un agente hace parte del trabajo de varias personas, ¿cuántas licencias necesita una empresa?',
              },
              {
                label: 'Los agentes empezaron a comprar',
                text: 'En enero, el buscador más usado del mundo, junto con grandes cadenas de venta y redes de tarjetas, presentó un estándar abierto para que un agente busque, compare y pague a nombre de una persona.',
              },
              {
                label: 'Tu cliente lee una respuesta antes de llegar a ti',
                text: 'En Estados Unidos, el 59% de los adultos ya ve resúmenes de IA en sus búsquedas a menudo, contra 45% un año antes. Y el 58% confía al menos algo en lo que dicen. Lo primero que el cliente lee de tu categoría ya no lo escribiste tú.',
              },
              {
                label: 'La regulación se movió más lento de lo anunciado',
                text: 'Europa postergó las reglas para los usos de alto riesgo hasta diciembre de 2027 y agosto de 2028, pero desde agosto de 2026 exige avisar cuando alguien habla con una IA y marcar el contenido generado. En Colombia, el proyecto de ley del gobierno se archivó sin debate y uno nuevo, radicado en julio, espera su primer debate. En América Latina también nació Latam-GPT, un modelo abierto entrenado con datos de la región.',
              },
            ],
          },
          {
            type: 'p',
            text: 'Si se juntan los seis, la herramienta dejó de ser el problema. Está en todas partes y cada vez cuesta menos. Lo que separa a la empresa que gana de la que solo gasta es otra cosa: si tiene claro qué es un cliente para ella, cómo decide y quién responde cuando decide una máquina.',
          },
        ],
      },
      {
        heading: 'Lo que creemos que viene en 2027',
        blocks: [
          {
            type: 'p',
            text: 'Lo que sigue no son hechos. Son hipótesis nuestras, armadas con lo que vimos este año en empresas de la región. Las vamos a revisar en diciembre de 2027.',
          },
          {
            type: 'steps',
            items: [
              {
                label: '1. Te van a elegir antes de que te enteres',
                text: 'El cliente le va a pedir a una IA que compare proveedores y va a llegar con dos o tres nombres. Si tu oferta, tus precios de referencia y tus condiciones no están claros y a la vista, no entras en esa lista. Y no hay forma de saber que la perdiste.',
              },
              {
                label: '2. Un agente te va a pedir cotización',
                text: 'Primero en compras que se repiten: insumos, repuestos, viajes, servicios de mantenimiento. Gana el que responde rápido y completo. Del otro lado, vas a tener que decidir qué puede aceptar tu propio agente sin que lo vea una persona: qué descuento, qué plazo, qué cliente.',
              },
              {
                label: '3. Te van a preguntar quién responde',
                text: 'Cuando un agente da un descuento, mueve presupuesto de pauta o rechaza un reclamo, el cliente va a querer saber quién tomó la decisión y por qué. Esa pregunta va a empezar a aparecer en contratos y propuestas, sobre todo en agencias y consultoras.',
              },
              {
                label: '4. Cobrar por persona o por hora va a pesar menos',
                text: 'Si el software deja de cobrarse por usuario, los servicios van por el mismo camino. Vas a ver más precios por uso o por resultado. Revisa lo que pagas en licencias y piensa cómo cobras tú, antes de que tu cliente te lo pregunte.',
              },
              {
                label: '5. Muchos pilotos se van a cerrar',
                text: 'Gartner predijo en 2025 que más del 40% de los proyectos de agentes se cancelarán antes de que termine 2027, por costos que suben, valor poco claro o riesgos mal controlados. Creemos que van a sobrevivir los que tienen un número de negocio y una persona a cargo, no los que tienen la mejor herramienta.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Cómo prepararte en enero',
        blocks: [
          {
            type: 'p',
            text: 'No hace falta comprar otra herramienta. Hace falta ordenar lo que la IA no puede adivinar de tu empresa. Lo hacemos en cinco pasos:',
          },
          {
            type: 'steps',
            items: [
              {
                label: '1. Haz la lista de dónde ya se usa IA',
                text: 'Pregunta área por área quién la usa, para qué tarea y con qué datos de clientes. Casi siempre aparece más uso del que el dueño cree, y sin reglas.',
              },
              {
                label: '2. Escribe cómo decide tu empresa en un área',
                text: 'Elige uno de los cuatro pilares: cómo se vende, cómo se registra en el CRM, dónde se invierte o cómo se atiende. Anota qué se mira, quién decide y qué excepciones se aceptan. Eso es lo que un agente va a necesitar para trabajar bien.',
              },
              {
                label: '3. Mira qué dice una IA de tu empresa',
                text: 'Hazle a dos o tres asistentes las preguntas que haría tu cliente, como quién vende lo que tú vendes en tu ciudad. Fíjate si apareces y si lo que dicen es correcto. Después corrige tu web, tus condiciones y tus fichas.',
              },
              {
                label: '4. Define qué puede decidir una máquina',
                text: 'Para cada uso, pon límites claros: hasta qué monto, con qué tipo de cliente y en qué casos tiene que consultar. Que cada decisión quede registrada y que haya una persona con nombre que responda por ella.',
              },
              {
                label: '5. Ponle un número de negocio a cada uso',
                text: 'No horas ahorradas en general. Tiempo de respuesta al cliente, ventas cerradas, errores en facturas. Si en 90 días el número no se mueve, ese uso se cierra y la plata va a otro.',
              },
            ],
          },
          {
            type: 'p',
            text: 'Las empresas que en 2027 deleguen más en la IA no van a ser las que compraron más licencias. Van a ser las que escribieron cómo deciden. En A:BRA lo decimos así: la IA ejecuta, el criterio decide.',
          },
        ],
      },
    ],
    question: 'De todo lo que tu empresa decide cada semana, ¿qué le podrías dejar a una IA en 2027 porque ya tienes escrito cómo se decide?',
    faq: [
      {
        q: '¿Qué fue lo más importante de la IA en 2026 para una empresa?',
        a: 'Que el uso se volvió casi general y el resultado no. La mayoría de las empresas usa IA, pero pocas la ven en sus números. La diferencia está en lo que la empresa tiene definido: cómo decide y quién responde.',
      },
      {
        q: '¿Qué es un agente de IA?',
        a: 'Un sistema que no solo responde preguntas sino que hace tareas: busca información, llena formularios, manda mensajes o compra. Por eso necesita límites claros sobre qué puede decidir solo.',
      },
      {
        q: '¿Ya hay una ley de IA en Colombia?',
        a: 'A diciembre de 2026, no. Hay un proyecto de ley en la Cámara que espera su primer debate. Mientras tanto, si la IA usa datos personales de tus clientes, aplican las reglas de protección de datos que ya existen.',
      },
      {
        q: '¿Por dónde empiezo en enero?',
        a: 'Por la lista de dónde ya se usa IA en tu empresa y por escribir cómo se decide en un área. Con eso sabes qué puedes delegar y qué número vas a mirar.',
      },
    ],
    sources: [
      {
        label: 'McKinsey: The state of AI in 2026, encuesta global (agosto de 2026)',
        url: 'https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai',
      },
      {
        label: "Bain & Company: Why SaaS stocks have dropped and what it signals for software's next chapter (febrero de 2026)",
        url: 'https://bain.com/insights/why-saas-stocks-have-dropped-and-what-it-signals-for-softwares-next-chapter',
      },
      {
        label: 'Google: herramientas y protocolo para el comercio con agentes, Universal Commerce Protocol (enero de 2026)',
        url: 'https://blog.google/products/ads-commerce/agentic-commerce-ai-tools-protocol-retailers-platforms/',
      },
      {
        label: 'Pew Research Center: Americans increasingly say they see AI summaries in search results (diciembre de 2026)',
        url: 'https://www.pewresearch.org/short-reads/2026/12/07/americans-increasingly-say-they-see-ai-summaries-in-search-results/',
      },
      {
        label: 'EUR-Lex: Reglamento (UE) 2026/1744, Ómnibus digital sobre IA (julio de 2026)',
        url: 'https://eur-lex.europa.eu/eli/reg/2026/1744/oj',
      },
      {
        label: 'Cámara de Representantes de Colombia: Proyecto de Ley 025 de 2026, regulación de la IA',
        url: 'https://www.camara.gov.co/inteligencia-artificial-2/',
      },
      {
        label: 'Radio Universidad de Chile: lanzamiento de Latam-GPT (febrero de 2026)',
        url: 'https://radio.uchile.cl/2026/02/10/gobierno-lanza-latam-gpt-el-primer-gran-modelo-de-lenguaje-abierto-de-america-latina/',
      },
      {
        label: 'Gartner: más del 40% de los proyectos de IA agéntica se cancelarán a fines de 2027 (junio de 2025)',
        url: 'https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027',
      },
    ],
    cta: {
      title: '¿Sabes qué decisiones de tu empresa están listas para la IA?',
      text: 'El Judgment Audit revisa en 5 días hábiles cómo decide un área: qué mira cada persona, qué reglas aplica y qué falta escribir antes de delegar en un agente. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
  {
    slug: 'por-que-mis-clientes-notan-cuando-entra-alguien-nuevo',
    area: 'onboarding',
    title: '¿Por qué mis clientes notan cuando entra alguien nuevo al equipo?',
    description:
      'En servicios, la persona nueva aprende las tareas pero no qué puede aprobar sola. Mientras pregunta, el cliente espera. Cómo armar un onboarding que lo evite.',
    summary: [
      'En una empresa de servicios, lo que el cliente compra es cómo lo atienden. Y lo atiende la persona que esté ese día, aunque haya entrado hace dos semanas.',
      'Esa persona aprende rápido las tareas. Lo que no sabe es qué puede aprobar sola, qué cliente necesita otro trato y cuándo tiene que consultar. Mientras pregunta, el cliente espera.',
      'Esta cápsula muestra qué suele faltar en el onboarding y cómo armar uno que le enseñe a la persona nueva a decidir, además de hacer las tareas.',
    ],
    cover: {
      escena: 'puerta',
      entra: { eyebrow: 'Persona nueva', label: 'Sabe las tareas' },
      falta: { eyebrow: 'Nadie le explicó', label: 'Qué puede aprobar' },
      espera: { eyebrow: 'Cliente', label: 'Espera respuesta' },
      nota: 'El cliente nota lo que nadie le explicó',
    },
    datePublished: '2026-12-23',
    sections: [
      {
        heading: 'El problema',
        blocks: [
          {
            type: 'p',
            text: 'En una empresa de servicios no hay una caja que el cliente pueda abrir y revisar. Lo que compra es cómo lo atienden: qué tan rápido le responden, si le resuelven y si le dicen lo mismo que la vez anterior. Para ese cliente, la persona que le contesta es la empresa entera.',
          },
          {
            type: 'p',
            text: 'Cuando entra alguien nuevo, el onboarding suele cubrir lo de siempre: las herramientas, el organigrama, los procesos escritos y unos días al lado de un compañero. Con eso aprende a hacer las tareas. Lo que no aprende es lo que nadie escribió: qué puede aprobar sin preguntar.',
          },
          {
            type: 'p',
            text: 'En una agencia, un cliente pide una ronda más de cambios en una pieza que ya estaba cerrada. En una firma contable, un cliente pide adelantar un informe una semana. En una empresa de mantenimiento, un cliente llama un sábado por una falla que el contrato no trata como urgente. La persona con experiencia sabe qué responder en cada caso. La persona nueva no.',
          },
          {
            type: 'p',
            text: 'Entonces pasa una de dos cosas. Pregunta todo, y el cliente espera una respuesta que antes le llegaba en minutos. O decide sola para no molestar, y promete algo que la empresa no puede cumplir o regala trabajo que nadie va a cobrar. En los dos casos, el cliente lo nota antes que el jefe.',
          },
        ],
      },
      {
        heading: 'Lo que suele salir mal',
        blocks: [
          {
            type: 'list',
            items: [
              'El onboarding enseña herramientas y procesos, pero no los casos que se salen de la regla.',
              'Se le dice a la persona nueva "pregunta lo que necesites", sin decirle a quién ni qué puede resolver sola.',
              'Se le asignan clientes desde el primer día sin contarle cuáles necesitan un trato especial.',
              'Lo que aprende al lado de un compañero depende de ese compañero. Con otro compañero, aprendería otra forma de atender.',
              'Nadie revisa sus primeras respuestas. Los errores aparecen semanas después, cuando el cliente reclama.',
              'El onboarding se mide por cuántas capacitaciones hizo la persona y no por cuándo empezó a atender sin ayuda.',
            ],
          },
        ],
      },
      {
        heading: 'Cómo lo leemos con criterio',
        blocks: [
          {
            type: 'p',
            text: 'Para nosotros, un buen onboarding no termina cuando la persona sabe hacer las tareas. Termina cuando puede atender a un cliente sola y decidir como lo haría alguien con experiencia en tu empresa. Eso se puede preparar antes de que llegue. Lo hacemos en cinco pasos:',
          },
          {
            type: 'steps',
            items: [
              {
                label: '1. Junta los pedidos que se salen de la regla',
                text: 'Pídele a tu equipo que anote, durante dos semanas, cada pedido de un cliente que no tenía una respuesta obvia: qué pidió, qué se respondió y quién decidió.',
              },
              {
                label: '2. Separa lo que puede resolver sola',
                text: 'Para cada tipo de pedido, define qué puede responder la persona nueva sin preguntar, qué tiene que consultar y con quién. Un cambio menor quizá lo aprueba sola. Adelantar una entrega, no.',
              },
              {
                label: '3. Escribe el porqué',
                text: 'Junto a cada regla, anota qué se mira para decidir: cuánto cuesta aceptar, qué dice el contrato y qué historia tiene ese cliente. Con el porqué, la persona puede resolver un caso parecido que no está en la lista.',
              },
              {
                label: '4. Revisa sus primeras respuestas',
                text: 'Durante el primer mes, alguien con experiencia revisa una vez por semana lo que la persona nueva respondió. Así se ajusta a tiempo, antes de que el cliente reclame.',
              },
              {
                label: '5. Mide cuándo atiende sola',
                text: 'El número que importa es cuántas semanas tarda en atender a un cliente sin pedir ayuda. Si cada persona nueva tarda lo mismo o más, el problema está en el onboarding y no en la persona.',
              },
            ],
          },
          {
            type: 'p',
            text: 'Con esto, la persona nueva llega con una guía de casos reales y el cliente recibe la misma respuesta, lo atienda quien lo atienda. También sirve para la IA: un asistente puede ayudarle a la persona nueva a encontrar la respuesta en segundos, siempre que la empresa haya escrito qué se puede aprobar y por qué. Si esa guía no existe, la IA no la inventa. En A:BRA lo decimos así: la IA ejecuta, el criterio decide.',
          },
        ],
      },
    ],
    question: 'Si mañana entra alguien nuevo a tu equipo y un cliente le pide algo fuera de lo normal, ¿sabe qué puede responder sin preguntar?',
    faq: [
      {
        q: '¿Qué debería incluir el onboarding en una empresa de servicios?',
        a: 'Además de las herramientas y los procesos, los casos que se salen de la regla: qué puede aprobar la persona nueva sola, qué tiene que consultar, con quién y por qué se decide así.',
      },
      {
        q: '¿Cuánto debería durar el onboarding?',
        a: 'Depende del rol. Más útil que fijar una duración es medir cuándo la persona empieza a atender clientes sin ayuda y revisar qué la frenó.',
      },
      {
        q: '¿Alcanza con que la persona nueva acompañe a un compañero con experiencia?',
        a: 'Ayuda, pero lo que aprende depende de ese compañero. Si los casos y las reglas están escritos, todas las personas nuevas aprenden la misma forma de atender.',
      },
      {
        q: '¿Cómo ayuda la IA en el onboarding?',
        a: 'Puede responder las dudas del día a día y mostrar casos parecidos, siempre que la empresa haya escrito sus reglas y su porqué. Sin eso, la IA no tiene de dónde sacar la respuesta.',
      },
    ],
    cta: {
      title: '¿Tu persona nueva sabe qué puede aprobar sola?',
      text: 'El Judgment Audit revisa en 5 días hábiles cómo decide un área: qué mira cada persona, dónde se separan los criterios y qué falta definir para que alguien nuevo atienda igual. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
  {
    slug: 'vale-la-pena-pagarle-un-curso-de-ia-a-mi-equipo',
    area: 'onboarding',
    title: '¿Vale la pena pagarle un curso de IA a mi equipo?',
    description:
      'Un curso de IA no asegura que tu equipo trabaje mejor. Qué suele salir mal, cómo aprende de verdad un adulto que trabaja y con qué número decidir si funcionó.',
    summary: [
      'La escuela nos entrenó para memorizar, repetir y seguir instrucciones. La IA ya hace eso, y más rápido.',
      'Lo que queda en manos de las personas es preguntar, pensar con criterio, crear y trabajar con otros. Nada de eso se aprende de memoria.',
      'Gerardo Riarte y Mauricio Pardo llevan la discusión de los niños a los adultos que ya trabajan, y a lo que le toca hacer a la empresa.',
    ],
    episode: {
      label: 'MultiAsking EP09',
      title: 'Reiniciar la educación en tiempos de IA',
      youtubeId: 'Wnpo--Rd5x8',
      uploadDate: '2026-12-20',
      duration: 'PT51M59S',
      durationLabel: '52 min',
      hosts: ['Gerardo Riarte', 'Mauricio Pardo'],
    },
    datePublished: '2026-12-21',
    sections: [
      {
        heading: 'El problema',
        blocks: [
          {
            type: 'p',
            text: 'Se acerca el año nuevo y aparece la idea: pagarle a todo el equipo un curso de IA. Parece obvio. La herramienta está en todas partes y nadie quiere quedarse atrás.',
          },
          {
            type: 'p',
            text: 'El episodio arranca más atrás. El colegio se armó para formar gente que cumple: horario, timbre, fila y examen. Esa gente seguía instrucciones. Hoy la IA sigue instrucciones mejor que nosotros. Si el curso enseña a usarla igual, el equipo aprende a pedir y a copiar.',
          },
          {
            type: 'p',
            text: 'Con los adultos el cambio cuesta más. Nadie los obliga a actualizarse y traen años haciendo las cosas de una forma. Tienen que desaprender antes de aprender. Y ya no es opcional: el trabajo se lo va a exigir.',
          },
        ],
      },
      {
        heading: 'Lo que suele salir mal',
        blocks: [
          {
            type: 'list',
            items: [
              'La formación queda fuera del horario, como un extra. En el episodio se plantea lo contrario: aprender es parte del trabajo, y quien lidera acompaña.',
              'Se mide por asistencia o por el certificado. La hoja de vida dice "sé manejar IA" y nadie pregunta qué hizo con ella.',
              'Se entrega una herramienta nueva y el equipo sigue en Excel. Un informe que sale solo en cinco minutos pierde contra dos horas de planilla que la persona ya conoce.',
              'La IA se usa como muleta. Se le pide la respuesta sin pensar antes y nadie revisa de dónde sale. Alguien arma un documento legal con IA y no sabe si las fuentes son confiables.',
              'Se prohíbe la IA hasta "saber usarla". La gente la usa igual, pero sin reglas.',
              'El equipo llega a preguntar qué tiene que hacer, en lugar de proponer.',
            ],
          },
        ],
      },
      {
        heading: 'Cómo lo leemos con criterio',
        blocks: [
          {
            type: 'p',
            text: 'Un curso para el equipo se decide como cualquier inversión: qué se compra, cuánto tiempo pide y con qué número sabes si funcionó. Si el número es cuántos lo terminaron, no te dice nada del negocio.',
          },
          {
            type: 'p',
            text: 'El episodio deja una regla simple: primero pienso yo, después la IA. Primero escribes qué quieres y cómo. Después usas la IA para mejorarlo, revisarlo o ir más rápido.',
          },
          {
            type: 'steps',
            items: [
              {
                label: 'Un proyecto real',
                text: 'Cada persona aprende construyendo algo que su trabajo necesita. Gerardo cuenta que aprendió cálculos financieros armando un cotizador con IA, y después validó las cuentas con profesionales.',
              },
              {
                label: 'Una hora por semana',
                text: 'Dentro de la jornada, para aprender algo nuevo. No algo del día a día: algo distinto.',
              },
              {
                label: 'Dudar y verificar',
                text: 'Todo lo que entrega la IA se revisa. De dónde salió el dato y si la fuente es confiable.',
              },
              {
                label: 'Enseñar a otro',
                text: 'Quien aprendió algo se lo muestra a un compañero. Y quien lidera celebra las buenas preguntas en vez de cortarlas.',
              },
            ],
          },
          {
            type: 'p',
            text: 'El número que importa es qué hizo cada persona con lo que aprendió. Qué proceso cambió, qué tarea dejó de tomar horas, qué resolvió que antes no podía.',
          },
          {
            type: 'p',
            text: 'Y le pide algo a quien dirige. En el episodio lo llaman pasar de líder a potenciador: dejar de arrastrar al equipo y buscar lo que cada persona puede dar.',
          },
        ],
      },
    ],
    question: 'En tu empresa, ¿qué construyó tu equipo con lo último que aprendió?',
    faq: [
      {
        q: '¿Sirve un curso general de IA para mi equipo?',
        a: 'Sirve poco si solo enseña a hacer consultas. En el episodio se propone aprender con proyectos del propio trabajo, porque así lo aprendido se usa al día siguiente.',
      },
      {
        q: '¿Conviene prohibir la IA hasta que el equipo sepa usarla?',
        a: 'En el episodio se plantea que no. Prohibirla no frena su uso. Funciona mejor dar reglas claras: pensar antes de pedir, verificar lo que entrega y saber de dónde sale cada dato.',
      },
      {
        q: '¿Cuánto tiempo hay que dedicarle?',
        a: 'La propuesta del episodio para adultos que trabajan es mínimo una hora a la semana para aprender algo nuevo, dentro del horario laboral.',
      },
      {
        q: '¿Cómo sé si alguien de verdad sabe usar IA?',
        a: 'Pregúntale qué hizo con ella: qué construyó o qué proceso cambió. Que diga que la maneja no alcanza. Lo que cuenta es el resultado.',
      },
    ],
    cta: {
      title: '¿Tu equipo aprende o solo consulta?',
      text: 'El Judgment Audit revisa en 5 días hábiles cómo decide un área: qué mira cada persona, qué reglas aplica y dónde la IA puede ayudar. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
  {
    slug: 'por-que-dos-gerentes-deciden-distinto-ante-el-mismo-caso',
    area: 'operaciones',
    title: '¿Por qué dos gerentes deciden distinto ante el mismo caso?',
    description:
      'Un vendedor da descuento y otro no. Uno carga el CRM y otro no. Cuatro pilares para revisar el criterio de tu empresa y ver si todos deciden igual.',
    summary: [
      'Dos vendedores atienden al mismo tipo de cliente. Uno da descuento para cerrar y el otro no. Uno carga la oportunidad en el CRM y el otro espera a tenerla segura.',
      'Cada uno tiene su lógica. El problema es que la empresa nunca dijo cuál es la suya, y el resultado depende de quién atiende.',
      'Esta cápsula propone cuatro pilares para revisar el criterio de tu empresa y una prueba simple para ver si todos deciden igual.',
    ],
    cover: {
      escena: 'prisma',
      entra: { eyebrow: 'Mismo caso', label: 'Cliente nuevo' },
      a: { eyebrow: 'Vendedor A', label: 'Da descuento' },
      b: { eyebrow: 'Vendedor B', label: 'No da descuento' },
      nota: 'El resultado depende de quién atiende',
    },
    datePublished: '2026-12-16',
    sections: [
      {
        heading: 'El problema',
        blocks: [
          {
            type: 'p',
            text: 'Cuando la empresa es chica, el dueño decide casi todo y hay un solo criterio: el suyo. Cuando crece, esas decisiones pasan a gerentes, vendedores y coordinadores. Cada uno llega con su experiencia y su forma de ver el negocio.',
          },
          {
            type: 'p',
            text: 'Ahí empiezan las diferencias. Un vendedor regala el envío para cerrar y otro nunca lo hace. Un gerente quiere poner el presupuesto del año en ferias y otro en pauta digital. En el CRM, una persona registra cada contacto y otra solo a los que ya compraron. Desde afuera parece que la empresa tiene una forma de trabajar. Adentro tiene varias.',
          },
          {
            type: 'p',
            text: 'El cliente no va a comparar. Si le dicen que no, no pregunta de nuevo en otra sucursal: se va con la competencia. Por eso el costo casi nunca aparece en un reporte. No queda como una venta perdida. Simplemente la venta no pasa.',
          },
          {
            type: 'p',
            text: 'Cuando se mide, la diferencia suele ser más grande de lo que se cree. En una aseguradora, distintos empleados calcularon el precio de pólizas idénticas y la diferencia mediana entre ellos fue de 55%. En una encuesta a 828 ejecutivos de varias industrias, la diferencia que esperaban era de 10%. Daniel Kahneman y sus coautores llaman a esto ruido: decisiones que deberían salir iguales y salen distintas según quién las toma.',
          },
        ],
      },
      {
        heading: 'Los cuatro pilares del criterio',
        blocks: [
          {
            type: 'p',
            text: 'En A:BRA miramos el criterio de una empresa en cuatro lugares. Son las decisiones que más se repiten y las que más plata mueven.',
          },
          {
            type: 'steps',
            items: [
              {
                label: '1. Cómo se vende',
                text: 'A qué cliente se le dedica tiempo, cuándo se da un descuento, qué se promete en plazos y cuándo se suelta una oportunidad que no avanza.',
              },
              {
                label: '2. Cómo se registra',
                text: 'Qué se carga en el CRM, cuándo un contacto pasa a ser oportunidad y cuándo se da por perdida. Si cada persona lo hace a su manera, los reportes no sirven para decidir.',
              },
              {
                label: '3. Dónde se invierte',
                text: 'Qué campaña sale el próximo año, en qué canales va el presupuesto y con qué número se decide si algo funcionó.',
              },
              {
                label: '4. Cómo se atiende',
                text: 'Qué excepciones se aceptan, a qué cliente se le da prioridad y quién puede decir que sí cuando algo se sale de la regla.',
              },
            ],
          },
          {
            type: 'p',
            text: 'En los cuatro la pregunta es la misma: si dos personas de tu equipo tienen el mismo caso, ¿deciden lo mismo y por las mismas razones?',
          },
        ],
      },
      {
        heading: 'Lo que suele salir mal',
        blocks: [
          {
            type: 'list',
            items: [
              'Se da por hecho que todos venden igual porque tienen el mismo producto y la misma lista de precios.',
              'Cada persona llena el CRM a su estilo, y después se toman decisiones con reportes que mezclan criterios distintos.',
              'El plan del año siguiente lo define quien habla más fuerte en la reunión.',
              'Se discute en grupo antes de que cada uno diga lo que piensa, y la opinión del jefe arrastra al resto.',
              'Se corrige con una regla rígida para todo. La gente la cumple en el papel y le da la vuelta en la práctica.',
              'Se conecta una IA al historial de la empresa. Si el historial mezcla criterios, la IA aprende esa mezcla.',
            ],
          },
        ],
      },
      {
        heading: 'Cómo lo leemos con criterio',
        blocks: [
          {
            type: 'p',
            text: 'No hace falta un proyecto grande para saber dónde está tu empresa. Alcanza con una prueba de una tarde:',
          },
          {
            type: 'steps',
            items: [
              {
                label: '1. Elige una decisión',
                text: 'Una de uno de los cuatro pilares. Por ejemplo, si a un cliente nuevo se le da descuento en la primera compra.',
              },
              {
                label: '2. Arma cinco casos reales',
                text: 'Casos que ya pasaron, con la información que había en ese momento, sin decir qué se decidió.',
              },
              {
                label: '3. Pide respuestas por separado',
                text: 'Que tres personas que toman esa decisión respondan cada caso sin hablar entre ellas y escriban por qué.',
              },
              {
                label: '4. Compara',
                text: 'Si coinciden, ese criterio ya es de la empresa. Si no, encontraste algo que hoy depende de quién atiende.',
              },
              {
                label: '5. Escribe la regla',
                text: 'Qué se mira, en qué orden y quién decide cuando el caso no es claro. Después, pruébala con casos nuevos.',
              },
            ],
          },
          {
            type: 'p',
            text: 'La idea tampoco es que todos piensen igual. Si alguien decide distinto, que sea por una razón que la empresa conoce y acepta. Con esa regla escrita, la IA puede ayudar a aplicarla en cada caso. Sin ella, solo repite la mezcla más rápido. En A:BRA lo decimos así: la IA ejecuta, el criterio decide.',
          },
        ],
      },
    ],
    question: 'Si le das el mismo cliente a dos vendedores de tu equipo, ¿le ofrecerían lo mismo?',
    faq: [
      {
        q: '¿Qué es el criterio de una empresa?',
        a: 'Es la forma en que la empresa decide en las situaciones que se repiten: a quién venderle, qué registrar, dónde invertir y qué excepciones aceptar. Cuando no está escrito, cada persona aplica el suyo.',
      },
      {
        q: '¿Cómo sé si en mi empresa cada uno decide distinto?',
        a: 'Toma casos reales que ya pasaron y pide a tres personas que los resuelvan por separado. Si las respuestas cambian mucho, la decisión depende de quién la toma.',
      },
      {
        q: '¿La solución es poner más reglas?',
        a: 'No siempre. Una regla rígida para todo se cumple en el papel y se esquiva en la práctica. Funciona mejor definir qué se mira y quién decide los casos que no son claros.',
      },
      {
        q: '¿Qué tiene que ver esto con la IA?',
        a: 'La IA aprende de lo que la empresa ya hizo. Si cada persona decidió distinto, la IA repite esa mezcla. Primero se ordena el criterio y después se suma la herramienta.',
      },
    ],
    sources: [
      {
        label: 'strategy+business: How noisy is your company? (2021), sobre Noise, de Kahneman, Sibony y Sunstein',
        url: 'https://www.strategy-business.com/article/How-noisy-is-your-company',
      },
    ],
    cta: {
      title: '¿Tu equipo decide igual ante el mismo caso?',
      text: 'El Judgment Audit revisa en 5 días hábiles cómo decide un área: qué mira cada persona, dónde se separan los criterios y qué falta definir. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
  {
    slug: 'mi-equipo-usa-ia-pero-mi-empresa-no-avanza',
    area: 'ia',
    title: 'Mi equipo ya usa IA, ¿por qué mi empresa no avanza?',
    description:
      'La gente ya usa IA en el celular, pero eso no llega a la operación. Por qué pasa, por qué no es un tema de plata y qué le toca hacer a quien dirige la empresa.',
    summary: [
      'Mucha gente ya usa IA todos los días: en el celular, para buscar información, escribir o resolver dudas.',
      'Eso no significa que la empresa la haya adoptado. Casi siempre se usa para tareas sueltas y no dentro de los procesos que mueven ventas, clientes u operación.',
      'Gerardo Riarte y Mauricio Pardo revisan dónde está esa brecha, por qué el problema no es de plata ni de herramientas y qué hacer el lunes.',
    ],
    episode: {
      label: 'MultiAsking EP08',
      title: 'Colombia frente al mundo en IA',
      youtubeId: '_5KaxKgjJmk',
      uploadDate: '2026-12-13',
      duration: 'PT57M7S',
      durationLabel: '57 min',
      hosts: ['Gerardo Riarte', 'Mauricio Pardo'],
    },
    datePublished: '2026-12-15',
    sections: [
      {
        heading: 'El problema',
        blocks: [
          {
            type: 'p',
            text: 'Hoy casi cualquier teléfono, correo o aplicación trae IA incorporada. Por eso mucha gente ya la usa a diario, incluso personas que nunca se interesaron por la tecnología. Visto desde ahí, parece que la adopción ya llegó.',
          },
          {
            type: 'p',
            text: 'Pero usar una herramienta no es adoptarla. En el episodio, la pregunta que abre la brecha es simple: ¿la gente usa la IA para trabajar o para resolver dudas personales? La mayoría la usa para buscar información, corregir un texto, traducir o armar un correo. Es útil, pero queda lejos de la operación.',
          },
          {
            type: 'p',
            text: 'Ese es el punto delicado. Las personas avanzan, pero las empresas, que son las que generan empleo y mueven la economía, se quedan atrás.',
          },
        ],
      },
      {
        heading: 'Lo que suele salir mal',
        blocks: [
          {
            type: 'list',
            items: [
              'Se activa una herramienta con IA y se da por hecha la adopción. Implementar una herramienta no cambia la forma de pensar ni de trabajar.',
              'Se le pide al equipo que use IA, pero nadie lo capacita en cómo aplicarla a los procesos de la empresa.',
              'Cada área la usa a su manera: contabilidad de una forma, ventas de otra. Nada está conectado.',
              'Se usa a escondidas y sin reglas. Datos de clientes y de la empresa terminan en cuentas personales.',
              'La primera pregunta es cuánta plata va a devolver. El retorno no es lineal ni inmediato, y esa pregunta frena proyectos que tienen sentido a mediano y largo plazo.',
              'Se diseña encima de sistemas viejos en lugar de repensar el proceso.',
            ],
          },
        ],
      },
      {
        heading: 'Cómo lo leemos con criterio',
        blocks: [
          {
            type: 'p',
            text: 'El problema no es de plata ni de herramientas: muchas son baratas o gratis. Lo que falta es el mapa del negocio y del criterio, es decir, saber cómo funciona la empresa, quién decide qué y con qué reglas, para llevar ese conocimiento al uso de la IA. Por eso muchas pymes, que podrían moverse más rápido que una empresa grande, no lo hacen: sus procesos no están organizados para usarla.',
          },
          {
            type: 'p',
            text: 'El episodio deja un semáforo para que cada persona se ubique:',
          },
          {
            type: 'steps',
            items: [
              { label: 'Verde', text: 'Uso la IA en mi trabajo, dentro de un proceso, y no solo para preguntar cosas.' },
              { label: 'Amarillo', text: 'La probé, pero todavía no metí ningún proceso.' },
              { label: 'Rojo', text: 'La miro desde afuera y todavía no entré.' },
            ],
          },
          {
            type: 'p',
            text: 'Para la empresa, la propuesta es pasar de que cada empleado use IA por su cuenta a que la IA trabaje con el conocimiento y los procesos de la empresa:',
          },
          {
            type: 'list',
            items: [
              'Elegir herramientas que ya existen y aplicarlas bien en ventas, cartera y atención al cliente, en lugar de competir construyendo otras.',
              'Capacitar en IA aplicada a la empresa, no en IA en general.',
              'Definir qué decisiones toca, cuánto se invierte y qué procesos y capacidades hacen falta para que todos aprendan.',
              'Tener a alguien que entienda el negocio, ordene el proceso y no suelte hasta que funcione. Puede ser una persona de adentro que conoce la empresa.',
              'Tratarlo como una inversión, con plan y presupuesto, y no como un gasto que tiene que devolver plata el primer mes.',
            ],
          },
        ],
      },
    ],
    question: 'En tu empresa, ¿la IA la usa la empresa o la usan los empleados por su cuenta?',
    faq: [
      {
        q: '¿Qué diferencia hay entre usar IA y adoptarla?',
        a: 'Usarla es que una persona la aproveche para tareas sueltas, como buscar o escribir. Adoptarla es que la empresa la lleve a sus procesos, con reglas, datos y responsables claros, para mejorar ventas, atención u operación.',
      },
      {
        q: '¿Por qué muchas pymes adoptan menos IA si son más ágiles?',
        a: 'Porque el freno no suele ser el costo de las herramientas. Lo que falta es tener ordenados los procesos y el criterio del negocio. Sin eso, cada persona la usa a su manera y no se conecta con la operación.',
      },
      {
        q: '¿Cuánto retorno da implementar IA?',
        a: 'En el episodio se plantea que esa es la pregunta equivocada para arrancar. El retorno no es lineal ni inmediato: el valor aparece a mediano y largo plazo, cuando la IA entra en procesos bien definidos.',
      },
      {
        q: '¿Qué riesgo tiene que los empleados usen IA por su cuenta?',
        a: 'Que datos de clientes o información del negocio terminen en cuentas personales, y que cada área use la IA sin reglas comunes. La empresa pierde control sobre qué se comparte y cómo se decide.',
      },
    ],
    cta: {
      title: '¿La usa tu empresa o solo tu equipo?',
      text: 'El Judgment Audit mapea en 5 días hábiles cómo decide un área: qué señales mira, qué reglas aplica y dónde la IA puede entrar con sentido. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
  {
    slug: 'por-que-pierdo-clientes-que-ya-me-escribieron',
    area: 'ventas',
    title: '¿Por qué pierdo clientes que ya me escribieron?',
    description:
      'Un cliente interesado le escribe a varias empresas a la vez y suele comprar a la que responde primero. Cómo usar IA para contestar rápido sin perder el cierre.',
    summary: [
      'Quien busca comprar le escribe a varias empresas al mismo tiempo. La que contesta primero y agenda la visita suele quedarse con la venta.',
      'En muchas empresas las consultas esperan uno o dos días, y las del fin de semana, hasta el lunes.',
      'Con Gregorio Quintero, que trabaja en el sector inmobiliario, el episodio muestra qué automatizar, qué no y por qué primero hay que documentar el criterio.',
    ],
    episode: {
      label: 'MultiAsking EP07',
      title: 'Marketing inmobiliario + IA con Gregorio Quintero',
      youtubeId: 'BxjqlvZcbpM',
      uploadDate: '2026-12-07',
      duration: 'PT51M24S',
      durationLabel: '51 min',
      hosts: ['Gerardo Riarte', 'Mauricio Pardo'],
      guests: ['Gregorio Quintero'],
    },
    datePublished: '2026-12-15',
    sections: [
      {
        heading: 'El problema',
        blocks: [
          {
            type: 'p',
            text: 'En el sector inmobiliario, como en muchos otros, hay dos cuellos de botella comerciales. El primero es responder a tiempo: en el episodio se cuenta que es común que una consulta espere uno o dos días, y que lo que llega un sábado se conteste el lunes. El segundo es calificar: saber qué contacto está listo para comprar y cuál no, para que el equipo comercial no se desgaste con quien todavía está lejos de decidir.',
          },
          {
            type: 'p',
            text: 'El comprador de hoy compara mucho. Revisa varios portales a la vez, le escribe a varias empresas y también le pregunta a herramientas de IA. La velocidad se volvió un factor de cierre. Mauricio Pardo lo cuenta desde su lado de cliente: cuando no le contestan rápido, se va con el siguiente, aunque el siguiente sea más caro.',
          },
        ],
      },
      {
        heading: 'Lo que suele salir mal',
        blocks: [
          {
            type: 'list',
            items: [
              'Todo se atiende a mano, entre hojas de cálculo y mensajes, y el volumen supera al equipo.',
              'Se aplica IA porque está de moda, sin conocer primero el propio negocio. Si automatizas el desorden, automatizas el caos.',
              'Se le pide a un técnico o a un especialista externo que lo resuelva sin darle contexto: cómo es el embudo, qué cliente está frío y cuál está listo.',
              'Se espera un resultado inmediato. Lo que funciona tomó tiempo y se construyó sobre un proceso que ya existía.',
              'El cliente llega a la visita con preguntas básicas sobre el producto y nadie las puede responder.',
            ],
          },
        ],
      },
      {
        heading: 'Cómo lo leemos con criterio',
        blocks: [
          {
            type: 'p',
            text: 'El primer paso no es la herramienta. Es dibujar el proceso, aunque sea en papel: un diagrama de flujo de cómo entra un contacto, quién lo atiende, qué se le pregunta y cuándo pasa a una persona. Con eso, la IA puede proponer soluciones específicas para tu operación y no respuestas genéricas. Pensar es el trabajo más caro, y no se delega.',
          },
          {
            type: 'p',
            text: 'Con el proceso claro, el episodio muestra tareas que sí se pueden pasar a agentes:',
          },
          {
            type: 'list',
            items: [
              'Contestar las primeras consultas por mensaje o por voz, a cualquier hora.',
              'Revisar la pauta y el embudo, ver dónde se cae la venta y clasificar a los contactos según qué tan listos están para comprar.',
              'Preparar el seguimiento según esa clasificación.',
              'Redactar borradores de documentos, que una persona revisa antes de usarlos.',
              'Producir contenido, sin automatizarlo por completo.',
            ],
          },
          {
            type: 'p',
            text: 'Lo que no se delega es el cierre: sentarse con las partes, negociar y definir condiciones. La IA quita el trabajo operativo que no genera ingresos para que el equipo se concentre en lo que sí los genera: citas con clientes y cierres. Por eso también conviene contratar a gente que ya trabaje con IA y pedirle que muestre cómo lo hace.',
          },
        ],
      },
    ],
    question: 'Si hoy un cliente le escribe a tu empresa un sábado en la noche, ¿cuándo recibe respuesta y quién se la da?',
    faq: [
      {
        q: '¿Por qué la velocidad de respuesta define una venta?',
        a: 'Porque el cliente compara varias opciones al mismo tiempo. La empresa que responde primero y agenda la visita gana la conversación, incluso cuando su precio no es el más bajo.',
      },
      {
        q: '¿Qué parte de la atención comercial se puede automatizar con IA?',
        a: 'La primera respuesta, la clasificación de contactos según qué tan listos están, el seguimiento y la revisión del embudo. Antes hay que tener el proceso dibujado, para que la IA trabaje sobre tu operación y no con respuestas genéricas.',
      },
      {
        q: '¿Qué no debería hacer la IA en ventas?',
        a: 'El cierre. Negociar, entender a las partes y definir condiciones sigue siendo trabajo de una persona. La IA libera tiempo para eso.',
      },
      {
        q: '¿Necesito un equipo técnico para empezar?',
        a: 'No necesariamente. El episodio insiste en que la IA no es solo para ingenieros: lo más importante es conocer el negocio y documentar cómo funciona. Un técnico sin ese contexto no lo puede resolver.',
      },
    ],
    cta: {
      title: '¿Dónde se te enfrían los clientes?',
      text: 'El Judgment Audit mapea en 5 días hábiles cómo decide tu área comercial: qué señales mira, qué reglas aplica y qué depende hoy de una sola persona. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
  {
    slug: 'cuanto-le-puedo-delegar-a-la-ia',
    area: 'ia',
    title: '¿Cuánto le puedo delegar a la IA en mi empresa?',
    description:
      'Un agente de IA es como un empleado nuevo: necesita criterio, permisos y alguien que lo revise. Cómo decidir cuánta autonomía darle y cuándo ampliarla.',
    summary: [
      'Hoy la IA puede hacer mucho. Eso no significa que haya que dejarla sola.',
      'Un agente es como un empleado nuevo: necesita que le expliquen el criterio, que le digan qué puede tocar y qué no, y que alguien revise su trabajo.',
      'Gerardo Riarte y Mauricio Pardo proponen cuatro definiciones para delegar con control y ganar autonomía con evidencia.',
    ],
    episode: {
      label: 'MultiAsking EP06',
      title: 'Cuánto se delega a la IA',
      youtubeId: '3_ZbxgPC-E8',
      uploadDate: '2026-11-29',
      duration: 'PT41M41S',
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
            text: 'Cuando una empresa descubre lo que puede hacer la IA, quiere hacerlo todo con ella. Se pierde el foco y, después de muchas pruebas, nada queda funcionando. Y cuando algo sí funciona, aparece la tentación contraria: dejar al agente solo.',
          },
          {
            type: 'p',
            text: 'Delegar en la IA se parece a sumar a alguien nuevo al equipo. Nadie le da a una persona recién llegada acceso a todo sin explicarle cómo trabaja la empresa. Con un agente pasa lo mismo: hay que formarlo, no delegarle a ciegas. Y algo no cambia: se delega la tarea, no la responsabilidad. Lo que promete el chatbot de tu empresa lo promete tu empresa.',
          },
        ],
      },
      {
        heading: 'Lo que suele salir mal',
        blocks: [
          {
            type: 'list',
            items: [
              'Se asume que el modelo entiende el negocio. Un modelo responde bien lo general y falla en lo particular: no trae de fábrica el conocimiento tácito de tu equipo.',
              'Se le dice qué puede hacer y se asume que todo lo demás está prohibido. Si no está escrito que no puede dar descuentos, puede darlos.',
              'Se le da autonomía por confianza en la herramienta y no por evidencia de que hace bien el trabajo.',
              'El agente no tiene dueño. Nadie sabe bien qué hace ni quién decide cuándo puede hacer más.',
              'Se salta directo de "yo lo hago" a "nadie lo mira".',
              'Se lanza a producción sin una prueba previa ni una forma de frenarlo.',
            ],
          },
        ],
      },
      {
        heading: 'Cómo lo leemos con criterio',
        blocks: [
          {
            type: 'p',
            text: 'La pregunta clave es qué parte de tu criterio se le puede escribir tal cual y qué parte hay que traducirle. Reglas como "respondemos en menos de dos horas", "nunca prometemos una fecha sin stock" o "un cliente enojado se escala a tal persona" se escriben. Lo que tu equipo decide por experiencia hay que convertirlo en ejemplos y casos reales para que el agente lo pueda usar.',
          },
          {
            type: 'p',
            text: 'Con personas, delegar es una escalera: yo lo hago y tú miras; lo hacemos juntos; tú lo haces y yo miro; tú lo haces solo. Con la IA, el episodio propone llegar hasta el tercer escalón: el agente hace y una persona mira. En la práctica eso se ve en tres niveles:',
          },
          {
            type: 'steps',
            items: [
              { label: 'Nivel 1: borrador', text: 'El agente redacta y una persona revisa y envía.' },
              { label: 'Nivel 2: filtro', text: 'El agente resuelve los casos comunes y le pasa las excepciones a una persona.' },
              { label: 'Nivel 3: ejecución con topes', text: 'El agente actúa dentro de límites claros y una persona audita.' },
            ],
          },
          {
            type: 'p',
            text: 'Para decidir en qué nivel está cada agente, el episodio deja cuatro definiciones:',
          },
          {
            type: 'list',
            items: [
              'Criterio: qué reglas y casos necesita el agente para decidir como decide tu empresa.',
              'Permisos: qué puede leer, qué debe hacer y qué no puede hacer nunca, como dar precios, descuentos o regalos, con topes claros.',
              'Punto de control: dónde entra una persona a revisar.',
              'Nivel y umbral: qué evidencia hace falta para darle más autonomía. Lo define el dueño del proceso, no quien construye el agente.',
            ],
          },
          {
            type: 'p',
            text: 'Conviene empezar con tareas cortas y específicas, registrar cada acción del agente (qué hizo y dónde consultó) y tener un freno de emergencia. Y hay que actualizarlo: el criterio de una empresa cambia con los años, y un agente que no se actualiza se vuelve un empleado estancado que trabaja muy rápido.',
          },
        ],
      },
    ],
    question: '¿Qué decisión de tu empresa nunca dejarías en manos de un agente, aunque responda bien?',
    faq: [
      {
        q: '¿Qué tareas conviene delegar primero a la IA?',
        a: 'Tareas cortas, específicas y fáciles de revisar, como redactar borradores que una persona aprueba. A medida que el agente demuestra que lo hace bien, se suman tareas más complejas.',
      },
      {
        q: '¿Quién es responsable de lo que hace un agente de IA?',
        a: 'La empresa. Se delega la tarea, no la responsabilidad. Por eso cada agente necesita un dueño del proceso que defina sus límites y revise su trabajo.',
      },
      {
        q: '¿Cómo se definen los permisos de un agente?',
        a: 'Con tres partes: la información que puede leer, las instrucciones de qué hacer y las restricciones de qué no hacer nunca. Lo que no está prohibido de forma explícita, el agente puede intentarlo.',
      },
      {
        q: '¿Cuándo se le da más autonomía a un agente?',
        a: 'Cuando hay evidencia de que hace bien el trabajo en el nivel actual, no por confianza en la herramienta. El umbral lo fija el dueño del proceso.',
      },
    ],
    cta: {
      title: '¿Qué parte de tu criterio está lista para delegar?',
      text: 'El Judgment Audit mapea en 5 días hábiles cómo decide un área: qué señales mira, qué reglas aplica y qué se puede delegar con control. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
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
  {
    slug: 'por-que-mi-equipo-comercial-no-carga-el-crm',
    area: 'ventas',
    title: '¿Por qué mi equipo comercial no carga el CRM?',
    description:
      'Si tu equipo no carga el CRM, pierdes ventas y datos. Por qué pasa, qué parte es de la herramienta y qué parte de la gente, y cómo reducir esa fricción.',
    summary: [
      'Muchas empresas atraen bien a sus clientes, pero no logran atender todo lo que les llega. La plata se fuga en el proceso comercial.',
      'El equipo trabaja entre hojas de cálculo y varias plataformas sueltas, y el CRM queda vacío o desactualizado.',
      'Con Nicolás Rocha, el episodio separa qué parte del problema es de la herramienta, qué parte es de las personas y cuándo conviene cambiar de sistema.',
    ],
    episode: {
      label: 'MultiAsking EP04',
      title: 'Por qué tu equipo no carga el CRM (y qué pasa con la data)',
      youtubeId: 'GOPmxK_TF9c',
      uploadDate: '2026-11-16',
      duration: 'PT35M58S',
      durationLabel: '36 min',
      hosts: ['Gerardo Riarte', 'Mauricio Pardo'],
      guests: ['Nicolás Rocha'],
    },
    datePublished: '2026-12-15',
    sections: [
      {
        heading: 'El problema',
        blocks: [
          {
            type: 'p',
            text: 'Las empresas que llegan con este dolor casi nunca tienen un problema de marketing. Atraen bien, pero no pueden atender todo lo que les llega. El equipo comercial trabaja entre hojas de cálculo y muchas plataformas separadas: redes, agenda, correo, mensajería y la base de clientes, cada una por su lado.',
          },
          {
            type: 'p',
            text: 'Eso tiene costos que no se ven en el estado de resultados. El primero es el estrés del equipo. El segundo son las horas que cada vendedor pasa cada semana en tareas que ya no deberían hacerse a mano. Y el tercero duele más: con el mismo volumen de ventas, el competidor más eficiente se queda con el margen.',
          },
        ],
      },
      {
        heading: 'Lo que suele salir mal',
        blocks: [
          {
            type: 'list',
            items: [
              'Se elige la herramienta más famosa y no la que el negocio necesita. Una plataforma pensada para cientos de personas no sirve igual a un equipo de treinta.',
              'Se compra antes de definir el sistema comercial y el recorrido del cliente. El sistema puede montarse en muchas plataformas: no parte de la plataforma.',
              'Se culpa solo a la gente o solo a la herramienta. La resistencia viene de los dos lados.',
              'El vendedor que más vende es el que menos carga, y nadie se lo exige.',
              'Se sigue con un proveedor que no da soporte aunque el sistema pase días caído, porque migrar da miedo.',
              'La mensajería con clientes crece sin revisar si el tipo de cuenta que se usa aguanta ese volumen o la automatización que se quiere sumar.',
            ],
          },
        ],
      },
      {
        heading: 'Cómo lo leemos con criterio',
        blocks: [
          {
            type: 'p',
            text: 'La resistencia al CRM tiene dos caras, y hay que trabajar las dos:',
          },
          {
            type: 'steps',
            items: [
              {
                label: 'La herramienta',
                text: 'Menos clics, menos pasos y procesos simples. Si cargar un dato cuesta más que no cargarlo, nadie lo va a cargar.',
              },
              {
                label: 'Las personas',
                text: 'Mantener la data limpia es parte del trabajo. Algunas empresas lo atan a la comisión: si no está en el CRM, no se comisiona.',
              },
            ],
          },
          {
            type: 'p',
            text: 'Antes de elegir sistema, conviene aterrizar el proceso comercial y el recorrido del cliente, desde lo básico hasta lo que lo sorprende. Con eso se elige una herramienta especializada en el problema real, y no la que hace de todo. Un servicio que atiende por tres canales no necesita treinta.',
          },
          {
            type: 'p',
            text: 'Hoy, además, parte de la carga se puede quitar: un agente sencillo conectado al CRM puede registrar la información por el vendedor. Y cuando el soporte del proveedor falla de forma repetida, a veces seguir duele más que migrar.',
          },
        ],
      },
    ],
    question: 'Si hoy miras tu CRM, ¿muestra lo que de verdad está pasando con tus clientes o lo que el equipo alcanzó a cargar?',
    faq: [
      {
        q: '¿Por qué los vendedores no usan el CRM?',
        a: 'Por dos razones que suelen ir juntas: la herramienta pide demasiados pasos para registrar algo, y la empresa no deja claro que mantener la información al día es parte del trabajo comercial.',
      },
      {
        q: '¿Cómo elijo un CRM para mi empresa?',
        a: 'Primero define tu proceso comercial y el recorrido de tu cliente. Después busca la herramienta que resuelva ese caso, aunque no sea la más conocida. Revisa también qué soporte da el proveedor.',
      },
      {
        q: '¿Se puede automatizar la carga del CRM?',
        a: 'Sí. Un agente conectado al CRM puede registrar conversaciones y datos por el vendedor, para que el equipo dedique su tiempo a atender clientes.',
      },
      {
        q: '¿Cuándo conviene cambiar de CRM?',
        a: 'Cuando la herramienta no se adapta a tu proceso o cuando las caídas y la falta de soporte ya cuestan más que el esfuerzo de migrar.',
      },
    ],
    cta: {
      title: '¿Tu CRM muestra cómo vende tu empresa?',
      text: 'El Judgment Audit mapea en 5 días hábiles cómo decide tu área comercial: qué señales mira, qué reglas aplica y qué depende hoy de una sola persona. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
  {
    slug: 'tengo-buen-producto-por-que-no-se-vende',
    area: 'ventas',
    title: 'Tengo buen producto, ¿por qué no se vende?',
    description:
      'Muchas empresas diseñan su producto con método y dejan la venta a la intuición. Cómo ordenar el proceso comercial y qué parte puede hacer la IA.',
    summary: [
      'Hoy construir un producto es más fácil y barato que nunca. Venderlo bien sigue siendo lo difícil.',
      'Muchas empresas diseñan el producto con método y dejan la venta al talento de una persona. El proceso comercial vive en la cabeza del dueño o del vendedor estrella.',
      'Gerardo Riarte y Mauricio Pardo proponen cómo ordenar la venta en etapas, qué puede hacer la IA y por dónde empezar el lunes.',
    ],
    episode: {
      label: 'MultiAsking EP03',
      title: 'Buen producto, venta a ciegas',
      youtubeId: 'rhwcKANqA7w',
      uploadDate: '2026-11-09',
      duration: 'PT56M43S',
      durationLabel: '57 min',
      hosts: ['Gerardo Riarte', 'Mauricio Pardo'],
    },
    datePublished: '2026-12-15',
    sections: [
      {
        heading: 'El problema',
        blocks: [
          {
            type: 'p',
            text: 'El episodio parte de una escena común: equipos brillantes, con buenos productos, y nadie dedicado a vender. "Construyo, diseño, entrego." El producto se diseñó con método. La venta se dejó a la intuición. Esa incoherencia sale cara.',
          },
          {
            type: 'p',
            text: 'A veces el problema es todavía anterior: se construye un cohete para ir a la Luna cuando el cliente quiere ir a Marte. Se sale a vender algo que nadie pidió.',
          },
          {
            type: 'p',
            text: 'Y aunque la empresa diga que "todo está en el CRM", la venta real vive en los mensajes y en la memoria de los vendedores. Cada uno vende distinto, no hay forma de medir y, si se va el vendedor estrella, el cliente se va con él, porque estaba amarrado a la persona y no a la empresa.',
          },
        ],
      },
      {
        heading: 'Lo que suele salir mal',
        blocks: [
          {
            type: 'list',
            items: [
              'Se envía el correo perfecto al cliente equivocado.',
              'Las oportunidades se enfrían por falta de seguimiento.',
              'Se culpa al vendedor por lo que es un problema de la empresa. Es la empresa la que estandariza: si lo que hace el que más vende funciona, se convierte en proceso para todos.',
              'Los vendedores temen que documentar o usar IA los reemplace, y esconden cómo trabajan.',
              'Se deja que la IA lo haga todo y nadie habla con el cliente.',
              'Se pone una meta imposible, muy lejos de lo que se vende hoy.',
            ],
          },
        ],
      },
      {
        heading: 'Cómo lo leemos con criterio',
        blocks: [
          {
            type: 'p',
            text: 'Primero hay que sacar el proceso comercial de la cabeza de quien lo sabe y estandarizarlo. El episodio propone pensarlo en tres capas: los sustantivos (prospecto, oportunidad, propuesta, cliente, pedido), los conectores (qué dolor concreto responde cada propuesta) y los verbos (calificar, avanzar, enviar una propuesta aterrizada, descartar).',
          },
          {
            type: 'p',
            text: 'Después, ordenar la venta en siete etapas:',
          },
          {
            type: 'steps',
            items: [
              { label: '1. Prospectar', text: 'Encontrar a quién le sirve lo que vendes.' },
              { label: '2. Calificar', text: 'Saber quién decide, si hay presupuesto y si tu producto cumple.' },
              { label: '3. Diagnosticar', text: 'Entender el problema concreto del cliente.' },
              { label: '4. Proponer', text: 'Responder a ese problema, no al catálogo.' },
              { label: '5. Negociar y cerrar', text: 'Precio, condiciones y acuerdo.' },
              { label: '6. Entregar y comprobar', text: 'Cumplir y verificar que funcionó.' },
              { label: '7. Posventa', text: 'Mantener la relación.' },
            ],
          },
          {
            type: 'p',
            text: 'La tecnología ayuda sobre todo en las primeras cuatro etapas; las demás son de las personas. Hacerlo a mano también está bien, siempre que los pasos estén claros. La IA puede llevar informes, registros y seguimiento. Precios, descuentos y la lectura del ánimo del cliente quedan en manos de una persona, con parámetros de la empresa, y alguien tiene que revisar lo que hace la IA.',
          },
          {
            type: 'p',
            text: 'Gerardo Riarte suma la capa de criterio: un historial de ventas ganadas y perdidas, con las señales, las reglas y las razones de cada una. Lo construye el vendedor que tiene el criterio y la empresa lo vuelve proceso. Con eso se ve dónde tiene sentido aplicar IA.',
          },
          {
            type: 'p',
            text: 'Para empezar el lunes:',
          },
          {
            type: 'list',
            items: [
              'Revisar las últimas ventas ganadas y perdidas y preguntarles a los vendedores por qué pasó cada una.',
              'Armar un pronóstico realista, a partir de lo que vendes hoy.',
              'Medir cuánto de tu venta depende de un solo vendedor.',
            ],
          },
        ],
      },
    ],
    question: 'Si tu vendedor estrella se va mañana, ¿sus clientes se quedan con tu empresa o se van con él?',
    faq: [
      {
        q: '¿Por qué un buen producto no se vende solo?',
        a: 'Porque sin proceso comercial la venta depende del talento de una persona. Se pierden oportunidades por falta de seguimiento y se ofrece el producto a quien no lo necesita.',
      },
      {
        q: '¿Cuáles son las etapas de un proceso comercial?',
        a: 'Prospectar, calificar, diagnosticar, proponer, negociar y cerrar, entregar y comprobar, y posventa. Tenerlas claras permite medir y repetir lo que funciona.',
      },
      {
        q: '¿Qué parte de la venta puede hacer la IA?',
        a: 'Informes, registro y seguimiento, sobre todo en las primeras etapas. Precios, descuentos y la relación con el cliente quedan en manos de personas, y alguien debe revisar lo que hace la IA.',
      },
      {
        q: '¿Qué pasa si todo depende de un vendedor estrella?',
        a: 'El cliente queda atado a esa persona y no a la empresa. Si se va, se lleva ventas. Por eso conviene convertir su forma de vender en un proceso que todo el equipo pueda seguir.',
      },
    ],
    cta: {
      title: '¿Tu venta depende de una sola persona?',
      text: 'El Judgment Audit mapea en 5 días hábiles cómo decide tu área comercial: qué señales mira, qué reglas aplica y qué depende hoy de una sola cabeza. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
  {
    slug: 'por-que-nadie-da-la-misma-cifra-de-ventas',
    area: 'datos',
    title: '¿Por qué en mi empresa nadie da la misma cifra de ventas?',
    description:
      'Si cada área cuenta las ventas a su manera, la IA va a repetir esa confusión. Qué es la ontología de una empresa y cómo definirla antes de sumar herramientas.',
    summary: [
      'Pregunta en tu empresa cuántos clientes tienes y probablemente recibirás varias respuestas distintas.',
      'Cada área usa las mismas palabras con significados diferentes. Si eso no se define, cualquier herramienta, incluida la IA, va a repetir la confusión.',
      'Gerardo Riarte y Mauricio Pardo explican qué es la ontología de una empresa y los pasos para construirla antes de conectar datos y modelos.',
    ],
    episode: {
      label: 'MultiAsking EP02',
      title: 'Ontología empresarial: el idioma de tu empresa',
      youtubeId: 'bNgyT6hQyJE',
      uploadDate: '2026-11-01',
      duration: 'PT59M58S',
      durationLabel: '60 min',
      hosts: ['Gerardo Riarte', 'Mauricio Pardo'],
    },
    datePublished: '2026-12-15',
    sections: [
      {
        heading: 'El problema',
        blocks: [
          {
            type: 'p',
            text: 'Hay una pregunta incómoda que casi ninguna empresa puede responder rápido: ¿cuántos clientes tienes? La respuesta suele ser "le pregunto a ventas" o "le pregunto a finanzas", y cada área da un número distinto. Falta una definición común de la métrica.',
          },
          {
            type: 'p',
            text: 'El episodio lo muestra con una fábrica de zapatos. Para producción, una venta es el par que salió de la fábrica. Para marketing, es el pedido solicitado. Para el área comercial, es la factura pagada. Son tres momentos distintos y los tres se llaman "venta".',
          },
          {
            type: 'p',
            text: 'Cuando las áreas funcionan como engranajes sueltos, eso se paga en clientes y ventas perdidas. Y cuando el mapa de cómo encaja todo vive en la cabeza de una persona, los proyectos mueren con ella.',
          },
        ],
      },
      {
        heading: 'Qué es la ontología de una empresa',
        blocks: [
          {
            type: 'p',
            text: 'Es el mapa que define qué existe en tu organización, cómo se relacionan sus piezas y qué reglas usan las personas, y la IA, para decidir. Se definen los objetos, sus propiedades y sus relaciones, y después las acciones y cómo se verifican. Funciona como una copia del proceso que permite ver qué funciona y qué no.',
          },
          {
            type: 'p',
            text: 'Una forma simple de verlo: el modelo de IA es el que habla, y la ontología son las reglas que dicen qué es verdad dentro de tu empresa. Sin tus términos, la IA genera ruido. Por eso no alcanza con cargar todos los documentos en un buscador: le faltan las relaciones entre un documento y otro, entre un concepto y otro. La IA no necesita más datos, necesita significado.',
          },
          {
            type: 'p',
            text: 'Gerardo Riarte lo complementa con la capa de criterio: cómo se extrae el conocimiento de quien lleva más tiempo en la empresa. La ontología dice qué hacer; el criterio alimenta cómo hacerlo.',
          },
        ],
      },
      {
        heading: 'Lo que suele salir mal',
        blocks: [
          {
            type: 'list',
            items: [
              'Se empieza por la herramienta o por los datos, y no por lo que hay que resolver.',
              'Se carga el problema completo en la IA y se le pide que lo resuelva.',
              'Se cambia de modelo cada semana y nunca se profundiza.',
              'Se deja la tarea en manos del área de tecnología o de un experto externo que no conoce el negocio.',
              'Un área diseña algo sin preguntarle a otra si lo puede cumplir. Ventas promete un volumen que operaciones no puede fabricar y se rompe el proceso.',
              'Se acumulan cosas sin validar, duplicadas y con parches.',
            ],
          },
        ],
      },
      {
        heading: 'Cómo lo leemos con criterio',
        blocks: [
          {
            type: 'p',
            text: 'Se empieza por la empresa, no por los datos: el significado de cada dato lo da la ontología. Mauricio Pardo propone estos pasos:',
          },
          {
            type: 'steps',
            items: [
              { label: '1. Elegir un problema', text: 'Uno solo. No se puede resolver todo a la vez.' },
              { label: '2. Definir la decisión', text: 'Qué decisión concreta hay que tomar.' },
              { label: '3. Ver quién interviene', text: 'Operaciones, ventas, compras, mercadeo.' },
              { label: '4. Mapear las relaciones', text: 'Cómo se conecta cada área en esa decisión.' },
              { label: '5. Definir acciones y conflictos', text: 'Qué hace cada uno y dónde chocan las áreas.' },
              { label: '6. Conectar datos y modelo', text: 'Recién ahí se suman los datos reales y la IA, y se prueba con casos reales.' },
            ],
          },
          {
            type: 'p',
            text: 'La mayoría de las empresas arranca por el último paso. Y el punto más delicado no es técnico: es que la gente acepte el cambio.',
          },
        ],
      },
    ],
    question: 'Si le preguntas hoy a tres áreas de tu empresa cuánto vendieron el mes pasado, ¿te darían la misma cifra?',
    faq: [
      {
        q: '¿Qué es la ontología empresarial?',
        a: 'Es el mapa que define qué existe en tu empresa, cómo se relacionan sus piezas y qué reglas se usan para decidir. Le da a cada dato un significado común para todas las áreas.',
      },
      {
        q: '¿Por qué cada área da cifras distintas?',
        a: 'Porque usan la misma palabra para momentos distintos. Una venta puede ser el producto despachado, el pedido recibido o la factura pagada. Sin una definición común, cada área cuenta a su manera.',
      },
      {
        q: '¿Alcanza con cargar mis documentos a una herramienta de IA?',
        a: 'Es la mitad del camino. La herramienta encuentra documentos, pero no entiende cómo se relacionan ni qué reglas usa tu empresa. Para eso hace falta definir la ontología.',
      },
      {
        q: '¿Por dónde empiezo?',
        a: 'Por un solo problema y la decisión concreta que hay que tomar. Después se ve quién interviene, cómo se relacionan las áreas y dónde chocan. Los datos y la IA vienen al final.',
      },
    ],
    cta: {
      title: '¿Tus áreas hablan el mismo idioma?',
      text: 'El Judgment Audit mapea en 5 días hábiles cómo decide un área: qué señales mira, qué reglas aplica y cómo se conecta con las demás. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
  {
    slug: 'quien-traduce-mi-operacion-para-que-la-ia-funcione',
    area: 'ia',
    title: '¿Quién traduce mi operación para que la IA funcione?',
    description:
      'Comprar licencias de IA no basta: alguien tiene que entender el negocio, ordenar el proceso y quedarse hasta que funcione. Qué perfil es y cómo trabajar.',
    summary: [
      'Muchas empresas compran licencias de IA y pagan herramientas, pero nada cambia en la operación.',
      'La herramienta sola no resuelve: hace falta alguien que entienda el negocio, saque el conocimiento de quien lo tiene, ordene el proceso y construya hasta que funcione.',
      'Gerardo Riarte y Mauricio Pardo explican ese rol, qué perfil necesita y las piezas de un proyecto que no se muera en el piloto.',
    ],
    episode: {
      label: 'MultiAsking EP01',
      title: '95% de las empresas no tienen documentado sus procesos',
      youtubeId: 'p_Fcsx1TtH0',
      uploadDate: '2026-10-25',
      duration: 'PT59M5S',
      durationLabel: '59 min',
      hosts: ['Gerardo Riarte', 'Mauricio Pardo'],
    },
    datePublished: '2026-12-15',
    sections: [
      {
        heading: 'El problema',
        blocks: [
          {
            type: 'p',
            text: 'El conocimiento que hace funcionar una empresa suele estar en la cabeza de quien lleva muchos años en ella. Es un procedimiento que nadie escribió. Cuando la empresa quiere sumar IA, compra licencias, paga herramientas y espera resultados, pero ese conocimiento sigue sin estar en ningún lado.',
          },
          {
            type: 'p',
            text: 'La IA potencia lo que ya tienes. Si tienes desorden, potencia el desorden. Por eso hace falta alguien que traduzca la operación: que extraiga ese conocimiento, lo ordene y lo lleve a un sistema que la IA pueda usar. En el episodio ese rol se llama ingeniero desplegado en el cliente, o FDE por su sigla en inglés.',
          },
        ],
      },
      {
        heading: 'Lo que suele salir mal',
        blocks: [
          {
            type: 'list',
            items: [
              'Se salta de herramienta en herramienta sin preguntar primero cuál es el dolor.',
              'Cada persona crea sus propios agentes y automatizaciones, y nada se conecta.',
              'Se pone a un perfil muy técnico que no entiende la lógica del negocio. El proyecto muere.',
              'Se usa IA donde bastaba con ordenar el proceso, o un modelo enorme para una tarea chica.',
              'Se confunde al que sabe ejecutar el proceso con el dueño del proceso, que tiene que documentarlo, explicarlo y transferirlo.',
              'Se oculta información "por confidencial" y al final quedan huecos.',
              'Los pilotos no llegan a operar porque la gente no los usa.',
              'No hay fechas ni métricas. El proyecto se vuelve paisaje y sigue consumiendo dinero.',
            ],
          },
        ],
      },
      {
        heading: 'Cómo lo leemos con criterio',
        blocks: [
          {
            type: 'p',
            text: 'Ese rol es estratégico, no operativo de tecnología. No tiene que ser un ingeniero: puede ser alguien que conoce muy bien la organización, junto a un equipo técnico. Para Gerardo Riarte es un equipo que reúne criterio de negocio y criterio de desarrollo. No debería ser un perfil junior, porque el criterio viene de la experiencia, y su responsabilidad es hacerse cargo del proceso, no de tareas sueltas.',
          },
          {
            type: 'p',
            text: 'Antes de arrancar, dos preguntas: qué necesitas resolver y qué volumen tiene. Si la tarea ahorra tiempo o dinero a escala, es un proyecto. Si es algo que pasa cada tanto, ordena el proceso y listo. El episodio propone cuatro piezas para el proyecto:',
          },
          {
            type: 'steps',
            items: [
              { label: 'Diagnóstico y línea base', text: 'El proceso mapeado y una métrica de partida.' },
              { label: 'Construcción en equipo', text: 'Versiones que se puedan usar, probadas con casos reales.' },
              { label: 'Producción acotada', text: 'Usuarios reales y registro de las excepciones.' },
              { label: 'Medición y decisión', text: 'Escalar, ajustar o cerrar el proyecto.' },
            ],
          },
          {
            type: 'p',
            text: 'Gerardo suma dos condiciones: un dueño con compromiso de la dirección, que baje la línea a quien ejecuta, y fechas. Sin fecha, el proyecto muere. Y una advertencia: lo que se hizo mal durante años no se arregla en un mes. La disposición de las personas pesa tanto como la tecnología.',
          },
        ],
      },
    ],
    question: 'En tu empresa, ¿quién entiende a la vez cómo funciona el negocio y qué puede hacer la IA con él?',
    faq: [
      {
        q: '¿Qué es un FDE?',
        a: 'Es la persona o el equipo que entiende el negocio, ordena el proceso y construye con IA dentro de la empresa hasta que la solución funciona. Une criterio de negocio con criterio técnico.',
      },
      {
        q: '¿Tiene que ser un ingeniero?',
        a: 'No necesariamente. Puede ser alguien que conoce muy bien la organización, trabajando con un equipo técnico. Un perfil técnico que no entiende la lógica del negocio suele llevar el proyecto al fracaso.',
      },
      {
        q: '¿Toda necesidad de la empresa requiere IA?',
        a: 'No. A veces basta con ordenar el proceso. La IA tiene sentido cuando la tarea tiene volumen y el ahorro de tiempo o dinero es a escala.',
      },
      {
        q: '¿Cómo evito que un piloto de IA se quede en piloto?',
        a: 'Con un dueño del proceso, compromiso de la dirección, una métrica de partida, fechas y una decisión al final: escalar, ajustar o cerrar.',
      },
    ],
    cta: {
      title: '¿Quién conoce cómo decide tu empresa?',
      text: 'El Judgment Audit mapea en 5 días hábiles cómo decide un área: qué señales mira, qué reglas aplica y qué depende hoy de una sola cabeza. Terminas con un plan de 3 a 5 iniciativas priorizadas.',
    },
  },
];

export function getCapsula(slug: string): Capsula | undefined {
  return CAPSULAS.find((c) => c.slug === slug);
}

/** Minutos de lectura estimados (unas 200 palabras por minuto). */
export function readingMinutes(c: Capsula): number {
  const texts: string[] = [...c.summary, c.question];
  for (const section of c.sections) {
    texts.push(section.heading);
    for (const b of section.blocks) {
      if (b.type === 'p' || b.type === 'quote') texts.push(b.text);
      else if (b.type === 'figura') texts.push(b.caption);
      else if (b.type === 'list') texts.push(...b.items);
      else texts.push(...b.items.map((i) => `${i.label} ${i.text}`));
    }
  }
  for (const f of c.faq) texts.push(f.q, f.a);
  const words = texts.join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Ruta de la portada dibujada de una cápsula sin video. */
export function capsulaCoverPath(slug: string) {
  return `/portadas/capsulas/${slug}.png`;
}

/** Texto alternativo de la portada: qué muestra la ilustración y sus textos. */
export function capsulaCoverAlt(c: Capsula): string {
  const cover = c.cover;
  if (!cover) return `Portada de la cápsula: ${c.title}`;
  const n = (x: CoverNode) => `${x.eyebrow}: ${x.label}`;
  switch (cover.escena) {
    case 'prisma':
      return `Ilustración de un prisma. Entra un solo haz de luz (${n(cover.entra)}) y sale partido en dos: ${n(cover.a)} y ${n(cover.b)}.`;
    case 'puerta':
      return `Ilustración de una persona en una puerta abierta (${n(cover.entra)}). Arriba, ${n(cover.falta)}. Del otro lado, una burbuja de chat en espera: ${n(cover.espera)}.`;
    case 'embudo':
      return `Ilustración de un embudo. Arriba entra mucho (${n(cover.entra)}), abajo sale poco (${n(cover.sale)}) y por una grieta se escapa algo: ${n(cover.fuga)}.`;
    case 'reloj':
      return `Ilustración de un reloj de arena. Arriba, ${n(cover.llega)}. En el medio, ${n(cover.espera)}. Abajo, ${n(cover.pierde)}.`;
    case 'balanza':
      return `Ilustración de una balanza. En un plato, ${n(cover.a)}. En el otro, ${n(cover.b)}. En el centro, ${n(cover.decide)}.`;
    case 'iceberg':
      return `Ilustración de un iceberg. Arriba del agua, ${n(cover.seVe)}. Debajo, mucho más grande, ${n(cover.noSeVe)}.`;
    case 'camino':
      return `Ilustración de un camino que se pierde en el horizonte. Atrás, ${n(cover.atras)}. A mitad de camino, un mojón: ${n(cover.mojon)}. En el horizonte sale el sol: ${n(cover.horizonte)}.`;
  }
}

/** Cápsulas que repiten escena de portada. Debe quedar vacío: cada portada tiene su propia ilustración. */
export function capsulaCoverDuplicates(): string[] {
  const seen = new Map<string, string>();
  const dup: string[] = [];
  for (const c of CAPSULAS) {
    if (!c.cover) continue;
    const prev = seen.get(c.cover.escena);
    if (prev) dup.push(`"${c.slug}" repite la escena "${c.cover.escena}" de "${prev}"`);
    else seen.set(c.cover.escena, c.slug);
  }
  return dup;
}

export type FiguraFormato = 'ancho' | 'alto';

/** Figuras de una cápsula, en el orden en que aparecen. */
export function capsulaFiguras(c: Capsula): CapsulaFigura[] {
  return c.sections.flatMap((s) => s.blocks.flatMap((b) => (b.type === 'figura' ? [b.figura] : [])));
}

/** Ruta de una figura dibujada. */
export function capsulaFiguraPath(slug: string, id: string, formato: FiguraFormato) {
  return `/figuras/capsulas/${slug}--${id}-${formato}.png`;
}

/** Figuras con `id` repetido dentro de su cápsula. Debe quedar vacío. */
export function capsulaFiguraDuplicates(): string[] {
  const dup: string[] = [];
  for (const c of CAPSULAS) {
    const seen = new Set<string>();
    for (const f of capsulaFiguras(c)) {
      if (seen.has(f.id)) dup.push(`"${c.slug}" repite la figura "${f.id}"`);
      seen.add(f.id);
    }
  }
  return dup;
}

/** Texto alternativo de una figura: todo lo que dice el diagrama, en orden. */
export function capsulaFiguraAlt(f: CapsulaFigura): string {
  switch (f.tipo) {
    case 'decision': {
      const pasos = f.pasos
        .map((p, i) => `Pregunta ${i + 1}: ${p.pregunta} Si la respuesta es ${p.sale === 'si' ? 'sí' : 'no'}: ${p.salida}.`)
        .join(' ');
      return `Diagrama de decisión: ${f.titulo}. Entra: ${f.entrada}. ${pasos} Si pasa todas: ${f.final}.`;
    }
    case 'caminos': {
      const camino = (c: FiguraCamino) => `Camino "${c.titulo}": ${c.pasos.join(', luego ')}. Termina en: ${c.resultado}.`;
      const causa = f.causa ? ` La causa: ${f.causa}.` : '';
      return `Diagrama de dos caminos: ${f.titulo}. Parte de: ${f.inicio}.${causa} ${camino(f.caminos[0])} ${camino(f.caminos[1])}`;
    }
  }
}

/** Imagen principal: la miniatura del video o, si no hay video, la portada dibujada. */
export function capsulaImage(c: Capsula): string {
  return c.episode ? youtubeThumbnail(c.episode.youtubeId) : capsulaCoverPath(c.slug);
}

export function youtubeThumbnail(id: string) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function youtubeWatchUrl(id: string) {
  return `https://www.youtube.com/watch?v=${id}`;
}
