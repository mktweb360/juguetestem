import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { posts, getPostBySlug } from "@/data/posts";
import { getProductBySlug, amazonLink, isUnavailableAsin } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import BlogSidebar from "@/components/BlogSidebar";
import AdSenseAd from "@/components/AdSenseAd";
import ArticleToc from "@/components/ArticleToc";
import { anchorId } from "@/lib/anchors";
import { pickPromo, promoUrl } from "@/lib/promo";

export async function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  return {
    title: post.seoTitle ?? post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
  };
}

interface ArticleSection {
  heading?: string;
  text?: string;
  list?: string[];
  pros?: string[];
  cons?: string[];
  cta?: { asin: string; label?: string };
  picks?: { asin: string; name: string; text: string }[];
  table?: { headers: string[]; rows: string[][] };
  faqs?: { q: string; a: string }[];
  links?: { href: string; text: string }[];
}

const articleSources: Record<string, { label: string; url: string }[]> = {
  "juegos-mesa-cooperativos-ninos-edad-como-elegir": [
    {"label": "Eriksson et al. (2021) — The behavioral effects of cooperative and competitive board games in preschoolers (PubMed; consultado el 11/11/2026)", "url": "https://pubmed.ncbi.nlm.nih.gov/33543787/"},
    {"label": "Toppe, Hardecker y Haun — Playing a cooperative game promotes preschoolers' sharing with third-parties, but not social inclusion (PLoS One, 2019; consultado el 11/11/2026)", "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6699707/"}
  ],
  "elegir-juguetes-segun-etapa-desarrollo": [
    {
      "label": "AEP (En Familia) — Juego y juguetes",
      "url": "https://www.aeped.es/enfamilia/salud-en-familia/juego-juguetes"
    },
    {
      "label": "OPS/OMS (2019) — Para crecer sanos, los niños tienen que pasar menos tiempo sentados y jugar más",
      "url": "https://www.paho.org/es/noticias/24-4-2019-para-crecer-sanos-ninos-tienen-que-pasar-menos-tiempo-sentados-jugar-mas"
    },
    {
      "label": "OMS (2020) — Cada movimiento cuenta para mejorar la salud",
      "url": "https://www.who.int/es/news/item/25-11-2020-every-move-counts-towards-better-health-says-who"
    },
    {
      "label": "CDC — Indicadores del desarrollo a los 18 meses",
      "url": "https://www.cdc.gov/act-early/es/milestones/18-months.html"
    },
    {
      "label": "CDC — Indicadores del desarrollo a los 2 años",
      "url": "https://www.cdc.gov/act-early/es/milestones/2-years.html"
    },
    {
      "label": "CDC — Indicadores del desarrollo a los 30 meses",
      "url": "https://www.cdc.gov/act-early/es/milestones/30-months.html"
    },
    {
      "label": "CDC — Indicadores del desarrollo a los 3 años",
      "url": "https://www.cdc.gov/act-early/es/milestones/3-years.html"
    },
    {
      "label": "CDC — Indicadores del desarrollo a los 4 años",
      "url": "https://www.cdc.gov/act-early/es/milestones/4-years.html"
    },
    {
      "label": "CDC — Indicadores del desarrollo a los 5 años",
      "url": "https://www.cdc.gov/act-early/es/milestones/5-years.html"
    },
    {
      "label": "Consumo Responde (Junta de Andalucía) — Recomendaciones para la compra y elección de juguetes",
      "url": "https://www.consumoresponde.es/recomendaciones-compra-eleccion-juguetes"
    },
    {
      "label": "AEP (En Familia) — Las pantallas en el cerebro de la infancia y adolescencia",
      "url": "https://enfamilia.aeped.es/noticias/las-pantallas-en-el-cerebro-infancia-y-adolescencia"
    }
  ],
  "experimentos-caseros-seguros-ninos": [
    {
      "label": "Royal Society of Chemistry — Bubble volcanoes (experimento para 9-14 años)",
      "url": "https://edu.rsc.org/resources/bubble-volcanoes/2026.article"
    },
    {
      "label": "Royal Society of Chemistry — Kitchen roll chromatography (Primary Science)",
      "url": "https://edu.rsc.org/primary-science/kitchen-roll-chromatography/4012057.article"
    },
    {
      "label": "Royal Society of Chemistry — Investigating surface tension with milk (Primary Science)",
      "url": "https://edu.rsc.org/primary-science/investigating-surface-tension-with-milk/4012059.article"
    },
    {
      "label": "Royal Society of Chemistry — Colourful chemistry: rainbow density column y homemade lava lamp",
      "url": "https://edu.rsc.org/outreach/colourful-chemistry/1606.article"
    },
    {
      "label": "Ministerio de Justicia — Servicio de Información Toxicológica (SIT), teléfono 91 562 04 20",
      "url": "https://www.mjusticia.gob.es/es/institucional/organismos/instituto-nacional/servicios/servicio-informacion/servicio-informacion1"
    }
  ],
  "tiempo-pantalla-ninos-alternativas-juguetes": [
    {
      "label": "OPS/OMS (2019) — Para crecer sanos, los niños tienen que pasar menos tiempo sentados y jugar más (directrices de la OMS para menores de 5 años)",
      "url": "https://www.paho.org/es/noticias/24-4-2019-para-crecer-sanos-ninos-tienen-que-pasar-menos-tiempo-sentados-jugar-mas"
    },
    {
      "label": "AEP — Actualización del Plan Digital Familiar (nota de prensa, 5 de diciembre de 2024)",
      "url": "https://aeped.es/sites/default/files/20241205_ndp_aep_actualizacion_plan_digital_familiar_def.pdf"
    },
    {
      "label": "AEP (En Familia) — Juego y juguetes",
      "url": "https://www.aeped.es/enfamilia/salud-en-familia/juego-juguetes"
    },
    {
      "label": "Consumer — Así deben usar niños, niñas y adolescentes las pantallas, según la evidencia científica (marzo de 2025)",
      "url": "https://www.consumer.es/?p=440625"
    },
    {
      "label": "AEP — Plan Digital Familiar",
      "url": "https://plandigitalfamiliar.aeped.es/plandigitalfamiliar.php"
    },
    {
      "label": "OMS (2020) — Cada movimiento cuenta para mejorar la salud",
      "url": "https://www.who.int/es/news/item/25-11-2020-every-move-counts-towards-better-health-says-who"
    },
    {
      "label": "CDC — Indicadores del desarrollo a los 5 años",
      "url": "https://www.cdc.gov/act-early/es/milestones/5-years.html"
    }
  ],
  "seguridad-juguetes-marcado-ce-edad-piezas-pequenas": [
    {
      "label": "BOE — Real Decreto 1205/2011, de 26 de agosto, sobre la seguridad de los juguetes (texto consolidado)",
      "url": "https://www.boe.es/eli/es/rd/2011/08/26/1205/con"
    },
    {
      "label": "EUR-Lex — Directiva 2009/48/CE sobre la seguridad de los juguetes",
      "url": "https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32009L0048"
    },
    {
      "label": "AEP (En Familia) — Juego y juguetes (apartado de seguridad)",
      "url": "https://www.aeped.es/enfamilia/salud-en-familia/juego-juguetes"
    },
    {
      "label": "Consumo Responde (Junta de Andalucía) — Recomendaciones para la compra y elección de juguetes",
      "url": "https://www.consumoresponde.es/recomendaciones-compra-eleccion-juguetes"
    },
    {
      "label": "Comisión Europea — Safety Gate, sistema de alerta rápida de la UE para productos no alimentarios peligrosos",
      "url": "https://ec.europa.eu/safety-gate-alerts/screen/webReport"
    }
  ],
  "regalos-bebe-1-ano-navidad": [
    {label: "CDC — Indicadores del desarrollo a 1 año de edad", url: "https://www.cdc.gov/act-early/es/milestones/1-year.html"},
    {label: "CDC — Indicadores del desarrollo a los 15 meses", url: "https://www.cdc.gov/act-early/es/milestones/15-months.html"},
    {label: "CDC — Indicadores del desarrollo a los 18 meses", url: "https://www.cdc.gov/act-early/es/milestones/18-months.html"},
    {label: "BOE — Real Decreto 1205/2011, de 26 de agosto, sobre la seguridad de los juguetes (texto consolidado)", url: "https://www.boe.es/eli/es/rd/2011/08/26/1205/con"},
    {label: "EUR-Lex — Directiva 2009/48/CE sobre la seguridad de los juguetes", url: "https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32009L0048"},
  ],
  "juego-simbolico-juguetes-por-edad": [
    {label: "CDC — Indicadores del desarrollo a los 18 meses", url: "https://www.cdc.gov/act-early/es/milestones/18-months.html"},
    {label: "CDC — Indicadores del desarrollo a los 2 años", url: "https://www.cdc.gov/act-early/es/milestones/2-years.html"},
    {label: "CDC — Indicadores del desarrollo a los 30 meses", url: "https://www.cdc.gov/act-early/es/milestones/30-months.html"},
    {label: "CDC — Indicadores del desarrollo a los 4 años", url: "https://www.cdc.gov/act-early/es/milestones/4-years.html"},
    {label: "UNICEF y LEGO Foundation (2018) — Learning through Play: el aprendizaje a través del juego en la educación infantil", url: "https://www.unicef.org/sites/default/files/2018-12/UNICEF-Lego-Foundation-Learning-through-Play.pdf"},
    {label: "BOE — Real Decreto 1205/2011, de 26 de agosto, sobre la seguridad de los juguetes (texto consolidado)", url: "https://www.boe.es/eli/es/rd/2011/08/26/1205/con"},
  ],
  "calendario-adviento-ninos-sin-chocolate": [
    {label: "BOE — Real Decreto 1205/2011, de 26 de agosto, sobre la seguridad de los juguetes (texto consolidado)", url: "https://www.boe.es/eli/es/rd/2011/08/26/1205/con"},
    {label: "EUR-Lex — Directiva 2009/48/CE sobre la seguridad de los juguetes", url: "https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32009L0048"},
  ],
  "como-jugar-virus-juego-cartas-reglas": [
    { label: "Tranjis Games — editorial de Virus! (reglamento incluido en la caja del juego)", url: "https://www.tranjisgames.com/" },
    { label: "Tranjis Games — Virus! 2 Evolution (expansión)", url: "https://tranjisgames.com/shop/trg-012evo-virus-2-evolution-1105" },
  ],
  "juegos-aprender-matematicas-ninos-por-edad": [
    { label: "Siegler y Ramani (2008) — Playing linear numerical board games promotes low-income children's numerical development, Developmental Science", url: "https://onlinelibrary.wiley.com/doi/10.1111/j.1467-7687.2008.00714.x" },
    { label: "Verdine et al. (2014) — Deconstructing Building Blocks: Preschoolers' Spatial Assembly Performance Relates to Early Mathematical Skills, Child Development (ERIC)", url: "https://eric.ed.gov/?id=EJ1027544" },
    { label: "BOE — Real Decreto 157/2022, ordenación y enseñanzas mínimas de la Educación Primaria", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2022-3296" },
  ],
  "mejores-kits-ciencia-ninos": [
    { label: "UNICEF y LEGO Foundation (2018) — Learning through Play: el aprendizaje a través del juego en la educación infantil", url: "https://www.unicef.org/sites/default/files/2018-12/UNICEF-Lego-Foundation-Learning-through-Play.pdf" },
    { label: "AIJU — Centro Tecnológico del Juguete, seguridad y calidad", url: "https://www.aiju.es/" },
  ],
  "mejores-juegos-mesa-familia": [
    { label: "UNICEF y LEGO Foundation (2018) — Learning through Play: el aprendizaje a través del juego en la educación infantil", url: "https://www.unicef.org/sites/default/files/2018-12/UNICEF-Lego-Foundation-Learning-through-Play.pdf" },
    { label: "AIJU — Juguetes educativos y evaluación de calidad", url: "https://www.aiju.es/" },
  ],
  "introduccion-programacion-ninos": [
    { label: "BOE — Real Decreto 157/2022, enseñanzas mínimas de Educación Primaria (incluye la competencia digital)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2022-3296" },
  ],
  "juguetes-educativos-1-ano": [
    { label: "CDC — Indicadores del desarrollo a 1 año de edad", url: "https://www.cdc.gov/act-early/es/milestones/1-year.html" },
    { label: "CDC — Indicadores del desarrollo a los 15 meses", url: "https://www.cdc.gov/act-early/es/milestones/15-months.html" },
    { label: "CDC — Indicadores del desarrollo a los 18 meses", url: "https://www.cdc.gov/act-early/es/milestones/18-months.html" },
    { label: "CDC — Indicadores del desarrollo a los 2 años", url: "https://www.cdc.gov/act-early/es/milestones/2-years.html" },
    { label: "BOE — Real Decreto 1205/2011, de 26 de agosto, sobre la seguridad de los juguetes (texto consolidado)", url: "https://www.boe.es/eli/es/rd/2011/08/26/1205/con" },
    { label: "EUR-Lex — Directiva 2009/48/CE sobre la seguridad de los juguetes", url: "https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32009L0048" },
  ],
  "regalos-ninos-2-3-anos": [
    { label: "CDC — Indicadores del desarrollo a los 2 años", url: "https://www.cdc.gov/act-early/es/milestones/2-years.html" },
    { label: "CDC — Indicadores del desarrollo a los 30 meses", url: "https://www.cdc.gov/act-early/es/milestones/30-months.html" },
    { label: "CDC — Indicadores del desarrollo a los 3 años", url: "https://www.cdc.gov/act-early/es/milestones/3-years.html" },
    { label: "BOE — Real Decreto 1205/2011, de 26 de agosto, sobre la seguridad de los juguetes (texto consolidado)", url: "https://www.boe.es/eli/es/rd/2011/08/26/1205/con" },
    { label: "EUR-Lex — Directiva 2009/48/CE sobre la seguridad de los juguetes", url: "https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32009L0048" },
  ],
  "pedagogias-alternativas-juguetes-montessori-waldorf-reggio": [
    {"label": "American Montessori Society (2025) — Montessori: la etapa de educación infantil, de 2½ a 6 años (folleto; consultado el 19/11/2026)", "url": "https://account.amshq.org/images/My_Images/ECOM/Brochures%20and%20Publications/AMS%20Early%20Childhood.pdf"},
    {"label": "American Montessori Society (2025) — El método Montessori: entorno preparado y materiales (folleto; consultado el 19/11/2026)", "url": "https://account.amshq.org/images/My_Images/ECOM/Brochures%20and%20Publications/AMS%20Bold%20Fresh%20brochure.pdf"},
    {"label": "Waldorf Education (AWSNA) — What is Waldorf Education? (consultado el 19/11/2026)", "url": "https://www.waldorfeducation.org/what-is-waldorf-education/"},
    {"label": "Steiner Waldorf Schools Fellowship — Steiner kindergartens (consultado el 19/11/2026)", "url": "https://www.steinerwaldorf.org/how-steiner-kindergartens-supported-children-and-families-in-lockdown/"},
    {"label": "Reggio Children — The Reggio Emilia Approach (consultado el 19/11/2026)", "url": "https://www.reggiochildren.it/en/reggio-emilia-approach/"},
    {"label": "Reggio Children — Cronología del enfoque Reggio Emilia (consultado el 19/11/2026)", "url": "https://www.reggiochildren.it/en/reggio-emilia-approach/timeline-en/"},
  ],
  "cama-montessori-como-elegir": [
    { label: "Asociación Española de Pediatría (En Familia) — Síndrome de muerte súbita del lactante: consejos para la prevención hasta los 12 meses", url: "https://www.aeped.es/enfamilia/salud-en-familia/sindrome-muerte-subita-lactante" },
    { label: "UNE — UNE-EN 716-1:2018+AC:2019. Mobiliario. Cunas y cunas plegables de uso doméstico para niños. Parte 1: Requisitos de seguridad", url: "https://www.une.org/encuentra-tu-norma/busca-tu-norma/norma?c=N0061951" },
    { label: "UNE — UNE-EN 747-1:2024. Mobiliario. Literas y camas altas. Parte 1: Requisitos de seguridad, resistencia y durabilidad", url: "https://www.une.org/encuentra-tu-norma/busca-tu-norma/norma?c=N0073783" },
  ],
  "juguetes-stem-sin-pantallas-ideas-por-edad": [
    {"label": "OPS/OMS (2019) — Para crecer sanos, los niños tienen que pasar menos tiempo sentados y jugar más (directrices de la OMS para menores de 5 años)", "url": "https://www.paho.org/es/noticias/24-4-2019-para-crecer-sanos-ninos-tienen-que-pasar-menos-tiempo-sentados-jugar-mas"},
  ],
};

const articleContent: Record<string, ArticleSection[]> = {
  "juegos-mesa-cooperativos-ninos-edad-como-elegir": [
    {"text": "En un juego de mesa cooperativo no gana un jugador: ganan o pierden todos a la vez contra el propio juego, que suele ser un reloj, un animal que avanza o un villano que escapa. Para los más pequeños, eso cambia la experiencia de perder: ya no hay un perdedor concreto. Pero conviene separar lo que está demostrado de lo que se repite sin comprobar: la investigación sobre si estos juegos hacen a los niños más cooperativos o generosos es más matizada de lo que dicen muchas guías. Esta es una selección de tres juegos cooperativos de nuestro catálogo, por edad, con lo que la ciencia permite afirmar y cómo jugarlos para que funcionen."},
    {"heading": "Qué dice la investigación sobre los juegos cooperativos", "text": "La evidencia es mixta. En un estudio con 65 niños de entre cuatro y seis años que jugaron en grupos de cuatro durante seis semanas, el tipo de juego, cooperativo o competitivo, no cambió su conducta cooperativa, prosocial ni antisocial, aunque los preescolares disfrutaron más con los cooperativos, que los autores citan como posible motivo para preferirlos (Eriksson et al., 2021). En otro trabajo, con parejas de niños de cuatro y cinco años y diez minutos de juego, compartieron menos con un tercero tras jugar de forma competitiva que tras hacerlo de forma cooperativa, pero la inclusión social y el juego libre posterior no se distinguieron (Toppe, Hardecker y Haun, 2019).", "list": ["Lo que sí sugieren los estudios: los preescolares del estudio disfrutaron más con los juegos cooperativos que con los competitivos.", "Lo que no está claro: que un juego cooperativo, por sí solo, convierta a un niño en más generoso o menos competitivo fuera del juego.", "Conclusión práctica: elígelos por la experiencia de juego, sobre todo con niños que se frustran al perder, y no esperes un cambio de carácter."]},
    {"heading": "Tres juegos cooperativos por edad", "text": "Las edades son las que indica el fabricante o el vendedor; el niño concreto manda. Los tres son cooperativos y se pueden jugar en familia.", "picks": [{"asin": "B00D6JM5EQ", "name": "HABA Mis Primeros Juegos: Primer Frutal", "text": "Desde 24 meses según el fabricante. Se tira un dado de colores y símbolos para recoger fruta de cuatro árboles antes de que el cuervo Teo llegue al final del camino. Primer contacto con turnos, colores y conteo; hacia los 4 años pedirá un juego con más reglas."}, {"asin": "B07B37TT7F", "name": "Goula Los 3 Cerditos", "text": "Desde 2 años. Tiene modalidad cooperativa, en la que todos ayudan a los cerditos a llegar a casa antes que el lobo, y competitiva, para cuando el niño ya quiera ganar. Piezas de madera, aunque se queda corto hacia los 4 o 5 años."}, {"asin": "B07Q4X195G", "name": "Ludilo Pillado", "text": "Desde 5 años y de 2 a 4 jugadores. Todos colaboran para descubrir al sospechoso antes de que el zorro escape, usando pistas y un decodificador; las partidas duran unos 20 minutos. Los más pequeños necesitarán ayuda con el decodificador."}]},
    {"heading": "2 a 4 años: ganar y perder juntos", "text": "A esta edad el valor de un juego cooperativo está en aprender lo básico: esperar el turno, seguir una regla y aceptar que a veces el cuervo llega al final. Con un juego como Primer Frutal o Los 3 Cerditos, el adulto juega como un jugador más, no como árbitro, y se celebra el resultado sea cual sea. No hace falta insistir en las reglas exactas: si el niño se salta un turno o cambia la forma de jugar, lo importante es que siga entendiendo que el objetivo es común.", "links": [{"href": "/blog/juguetes-educativos-3-anos", "text": "Juguetes educativos para 3 años"}, {"href": "/blog/regalos-ninos-2-3-anos", "text": "Regalos para niños de 2 y 3 años"}]},
    {"heading": "5 a 7 años: cooperar con un plan", "text": "Cuando el niño ya sigue reglas más largas, un cooperativo de deducción como Ludilo Pillado le exige algo más: compartir pistas, escuchar al resto y decidir en equipo. Aquí aparece el problema típico del juego cooperativo, que un jugador, normalmente el mayor, decida por todos. Una pauta práctica, que es consejo editorial y no un resultado de estudio, es turnar quién propone el plan en cada ronda y dejar hablar al niño antes que al adulto."},
    {"heading": "Cuándo pasar a un juego competitivo", "text": "No es una carrera: se puede alternar. Cuando el niño pida ganar, o cuando el cooperativo le parezca fácil, tiene sentido probar un competitivo sencillo, y por eso Los 3 Cerditos trae las dos modalidades. Si el niño se enfada al perder, el cooperativo sigue siendo una buena forma de practicar sin que la derrota sea personal. Para dar el siguiente paso, mira nuestra guía de juegos de mesa educativos para primaria y la de juegos de mesa para toda la familia.", "links": [{"href": "/blog/juegos-mesa-educativos-primaria", "text": "Juegos de mesa educativos para primaria"}, {"href": "/blog/mejores-juegos-mesa-familia", "text": "Mejores juegos de mesa para la familia"}]},
    {"heading": "Cómo jugar para que funcione", "list": ["Elige partidas cortas: a esta edad, 15 o 20 minutos son suficientes.", "Explica el objetivo común antes de empezar: «ganamos si…» y «perdemos si…».", "Deja que el niño decida de verdad, aunque el plan no sea el más eficaz.", "Celebra el esfuerzo del equipo, no solo el resultado.", "Guarda el juego completo: las piezas pequeñas y las cartas se pierden con facilidad."]},
    {"heading": "Seguridad y edad", "text": "Respeta la edad indicada por el fabricante y comprueba que el juego lleve marcado CE. Los juegos para menores de tres años no deben tener piezas pequeñas; si hay hermanos mayores en casa, guarda aparte los juegos con piezas pequeñas. En nuestra guía sobre el marcado CE y las piezas pequeñas tienes cómo comprobarlo.", "links": [{"href": "/blog/seguridad-juguetes-marcado-ce-edad-piezas-pequenas", "text": "Seguridad de los juguetes: marcado CE, edad y piezas pequeñas"}]},
    {"faqs": [{"q": "¿Los juegos cooperativos hacen que los niños sean más cooperativos?", "a": "La evidencia es mixta. En un estudio con niños de 4 a 6 años durante seis semanas, el tipo de juego no cambió la conducta cooperativa ni la prosocial, aunque los niños disfrutaron más con los cooperativos (Eriksson et al., 2021). Otro estudio encontró que tras jugar en cooperación compartieron más con un tercero que tras jugar en competición (Toppe et al., 2019). Son efectos pequeños y dependen del contexto."}, {"q": "¿A qué edad puede jugar un niño a un juego cooperativo?", "a": "Los juegos cooperativos para primera infancia que recogemos, como Primer Frutal o Los 3 Cerditos, están indicados por sus fabricantes desde los 2 años. Para uno de deducción como Ludilo Pillado la edad indicada es de 5 años. Comprueba siempre la edad que figura en la caja."}, {"q": "¿Qué pasa si siempre decide el adulto en el juego cooperativo?", "a": "Es un problema habitual. Conviene turnar quién propone el plan en cada ronda y dejar que el niño hable primero. Esto es consejo editorial, no un resultado de investigación."}, {"q": "¿Y si el niño se frustra cuando pierden todos?", "a": "Perder en equipo no evita la frustración. Recuerda que el objetivo es disfrutar jugando: celebra lo que ha salido bien y propón repetir. Si la frustración es intensa o frecuente, puede ser útil comentarlo con su pediatra o su centro escolar."}]}
  ],
  "elegir-juguetes-segun-etapa-desarrollo": [
    {
      "text": "La edad que figura en la caja es un mínimo de seguridad, no un diagnóstico de lo que un niño necesita. Dos niños de 4 años pueden tener destrezas e intereses muy distintos, y el mismo niño puede dedicar semanas a un juguete «de pequeño» y abandonarlo de golpe. Esta guía propone elegir por etapas (0-3, 3-6, 6-9 y 9-12 años) a partir de lo que dicen la Asociación Española de Pediatría (AEP), la OMS y los CDC de Estados Unidos, y de la edad indicada por cada fabricante, sin prometer que un juguete acelere nada. Si algo del desarrollo de tu hijo te preocupa, la persona indicada es su pediatra."
    },
    {
      "heading": "La edad de la caja y la etapa del niño no son lo mismo",
      "text": "La edad del envase la fija el fabricante pensando sobre todo en la seguridad: por ejemplo, si hay piezas que un niño pequeño podría tragar. Dice poco sobre si el juguete le va a interesar. La AEP explica en su página de En Familia que el tipo de juego va cambiando con la edad y con las capacidades del niño, y que el adulto aporta las oportunidades para practicarlo en situaciones seguras. Para elegir regalos, recomienda que el juguete permita manipular, interactuar con los cuidadores, explorar y usar la imaginación. Con esa pauta y tres preguntas (qué sabe hacer ahora, qué está intentando aprender y con quién va a jugar) se acierta más que mirando solo el rango de edad."
    },
    {
      "heading": "De 0 a 3 años: manipular, moverse e imitar",
      "text": "Es la etapa con más cambios en menos tiempo, así que conviene revisar los juguetes cada pocos meses. Para los más pequeños, la AEP recomienda juegos de manipulación: puzles sencillos, cubiletes y bloques para apilar, juguetes para golpear como tambores y xilófonos, y cubo y pala en el parque. La OMS añade que un bebé de menos de un año debe estar activo varias veces al día, sobre todo con juego interactivo en el suelo, y que de 1 a 4 años conviene sumar al menos 180 minutos diarios de actividad física de cualquier intensidad. Los indicadores de los CDC dibujan cómo cambia el juego: hacia los 18 meses el niño imita tareas de casa, a los 2 años juega con más de un juguete a la vez y a los 30 meses empieza a jugar de forma imaginaria, por ejemplo dando de comer a una muñeca con un bloque de madera.",
      "list": [
        "Hasta los 12 meses: objetos que pueda agarrar, golpear y llevarse a la boca (con la edad mínima del fabricante bien comprobada) y mucho suelo para moverse.",
        "De 1 a 2 años: encajables, apilables, juguetes de arrastre y primeros puzles con pomo.",
        "De 2 a 3 años: bloques grandes, cocinita, muñecos y vehículos para imitar, y pelotas.",
        "En todos los casos, mira que ninguna pieza se pueda tragar."
      ],
      "cta": {
        "asin": "B07XDRVG99",
        "label": "Ver el arcoíris XL de small foot →"
      }
    },
    {
      "text": "Un ejemplo del catálogo es el arcoíris de madera XL de small foot, con 12 arcos y 2 bolas y recomendado por el fabricante desde los 12 meses: primero se apila, luego se encaja como puzle y más tarde sirve de túnel en el juego simbólico.",
      "links": [
        {
          "href": "/blog/juguetes-0-2-anos-desarrollo",
          "text": "Juguetes para bebés de 0 a 2 años: guía de desarrollo"
        }
      ]
    },
    {
      "heading": "De 3 a 6 años: imaginar, construir y aprender a seguir reglas",
      "text": "Según los CDC, a los 3 años la mayoría de los niños nota a otros niños y se une a su juego; a los 4 imagina ser otra persona o cosa, y a los 5 sigue las reglas o espera su turno en un juego con otros niños y presta atención durante 5 a 10 minutos a una actividad (el tiempo de pantalla no cuenta para ese indicador). También ensartan cuentas a los 3 y se abotonan algunos botones a los 5: es la etapa de la motricidad fina. La AEP señala que el juego imaginativo favorece el lenguaje, la autorregulación y el pensamiento simbólico, y que los bloques y los puzles ayudan a desarrollar las habilidades motoras y del lenguaje. Encajan bien los disfraces y el juego simbólico, la construcción libre, los puzles de dificultad creciente y los primeros juegos de mesa con pocas reglas y partidas cortas, que sirven para practicar el turno y aceptar que no siempre se gana. Ubongo Junior, del catálogo, es un juego de piezas geométricas para 4-7 años que según su ficha incluye modo cooperativo, útil para empezar sin competir.",
      "cta": {
        "asin": "B089WJV1NT",
        "label": "Ver Ubongo Junior →"
      },
      "links": [
        {
          "href": "/blog/juego-simbolico-juguetes-por-edad",
          "text": "Juego simbólico: cocinitas, médicos, herramientas y tiendas, por edades"
        }
      ]
    },
    {
      "heading": "De 6 a 9 años: reglas, estrategia y proyectos",
      "text": "Los indicadores de los CDC terminan a los 5 años, así que a partir de aquí conviene fijarse en lo que el niño hace en casa y en el colegio. Consumo Responde, el servicio de información de la Junta de Andalucía, orienta para la franja de 6 a 10 años hacia puzles más complejos, juguetes de construcción e imitación, juegos con reglas, juegos de habilidad y deportivos, y libros. La OMS recomienda a niños y adolescentes una media de 60 minutos de actividad física al día, así que un balón o una bicicleta también son material de juego. Es buena edad para la estrategia ligera con partidas de media hora, como Catán Junior (desde 6 años y para 2-4 jugadores, según su ficha), y para proyectos que duren varias sesiones: una maqueta, un circuito de canicas o un libro de experimentos.",
      "cta": {
        "asin": "B07WC54XF8",
        "label": "Ver Catán Junior →"
      },
      "links": [
        {
          "href": "/blog/juguetes-educativos-6-anos",
          "text": "Juguetes educativos para niños de 6 años"
        }
      ]
    },
    {
      "heading": "De 9 a 12 años: retos con resultado visible",
      "text": "En esta etapa muchos niños se sienten mayores para lo que antes les gustaba y todavía no son adolescentes. Consumo Responde menciona, a partir de los 10 años, juegos de rol y de estrategia, material deportivo, cámaras, videojuegos educativos y novelas. Lo que suele funcionar son los retos cuyo resultado se ve: un kit de química con instrucciones, un modelo de muchas piezas, un juego de estrategia con reglas largas o un instrumento. El Intro to Chemistry de Thames & Kosmos, con 27 experimentos para 8-12 años, es un ejemplo del catálogo; su ficha advierte de que requiere vigilancia de un adulto y de que las instrucciones están sobre todo en inglés. Si a esta edad el niño pide móvil o consola, la AEP recomienda pactar horarios y normas, supervisar contenidos y retrasar el teléfono propio siempre que sea posible.",
      "cta": {
        "asin": "B0CDM16V5N",
        "label": "Ver el kit Intro to Chemistry →"
      },
      "links": [
        {
          "href": "/blog/tiempo-pantalla-ninos-alternativas-juguetes",
          "text": "Tiempo de pantalla en niños: pautas y alternativas"
        }
      ]
    },
    {
      "heading": "Antes de comprar: cinco comprobaciones",
      "list": [
        "Observa qué hace con lo que ya tiene: si lo domina, necesita un reto; si lo evita, quizá todavía es pronto.",
        "Prefiere juguetes con varios usos, como bloques o disfraces, a los que hacen una sola cosa y se agotan.",
        "Piensa en quién va a jugar con él. La AEP insiste en que la interacción con los cuidadores es lo que hace que el juego desarrolle el lenguaje, y apunta que los juguetes electrónicos, por sus características, no permiten interactuar con padres y otros niños.",
        "Lee la edad mínima y las advertencias del envase: son un requisito de seguridad, no una pauta comercial.",
        "Guarda la mitad de los juguetes y cámbialos cada pocas semanas; un juguete que vuelve parece nuevo."
      ],
      "links": [
        {
          "href": "/blog/como-elegir-juguete-educativo",
          "text": "Cómo elegir un juguete educativo de verdad"
        }
      ]
    },
    {
      "heading": "Conclusión",
      "text": "Esta semana, observa a tu hijo jugar veinte minutos sin intervenir y apunta qué hace con las manos, con quién habla y qué repite. Con esas tres notas, elige un solo juguete nuevo de la etapa que toca y retira el que haya dejado de usar. Si algo en su desarrollo te preocupa, llévalo a la consulta de su pediatra: los juguetes no sustituyen una valoración."
    },
    {
      "faqs": [
        {
          "q": "¿Qué hago si mi hijo no se interesa por los juguetes de su edad?",
          "a": "Es habitual que un niño vaya por delante en unas áreas y por detrás en otras. Prueba con un juguete de la etapa anterior o de la siguiente, sin dramatizar. Los CDC explican que sus indicadores son lo que hace la mayoría de los niños (el 75 % o más) a cada edad; si te preocupa, coméntalo con su pediatra."
        },
        {
          "q": "¿Cuántos juguetes necesita un niño?",
          "a": "No hay una cifra oficial. La AEP plantea la cuestión como de calidad: que los juguetes permitan manipular, explorar, imaginar e interactuar con otras personas. Pocos juguetes bien elegidos y rotados suelen dar más juego que un cuarto lleno."
        },
        {
          "q": "¿Sirven los juguetes electrónicos para aprender?",
          "a": "La AEP considera que, por sus características, los juguetes electrónicos no permiten la interacción con padres y otros niños, que es clave en el desarrollo. No hace falta evitarlos del todo, pero conviene que no sean la opción principal ni se usen sin compañía."
        },
        {
          "q": "¿Puedo fiarme de la edad que pone el envase?",
          "a": "Sí para la seguridad: es la edad mínima que el fabricante ha fijado y, en menores de 3 años, tiene que ver con las piezas pequeñas. Para saber si le gustará, fíjate además en lo que el niño sabe hacer y en lo que ya tiene en casa."
        }
      ]
    }
  ],
  "experimentos-caseros-seguros-ninos": [
    {
      "text": "Un buen experimento casero cabe en una mesa de cocina, usa ingredientes que ya tienes y deja al niño con una pregunta, no solo con una foto de espuma. Estos cinco están adaptados de actividades de la Royal Society of Chemistry (RSC), la sociedad científica británica de química, que las plantea para aula de primaria y primeros cursos de secundaria. Eso importa: en casa, con niños menores de 7 u 8 años, conviene que el adulto haga los pasos delicados y el niño observe, mezcle y explique lo que ve. Cada experimento incluye materiales, pasos, qué se aprende y qué cuidado tener."
    },
    {
      "heading": "Normas comunes antes de empezar",
      "list": [
        "Un adulto presente de principio a fin; hacedlo en una mesa que se pueda manchar y cubrid la superficie con periódico, como pide la RSC.",
        "Nada se prueba ni se bebe. Los recipientes y utensilios que uséis se friegan a fondo antes de volver a usarlos para comida.",
        "El vinagre es de bajo riesgo, pero la RSC advierte de que puede dañar los ojos o una herida: usad gafas de protección y, si salpica a los ojos, enjuagad con agua abundante.",
        "Los colorantes artificiales manchan la piel y la ropa: guantes desechables y ropa vieja.",
        "Si alguien traga algo que no debe, llamad al Servicio de Información Toxicológica (91 562 04 20, atiende las 24 horas todos los días del año) o al 112 si hay síntomas graves."
      ]
    },
    {
      "heading": "1. Volcán de burbujas",
      "text": "Materiales: una bandeja de magdalenas, una cucharilla, bicarbonato, vinagre blanco, cuatro colorantes alimentarios artificiales (la RSC señala que los naturales no tienen suficiente concentración) y papel de periódico. La RSC lo etiqueta para 9-14 años.",
      "list": [
        "Cubre la mesa con periódico y coloca la bandeja encima.",
        "Llena hasta la mitad cuatro huecos con vinagre.",
        "Añade 3 o 4 gotas de un colorante distinto en cada hueco.",
        "Echa una cucharada colmada de bicarbonato en cada uno y observa."
      ]
    },
    {
      "text": "Qué aprenden: el vinagre (un ácido) reacciona con el bicarbonato y produce dióxido de carbono, que se ve como burbujas. Como es más denso que el aire, el gas rebosa por el borde como si fuera lava, y la efervescencia para cuando se agota alguno de los dos ingredientes. Precauciones: el bicarbonato es de bajo riesgo y un aditivo alimentario autorizado; protege los ojos del vinagre y no mezcles nada más."
    },
    {
      "heading": "2. Cromatografía con papel de cocina",
      "text": "Materiales: rotuladores de punta de fieltro, papel de cocina, un vaso o cuenco, agua y tijeras. La RSC indica rotuladores no lavables y recomienda probar antes varias marcas de negro, porque no todas se separan igual; otras fuentes divulgativas dicen lo contrario sobre los lavables, así que lo más práctico es probar con dos o tres marcas y quedarte con la que separe mejor los colores. Es una actividad de la RSC para 9-11 años.",
      "list": [
        "Corta una tira larga de papel de cocina.",
        "Dibuja un punto de color a 2 o 3 centímetros de un extremo.",
        "Pon un poco de agua en el vaso, de modo que el nivel quede por debajo del punto, y apoya ese extremo en el agua dejando el resto colgando por el borde.",
        "Espera unos minutos y mira cómo el agua sube arrastrando los colores."
      ]
    },
    {
      "text": "Qué aprenden: la tinta de un rotulador suele ser una mezcla de varios colorantes y el agua arrastra cada uno a una distancia distinta, de modo que se separan. Eso es cromatografía, una técnica que usan los laboratorios para analizar mezclas. Precauciones: lava bien los utensilios antes de volver a usarlos con alimentos."
    },
    {
      "heading": "3. Leche de colores",
      "text": "Materiales: leche (vale cualquiera), un plato hondo plano, colorante alimentario, lavavajillas, un pincel o un bastoncillo y una pajita. La RSC la propone para 7-9 y 9-11 años.",
      "list": [
        "Vierte un poco de leche en el plato.",
        "Mezcla colorante con algo de leche, moja la pajita, tapa el extremo con el dedo y suelta unas gotas en el plato dejando espacio entre colores.",
        "Pon lavavajillas en el pincel, en el bastoncillo o en un dedo.",
        "Toca el centro de la leche con el lavavajillas y mira cómo se mueven los colores."
      ]
    },
    {
      "text": "Qué aprenden: la leche es una emulsión de grasa en agua y las moléculas del agua de la superficie se atraen formando una especie de piel (tensión superficial). El lavavajillas debilita esa atracción y los colores se extienden y giran. Precauciones: no se bebe la leche con colorante y jabón, y el colorante mancha."
    },
    {
      "heading": "4. Columna de densidad con líquidos de cocina",
      "text": "Materiales: un recipiente alto y transparente (la RSC sugiere una botella de refresco), miel, leche entera, lavavajillas, agua y aceite vegetal. La propuesta original de la RSC añade alcohol y aceite de lámpara; no los uses, no hacen falta y son inflamables. Edad de la RSC: 9-11 y 11-14 años; con niños menores, ayúdales a verter.",
      "list": [
        "Mide cantidades iguales de cada líquido para que las capas salgan del mismo tamaño.",
        "Vierte despacio, sin que toquen las paredes, la miel, la leche entera y el lavavajillas, por ese orden.",
        "Añade después, dejándolos resbalar por la pared, el agua y el aceite.",
        "Mira cómo se ordenan por capas y deja que el niño haga hipótesis antes de cada vertido."
      ]
    },
    {
      "text": "Qué aprenden: líquidos distintos tienen densidades distintas, es decir, volúmenes iguales con masas diferentes, y al verterlos despacio se colocan por capas según su densidad. Precauciones: la miel y el aceite son cómodos de manejar, pero el recipiente queda pegajoso y no es para beber; fregad con agua caliente."
    },
    {
      "heading": "5. Lámpara de lava casera",
      "text": "Materiales: un recipiente alto y transparente, aceite vegetal, agua, colorante alimentario y un trozo pequeño de pastilla efervescente (la RSC propone una de la marca Alka-Seltzer). Es el único de los cinco que necesita una precaución especial: la RSC pide valorar la seguridad con esa pastilla, que es un medicamento. La parte y la maneja solo el adulto, que la guarda después fuera del alcance de los niños. Si prefieres evitarla, quédate con los otros cuatro.",
      "list": [
        "Llena el recipiente unas tres cuartas partes con aceite.",
        "Añade agua hasta dejar dos dedos libres arriba.",
        "Echa unas 10 gotas de colorante y fíjate en qué líquido se tiñe.",
        "El adulto deja caer un trozo pequeño de pastilla y todos observan."
      ]
    },
    {
      "text": "Qué aprenden: el aceite y el agua no se mezclan y el colorante solo tiñe el agua; las burbujas de gas de la pastilla suben y arrastran gotas de agua coloreada a través del aceite. Precauciones: no se bebe nada del recipiente y el aceite no se tira por el fregadero: guárdalo en un recipiente cerrado y llévalo al punto limpio."
    },
    {
      "heading": "Cuando quieras más: libros y kits",
      "text": "Si a tu hijo le engancha y quiere seguir, hay libros con experimentos ya probados y kits con material medido. Tres del catálogo, con la edad indicada en su ficha:",
      "picks": [
        {
          "asin": "B0DSCJFN67",
          "name": "Thames & Kosmos Kids First Science Kit",
          "text": "12 experimentos de química con herramientas de tamaño infantil. Desde 5 años y con supervisión adulta; las instrucciones están sobre todo en inglés."
        },
        {
          "asin": "1409573672",
          "name": "Gran Libro de Experimentos de Ciencia (Usborne)",
          "text": "64 experimentos caseros ilustrados, en español, con lista de materiales y explicación. De 7 a 12 años."
        },
        {
          "asin": "8467732059",
          "name": "Mi Gran Libro de Experimentos (Susaeta)",
          "text": "120 páginas en espiral con experimentos sencillos de casa. Para 5-8 años, con un adulto."
        }
      ],
      "links": [
        {
          "href": "/blog/juguetes-stem-casa-sin-comprar",
          "text": "Juguetes STEM en casa sin comprar nada"
        },
        {
          "href": "/blog/kits-quimica-ninos-seguros-guia",
          "text": "Kits de química para niños: guía de seguridad"
        },
        {
          "href": "/blog/aprendizaje-basado-proyectos-casa",
          "text": "Aprendizaje basado en proyectos en casa"
        }
      ]
    },
    {
      "text": "Elige hoy uno solo, el que menos material necesite (la cromatografía o la leche de colores), y haz la pregunta antes de empezar: qué crees que va a pasar. Cuando termine, que el niño te lo explique con sus palabras y apúntalo en una hoja. Si repetís el experimento cambiando una cosa, ya estáis haciendo ciencia y no solo un truco."
    },
    {
      "faqs": [
        {
          "q": "¿A partir de qué edad pueden hacer experimentos caseros?",
          "a": "Las actividades de la RSC en las que nos basamos están pensadas para niños de unos 7 a 14 años en el aula. Con menores de esa edad es mejor que el adulto haga los pasos y el niño observe y explique."
        },
        {
          "q": "¿Son peligrosos el vinagre y el bicarbonato?",
          "a": "Ambos son de bajo riesgo, y el bicarbonato es un aditivo alimentario. Aun así, la RSC avisa de que el vinagre puede dañar los ojos o una herida, por lo que conviene usar gafas de protección."
        },
        {
          "q": "¿Qué hago si el niño traga parte de una mezcla?",
          "a": "Llama al Servicio de Información Toxicológica (91 562 04 20, 24 horas) y, si hay síntomas graves, al 112. Ten a mano el envase del producto utilizado."
        },
        {
          "q": "¿Puedo usar colorante natural en el volcán?",
          "a": "La RSC indica que los colorantes naturales no son lo bastante concentrados para ese experimento y propone colorantes artificiales de uso alimentario, que manchan: usa guantes."
        }
      ]
    }
  ],
  "tiempo-pantalla-ninos-alternativas-juguetes": [
    {
      "text": "Las cifras sobre pantallas cambian según quién las publique y en qué año, y eso desconcierta a muchas familias. Esta guía separa lo que dice cada organismo, explica por qué algunas pautas de la AEP no coinciden entre sí y propone qué poner en su lugar: juguetes y rutinas que ocupen el tiempo que hoy ocupa el móvil, la tableta o la tele. Cuando hablamos de pantallas incluimos televisión, tableta, móvil, ordenador y consola."
    },
    {
      "heading": "Qué recomienda la OMS",
      "text": "Las directrices de la OMS de 2019 para menores de 5 años, resumidas por la OPS, son las siguientes. Menores de un año: no se recomienda pasar tiempo frente a pantallas. Con 1 año, tampoco. A partir de los 2 y hasta los 4 años, el tiempo dedicado a actividades sedentarias frente a una pantalla no debe superar una hora, y menos es mejor. La misma guía recoge cuánto sueño y movimiento conviene proteger: de 1 a 4 años, al menos 180 minutos diarios de actividad física de cualquier intensidad (60 de ellos moderada o intensa a los 3 y 4 años) y entre 10 y 14 horas de sueño según la edad. Para niños y adolescentes de más edad, la OMS recomienda en 2020 una media de 60 minutos de actividad física al día."
    },
    {
      "heading": "Qué recomienda la AEP y por qué sus pautas han cambiado",
      "text": "La AEP actualizó su Plan Digital Familiar en diciembre de 2024 y endureció sus pautas. Hasta los 6 años recomienda evitar las pantallas porque, según su planteamiento, no hay un tiempo seguro: solo admite un uso puntual y con un fin concreto, como una videollamada con familiares, y nunca durante las comidas ni antes de dormir. De 6 a 12 años pide menos de una hora al día, contando el tiempo escolar y los deberes, y a partir de los 12-13 años, como máximo dos horas con el mismo criterio. Esas cifras son las que recogió la prensa especializada tras la actualización; para la redacción exacta, consulta el Plan Digital Familiar. Ojo con las versiones antiguas: la página de juego y juguetes de En Familia, la web de la AEP para familias, conserva una pauta anterior con otras cifras (de 0 a 2 años ninguna pantalla, de 2 a 4 no más de una hora al día y, desde los 5, no más de dos horas), y es la que más circula. La diferencia con la OMS es de enfoque: la OMS fija un tope (una hora de pantalla sedentaria al día de los 2 a los 4 años, y menos es mejor), mientras que la AEP aconseja directamente evitarlas hasta los 6 años. Si tienes un niño pequeño, la pauta práctica es la más estricta: evitarlas, y si alguna vez se usan, que sea poco, con un adulto al lado y con contenido adecuado."
    },
    {
      "text": "La misma página añade una idea útil: el problema no es solo el tiempo de pantalla, sino qué sustituye ese tiempo. Entre lo que se pierde cita el juego libre, la actividad física, la lectura y la creatividad, el contacto con la naturaleza, las conversaciones familiares y el sueño.",
      "links": [
        {
          "href": "/blog/beneficios-juego-libre-montessori",
          "text": "Beneficios del juego libre"
        }
      ]
    },
    {
      "heading": "Cómo sustituir la pantalla sin dejar un vacío",
      "text": "Las pantallas suelen aparecer en momentos concretos: la espera en un restaurante, la hora de cocinar, el trayecto en coche, el cansancio del final del día. Prohibirlas sin ofrecer otra cosa suele acabar en pelea. La AEP pide justamente no usarlas para calmar o entretener a los más pequeños, así que conviene preparar alternativas para cada momento:",
      "list": [
        "Esperas: una bolsa con un cuaderno, pegatinas y una baraja pequeña, que solo sale en esas ocasiones.",
        "Hora de cocinar: una tarea para el niño, como lavar verdura o poner la mesa; los CDC recogen que a los 5 años muchos niños ya hacen tareas simples de la casa.",
        "Coche: cuentos en audio, juegos de palabras o adivinanzas.",
        "Final del día: juego en el suelo con un adulto durante diez minutos, sin móvil a la vista.",
        "Fines de semana: una salida a un parque o a un sitio donde moverse; la OMS recomienda movimiento a diario a todas las edades."
      ]
    },
    {
      "heading": "Juguetes que ocupan el sitio de la pantalla, por etapa",
      "text": "No es que un juguete sustituya a una pantalla, sino que da un motivo para que el niño se quede jugando. Cuatro ejemplos del catálogo, con la edad que indica cada ficha:",
      "picks": [
        {
          "asin": "B006GCRJ9Q",
          "name": "Hape Laberinto de Bolas de Madera",
          "text": "Bolas de colores que se deslizan por alambres: coordinación ojo-mano y concentración. Desde los 6 meses según el fabricante."
        },
        {
          "asin": "B000CBSNKQ",
          "name": "Magna-Tiles Clear Colors, 32 piezas",
          "text": "Piezas magnéticas translúcidas para construir en 2D y 3D en juego libre. Desde 3 años."
        },
        {
          "asin": "B008EK6XEK",
          "name": "Dobble",
          "text": "Juego de cartas de atención visual con 5 minijuegos, para 2-8 jugadores. Desde 6 años."
        },
        {
          "asin": "B0CFW1BMCX",
          "name": "LEGO Creator 3 en 1 Casa en el Árbol 31150",
          "text": "Un set de 1426 piezas con tres modelos distintos. Desde 8 años."
        }
      ]
    },
    {
      "heading": "Juguetes electrónicos y tabletas: qué mirar",
      "text": "Un juguete con pantalla o con luces y voces sigue siendo una pantalla o una distracción. La AEP indica que los juguetes electrónicos, por sus características, no permiten interactuar con los padres y otros niños, dos aspectos importantes del desarrollo. Aunque lo ideal es evitarlas hasta los 6 años, si decidís usar una tableta, la AEP recomienda contenidos educativos, adecuados a la edad, sin ritmos excesivamente rápidos, y verlos juntos siempre que se pueda. Los CDC señalan además que, para la atención de un niño de 5 años en una actividad de 5 a 10 minutos, el tiempo de pantalla no cuenta.",
      "links": [
        {
          "href": "/blog/mejor-tablet-ninos-educativa-2025",
          "text": "Mejor tablet educativa para niños"
        },
        {
          "href": "/blog/mejores-juegos-mesa-familia",
          "text": "Los mejores juegos de mesa para jugar en familia"
        },
        {
          "href": "/blog/juegos-cartas-educativos-familia",
          "text": "Juegos de cartas educativos para la familia"
        }
      ]
    },
    {
      "heading": "Un plan en cinco pasos para casa",
      "list": [
        "Elige uno o dos momentos sin pantallas para toda la familia: las comidas y la hora antes de dormir son los que más insiste en proteger la AEP.",
        "No uses la pantalla para calmar, alimentar o entretener a un niño pequeño.",
        "Cuando haya pantalla, miradla juntos y elegid el contenido.",
        "A partir de los 6 años, pactad por escrito horarios y normas, y revisadlos cada cierto tiempo.",
        "Da ejemplo: la AEP recalca que nuestro uso del móvil es una de las herramientas educativas más importantes."
      ]
    },
    {
      "heading": "Conclusión",
      "text": "Empieza por un solo cambio: elige una comida al día sin pantallas para todos, adultos incluidos, y ten preparada una alternativa para el momento más difícil de la tarde. Si mantienes el cambio dos semanas, añade el siguiente. Para dudas concretas sobre tu hijo, consulta con su pediatra y revisa el Plan Digital Familiar de la AEP."
    },
    {
      "faqs": [
        {
          "q": "¿Cuánto tiempo de pantalla es aceptable a los 3 años?",
          "a": "La OMS no recomienda más de una hora de pantalla sedentaria al día de los 2 a los 4 años, y menos es mejor. La AEP va más allá y aconseja evitar las pantallas hasta los 6 años porque no hay un tiempo seguro. La cifra de la OMS es un máximo, no un objetivo."
        },
        {
          "q": "¿Las videollamadas con los abuelos cuentan como pantalla?",
          "a": "Técnicamente sí, pero la AEP las admite como excepción en los menores de 6 años, siempre con un fin concreto, como hablar con familiares, y con un adulto al lado."
        },
        {
          "q": "¿Una tableta educativa cuenta como tiempo de pantalla?",
          "a": "Sí, sigue siendo una pantalla. La AEP pide que los contenidos sean educativos, adecuados a la edad y sin ritmos excesivamente rápidos, y que se vean juntos siempre que sea posible."
        },
        {
          "q": "¿Qué hago si mi hijo se aburre sin pantalla?",
          "a": "Un rato de aburrimiento es normal al principio y suele dar paso al juego libre. Ayuda tener a mano pocos juguetes abiertos (bloques, cartas, material de dibujo) y jugar con él los primeros diez minutos."
        }
      ]
    }
  ],
  "seguridad-juguetes-marcado-ce-edad-piezas-pequenas": [
    {
      "text": "Un juguete seguro no es el que no se rompe: es el que cumple la normativa y se ajusta a la edad del niño que lo va a usar. La buena noticia es que casi todo lo que hay que comprobar está en el propio envase o en la ficha de compra. Esta guía recorre lo que exige el Real Decreto 1205/2011, que regula en España la seguridad de los juguetes, qué significa el marcado CE, cómo funciona la regla de las piezas pequeñas para menores de 36 meses y qué hacer después de comprar. Es información orientativa, no asesoramiento jurídico."
    },
    {
      "heading": "Qué se considera un juguete y qué obliga la norma",
      "text": "El Real Decreto se aplica a los productos diseñados o previstos, exclusivamente o no, para que los usen con fines de juego niños menores de catorce años. Los juguetes comercializados deben llevar el marcado CE (artículo 15), colocado de manera visible, legible e indeleble en el juguete, en una etiqueta o en el envase (artículo 16). Según Consumo Responde, el marcado indica que el fabricante declara que el juguete cumple la normativa de seguridad y que lo ha sometido a las pruebas necesarias. Un juguete sin marcado CE no debería comprarse. El Anexo I enumera además productos que no se consideran juguetes a efectos de la norma; si dudas de si un objeto lo es, fíjate en la edad y en las advertencias que lleva el envase."
    },
    {
      "heading": "Qué información debe acompañar al juguete",
      "text": "El fabricante debe indicar su nombre o marca y una dirección de contacto en el juguete o, si no es posible, en el envase o en un documento que lo acompañe (artículo 5.6). Las instrucciones y la información de seguridad deben estar al menos en castellano (artículos 5.7 y 12.3), y las advertencias que dependen de la edad tienen que figurar en el envase o ser claramente visibles antes de la compra, también si compras por internet (artículo 12.2). Por eso, al comprar online conviene leer la ficha entera: edad recomendada, advertencias y datos del fabricante deberían estar a la vista. Consumo Responde resume las comprobaciones mínimas de una etiqueta: nombre y marca del producto, marcado CE, nombre y dirección del fabricante, importador o distribuidor, edad recomendada y advertencias de uso, además de la potencia y la tensión en los juguetes eléctricos."
    },
    {
      "heading": "Edad y piezas pequeñas: la regla de los 36 meses",
      "text": "El Anexo II del Real Decreto exige que los juguetes claramente destinados a menores de 36 meses, y sus componentes y partes separables, tengan dimensiones que impidan tragarlos o inhalarlos. Los juguetes que no están pensados para esa edad pueden llevar piezas pequeñas, pero deben advertirlo: el Anexo V admite textos como «No conviene para niños menores de 36 meses» o «No conviene para niños menores de tres años», o un pictograma, con una breve indicación del peligro. La advertencia no se exige cuando, por su función o dimensiones, el juguete evidentemente no puede dárseles. La consecuencia práctica es que la edad mínima de un juguete no es una sugerencia: un set de piezas pequeñas para 4 años no es un juguete adecuado para un hermano de 2."
    },
    {
      "text": "La AEP añade recomendaciones para casa: mantener las piezas pequeñas, las pilas y los objetos redondos y lisos como canicas o imanes fuera del alcance de los menores de 3 años, supervisar los juegos con globos, tirar los embalajes (sobre todo los plásticos) y revisar de vez en cuando los juguetes por si tienen astillas, piezas sueltas o las tapas de las pilas rotas. Las pilas cuentan entre esas piezas pequeñas, así que en un juguete que las lleve comprueba que la tapa ajusta bien y que no queda ninguna pila suelta a la vista. Si hay un bebé en casa, el mejor momento para revisar es al abrir cada regalo nuevo: retira el embalaje, lee las advertencias y decide dónde se guardará.",
      "links": [
        {
          "href": "/blog/regalos-bebe-1-ano-navidad",
          "text": "Regalos para un bebé de 1 año: qué le sirve"
        },
        {
          "href": "/blog/juguetes-regalo-navidad-ninos",
          "text": "Juguetes para regalar en Navidad, guía por edades"
        }
      ]
    },
    {
      "heading": "Ejemplos de edades mínimas en el catálogo",
      "text": "Tres juguetes del catálogo con la edad mínima que indica el fabricante en su ficha, para ver cómo cambia el criterio según el tipo de pieza:",
      "picks": [
        {
          "asin": "B0FPXGPH6P",
          "name": "LEGO DUPLO Caja Creativa 10479",
          "text": "80 ladrillos de tamaño DUPLO. Edad mínima: 18 meses."
        },
        {
          "asin": "B000CBSNKQ",
          "name": "Magna-Tiles Clear Colors, 32 piezas",
          "text": "Piezas magnéticas. Edad mínima: 3 años."
        },
        {
          "asin": "B00NVDP3ZU",
          "name": "LEGO Classic 10696 Caja Mediana",
          "text": "484 piezas en 35 colores. Edad mínima: 4 años."
        }
      ]
    },
    {
      "heading": "Advertencias específicas según el tipo de juguete",
      "text": "El Anexo V recoge avisos propios de ciertos productos. Si ves alguno de estos textos, léelo antes de dárselo a un niño:",
      "list": [
        "Juguetes funcionales (los que funcionan como un aparato real, a escala): «Utilícese bajo la vigilancia directa de un adulto», con indicación de la edad mínima.",
        "Juguetes químicos: «No conviene para niños menores de (edad fijada por el fabricante) años. Utilícese bajo la vigilancia de un adulto.»",
        "Juguetes para el agua: usar solo en agua donde el niño pueda permanecer de pie y bajo vigilancia de un adulto.",
        "Juguetes que vienen dentro de un alimento: «Contiene un juguete. Se recomienda la vigilancia de un adulto.»",
        "Juegos olfativos, de cosmética o de sabores: «Contiene fragancias que pueden causar alergias.»",
        "Máscaras y cascos de juguete: «Este juguete no ofrece protección»."
      ],
      "links": [
        {
          "href": "/blog/kits-quimica-ninos-seguros-guia",
          "text": "Kits de química para niños: guía de seguridad"
        },
        {
          "href": "/blog/construccion-magnetica-beneficios-educativos",
          "text": "Construcción magnética: beneficios y precauciones"
        }
      ]
    },
    {
      "heading": "Después de comprar: instrucciones, garantía y alertas",
      "text": "Consumo Responde recomienda leer las advertencias, las instrucciones de uso y las de montaje antes de dar el juguete al niño, y conservar la documentación, el ticket y las etiquetas por si hay que reclamar. Según esa misma fuente, los juguetes tienen 3 años de garantía y las compras online permiten desistir en 14 días naturales sin dar motivos. Para comprobar si un producto ha sido señalado como peligroso, la Comisión Europea mantiene Safety Gate, el sistema de alerta rápida para productos no alimentarios peligrosos, con alertas que notifican las autoridades. Y con los juguetes conectados, que se enlazan a una app y a una cuenta y recogen datos de menores, Consumo Responde remite a las recomendaciones de la Agencia Española de Protección de Datos antes de comprarlos."
    },
    {
      "heading": "Conclusión",
      "text": "Antes de tu próxima compra, comprueba cuatro cosas en el envase o en la ficha: marcado CE, edad y advertencias en castellano, fabricante identificado y, si hay niños menores de 3 años en casa, qué piezas pequeñas lleva. Después, dedica cinco minutos a revisar los juguetes que ya tienes: tapas de pilas, piezas sueltas y roturas. Si dudas de un producto concreto, escribe a la oficina de consumo de tu comunidad autónoma."
    },
    {
      "faqs": [
        {
          "q": "¿Qué significa el marcado CE en un juguete?",
          "a": "Es la declaración del fabricante de que el juguete cumple la normativa europea de seguridad. En España, el Real Decreto 1205/2011 obliga a que los juguetes comercializados lo lleven de forma visible, legible e indeleble. No es un sello de calidad educativa."
        },
        {
          "q": "¿Puedo dar a un niño de 2 años un juguete recomendado desde 3 años?",
          "a": "No es aconsejable. Los juguetes que no están pensados para menores de 36 meses pueden llevar piezas que se traguen o se inhalen, y por eso llevan la advertencia correspondiente. La edad del envase es una edad mínima de seguridad."
        },
        {
          "q": "¿Qué hago con los juguetes de los hermanos mayores?",
          "a": "La AEP recomienda mantener las piezas pequeñas, las pilas y los objetos redondos y lisos, como canicas o imanes, fuera del alcance de los menores de 3 años. Lo más práctico es guardar los juguetes de piezas pequeñas en una caja que el pequeño no alcance y jugar con ellos cuando él duerma."
        },
        {
          "q": "¿Qué garantía tienen los juguetes?",
          "a": "Consumo Responde indica una garantía de 3 años y, en compras online, 14 días naturales para desistir sin dar motivos. Guarda el ticket y la documentación del producto para cualquier reclamación."
        }
      ]
    }
  ],
  "regalos-bebe-1-ano-navidad": [
    {"text":"Al año, un bebé no necesita muchos regalos: necesita uno o dos que pueda usar ya y que sigan teniendo sentido cuando empiece a caminar y a imitar lo que ve en casa. Esta guía ordena las ideas por el tipo de juego que encaja con esta edad, propone cómo repartir los regalos cuando media familia pregunta qué comprar y repasa lo que conviene evitar por seguridad. Todos los juguetes que citamos son de marcas reconocidas y tienen la edad del fabricante comprobada en su ficha de Amazon.es. Si buscas más detalle sobre el desarrollo de los 12 a los 24 meses, lo tienes en nuestra guía de juguetes educativos para niños de 1 año.","links":[{"href":"/blog/juguetes-educativos-1-ano","text":"Juguetes educativos para niños de 1 año: guía de 12 a 24 meses"}]},
    {"heading":"Nuestras recomendaciones rápidas","text":"Tres regalos que se usan desde el primer día y que sirven para Navidad, Reyes o el primer cumpleaños:","picks":[{"asin":"B00712O2D6","name":"Picafuerte con xilófono de Hape","text":"Martillo, bolas que suenan al caer y un xilófono que se saca para tocarlo. Desde 12 meses."},{"asin":"B07XDRVG99","name":"Arcoíris de madera XL de small foot","text":"12 arcos y 2 bolas para apilar, encajar y, más adelante, construir túneles y casas. Desde 12 meses."},{"asin":"B0FPXGPH6P","name":"LEGO DUPLO Caja Creativa 10479","text":"80 ladrillos grandes para quien ya tiene 18 meses o los cumple pronto."}]},
    {"heading":"Qué hace un bebé de 1 año y qué tipo de regalo encaja","text":"Los Centros para el Control y la Prevención de Enfermedades de Estados Unidos (CDC) llaman indicadores del desarrollo a lo que hacen al menos 3 de cada 4 niños a una edad concreta. Al año, la mayoría coge cosas pequeñas entre el índice y el pulgar y juega a dar palmaditas con un adulto; hacia los 18 meses imita tareas de casa, como barrer, y juega a empujar un carrito. De ahí salen los tipos de regalo que mejor funcionan:","list":["Meter, sacar y apilar: encajables, arcoíris de madera y clasificadores.","Causa y efecto: instrumentos y bancos de martillo en los que el sonido lo produce el niño.","Moverse: juguetes de arrastre y de empujar para acompañar los primeros pasos.","Imitar: una primera cocina, una granja o un muñeco, que ganan peso a partir de los 18 meses.","Libros: cuentos de cartón o de tela para mirar con un adulto."]},
    {"text":"Cada niño tiene su ritmo. Si te preocupa que no alcance varios indicadores, coméntalo con su pediatra."},
    {"heading":"Para manipular: apilar, encajar y clasificar","text":"Es el juego que más tiempo ocupa al año. El arcoíris XL de small foot tiene 12 arcos, el mayor de 35,5 cm de ancho, y sirve primero para apilar y más tarde de túnel o de casa en el juego simbólico. Si prefieres algo más pequeño, el de Bieco tiene 7 piezas de madera FSC. Para clasificar, el juguete de Sweety Fox trae 20 piezas de madera para ensartar en espigas por formas y colores; ojo, porque sus piezas son pequeñas y conviene jugar con un adulto cerca.","cta":{"asin":"B07XDRVG99","label":"Ver el arcoíris XL de small foot →"}},
    {"heading":"Para hacer ruido con sentido: el Picafuerte de Hape","text":"Con el martillo el niño golpea las bolas, que caen y suenan sobre las teclas, y el xilófono se desliza fuera del banco para tocarlo aparte. Madera con pintura a base de agua; 24 × 15 × 13,5 cm y 1,2 kg. Es un regalo que se oye, así que mejor para jugar en el suelo y en horas razonables.","pros":["Dos juguetes en uno: martillo y xilófono","Sin pilas: el sonido lo provoca el niño"],"cons":["Ruidoso","Pesa 1,2 kg"],"cta":{"asin":"B00712O2D6","label":"Ver el Picafuerte de Hape →"}},
    {"heading":"Para el primer puzle: Amigos de la Granja de Melissa & Doug","text":"Ocho piezas gruesas de madera con pomo y la misma figura dibujada bajo cada hueco, para emparejar antes de encajar. El fabricante lo recomienda de 12 meses a 2 años, así que es de los pocos puzles que un bebé de 1 año puede usar sin frustrarse.","cta":{"asin":"B000FS70QE","label":"Ver el puzle Amigos de la Granja →"}},
    {"heading":"Para un juego blando y sin piezas pequeñas: la pesca de tela de hahaland","text":"Caña, 15 peces de tela, 5 cubos que también se apilan y un tapete que se cierra como bolsa. Es poliéster suave, sin piezas pequeñas, y se puede dejar a mano sin la preocupación de un juguete con imanes o piezas sueltas. La caña cuesta al principio; durante semanas los peces se cogerán con la mano, y está bien así.","cta":{"asin":"B0CSFBGQJP","label":"Ver la pesca de tela →"}},
    {"heading":"Si está cerca de los 18 meses: construir e imitar","text":"Un bebé que cumplió años en primavera llega a Reyes con 18 meses o más, y ahí cambian los regalos. La caja LEGO DUPLO 10479 indica 18 meses como edad mínima del fabricante; la granja de PLAYMOBIL Junior 71656, desde 12 meses, trae tractor, figuras y animales de piezas grandes para el juego simbólico; y la cocina de sobremesa Hape E3170, con olla, sartén y utensilios, está pensada de 18 meses a 5 años.","links":[{"href":"/blog/juego-simbolico-juguetes-por-edad","text":"Juego simbólico: cocinitas, médicos, herramientas y tiendas, por edades"}],"cta":{"asin":"B0CS85Q957","label":"Ver PLAYMOBIL Junior 71656 →"}},
    {"heading":"Cómo repartir los regalos cuando toda la familia pregunta","text":"Navidad, Reyes y a veces el cumpleaños caen en pocas semanas. Para que no lleguen diez juguetes parecidos el mismo día:","list":["Padres: el regalo principal, el que va a estar a la vista en casa (arcoíris grande, DUPLO o una primera cocina).","Abuelos: algo de movimiento o de música, como el banco de martillo.","Tíos y padrinos: un puzle, un juego de tela o un libro de cartón.","Si alguien quiere aportar más: proponed un regalo compartido que dure, como una torre de aprendizaje para cuando cumpla 18 meses (siempre con un adulto al lado)."],"links":[{"href":"/blog/torre-aprendizaje-bebe-guia","text":"Torre de aprendizaje para bebés: guía de compra"}]},
    {"text":"Y guardad una parte. Al año, un niño con ocho juguetes nuevos a la vez no juega con ninguno; si sacáis uno cada semana de enero, cada regalo tiene su momento."},
    {"heading":"Tabla: qué regalar según el tipo de juego","table":{"headers":["Tipo de juego","Regalo del catálogo","Edad del fabricante","Quién podría regalarlo"],"rows":[["Apilar y encajar","Arcoíris XL de small foot","Desde 12 meses","Padres o abuelos"],["Causa y efecto","Picafuerte con xilófono de Hape","Desde 12 meses","Abuelos"],["Primer puzle","Melissa & Doug Amigos de la Granja","12 meses - 2 años","Tíos o padrinos"],["Juego blando","Pesca de tela de hahaland","Desde 12 meses","Tíos o padrinos"],["Construir","LEGO DUPLO 10479","Desde 18 meses","Padres (Reyes)"],["Imitar","PLAYMOBIL Junior 71656 o cocina Hape E3170","Desde 12 o 18 meses","Padres o regalo compartido"]]},"links":[{"href":"/tienda/juguetes-montessori","text":"Ver los juguetes para 1 año del catálogo"}]},
    {"heading":"Qué evitar en un regalo para un bebé de 1 año","text":"En la Unión Europea la seguridad de los juguetes la regula la Directiva 2009/48/CE, aplicada en España por el Real Decreto 1205/2011. Todo juguete debe llevar el marcado CE, y los que son para menores de 36 meses, y sus piezas, no pueden poder tragarse ni inhalarse. En la práctica:","list":["Si el envase dice «No conviene para niños menores de 36 meses» o lleva su pictograma, no es para un bebé de 1 año, por mucho que el juguete parezca sencillo.","Imanes: los juegos de construcción magnética del catálogo indican 3 años como edad mínima.","Pilas de botón: si el juguete las lleva, el compartimento tiene que cerrarse con tornillo.","Cordones y cintas largas: nunca en la cuna y siempre con supervisión.","Juguetes de hermanos mayores: guárdalos fuera de su alcance."]},
    {"heading":"Más guías para estas fiestas","links":[{"href":"/blog/juguetes-regalo-navidad-ninos","text":"Juguetes para regalar en Navidad, guía por edades"},{"href":"/blog/juguetes-reyes-magos-2026","text":"Juguetes para Reyes Magos: regalos educativos por edad"},{"href":"/blog/regalos-ninos-2-3-anos","text":"Regalos para niños de 2 y 3 años"},{"href":"/blog/calendario-adviento-ninos-sin-chocolate","text":"Calendarios de Adviento para niños sin chocolate"}]},
    {"faqs":[{"q":"¿Qué regalar a un bebé de 1 año en Navidad?","a":"Un juguete que pueda usar desde el primer día: un arcoíris o un encajable de madera, un instrumento en el que el sonido lo produzca él, un primer puzle con pomo o un juego blando de tela. Si está cerca de los 18 meses, bloques grandes tipo DUPLO o una primera cocina."},{"q":"¿Cuántos regalos necesita un bebé de 1 año?","a":"Muy pocos. Si la familia regala más de dos o tres juguetes, guardad una parte y sacadla poco a poco en las semanas siguientes."},{"q":"¿Qué no se le debe regalar a un bebé de 1 año?","a":"Juguetes con la advertencia «No conviene para niños menores de 36 meses», juguetes con imanes, con pilas de botón sin tapa atornillada o con cordones largos."},{"q":"¿Es buena idea regalar ropa o algo para la casa?","a":"Sí, sobre todo si el bebé ya tiene juguetes de sobra. Un libro de cartón, ropa de la talla siguiente o una torre de aprendizaje para más adelante son regalos útiles que los padres agradecen."}]},
  ],
  "juego-simbolico-juguetes-por-edad": [
    {"text":"El juego simbólico es el que hace un niño cuando usa un objeto como si fuera otro o cuando hace como si fuera otra persona: da de comer a un muñeco con una pieza de madera, cocina sopa de piedras o pasa consulta a sus peluches. Empieza poco antes de los 2 años y a los 4 ocupa buena parte del día. Esta guía explica cómo evoluciona según los indicadores del desarrollo de los CDC, qué juguetes lo acompañan en cada etapa (cocinita, comida para cortar, maletín de médico, herramientas y tienda) y qué mirar antes de comprar, con productos de Amazon.es y la edad del fabricante comprobada en su ficha."},
    {"heading":"Nuestras recomendaciones rápidas","text":"Un juguete para cada escenario clásico, todos vendidos y enviados por Amazon:","picks":[{"asin":"B07MZPPVMZ","name":"Hape Básicos de Cocina","text":"Tabla de cortar, cuchillo, rallador y seis ingredientes de madera con velcro. De 3 a 6 años."},{"asin":"B0002ML3MK","name":"Theo Klein 4383 Maletín de médico","text":"14 piezas con estetoscopio, termómetro y otoscopio. Desde 3 años."},{"asin":"B007CCQXKA","name":"Theo Klein 9356 Caja registradora","text":"Suma de verdad, con escáner, balanza y dinero de juguete. Desde 3 años."}]},
    {"heading":"Cómo evoluciona el juego simbólico de los 18 meses a los 4 años","text":"Los CDC publican en español los indicadores del desarrollo: lo que hacen al menos 3 de cada 4 niños a cada edad. Estos son los que marcan el juego simbólico:","list":["18 meses: imita las tareas que hace un adulto, como barrer con la escoba.","2 años: juega con más de un juguete a la vez; por ejemplo, pone comida de juguete en un plato.","30 meses: juega imaginariamente con las cosas; por ejemplo, alimenta a una muñeca con un bloque de madera como si fuera comida.","4 años: imagina ser otra persona o cosa cuando juega (maestro, superhéroe, perro)."]},
    {"text":"Entre los 4 años y los 6 el juego se vuelve compartido: los niños reparten papeles («tú eres el cliente») y negocian las reglas. Para esa edad, los CDC recomiendan dar al niño ropa para disfrazarse, ollas y sartenes para hacer que cocina o bloques para construir, y jugar con él, por ejemplo comiendo la comida de mentira que prepara."},
    {"heading":"Qué aporta y por qué conviene dejarle tiempo","text":"En el juego simbólico el niño practica el lenguaje (pide, explica, inventa diálogos), ordena secuencias (primero se lava la fruta, luego se corta), se pone en el lugar de otro y ensaya situaciones que le cuestan, como ir al médico. El informe de UNICEF y la LEGO Foundation sobre el aprendizaje a través del juego insiste en lo mismo: los niños aprenden más cuando el juego es activo, tiene sentido para ellos y lo comparten con otros. Un juguete de rol no sustituye nada de eso; le da un escenario."},
    {"heading":"La cocinita: desde los 18 meses","text":"Es el juego simbólico por excelencia porque imita lo que el niño ve cada día. Antes de los 3 años basta con una cocina pequeña y estable; la Hape E3170 trae olla con tapa, sartén, cuchara y espátula, mandos que hacen clic y huecos para guardar el menaje, y el fabricante la recomienda de 18 meses a 5 años. Las cocinas grandes de pie, con fregadero y horno, tienen sentido a partir de 3 años y si hay sitio en casa.","pros":["Desde 18 meses","Menaje incluido y espacio para guardarlo"],"cons":["Vendida por un tercero","Sin comida de juguete"],"cta":{"asin":"B0837KSKK9","label":"Ver la cocina Hape E3170 →"}},
    {"heading":"Comida para cortar: la que más se usa","text":"La comida de madera que se «corta» suele durar más que la propia cocina. El set Básicos de Cocina de Hape trae tabla, cuchillo, rallador y seis ingredientes (tomate, cebolla, zanahoria, rábano, patata y queso) unidos con velcro, de 3 a 6 años. Las frutas de Melissa & Doug, 17 piezas con cuchillo y cajón de madera, se unen con lengüetas que crujen al separarlas y sirven para hablar de mitades y partes; el fabricante las recomienda desde 3 años.","list":["Hape Básicos de Cocina: verduras y utensilios, para preparar «recetas».","Melissa & Doug frutas para cortar: más piezas y un cajón para guardarlas."],"cta":{"asin":"B000NV9G88","label":"Ver las frutas para cortar de Melissa & Doug →"}},
    {"heading":"Jugar a médicos: Theo Klein 4383","text":"Jugar a médicos permite repetir en casa, con un peluche como paciente, lo que en la consulta da miedo. El maletín de Theo Klein trae 14 piezas, entre ellas estetoscopio, termómetro, jeringuilla, otoscopio y una guía de primeros auxilios, con instrumentos adaptados a manos pequeñas. Fabricado en Alemania, con el sello Spiel Gut, mide 28 × 9,5 × 22 cm y el fabricante lo recomienda desde 3 años.","pros":["Vendido y enviado por Amazon","Asa para llevarlo","Sello Spiel Gut"],"cons":["De plástico"],"cta":{"asin":"B0002ML3MK","label":"Ver el maletín de médico Theo Klein →"}},
    {"heading":"Herramientas: banco de trabajo Bosch de Theo Klein","text":"Para el niño que no se separa de quien monta un mueble. El banco 8676 se pliega como un maletín y trae el destornillador Ixolino II, a pilas, que gira en los dos sentidos y lleva luz, un tornillo de banco, 5 herramientas y tornillos, tuercas y tiras para montar. Atornillar exige coordinar las dos manos y seguir un orden, así que también es motricidad fina. Desde 3 años según el fabricante.","pros":["Vendido y enviado por Amazon","Se recoge plegado"],"cons":["Funciona con pilas","Piezas pequeñas: recógelas al terminar"],"cta":{"asin":"B071XSPV2H","label":"Ver el banco de trabajo Bosch →"}},
    {"heading":"Jugar a las tiendas: caja registradora Theo Klein 9356","text":"La tienda une el juego simbólico con los primeros números: cobrar, dar el cambio y pesar la fruta. Esta caja registradora suma de verdad, lleva terminal de pago, escáner y balanza con luz y sonido y dinero de juguete. Mide 31 × 15,5 × 23 cm, funciona con pilas y el fabricante la recomienda desde 3 años. Combinada con la comida para cortar, la tienda y la cocina se convierten en el mismo juego.","pros":["Vendida y enviada por Amazon","Practica sumas y conteo"],"cons":["Funciona con pilas","Ruidosa"],"cta":{"asin":"B007CCQXKA","label":"Ver la caja registradora Theo Klein →"},"links":[{"href":"/blog/juegos-aprender-matematicas-ninos-por-edad","text":"Juegos para aprender matemáticas en casa por edades"}]},
    {"heading":"Granjas, figuras y casitas","text":"Las figuras permiten el mismo juego a escala pequeña: el niño mueve a los personajes y les pone voz. Para empezar, la granja de PLAYMOBIL Junior 71656 trae tractor con remolque, 3 figuras y 10 animales de piezas grandes, desde 12 meses según el fabricante. A partir de los 4 años los sets con más detalle de PLAYMOBIL o LEGO dan para historias más largas.","cta":{"asin":"B0CS85Q957","label":"Ver PLAYMOBIL Junior 71656 →"},"links":[{"href":"/blog/lego-vs-playmobil-cual-elegir","text":"LEGO vs Playmobil: cuál elegir según la edad"}]},
    {"heading":"Tabla: qué juguete de juego simbólico según la edad","table":{"headers":["Edad","Qué hace (CDC)","Juguete","Del catálogo","Edad del fabricante"],"rows":[["18 meses - 2 años","Imita tareas y pone comida en un plato","Cocina de sobremesa","Hape E3170","18 meses - 5 años"],["2 - 3 años","Juega con varios juguetes a la vez","Granja y figuras grandes","PLAYMOBIL Junior 71656","Desde 12 meses"],["30 meses - 3 años","Usa un objeto como si fuera otro","Comida para cortar","Hape Básicos de Cocina · Melissa & Doug frutas","Desde 3 años"],["3 - 4 años","Ensaya situaciones reales","Maletín de médico","Theo Klein 4383","Desde 3 años"],["3 - 5 años","Imita a un adulto montando algo","Banco de herramientas","Theo Klein 8676","Desde 3 años"],["4 - 6 años","Imagina ser otra persona y reparte papeles","Tienda y caja registradora","Theo Klein 9356","Desde 3 años"]]},"links":[{"href":"/tienda/juguetes-montessori","text":"Ver todos los juguetes de juego simbólico"}]},
    {"heading":"Cómo elegir un juguete de juego simbólico","list":["Que se parezca a lo de verdad, pero no lo haga todo solo: una caja registradora que suma está bien; un juguete que habla sin parar deja poco que imaginar.","Que admita piezas sueltas: la comida, el menaje y el dinero alargan el juego y se pueden combinar con otros juguetes.","Respeta la edad del fabricante: muchos sets de rol llevan piezas pequeñas y son desde 3 años.","Piensa en el espacio: una cocina de pie ocupa como un mueble; una de sobremesa o un maletín se guardan en una estantería.","No lo elijas por género: cocinar, curar o arreglar cosas interesa igual a niños y a niñas."]},
    {"heading":"Seguridad: piezas pequeñas y pilas","text":"En España, el Real Decreto 1205/2011 obliga a que los juguetes para menores de 36 meses, y sus piezas, no puedan tragarse ni inhalarse. Por eso la mayoría de juegos de rol con piezas pequeñas (comida, tornillos, monedas) se venden desde 3 años: si hay un hermano menor en casa, guárdalos fuera de su alcance. En los juguetes con pilas, comprueba que el compartimento se cierra con tornillo."},
    {"heading":"Más ideas por edad","links":[{"href":"/blog/regalos-ninos-2-3-anos","text":"Regalos para niños de 2 y 3 años"},{"href":"/blog/mejores-juguetes-4-anos","text":"Los mejores juguetes para niños de 4 años"},{"href":"/blog/regalos-bebe-1-ano-navidad","text":"Regalos para un bebé de 1 año"},{"href":"/blog/juguetes-regalo-navidad-ninos","text":"Juguetes para regalar en Navidad, guía por edades"}]},
    {"faqs":[{"q":"¿Qué es el juego simbólico?","a":"Es el juego en el que el niño usa un objeto como si fuera otro o hace como si fuera otra persona: cocinar con piezas de madera, curar a un peluche o cobrar en una tienda imaginaria."},{"q":"¿A qué edad empieza el juego simbólico?","a":"Según los indicadores de los CDC, hacia los 18 meses los niños imitan tareas de casa, hacia los 30 meses juegan imaginariamente con los objetos y hacia los 4 años imaginan ser otra persona cuando juegan."},{"q":"¿Qué juguetes favorecen el juego simbólico?","a":"La cocinita y la comida de juguete, el maletín de médico, el banco de herramientas, la caja registradora, las granjas y figuras, los muñecos y la ropa para disfrazarse."},{"q":"¿A partir de qué edad se puede regalar una cocinita?","a":"Hay cocinas de sobremesa desde 18 meses, como la Hape E3170. La mayoría de las cocinas grandes y de la comida para cortar son desde 3 años según el fabricante."},{"q":"¿El juego simbólico es solo para niñas?","a":"No. Cocinar, curar, arreglar o vender interesa a niños y niñas por igual; elige por la forma de jugar de cada uno."}]},
  ],
  "calendario-adviento-ninos-sin-chocolate": [
    {"text":"Un calendario de Adviento de juguete cambia los 24 bombones por 24 sorpresas que se pueden montar, colocar en un escenario o, en el caso de los libros, leer. Casi todos acaban siendo un juego completo el día 24 y se siguen usando después de Navidad. Esta guía reúne calendarios de LEGO, PLAYMOBIL, GraviTrax y magia y dos libros calendario, con la edad que indica cada fabricante y si lo vende Amazon, para que elijas según la edad y los gustos del niño. La cuenta atrás empieza el 1 de diciembre, así que conviene comprarlo en noviembre: los de las marcas más conocidas se agotan pronto."},
    {"heading":"Nuestras recomendaciones rápidas","text":"Uno para cada perfil:","picks":[{"asin":"B0GGSK4J2N","name":"LEGO Star Wars Calendario de Adviento 2026 (75456)","text":"293 piezas y 24 sorpresas: minifiguras, figuras y 7 minivehículos. Desde 6 años; lo vende Amazon."},{"asin":"B0DNMSWTLJ","name":"Calendario de Adviento GraviTrax de Ravensburger","text":"Sorpresas para circuitos de canicas que funcionan sin set de inicio. Desde 8 años según el título del producto; lo vende Amazon."},{"asin":"8427251890","name":"Escape Book: 24 enigmas para resolver antes de Navidad","text":"Libro calendario de Molino con páginas selladas: un enigma cada día. 200 páginas."}]},
    {"heading":"Cómo elegir un calendario de Adviento para un niño","list":["La edad del fabricante: casi todos los de construcción llevan piezas pequeñas y son desde 4, 5 o 6 años. Si hay un hermano menor en casa, el calendario se abre en una mesa y se guarda en alto.","Lo que hay detrás de cada puerta: minifiguras y minimodelos (LEGO, PLAYMOBIL), piezas para ampliar un juguete que ya tiene (GraviTrax), un reto (magia, enigmas) o un cuento.","Lo que queda al final: los de LEGO y PLAYMOBIL forman una escena navideña; el de GraviTrax amplía su circuito; los libros se releen.","Quién lo vende: en temporada aparecen muchos calendarios de marcas desconocidas y revendedores. Fíjate en el vendedor antes de comprar."]},
    {"heading":"LEGO: Star Wars, Marvel, Friends y Princesas Disney","text":"LEGO saca cada año calendarios de varias de sus líneas. Los de 2026 que hemos comprobado en Amazon.es, vendidos por Amazon:","list":["LEGO Star Wars 75456: 293 piezas y 24 juguetes sorpresa, con el Mandaloriano, Moff Gideon y Grogu con jerséis navideños y 7 minivehículos. Desde 6 años.","LEGO Marvel 76340: 317 piezas. Desde 6 años.","LEGO Friends 42698: tres minimuñecas (Liann, Nova y Aliya), seis animales y actividades de invierno, como montar en trineo o hacer un muñeco de nieve. Desde 6 años.","LEGO Princesas Disney 43298: microdolls de Ariel, Cenicienta, Vaiana y Mulán con sus compañeros, y la caja se convierte en un tablero de juego con peonza para hasta 8 jugadores. Desde 5 años."],"cta":{"asin":"B0GGSK4J2N","label":"Ver el calendario LEGO Star Wars 2026 →"}},
    {"text":"El de Princesas Disney es el único de los cuatro que indica 5 años; el resto, 6. Para un niño más pequeño, mejor PLAYMOBIL.","picks":[{"asin":"B0GGSM14GC","name":"LEGO Marvel Calendario de Adviento 2026 (76340)","text":"317 piezas. Desde 6 años."},{"asin":"B0GGSQRFT2","name":"LEGO Friends Calendario de Adviento 2026 (42698)","text":"3 minimuñecas, 6 animales y accesorios de invierno. Desde 6 años."},{"asin":"B0GGSM57DD","name":"LEGO Princesas Disney Calendario de Adviento 2026 (43298)","text":"Microdolls Disney y caja que hace de tablero de juego. Desde 5 años."}]},
    {"heading":"PLAYMOBIL Christmas 72226: En el Polo Norte","text":"Para los que todavía no tienen edad de LEGO: el fabricante lo recomienda desde 4 años. Trae a Papá Noel, elfos, un reno y una oficina de correos, con una pista por la que bajan Papá Noel con esquís y una niña con snowboard o esquís, un trineo que se carga con regalos y un bolígrafo para escribir la carta a Papá Noel sobre la oficina de correos. Comprueba el vendedor: en la ficha que consultamos no lo vendía Amazon.es.","cta":{"asin":"B0G7L4LXXW","label":"Ver el calendario PLAYMOBIL 72226 →"}},
    {"heading":"Para pequeños ingenieros: el calendario de GraviTrax","text":"GraviTrax es el sistema de circuitos de canicas de Ravensburger. Su calendario de Adviento (referencia 24729) esconde al menos una sorpresa cada día y, según la marca, sirve tanto para quien ya tiene GraviTrax como para quien empieza, sin necesidad de un set de inicio. Es el más «STEM» de esta lista: cada pieza nueva cambia la trayectoria de la canica y obliga a probar y corregir. El título del producto indica que es para niños de 8 años o más.","pros":["Vendido por Amazon","Amplía un juguete que se sigue usando todo el año","Sirve sin tener GraviTrax"],"cons":["Desde 8 años","Para circuitos grandes hará falta un set completo"],"cta":{"asin":"B0DNMSWTLJ","label":"Ver el calendario de Adviento GraviTrax →"},"links":[{"href":"/blog/juguetes-stem-ninos-8-anos","text":"Juguetes STEM para niños de 8 a 12 años"}]},
    {"heading":"Magia: Clementoni Ehrlich Brothers 59508","text":"24 trucos de magia, uno por día, de los magos alemanes Ehrlich Brothers. El folleto ilustrado los explica paso a paso y cada truco tiene un vídeo en línea con la demostración. Es un calendario para niños a partir de 7 años, según el título del producto, y lo vende Amazon. Trabaja la paciencia y la presentación en público, porque el truco hay que ensayarlo antes de enseñarlo a la familia.","cta":{"asin":"B0H2JLN2CZ","label":"Ver el calendario de magia Clementoni →"}},
    {"heading":"Calendarios que se leen","text":"Para un Adviento sin piezas, un libro calendario funciona igual de bien y ocupa menos:","list":["Escape Book: 24 enigmas para resolver antes de Navidad (Molino, 2025): 200 páginas con páginas selladas que se abren día a día. Para lectores que ya leen solos.","El grúfalo y sus amigos. Calendario de Adviento (Bruño): con los personajes de El grúfalo, a partir de 3 años según el título."],"cta":{"asin":"8427251890","label":"Ver el Escape Book de Adviento →"}},
    {"text":"Para los más pequeños, el del Grúfalo es la opción de esta lista.","cta":{"asin":"846964274X","label":"Ver el calendario de Adviento del Grúfalo →"}},
    {"heading":"Tabla: qué calendario según la edad","table":{"headers":["Calendario","Qué trae","Edad del fabricante","Vendedor"],"rows":[["El grúfalo y sus amigos (Bruño)","Libro calendario","Desde 3 años (título)","Amazon"],["PLAYMOBIL 72226 En el Polo Norte","Figuras y escena navideña","Desde 4 años","Otro vendedor"],["LEGO Princesas Disney 43298","Microdolls y tablero de juego","Desde 5 años","Amazon"],["LEGO Star Wars 75456","293 piezas, minifiguras y minivehículos","Desde 6 años","Amazon"],["LEGO Marvel 76340","317 piezas","Desde 6 años","Amazon"],["LEGO Friends 42698","Minimuñecas, animales y accesorios","Desde 6 años","Amazon"],["Clementoni Ehrlich Brothers 59508","24 trucos de magia con vídeo","Desde 7 años (título)","Amazon"],["GraviTrax 24729","Piezas para circuitos de canicas","Desde 8 años (título)","Amazon"],["Escape Book: 24 enigmas (Molino)","Libro con páginas selladas","Lectores autónomos","Amazon"]]}},
    {"heading":"Un calendario hecho en casa","text":"Si ya tiene juguetes de sobra, también se puede montar un calendario con 24 sobres o bolsitas: una tarea para hacer juntos (hornear galletas, ver una película, montar el belén), un acertijo o un experimento sencillo con lo que hay en la cocina. Te dejamos ideas de ciencia casera que no requieren comprar nada.","links":[{"href":"/blog/juguetes-stem-casa-sin-comprar","text":"Juguetes STEM caseros: hazlos sin comprar nada"}]},
    {"heading":"Seguridad: piezas pequeñas","text":"Los calendarios de construcción y de figuras llevan piezas pequeñas, y por eso indican 4, 5 o 6 años. El Real Decreto 1205/2011, que aplica en España la Directiva europea de seguridad de los juguetes, exige que los juguetes para menores de 36 meses no tengan piezas que puedan tragarse o inhalarse: un calendario de LEGO no es para el hermano de 2 años, aunque solo vaya a mirar."},
    {"heading":"Más ideas para Navidad","links":[{"href":"/blog/juguetes-regalo-navidad-ninos","text":"Juguetes para regalar en Navidad, guía por edades"},{"href":"/blog/regalos-navidad-ninos-inteligentes","text":"Regalos de Navidad para niños curiosos"},{"href":"/blog/mejores-lego-educativos","text":"Sets de LEGO educativos"},{"href":"/blog/regalos-bebe-1-ano-navidad","text":"Regalos para un bebé de 1 año"}]},
    {"faqs":[{"q":"¿Cuándo hay que comprar el calendario de Adviento?","a":"Antes del 1 de diciembre, que es el día en que se abre la primera puerta. Los calendarios de las marcas más conocidas suelen agotarse en noviembre."},{"q":"¿Qué calendario de Adviento regalar a un niño de 4 años?","a":"Uno con piezas grandes y figuras, como el de PLAYMOBIL Christmas, que el fabricante recomienda desde 4 años, o un libro calendario como el del Grúfalo."},{"q":"¿Los calendarios de Adviento de LEGO son para niños pequeños?","a":"Los de 2026 que hemos revisado indican 5 o 6 años como edad mínima. Llevan piezas pequeñas y no son para menores de 3 años."},{"q":"¿Hay calendarios de Adviento educativos?","a":"Sí: el de GraviTrax amplía un circuito de canicas, el de magia de Clementoni enseña un truco al día y los libros calendario, como el Escape Book, proponen un enigma diario."}]},
  ],
  "como-jugar-virus-juego-cartas-reglas": [
    { text: "Virus! es un juego de cartas de Tranjis Games para 2 a 6 jugadores en el que cada uno intenta construir un cuerpo sano mientras infecta, roba o destruye los órganos de los demás. Sus reglas se aprenden en una partida, pero tiene más estrategia de la que parece. Esta guía resume el reglamento oficial para que podáis empezar a jugar sin dudas." },
    { heading: "Qué trae la caja: las 68 cartas", table: { headers: ["Tipo de carta", "Cantidad", "Para qué sirve"], rows: [["Órganos", "21 (5 de cada color + 1 multicolor)", "Construir tu cuerpo"], ["Virus", "17 (4 de cada color + 1 multicolor)", "Infectar y destruir órganos rivales"], ["Medicinas", "20 (4 de cada color + 4 multicolor)", "Curar, vacunar e inmunizar"], ["Tratamientos", "10", "Efectos especiales que cambian la partida"]] } },
    { text: "Los cuatro colores corresponden a cuatro órganos: corazón (rojo), estómago (verde), cerebro (azul) y hueso (amarillo). La caja incluye además cartas en blanco para inventar vuestras propias reglas." },
    { heading: "Objetivo: el primero en tener 4 órganos sanos gana", text: "Gana el primer jugador que reúna delante de sí 4 órganos de distinto color y sanos. Un órgano cuenta como sano si está libre de virus, vacunado o inmunizado. No puedes tener dos órganos del mismo color en tu cuerpo; el órgano multicolor es la excepción, porque se suma a los demás." },
    { heading: "Preparación y turno", list: ["Baraja y reparte 3 cartas a cada jugador. El mazo queda boca abajo y al lado se forma la pila de descartes.", "En tu turno haces UNA de estas dos cosas: jugar una carta o descartar tantas cartas como quieras.", "Después robas hasta volver a tener 3 cartas en la mano.", "Pasas el turno al jugador de tu derecha. No se puede pasar sin jugar ni descartar.", "Cuando se acaba el mazo, se da la vuelta a la pila de descartes (sin barajar)."] },
    { heading: "Virus: infectar, extirpar y neutralizar", list: ["Infectar: pon un virus sobre un órgano libre de su mismo color. Ese órgano deja de contar como sano.", "Extirpar: pon un segundo virus sobre un órgano ya infectado. El órgano se destruye y las tres cartas van a descartes.", "Neutralizar: usa un virus para eliminar una medicina de su mismo color que esté sobre un órgano. Las dos cartas van a descartes."] },
    { heading: "Medicinas: curar, vacunar e inmunizar", list: ["Curar: usa una medicina para eliminar un virus de su mismo color que esté sobre un órgano.", "Vacunar: pon una medicina sobre un órgano libre de su color. Para infectarlo, antes habrá que eliminar esa medicina.", "Inmunizar: pon una segunda medicina sobre el órgano vacunado. Queda protegido para siempre: ningún virus ni carta de tratamiento puede afectarle (salvo el Error médico, que intercambia cuerpos enteros). Gira las dos medicinas para indicarlo."] },
    { heading: "Las cartas de tratamiento", text: "Se juegan sobre la pila de descartes y tienen efecto inmediato. Son las cartas que dan la vuelta a una partida." },
    { list: ["Trasplante: intercambia un órgano por otro entre dos jugadores cualesquiera, estén sanos, infectados o vacunados, siempre que ninguno acabe con dos órganos del mismo color y que no estén inmunizados.", "Ladrón de órganos: roba un órgano de otro jugador y añádelo a tu cuerpo. Puede ser sano, vacunado o infectado, pero no inmune, y no puedes acabar con dos del mismo color.", "Contagio: traslada los virus de tus órganos infectados a órganos libres de otros jugadores (no a órganos vacunados ni ya infectados).", "Guante de látex: todos los demás jugadores descartan su mano. En su siguiente turno solo pueden robar una mano nueva, así que pierden un turno.", "Error médico: intercambia todo tu cuerpo por el de otro jugador, con órganos, virus y vacunas, incluidos los órganos inmunizados."] },
    { heading: "Las cartas multicolor", text: "Hay órgano, virus y medicinas multicolor. Valen para cualquier color, lo que las hace muy potentes, pero también muy frágiles: cualquier carta puede afectarlas. El órgano multicolor se inmuniza con dos medicinas de cualquier color y se extirpa con dos virus de cualquier color. El virus multicolor afecta a cualquier órgano o medicina y se cura con una medicina de cualquier color." },
    { heading: "Consejos para ganar más partidas", list: ["Inmuniza pronto: un órgano inmune no se puede infectar, destruir ni robar (solo un Error médico lo mueve).", "Guarda un Ladrón de órganos o un Trasplante para cuando un rival esté a un órgano de ganar.", "Vigila a quien tenga 3 órganos sanos: ese es el objetivo de tus virus, aunque no sea quien más te molesta.", "Descartar no es perder el turno: si tu mano no sirve, cambiarla entera suele ser la mejor jugada."] },
    { heading: "Por qué funciona tan bien en familia", text: "Las partidas son cortas, las reglas caben en una página y todos los jugadores interactúan en cada turno. Además, familiariza a los niños con conceptos como órganos, infección, vacuna o inmunidad de forma sencilla. Si os gusta, la expansión Virus! 2 Evolution añade cartas nuevas al juego base." },
    { heading: "Dónde comprar Virus!", text: "La edición suelta de Tranjis Games no está disponible ahora mismo en Amazon. Lo que sí hay es un pack con el juego original y tres accesorios: un tapete de neopreno antideslizante, 110 fundas para proteger las 68 cartas y una caja rígida para llevarlas. Si el juego va a viajar en la mochila o lo vais a usar mucho, las fundas alargan la vida de las cartas.", cta: { asin: "B0HLZSMKVG", label: "Ver pack de Virus! →" } },
    { faqs: [{ q: "¿Cuántos jugadores pueden jugar a Virus!?", a: "De 2 a 6 jugadores con el juego base." }, { q: "¿Cuántas cartas se reparten al empezar?", a: "3 cartas a cada jugador. Al final de cada turno se roba hasta volver a tener 3." }, { q: "¿Se puede ganar con el órgano multicolor?", a: "Sí. Cuenta como uno de los órganos de tu cuerpo, que puede llegar a tener 5 órganos distintos si uno es el multicolor; ganas cuando 4 de ellos están sanos." }, { q: "¿Qué cartas afectan a un órgano inmunizado?", a: "Ningún virus ni tratamiento puede afectarlo, con una excepción: el Error médico, que intercambia cuerpos completos e incluye los órganos inmunizados." }, { q: "¿Qué pasa si se acaba el mazo?", a: "Se da la vuelta a la pila de descartes y se sigue jugando; no hace falta barajarla." }] },
  ],
  "mejores-juguetes-stem-ninos-5-anos": [
    { text: "A los 5 años los niños son auténticas máquinas de preguntas: quieren saber por qué llueve, cómo funcionan las cosas y qué hay dentro de una piedra. Es la edad perfecta para introducir los primeros juguetes STEM (ciencia, tecnología, ingeniería y matemáticas), siempre que estén adaptados a sus manos y a su capacidad de atención. En esta guía analizamos tres juguetes STEM ideales para niños de 5 años, todos disponibles para comprar online: un kit de ciencia con experimentos seguros, un set de excavación de gemas reales y un juego de construcción magnética. Te contamos sus pros, sus contras y para qué perfil de niño encaja cada uno." },
    { heading: "Tabla comparativa", table: { headers: ["Juguete", "Edad", "Área STEM"], rows: [["Thames & Kosmos Kids First", "5+", "Química/Ciencia"], ["NatGeo Mega Kit Excavación", "6+", "Geología"], ["Geomag Classic 91 piezas", "3+", "Ingeniería/Magnetismo"]] } },
    { heading: "Análisis de los 3 mejores juguetes STEM" },
    { heading: "1. Thames & Kosmos Kids First Science Kit — Primeros experimentos", text: "El kit de iniciación a la ciencia de Thames & Kosmos está pensado específicamente para los más pequeños de la casa. Incluye 12 experimentos de química seguros, herramientas de laboratorio de tamaño infantil y un manual a todo color de 28 páginas que guía cada actividad paso a paso. Es la mejor forma de despertar la curiosidad científica desde los 5 años.", pros: ["Diseñado desde los 5 años", "12 experimentos seguros y guiados", "Herramientas de laboratorio de tamaño infantil", "Manual ilustrado a todo color"], cons: ["Requiere supervisión de un adulto", "Instrucciones principalmente en inglés"], cta: { asin: "B0DSCJFN67", label: "Ver el kit Kids First →" } },
    { heading: "2. National Geographic Mega Kit de Excavación — Ciencia con las manos", text: "Es uno de los kits STEM más populares del mercado. Los niños se convierten en pequeños geólogos y excavan un bloque para descubrir 15 gemas y minerales reales como amatista, cuarzo rosa u ojo de tigre. Incluye herramientas de excavación, una guía de identificación y una bolsa de colección.", pros: ["15 gemas y minerales reales auténticos", "Incluye herramientas, guía y bolsa", "Aprendizaje práctico y muy motivador"], cons: ["Conviene proteger la superficie de trabajo", "El bloque puede resultar duro para los más pequeños"], cta: { asin: "B0DTYJ3VKH", label: "Ver el Mega Kit de Excavación →" } },
    { heading: "3. Geomag Classic Color 91 piezas — Construcción magnética", text: "Las barras magnéticas y bolas de acero de Geomag permiten construir estructuras en 2D y 3D de forma intuitiva, sin instrucciones. A los 5 años es una herramienta excelente para trabajar el pensamiento espacial, la geometría y la ingeniería básica. Fabricado en Suiza y libre de BPA.", pros: ["91 piezas para construcciones complejas", "Estimula el pensamiento espacial y la geometría", "Fabricación suiza de alta calidad y sin BPA", "Compatible con el resto de sets Geomag"], cons: ["Precio algo elevado", "Las piezas magnéticas requieren vigilancia"], cta: { asin: "B01MZ4FJ0N", label: "Ver el set Geomag Classic →" } },
    { heading: "Cómo elegir un juguete STEM para un niño de 5 años", list: ["Seguridad ante todo: a los 5 años evita imanes sueltos que se puedan ingerir y piezas muy pequeñas sin supervisión.", "Autonomía adaptada: busca kits con manual visual paso a paso para que el niño participe sin depender del adulto en todo momento.", "Duración de la actividad: a esta edad la atención es corta; prioriza experimentos y construcciones que den resultados rápidos y visibles."] },
    { faqs: [{ q: "¿A partir de qué edad se pueden usar juguetes STEM?", a: "Existen juguetes STEM adaptados desde los 3 años, como los sets de construcción magnética. Los kits de ciencia con experimentos suelen recomendarse a partir de los 5 años, siempre con supervisión adulta." }, { q: "¿Son seguros los kits de ciencia para niños de 5 años?", a: "Los kits de ciencia para esta edad, como el Kids First de Thames & Kosmos, usan materiales y reactivos seguros. Aun así, se recomienda la supervisión de un adulto durante los experimentos." }, { q: "¿Los juguetes STEM sirven igual para niñas y niños?", a: "Por supuesto. Las niñas tienen el mismo interés y aptitud para la ciencia y la tecnología. Ofrecer juguetes STEM por igual desde pequeños ayuda a evitar sesgos de género en las vocaciones futuras." }, { q: "¿Qué juguete STEM regalar a un niño de 5 años que se aburre rápido?", a: "El Mega Kit de Excavación de National Geographic suele funcionar muy bien porque combina misterio, actividad física y una recompensa tangible (las gemas), manteniendo la atención durante toda la actividad." }] },
  ],

  "mejores-juguetes-montessori-2025": [
    { text: "La filosofía Montessori sigue siendo una de las más valoradas por las familias que buscan juguetes que respeten el ritmo natural de aprendizaje de sus hijos. Frente a los juguetes con luces y sonidos, los materiales Montessori apuestan por la madera, la autonomía y el aprendizaje por descubrimiento. En esta guía hemos seleccionado tres de los mejores juguetes Montessori disponibles para niños de 1 a 6 años: dos torres de aprendizaje que fomentan la participación en las tareas del hogar y una Torre Rosa artesanal, material clásico del método. Analizamos cuál encaja mejor según la edad y el presupuesto." },
    { heading: "Tabla comparativa", table: { headers: ["Producto", "Edad", "Material"], rows: [["COSYLAND Torre Antivuelco", "18m+", "Bambú"], ["Beeloom Panda Tower", "18m+", "Madera"], ["Torre Rosa Montessori 10 cubos", "3+", "Madera natural"]] } },
    { heading: "Análisis de los 3 mejores juguetes Montessori" },
    { heading: "1. COSYLAND Torre de Aprendizaje de bambú — Estructura antivuelco", text: "Una torre de bambú con estructura en «A» antivuelco. Permite que los niños desde 18 meses participen en la cocina o el baño de forma segura, a la altura de la encimera. Fabricada en bambú natural con un acabado elegante y sostenible.", pros: ["Estructura en «A» antivuelco", "Apta desde los 18 meses", "Bambú natural y sostenible"], cons: ["El montaje requiere herramientas básicas", "Ocupa espacio en cocinas pequeñas"], cta: { asin: "B0H2LDYFQL", label: "Ver la torre COSYLAND →" } },
    { heading: "2. Beeloom Panda Tower — Altura regulable en 3 niveles", text: "La Beeloom Panda Tower destaca por sus 3 niveles de altura regulable, lo que le da una vida útil más larga a medida que el niño crece. Incorpora barandillas de protección y pies antideslizantes, y está fabricada en madera con acabado no tóxico. Una opción muy completa para cocina y baño.", pros: ["3 niveles de altura regulable", "Barandillas de protección seguras", "Pies antideslizantes", "Madera con acabado no tóxico"], cons: ["Requiere siempre vigilancia de un adulto", "Peso máximo limitado"], cta: { asin: "B093H92GR2", label: "Ver la Beeloom Panda Tower →" } },
    { heading: "3. Torre Rosa Montessori 10 cubos — El material clásico", text: "La Torre Rosa es uno de los materiales pedagógicos más icónicos del método Montessori. Estos 10 cubos de madera natural con tintes naturales, de tamaño y peso crecientes, trabajan el pensamiento matemático, la motricidad fina y la concentración. Fabricada artesanalmente en Galicia, con opción de personalizar el nombre sin coste.", pros: ["Material Montessori auténtico y pedagógico", "Fabricación artesanal española (Galicia)", "Madera y tintes 100% naturales", "Personalización del nombre gratuita"], cons: ["Entrega algo más lenta que las grandes marcas", "Disponible solo en madera natural"], cta: { asin: "B0B4BL9M15", label: "Ver la Torre Rosa Montessori →" } },
    { heading: "Cómo elegir un juguete Montessori", list: ["Materiales naturales: prioriza madera, bambú o tela frente al plástico con luces y sonidos.", "Adecuación a la edad: las torres de aprendizaje son ideales desde los 18 meses; los materiales sensoriales con piezas pequeñas, a partir de los 3 años.", "Control del error: un buen material Montessori permite que el niño se dé cuenta solo de si lo hace bien, sin necesidad de corrección adulta."] },
    { faqs: [{ q: "¿Qué es una torre de aprendizaje Montessori?", a: "Es una plataforma segura con barandillas que eleva al niño hasta la altura de la encimera para que participe en tareas de cocina o higiene. Fomenta la autonomía y la autoestima siguiendo la filosofía Montessori." }, { q: "¿Desde qué edad se puede usar una torre de aprendizaje?", a: "La mayoría de torres, como la COSYLAND o la Beeloom, están recomendadas a partir de los 18 meses, cuando el niño ya camina y se mantiene de pie con estabilidad. Siempre bajo supervisión." }, { q: "¿Son mejores los juguetes Montessori que los convencionales?", a: "Los juguetes Montessori fomentan la concentración, la autonomía y la creatividad de forma más profunda que los juguetes electrónicos pasivos. No son mágicos, pero cuentan con un sólido respaldo pedagógico." }, { q: "¿Merece la pena la Torre Rosa Montessori?", a: "Si buscas material Montessori auténtico, la Torre Rosa es una inversión excelente: es duradera, de madera natural y trabaja conceptos matemáticos y sensoriales clave. Además, esta versión se fabrica artesanalmente en España." }] },
  ],

  "juguetes-reyes-magos-2026": [
    { text: "Para muchas familias españolas, el 6 de enero es el gran día de los regalos. Esta guía para Reyes Magos 2027 reúne juguetes educativos ordenados por edad y algunas ideas para repartir los regalos entre Navidad y Reyes sin que se pisen. Todos están en nuestro catálogo y combinan diversión con aprendizaje real." },
    { heading: "Nuestras 3 recomendaciones rápidas", text: "Si buscas una respuesta rápida, estos son tres regalos de Reyes con mucho recorrido. Más abajo tienes la selección completa por edades.", picks: [{ asin: "B0DTYJ3VKH", name: "National Geographic Mega Kit de Excavación", text: "15 gemas y minerales reales que excavar e identificar con la guía. Desde 6 años." }, { asin: "B0CFW22SBY", name: "LEGO Classic 11036 Vehículos Creativos", text: "900 piezas y 52 ruedas para inventar vehículos en construcción libre. Desde 5 años." }, { asin: "B07WC54XF8", name: "Catán Junior", text: "La puerta de entrada a los juegos de estrategia, para 2-4 jugadores y en español. Desde 6 años." }] },
    { heading: "Navidad o Reyes: qué conviene dejar para el 6 de enero", text: "Si en casa hay regalos en las dos fechas, un buen reparto es dejar para Navidad los juegos de mesa y los juguetes que se disfrutan en familia durante las vacaciones, y para Reyes los kits que piden varias sesiones (química, robótica, maquetas grandes). Al llegar después de la avalancha de Navidad, el niño les dedica más atención." },
    { heading: "Fechas clave para no llegar tarde", list: ["27 de noviembre de 2026, Black Friday: buen momento para cerrar la lista de Reyes si ya tienes claro qué quieres.", "Diciembre: los plazos de entrega se alargan y dependen del vendedor y de la zona. Revisa siempre la fecha estimada en la ficha del producto.", "Entre Navidad y Reyes: la semana más ajustada para pedir. Si puedes, no lo dejes para esos días.", "6 de enero de 2027: Reyes Magos."], links: [{ href: "/blog/black-friday-juguetes-educativos", text: "Guía de Black Friday 2026 de juguetes educativos" }] },
    { heading: "0-2 años: primeros juguetes de madera", text: "En el primer y el segundo año interesan los juguetes que se cogen, se encajan y se apilan.", list: ["Arcoíris de madera Bieco de 7 piezas: madera FSC, bordes redondeados y tamaño manejable, desde 12 meses.", "Perro de formas y colores Janod Sweet Cocoon: cuatro cilindros giratorios de madera para alinear formas y colores, para quien cumple 2 años (de 24 meses a 5 años, según el fabricante).", "Laberinto de bolas de Hape: coordinación ojo-mano con madera FSC y base antideslizante, de 12 meses a 3 años."], links: [{ href: "/tienda/juguetes-montessori", text: "Ver juguetes Montessori" }, { href: "/blog/juguetes-educativos-1-ano", text: "Guía de juguetes educativos para niños de 1 año (12-24 meses)" }, { href: "/blog/regalos-ninos-2-3-anos", text: "Regalos para niños de 2 y 3 años: guía de 24 a 36 meses" }] },
    { cta: { asin: "B085HZZN58", label: "Ver el perro de formas Janod →" } },
    { heading: "3-5 años: primeras letras y primeros juegos de mesa", text: "Es la edad de las reglas sencillas y del primer contacto con letras y números.", list: ["Goula Los 3 Cerditos: juego cooperativo de madera desde 2 años, perfecto como primer juego de mesa.", "Escuela de Monstruos, pack 1, 2 y 3: libros en letra mayúscula y con rimas para los que empiezan a leer, de 4 a 6 años.", "Diset Yo Aprendo a Leer: 90 palabras con fichas autocorrectivas en 3 niveles, desde 5 años.", "LEGO Classic 11036 Vehículos Creativos: 900 piezas y 52 ruedas para inventar vehículos, desde 5 años.", "Magna-Tiles microMAGS: set de viaje de 26 piezas en una lata que sirve de base, para llevar de visita a casa de la familia."], links: [{ href: "/tienda/juegos-mesa-educativos", text: "Ver juegos de mesa educativos" }] },
    { cta: { asin: "B07B37TT7F", label: "Ver Goula Los 3 Cerditos →" } },
    { heading: "6-8 años: excavar, experimentar y jugar en familia", list: ["National Geographic Mega Kit de Excavación: 15 gemas reales, herramientas, guía de identificación y bolsa de colección.", "Science4you Dino Kit: excavar réplicas de huesos y montar el esqueleto de un dinosaurio, desde 6 años.", "Catán Junior: la puerta de entrada a los juegos de estrategia, en español.", "Mi Gran Libro de Experimentos (Susaeta): experimentos con materiales de casa, de 5 a 8 años, con encuadernación en espiral."], links: [{ href: "/blog/excavacion-gemas-minerales-ninos", text: "Guía: kits de excavación de gemas y minerales" }] },
    { cta: { asin: "B0CBD9RK76", label: "Ver el Dino Kit de Science4you →" } },
    { heading: "9-12 años: proyectos para varias tardes", list: ["Thames & Kosmos Intro to Chemistry: 27 experimentos de química con manual de 48 páginas, de 8 a 12 años.", "LEGO Creator 3 en 1 Casa en el Árbol 31150: 1426 piezas y tres modelos posibles, desde 8 años.", "Telescopio refractor National Geographic 50 mm: trípode de aluminio, 2 oculares, lente Barlow 3x y guía de astronomía, desde 8 años.", "Gran Libro de Experimentos de Ciencia de Usborne: 64 experimentos en español con materiales de casa."], links: [{ href: "/blog/kits-quimica-ninos-seguros-guia", text: "Guía: kits de química seguros para niños" }] },
    { cta: { asin: "B0CDM16V5N", label: "Ver Thames & Kosmos Intro to Chemistry →" } },
    { heading: "Más de 12 años: maquetas, telescopios y juegos para todos", list: ["LEGO Technic Cohete NASA Artemis 42221: maqueta de 632 piezas con mecanismo de separación en 3 fases.", "Telescopio refractor 80/500: más apertura para observar la Luna y los planetas con más detalle.", "Rummikub de Goliath: para las sobremesas, con edición para hasta 6 jugadores."] },
    { cta: { asin: "B0FPXDRV4H", label: "Ver LEGO Technic Artemis 42221 →" } },
    { heading: "Resumen para Reyes 2027", table: { headers: ["Edad", "Regalo principal", "Complemento"], rows: [["0-2 años", "Arcoíris Bieco 7 piezas", "Perro de formas Janod (al cumplir 2)"], ["3-5 años", "LEGO Classic 11036", "Goula Los 3 Cerditos"], ["6-8 años", "NatGeo Mega Kit Excavación", "Catán Junior"], ["9-12 años", "Thames & Kosmos Intro to Chemistry", "Gran Libro de Experimentos de Usborne"], ["Más de 12 años", "LEGO Technic Artemis 42221", "Rummikub"]] } },
    { heading: "Cómo acertar con el regalo de Reyes", list: ["Ajusta el reto a la edad: respeta la recomendación del fabricante; un juguete demasiado avanzado frustra y uno demasiado simple aburre.", "Piensa en el perfil del niño: más científico (excavación, química), más creativo (LEGO) o más social (juegos de mesa).", "Compra con antelación: entre Navidad y Reyes hay poco margen y algunos juguetes se agotan. Lo más tranquilo es tenerlo resuelto antes del 25 de diciembre."], links: [{ href: "/blog/juguetes-regalo-navidad-ninos", text: "Guía de juguetes de Navidad 2026 por edades" }, { href: "/blog/mejores-juegos-mesa-familia", text: "Guía: los mejores juegos de mesa para toda la familia" }] },
    { faqs: [{ q: "¿Qué juguete educativo regalar en Reyes 2027 a un niño de 6 años?", a: "Catán Junior (estrategia), el Mega Kit de Excavación de National Geographic (ciencia) o el Dino Kit de Science4you (paleontología). Elige según sea más de jugar en familia o de experimentar." }, { q: "¿Cuándo comprar los regalos de Reyes para que lleguen a tiempo?", a: "Lo más tranquilo es tenerlos pedidos antes de Navidad. Black Friday (27 de noviembre de 2026) es un buen momento para cerrar la lista. Los plazos de entrega dependen del vendedor y de la zona, así que revisa la fecha estimada en la ficha antes de confirmar." }, { q: "¿Es mejor un juguete grande o varios pequeños para Reyes?", a: "Para menores de 6 años, varios juguetes sencillos de calidad suelen funcionar mejor que uno enorme. Para mayores, un juguete completo, como un set de LEGO grande o un kit de química, genera más ilusión y más juego a largo plazo." }, { q: "¿Cuánto conviene gastar en un regalo de Reyes?", a: "No hay una cifra correcta y los precios cambian a diario, por eso no los publicamos. Más que el importe, importa que el juguete encaje con la edad y los intereses del niño: un regalo bien elegido da más juego que uno caro que no conecta con él." }] },
  ],

  "mejores-kits-ciencia-ninos": [
    { text: "Pocos regalos despiertan tanto el asombro de un niño como un kit de ciencia. Ver una reacción química, observar una célula al microscopio o hacer crecer cristales convierte el aprendizaje en pura magia. Pero no todos los kits de ciencia son iguales: algunos son puro marketing y otros ofrecen experiencias científicas reales y seguras. En esta guía analizamos tres de los mejores kits de ciencia para niños disponibles en el mercado: dos kits de química de distinto nivel y un microscopio de la gama National Geographic. Te contamos para qué edad es cada uno y qué puedes esperar." },
    { heading: "Tabla comparativa", table: { headers: ["Kit", "Edad", "Área"], rows: [["Thames & Kosmos Intro Chemistry", "8-12", "Química"], ["Thames & Kosmos Kids First", "5+", "Química"], ["NatGeo Microscopio 37 piezas", "8+", "Microscopía"]] } },
    { heading: "Análisis de los 3 mejores kits de ciencia" },
    { heading: "1. Thames & Kosmos Intro to Chemistry — Química real (8-12 años)", text: "El kit de química más completo para introducir a los niños de 8 a 12 años en reacciones, cristalización, ácidos y bases. Incluye 27 experimentos seguros y un manual a todo color de 48 páginas. Los niños incluso construyen sus propios estantes para los tubos de ensayo. Química de verdad, con materiales seguros.", pros: ["27 experimentos de química real", "Manual de 48 páginas a todo color", "Marca líder en kits STEM", "Los niños montan su propio material"], cons: ["Necesita supervisión de un adulto", "Instrucciones principalmente en inglés"], cta: { asin: "B0CDM16V5N", label: "Ver el kit Intro to Chemistry →" } },
    { heading: "2. Thames & Kosmos Kids First — Química para peques (5+ años)", text: "La versión para los más pequeños, con 12 experimentos de química seguros, herramientas de tamaño infantil y un manual ilustrado de 28 páginas. Es la mejor puerta de entrada a la ciencia a partir de los 5 años, con actividades sencillas y muy visuales.", pros: ["Pensado desde los 5 años", "12 experimentos seguros y sencillos", "Herramientas de laboratorio infantiles", "Manual ilustrado paso a paso"], cons: ["Requiere supervisión adulta", "Instrucciones sobre todo en inglés"], cta: { asin: "B0DSCJFN67", label: "Ver el kit Kids First →" } },
    { heading: "3. National Geographic Microscopio 37 piezas — Observar lo invisible", text: "Un microscopio real con 3 niveles de aumento (40x, 100x y 400x) y un completo kit de 37 piezas: preparados de plantas, muestras en blanco, gemas y minerales, y una guía de laboratorio. El sello National Geographic garantiza calidad pedagógica. Ideal para niños curiosos a partir de 8 años.", pros: ["Aumento real de 40x a 400x", "Kit completo de 37 piezas", "Incluye gemas y minerales reales", "Guía de laboratorio incluida"], cons: ["Instrucciones no garantizadas en español", "Funciona con pilas AA (no incluidas)"], cta: { asin: "B09ZDRP5DM", label: "Ver el microscopio NatGeo →" } },
    { heading: "Cómo elegir un buen kit de ciencia para niños", list: ["Adecuación a la edad: elige kits con 12 experimentos sencillos para 5-7 años y kits más completos (27+ experimentos) para 8-12 años.", "Ciencia real, no marketing: prioriza marcas con respaldo pedagógico como Thames & Kosmos o National Geographic frente a kits genéricos.", "Seguridad y supervisión: verifica que los reactivos sean seguros y ten en cuenta que estos kits siempre requieren acompañamiento adulto."] },
    { faqs: [{ q: "¿Son seguros los kits de química para niños?", a: "Los kits de química infantiles de marcas serias usan reactivos seguros que no generan gases tóxicos ni reacciones peligrosas. Aun así, se recomienda supervisión adulta y seguir el manual paso a paso." }, { q: "¿A qué edad se puede empezar con un kit de ciencia?", a: "Hay kits de química adaptados desde los 5 años, como el Kids First de Thames & Kosmos. Los microscopios y kits de química más completos suelen recomendarse a partir de los 8 años." }, { q: "¿Vale la pena un microscopio para niños?", a: "Sí, si es un modelo real con aumentos de al menos 400x, como el de National Geographic. Los microscopios de juguete con poco aumento decepcionan; uno de calidad abre un mundo entero de descubrimiento." }, { q: "¿Los kits de ciencia vienen en español?", a: "El material y las etiquetas suelen ser universales, pero muchos manuales de marcas internacionales como Thames & Kosmos están principalmente en inglés. Conviene tenerlo en cuenta si el niño necesita leerlo de forma autónoma." }] },
  ],

  "juguetes-educativos-3-anos": [
    { text: "A los 3 años los niños viven una auténtica explosión del lenguaje, la motricidad y la imaginación. Es una edad clave en la que el juego se convierte en su principal herramienta de aprendizaje. Elegir juguetes educativos adecuados a esta etapa marca la diferencia entre estimular su desarrollo o simplemente entretenerlo. En esta guía hemos seleccionado tres juguetes educativos ideales para niños de 3 años, disponibles para comprar: un material Montessori clásico, un set de construcción magnética y una torre de aprendizaje. Analizamos qué aporta cada uno al desarrollo y cuál encaja mejor con tu peque." },
    { heading: "Tabla comparativa", table: { headers: ["Juguete", "Edad", "Desarrolla"], rows: [["Torre Rosa Montessori", "3+", "Matemáticas y motricidad"], ["Geomag Classic 91 piezas", "3+", "Pensamiento espacial"], ["COSYLAND Torre Aprendizaje", "18m+", "Autonomía"]] } },
    { heading: "Análisis de los 3 mejores juguetes para 3 años" },
    { heading: "1. Torre Rosa Montessori 10 cubos — Matemáticas con las manos", text: "Este material Montessori clásico consiste en 10 cubos de madera natural de tamaño y peso crecientes. A los 3 años ayuda a interiorizar conceptos de tamaño, orden y secuencia, además de trabajar la motricidad fina y la concentración. Fabricada artesanalmente en Galicia, con tintes naturales.", pros: ["Material Montessori auténtico", "Trabaja tamaño, orden y motricidad fina", "Madera y tintes 100% naturales", "Fabricación artesanal española"], cons: ["Entrega algo más lenta", "Solo disponible en madera natural"], cta: { asin: "B0B4BL9M15", label: "Ver la Torre Rosa →" } },
    { heading: "2. Geomag Classic Color 91 piezas — Construcción magnética", text: "Las barras magnéticas de colores y las bolas de acero permiten a los niños de 3 años construir figuras 2D y 3D de forma libre e intuitiva. Es un juguete que crece con ellos y desarrolla el pensamiento espacial y la creatividad. Fabricado en Suiza y libre de BPA.", pros: ["Construcción libre e intuitiva", "Desarrolla el pensamiento espacial", "Fabricación suiza sin BPA", "Compatible con otros sets Geomag"], cons: ["Las piezas magnéticas requieren vigilancia", "Precio algo elevado"], cta: { asin: "B01MZ4FJ0N", label: "Ver el set Geomag →" } },
    { heading: "3. COSYLAND Torre de Aprendizaje — Autonomía en casa", text: "A los 3 años los niños quieren hacer las cosas por sí mismos. La torre de aprendizaje COSYLAND, de bambú y con estructura antivuelco, les permite llegar a la encimera de forma segura y participar en la cocina. Fomenta la autonomía y la autoestima siguiendo la filosofía Montessori.", pros: ["Estructura en «A» antivuelco", "Fomenta la autonomía del niño", "Bambú natural y sostenible"], cons: ["Ocupa espacio en la cocina", "El montaje requiere herramientas básicas"], cta: { asin: "B0H2LDYFQL", label: "Ver la torre COSYLAND →" } },
    { heading: "Qué tener en cuenta al elegir juguetes para 3 años", list: ["Sin piezas peligrosas: a los 3 años ya se pueden usar piezas medianas, pero mantén la vigilancia con imanes y elementos pequeños.", "Juguetes abiertos: prioriza materiales sin una única función (construcción, materiales Montessori) que crezcan con el niño.", "Autonomía y motricidad: a esta edad, los juguetes que trabajan la motricidad fina y la independencia tienen un impacto especialmente positivo."], links: [{ href: "/blog/regalos-ninos-2-3-anos", text: "Regalos para niños de 2 y 3 años: guía de 24 a 36 meses por tipo de niño" }] },
    { faqs: [{ q: "¿Qué juguetes son más educativos para un niño de 3 años?", a: "A los 3 años destacan los materiales Montessori (como la Torre Rosa), la construcción magnética y las torres de aprendizaje, porque desarrollan motricidad, pensamiento lógico y autonomía." }, { q: "¿Es seguro el Geomag para niños de 3 años?", a: "El Geomag Classic está recomendado a partir de los 3 años, pero como incluye piezas magnéticas conviene supervisar el juego para evitar que el niño se lleve piezas a la boca." }, { q: "¿Cuántos juguetes debería tener un niño de 3 años?", a: "Menos es más. La filosofía Montessori recomienda ofrecer pocos juguetes a la vez y rotarlos cada pocas semanas para favorecer la concentración y evitar la sobreestimulación." }, { q: "¿A los 3 años ya se puede usar una torre de aprendizaje?", a: "Sí. Las torres de aprendizaje se recomiendan desde los 18 meses, así que a los 3 años son perfectamente adecuadas y muy útiles para fomentar la autonomía en casa." }] },
  ],

  "mejores-lego-educativos": [
    { text: "LEGO es mucho más que un juguete: es una de las herramientas educativas más potentes que existen. Construir con ladrillos desarrolla la creatividad, la paciencia, el pensamiento espacial y la resolución de problemas, y lo hace de una forma tan divertida que los niños ni se dan cuenta de que están aprendiendo. En esta guía analizamos los mejores sets LEGO educativos, junto con una alternativa magnética, todos disponibles para comprar online. Comparamos dos cajas LEGO Classic de distinto tamaño y el set Geomag para que elijas la mejor opción según la edad y el presupuesto." },
    { heading: "Tabla comparativa", table: { headers: ["Set", "Edad", "Piezas/Colores"], rows: [["LEGO 10698 Classic Grande", "4+", "790 pzs / 33 colores"], ["LEGO Classic XXL 10697", "4+", "39 colores"], ["Geomag Classic 91 piezas", "3+", "91 pzs magnéticas"]] } },
    { heading: "Análisis de los 3 mejores sets de construcción" },
    { heading: "1. LEGO 10698 Classic Caja Grande — La más equilibrada", text: "La caja de ladrillos LEGO más recomendada para empezar: 790 piezas en 33 colores, con ventanas, puertas, ruedas, ojos y 2 bases verdes. Sin instrucciones cerradas, para fomentar la construcción libre. Ofrece la mejor relación entre variedad, precio y posibilidades. Desde los 4 años.", pros: ["790 piezas en 33 colores", "Incluye ventanas, puertas, ruedas y ojos", "Fomenta la creatividad libre", "Excelente relación calidad-precio"], cons: ["Precio superior a marcas genéricas", "Sin instrucciones de modelos específicos"], cta: { asin: "B00PY3EYQO", label: "Ver la caja LEGO 10698 →" } },
    { heading: "2. LEGO Classic XXL 10697 — Para grandes proyectos", text: "La caja definitiva para constructores ambiciosos: 39 colores y piezas especiales como puertas, ventanas, ruedas y ojos, además de una guía con ideas adaptadas por edades. Ideal para familias con varios niños o para quienes ya tienen experiencia con LEGO y quieren ampliar sus posibilidades.", pros: ["39 colores, la gama más variada", "Incluye piezas especiales", "Guía con ideas por edades", "Perfecta para grandes proyectos"], cons: ["Precio elevado", "Caja de gran tamaño"], cta: { asin: "B00XJ5C4FW", label: "Ver la caja LEGO XXL →" } },
    { heading: "3. Geomag Classic Color 91 piezas — La alternativa magnética", text: "Si buscas una alternativa a los ladrillos tradicionales, Geomag ofrece construcción magnética con barras y bolas de acero. Desarrolla el pensamiento espacial en 3D de una forma diferente y muy intuitiva. Fabricado en Suiza y libre de BPA, es compatible con el resto de sets Geomag.", pros: ["Construcción magnética intuitiva", "Desarrolla el pensamiento espacial 3D", "Fabricación suiza sin BPA", "Compatible con otros sets Geomag"], cons: ["Piezas pequeñas: requiere vigilancia", "Precio algo elevado"], cta: { asin: "B01MZ4FJ0N", label: "Ver el set Geomag →" } },
    { heading: "Cómo elegir el set LEGO educativo adecuado", list: ["Empieza por LEGO Classic: para construcción libre y educativa, las cajas Classic son más versátiles que los sets temáticos cerrados.", "Tamaño según uso: la caja grande (10698) es ideal para empezar; la XXL (10697) compensa si hay varios niños o mucho uso.", "Seguridad por edad: los sets LEGO estándar se recomiendan desde los 4 años; para menores usa LEGO DUPLO por sus piezas grandes."] },
    { faqs: [{ q: "¿Qué set de LEGO es mejor para empezar?", a: "La caja LEGO Classic 10698 es la más recomendada para empezar: ofrece 790 piezas variadas en 33 colores a un precio equilibrado y permite construcción libre sin instrucciones cerradas." }, { q: "¿A partir de qué edad se puede usar LEGO Classic?", a: "Los sets LEGO Classic están recomendados a partir de los 4 años. Para niños más pequeños, la línea LEGO DUPLO tiene piezas más grandes y seguras." }, { q: "¿Es LEGO realmente educativo?", a: "Sí. Construir con LEGO desarrolla el pensamiento espacial, la motricidad fina, la planificación y la creatividad. Es una de las herramientas de juego con más respaldo pedagógico." }, { q: "¿Merece la pena la caja XXL frente a la grande?", a: "La XXL 10697 compensa si hay varios niños o se usa mucho, por su mayor variedad de colores y piezas. Para un solo niño que empieza, la caja grande 10698 suele ser suficiente." }] },
  ],

  "regalos-navidad-ninos-inteligentes": [
    { text: "Un niño curioso no necesita más juguetes, sino mejores retos. Para Navidad 2026 hemos organizado esta guía por perfiles, porque a un niño que lo desmonta todo no le ilusiona lo mismo que a uno que se pasa la tarde preguntando por el espacio. En cada perfil indicamos la edad recomendada por el fabricante para que el reto sea el adecuado: ni tan fácil que aburra ni tan difícil que frustre." },
    { heading: "Nuestras 3 recomendaciones rápidas", text: "Antes de entrar en los perfiles, tres regalos que suelen funcionar con cualquier niño curioso:", picks: [{ asin: "B001OH9EDW", name: "Dixit", text: "Creatividad y lenguaje con cartas ilustradas, ganador del Spiel des Jahres. De 3 a 8 jugadores, desde 8 años." }, { asin: "B07B495BJG", name: "Science4you Robotics Alfabot", text: "238 piezas para montar 3 robots con motor. De 6 a 10 años; las pilas AA no vienen incluidas." }, { asin: "B086S1DXNT", name: "Clementoni Super Doc", text: "Robot programable con botones y cartas de retos para aprender a programar sin pantallas. Desde 5 años." }] },
    { heading: "El científico: quiere ver lo que no se ve", text: "Para el niño que recoge piedras, mira insectos con lupa y lo pregunta todo. Un instrumento real le da algo que no ofrece una pantalla: descubrir por sí mismo.", list: ["Bresser Junior microscopio estéreo (20x y 50x): insectos, hojas o monedas enteros se ven en relieve, sin preparar muestras. Muy fácil para los más pequeños.", "National Geographic Microscopio 37 piezas (40x-400x): incluye preparados, gemas y minerales y guía de laboratorio. Las pilas AA no vienen incluidas.", "Telescopio astronómico para niños de 8 a 12 años: aumentos de 20× y 66× y trípode ajustable para empezar por la Luna."], links: [{ href: "/blog/microscopio-ninos-guia-compra", text: "Guía de compra: microscopio para niños" }] },
    { cta: { asin: "B09ZDRP5DM", label: "Ver el microscopio National Geographic →" } },
    { heading: "El constructor: necesita entender cómo funcionan las cosas", text: "Para el que desmonta bolígrafos y construye con lo que encuentra. Le conviene un reto con mecanismo o un proyecto largo.", list: ["LEGO Technic Cohete NASA Artemis 42221 (desde 9 años): una manivela recrea la separación del cohete en 3 fases; desarrollado con la NASA y la ESA.", "Science4you Robotics Alfabot (6-10 años): 3 robots con motor a partir de 238 piezas.", "Ingeniería Increíble de Ideaka (10-12 años): 35 proyectos de ingeniería estructural, mecánica y eléctrica con objetos de casa."] },
    { cta: { asin: "B0FPXDRV4H", label: "Ver LEGO Technic Artemis 42221 →" } },
    { heading: "El programador: primeros pasos sin pantallas", text: "La programación empieza por pensar en secuencias: primero esto, luego aquello. Antes de la tablet, estos juguetes lo enseñan con botones y tarjetas.", list: ["Ratón robot Colby de Learning Resources (4-8 años): se monta un laberinto y se programa al ratón paso a paso hasta el queso. Funciona con 3 pilas AAA.", "Clementoni Super Doc (desde 5 años): robot programable con botones y cartas de retos para dos jugadores, con disfraces de dragón, mago, hada y caballero.", "Osmo Genius Starter Kit (6-10 años): para casas con iPad; combina piezas físicas con 5 juegos de matemáticas, palabras, lógica, física y dibujo. No es compatible con Android."], links: [{ href: "/blog/introduccion-programacion-ninos", text: "Guía: introducción a la programación para niños" }, { href: "/blog/robotica-ninos-primeros-pasos", text: "Guía: robótica para niños, primeros pasos" }] },
    { cta: { asin: "B01A5YMCH4", label: "Ver el ratón robot Colby →" } },
    { heading: "El estratega: le gusta ganar pensando", text: "Para el que pide la revancha y anticipa jugadas. Los juegos de mesa son, además, el mejor plan para las tardes de vacaciones en familia.", list: ["Catán Junior (desde 6 años): estrategia y comercio para 2-4 jugadores en partidas de unos 30 minutos.", "Rummikub de Goliath (desde 6 años): series y grupos de números, en edición para hasta 6 jugadores.", "Ludilo Pillado (desde 5 años): juego cooperativo de deducción; todos investigan juntos para descubrir al culpable antes de que el zorro escape.", "Dixit (desde 8 años): creatividad y lenguaje; ganador del Spiel des Jahres, para 3 a 8 jugadores."], links: [{ href: "/tienda/juegos-mesa-educativos", text: "Ver juegos de mesa educativos" }, { href: "/blog/pensamiento-critico-ninos-juegos", text: "Guía: juegos para desarrollar el pensamiento crítico" }] },
    { cta: { asin: "B07WC54XF8", label: "Ver Catán Junior →" } },
    { heading: "El lector y explorador del mundo", text: "Para el que pregunta por países, animales o planetas, un buen libro manipulativo es un regalo que se relee muchas veces.", list: ["Mi Primer Atlas con Pop-ups de Ediciones SM (4-7 años): una doble página por continente, con solapas y ruedas.", "Gran Libro de Experimentos de Ciencia de Usborne (7-12 años): 64 experimentos con materiales de casa, en español y con la explicación científica de cada uno."] },
    { cta: { asin: "8467556552", label: "Ver Mi Primer Atlas con Pop-ups →" } },
    { heading: "Tabla rápida por perfil y edad", table: { headers: ["Perfil", "3-5 años", "6-8 años", "9-12 años"], rows: [["Científico", "Lupa binocular Bresser Junior (con un adulto)", "NatGeo Microscopio 37 piezas", "Telescopio para niños de 8 a 12 años"], ["Constructor", "Magna-Tiles Clear Colors", "Science4you Robotics Alfabot", "LEGO Technic Artemis 42221"], ["Programador", "Ratón robot Colby (desde 4 años)", "Clementoni Super Doc", "Osmo Genius Starter Kit (hasta 10 años)"], ["Estratega", "Goula Los 3 Cerditos", "Catán Junior", "Dixit o Rummikub"], ["Lector", "Mi Primer Atlas con Pop-ups", "Mi Gran Libro de Experimentos (Susaeta)", "Gran Libro de Experimentos de Usborne"]] } },
    { heading: "Cómo elegir un regalo para un niño curioso", list: ["Parte de lo que ya le interesa: un regalo que conecta con una afición existente se usa mucho más que uno que intenta crear una nueva.", "Respeta la edad del fabricante, pero conoce al niño: si ya domina su franja, mira la siguiente.", "Prioriza la rejugabilidad: instrumentos, juegos de mesa y kits con muchas actividades ganan a los juguetes que se terminan en una tarde.", "Pide con antelación: Navidad cae el viernes 25 de diciembre de 2026 y en diciembre los plazos de entrega se alargan; revisa la fecha estimada en cada ficha."], links: [{ href: "/blog/juguetes-ninos-altas-capacidades", text: "Guía: juguetes para niños con altas capacidades" }, { href: "/blog/juguetes-regalo-navidad-ninos", text: "Guía de juguetes de Navidad 2026 por edades" }] },
    { faqs: [{ q: "¿Qué regalar en Navidad a un niño muy curioso?", a: "Depende de hacia dónde mire su curiosidad: un microscopio o un telescopio para el que observa, un set de LEGO Technic o de robótica para el que monta, un robot programable para el que piensa en pasos y un juego de estrategia para el que disfruta ganando con la cabeza." }, { q: "¿Qué juguete educativo es mejor para un niño de 8 años?", a: "A los 8 años encajan el microscopio National Geographic de 37 piezas, Dixit, Catán Junior o el kit de robótica Science4you Alfabot. Todos están dentro de la edad que recomienda el fabricante." }, { q: "¿Son buena idea los juguetes educativos con pantalla?", a: "Pueden serlo si la pantalla es un complemento y no el centro. Osmo Genius, por ejemplo, obliga a manipular piezas físicas delante del iPad. Si prefieres evitar pantallas, el ratón Colby y Super Doc enseñan a programar solo con botones y tarjetas." }, { q: "¿Los juguetes educativos son aburridos para los niños?", a: "No, si encajan con sus intereses. Un kit de excavación, un juego de mesa premiado o un robot que se mueve son, ante todo, divertidos; el aprendizaje llega mientras juegan." }] },
  ],

  "mejores-juguetes-montessori-3-anos": [
    { text: "A los 3 años los niños están en plena explosión del lenguaje y del pensamiento lógico. Es el momento perfecto para introducir materiales Montessori que respeten ese ritmo natural de aprendizaje. Pero, ¿qué hace que un juguete sea realmente Montessori?" },
    { heading: "¿Qué define a un juguete Montessori?", text: "La filosofía Montessori, desarrollada por María Montessori a principios del siglo XX, se basa en que los niños aprenden mejor cuando actúan sobre su entorno de forma autónoma. Un juguete Montessori auténtico cumple estos criterios:" },
    { list: ["Fabricado con materiales naturales (madera, tela, metal, nunca plástico brillante con sonidos)", "Tiene un único propósito claro que el niño puede descubrir solo", "Permite el control del error: el niño puede darse cuenta por sí mismo si lo hace mal", "Es atractivo visualmente pero sin sobreestimulación", "Respeta el estadio de desarrollo del niño"] },
    { heading: "Los 3 mejores juguetes Montessori para 3 años", text: "Después de analizar decenas de opciones disponibles en el mercado, estos son los juguetes Montessori que mejor relación calidad-precio ofrecen para niños de 2 a 4 años:" },
    { heading: "1. Hape Torre de Colores — El clásico imprescindible", text: "La torre de anillas de Hape es uno de los juguetes Montessori más clásicos, y con razón. Madera certificada FSC, colores brillantes no tóxicos y un diseño que invita al aprendizaje de colores, tamaños y secuencias. Perfecta desde los 12 meses hasta los 3 años." },
    { heading: "2. PlanToys Tablero de Actividades — Para mayores de 18 meses", text: "El tablero de actividades de PlanToys combina 6 ejercicios distintos: cerrojos, cremalleras, botones... Desarrolla la motricidad fina de forma progresiva. La calidad de la madera de caucho reciclada es excepcional." },
    { heading: "Tabla comparativa", table: { headers: ["Juguete", "Edad", "Material", "Actividades"], rows: [["Hape Torre Colores", "+12m", "Madera FSC", "Clasificación"], ["PlanToys Tablero", "+18m", "Madera caucho", "6 actividades"], ["Melissa & Doug Ábaco", "+3 años", "Madera", "Contar"]] } },
    { heading: "¿A partir de cuándo son seguros los juguetes Montessori?", text: "Los juguetes Montessori con piezas pequeñas no son seguros para menores de 3 años por riesgo de atragantamiento. Para bebés de 0 a 12 meses, elige juguetes de piezas grandes como sonajeros de madera o móviles sensoriales." },
    { faqs: [{ q: "¿Son los juguetes Montessori mejores que los juguetes convencionales?", a: "Los juguetes Montessori están diseñados para estimular el desarrollo cognitivo de forma más profunda que los juguetes convencionales con luces y sonidos. Favorecen la concentración, la autonomía y la creatividad." }, { q: "¿Son más caros los juguetes Montessori?", a: "En general sí, porque están fabricados con materiales naturales de mayor calidad. Sin embargo, son más duraderos y seguros, y hay opciones para presupuesto ajustado, medio y alto: más que la marca, fíjate en el material, los acabados y el propósito pedagógico de cada pieza." }, { q: "¿Dónde comprar juguetes Montessori en España?", a: "El mercado online ofrece una amplia selección de juguetes Montessori con entrega rápida. Las marcas más recomendadas son Hape, PlanToys, Melissa & Doug y Grimm's." }, { q: "¿Qué diferencia hay entre Montessori y Waldorf?", a: "Montessori enfatiza el aprendizaje por descubrimiento autónomo con materiales concretos. Waldorf se centra más en la imaginación libre, el juego simbólico y los materiales naturales sin forma definida como trozos de madera o telas." }, { q: "¿Son adecuados los juguetes Montessori para niños con TEA?", a: "Sí, muchos niños con TEA se benefician especialmente de los materiales Montessori por su predictibilidad, el control sensorial que ofrecen y la posibilidad de repetir actividades. Siempre consulta con el terapeuta del niño." }] },
  ],

  "juguetes-stem-ninos-8-anos": [
    { text: "Entre los 8 y los 12 años, los niños están listos para enfrentarse a desafíos científicos y tecnológicos más complejos. El pensamiento abstracto está desarrollándose y la curiosidad es máxima. Es el momento ideal para los juguetes STEM." },
    { heading: "¿Por qué los juguetes STEM son tan importantes a esta edad?", text: "Las habilidades STEM (Science, Technology, Engineering, Mathematics) son las más demandadas en el mercado laboral del siglo XXI. Introducirlas de forma lúdica entre los 8 y 12 años tiene un impacto enorme en el desarrollo cognitivo y en las vocaciones futuras." },
    { list: ["Desarrollan el pensamiento lógico y la resolución de problemas", "Fomentan la perseverancia ante el error (mentalidad de crecimiento)", "Despiertan vocaciones científicas y tecnológicas", "Mejoran las matemáticas de forma práctica y divertida", "Preparan para el mundo digital del futuro"] },
    { heading: "Los mejores juguetes STEM para 8-12 años", text: "Después de analizar los mejores kits disponibles en el mercado, estos son nuestros finalistas para niños de 8 a 12 años:" },
    { heading: "Kit de Química Thames & Kosmos — 50 experimentos seguros", text: "Este kit es el más completo del mercado para introducir la química de forma segura. 50 experimentos con manual en español, reactivos seguros y resultados espectaculares. Ideal para niños de 8 a 12 años con supervisión adulta." },
    { heading: "LEGO Boost — Programación y robótica con LEGO", text: "LEGO Boost combina la construcción clásica con la programación visual por bloques. Los niños construyen 5 modelos diferentes y los programan desde una app gratuita. La mejor introducción a la robótica para niños de 7 a 12 años." },
    { heading: "Microscopio National Geographic — Ciencia real", text: "Un microscopio real con aumento de hasta 900x. Incluye 52 accesorios y 10 muestras preparadas. El sello National Geographic garantiza la calidad pedagógica. No es un juguete, es un instrumento científico real." },
    { table: { headers: ["Kit", "Edad", "Área STEM", "Nivel"], rows: [["Thames Kosmos Química", "8-12", "Ciencia", "Intermedio"], ["LEGO Boost", "7-12", "Tecnología", "Básico-Inter."], ["National Geographic Microscopio", "+8", "Ciencia", "Intermedio"]] } },
    { faqs: [{ q: "¿Qué es mejor: un kit de química o un microscopio para niños de 8 años?", a: "Depende de los intereses del niño. Si le gusta mezclar y ver reacciones, el kit de química. Si le interesa observar y descubrir lo invisible, el microscopio. Para niños muy curiosos, el kit de química suele generar más entusiasmo inicial." }, { q: "¿Son seguros los kits de química para niños?", a: "Los kits de química para niños están formulados con reactivos seguros que no generan gases tóxicos ni reacciones peligrosas. Sin embargo, siempre se recomienda supervisión adulta y seguir las instrucciones del manual." }, { q: "¿LEGO Boost es complicado de usar?", a: "LEGO Boost está diseñado para ser intuitivo. La app guía paso a paso tanto en la construcción como en la programación. Un niño de 7 años puede empezar solo, aunque los padres suelen disfrutar junto a ellos." }, { q: "¿A qué edad es recomendable empezar con robótica?", a: "La mayoría de los expertos recomiendan empezar con programación visual (como Scratch o la app de LEGO) a partir de los 6-7 años, y con robótica física a partir de los 8 años." }, { q: "¿Los kits STEM sirven para niñas también?", a: "Absolutamente. Los estudios muestran que las niñas tienen tanto interés y aptitud para las STEM como los niños cuando se les dan las mismas oportunidades. Evita mensajes de marketing que impliquen lo contrario." }] },
  ],

  "mejores-juegos-mesa-familia": [
    { text: "Apagar las pantallas y reunirse alrededor de un tablero sigue siendo uno de los mejores planes en familia. Los juegos de mesa desarrollan la estrategia, la comunicación, la paciencia y la capacidad de ganar y perder con deportividad, además de crear recuerdos que duran años. En esta guía hemos elegido tres de los mejores juegos de mesa para familias, disponibles para comprar y ordenados por perfil: el más creativo, el más rápido y adictivo, y el mejor para iniciarse en la estrategia. Te ayudamos a elegir según la edad de los niños y el número de jugadores." },
    { heading: "Tabla comparativa", table: { headers: ["Juego", "Edad", "Jugadores", "Duración"], rows: [["Dixit", "8+", "3-8", "30 min"], ["Virus!", "8+", "2-6", "20 min"], ["Devir Catán Junior", "6+", "2-4", "30 min"]] } },
    { heading: "Análisis de los 3 mejores juegos de mesa familiares" },
    { heading: "1. Dixit — El más creativo", text: "Ganador del prestigioso premio Spiel des Jahres, Dixit es probablemente el juego de mesa más creativo que existe. Los jugadores describen ilustraciones oníricas con una palabra o frase mientras los demás intentan adivinar la carta del narrador. Para 3 a 8 jugadores y partidas de 30 minutos. El juego que más conversaciones y risas genera alrededor de la mesa.", pros: ["Ganador del premio Spiel des Jahres", "Estimula la creatividad y la imaginación", "De 3 a 8 jugadores, muy versátil", "Ilustraciones únicas y evocadoras"], cons: ["Requiere cierta creatividad verbal", "Las cartas se repiten con mucho uso"], cta: { asin: "B001OH9EDW", label: "Ver Dixit →" } },
    { heading: "2. Virus! — El más rápido y adictivo", text: "Uno de los juegos de cartas más populares en España. El objetivo es sencillo: ser el primero en reunir cuatro órganos sanos mientras infectas los de tus rivales. Reglas que se aprenden en 5 minutos, partidas de 20 minutos y muchísima interacción. Funciona igual de bien con 2 que con 6 jugadores y cabe en cualquier bolsillo para llevarlo de viaje.", pros: ["Un clásico de las mesas familiares en España", "Reglas que se aprenden en 5 minutos", "Partidas cortas de 20 minutos", "Mucha interacción y rejugabilidad"], cons: ["Puede generar piques entre jugadores", "Limitado a 2-6 jugadores"], cta: { asin: "B0HLZSMKVG", label: "Ver pack de Virus! →" } },
    { heading: "3. Devir Catán Junior — El mejor para iniciarse en la estrategia", text: "La puerta de entrada perfecta a los juegos de estrategia modernos. Catán Junior adapta el universo Catán para niños desde 6 años, con comercio, construcción y planificación en una versión colorida y accesible. Para 2 a 4 jugadores y partidas de unos 30 minutos, en español.", pros: ["Introduce la estrategia desde los 6 años", "Edición en español", "Partidas de 30 minutos", "Ideal como primer juego de estrategia"], cons: ["Fichas de plástico en lugar de madera", "Solo de 2 a 4 jugadores"], cta: { asin: "B07WC54XF8", label: "Ver Catán Junior →" } },
    { heading: "Cómo elegir el juego de mesa perfecto para tu familia", list: ["Edad mínima: revisa que todos los miembros puedan participar de verdad; para niños pequeños, mejor juegos desde 6 años como Catán Junior.", "Duración y número de jugadores: para peques prioriza partidas de menos de 30 minutos y comprueba que el juego funcione bien con el número de personas de tu familia.", "Tipo de juego: elige entre creatividad (Dixit), ritmo y risas (Virus!) o estrategia (Catán Junior) según lo que más disfrute tu familia."] },
    { faqs: [{ q: "¿Qué juego de mesa es mejor para toda la familia?", a: "Depende del gusto: Dixit es ideal si buscáis creatividad y conversación, Virus! si preferís partidas rápidas y divertidas, y Catán Junior si queréis iniciaros en la estrategia con niños desde 6 años." }, { q: "¿Cuál es el mejor juego de mesa para niños pequeños?", a: "Para los más pequeños, Catán Junior (desde 6 años) es una apuesta segura por sus reglas accesibles. Virus! también funciona muy bien a partir de los 8 años por su sencillez." }, { q: "¿Hace falta gastar mucho en un buen juego de mesa familiar?", a: "No. Virus!, Catán Junior y Dixit son tres opciones excelentes que no exigen un presupuesto alto: lo que marca la diferencia es que las reglas encajen con la edad de los niños y que el juego aguante muchas partidas." }, { q: "¿Son los juegos de mesa realmente educativos?", a: "Sí. Los juegos de mesa desarrollan matemáticas, lenguaje, pensamiento estratégico y gestión emocional. Un buen juego puede ser tan formativo como estimulante, y además fortalece los vínculos familiares." }] },
  ],

  "lego-vs-playmobil-cual-elegir": [
    { text: "LEGO y Playmobil son las dos marcas de juguetes de construcción y juego simbólico más importantes del mundo. Están presentes en casi cualquier casa con niños, en España y en el resto de Europa. Pero, ¿cuál es mejor para tu hijo?" },
    { heading: "Las diferencias clave entre LEGO y Playmobil", text: "Aunque a primera vista parecen similares, LEGO y Playmobil tienen filosofías de juego muy diferentes:" },
    { table: { headers: ["Característica", "LEGO", "Playmobil"], rows: [["Sistema de juego", "Construcción (ensamblar piezas)", "Juego simbólico (rol y narrativa)"], ["Tamaño de piezas", "Pequeño (riesgo < 4 años)", "Grande (seguro desde 3 años)"], ["Edad ideal", "+4 años (Classic), +6 (Technic)", "+3 años"], ["Presupuesto", "Amplio: de sets pequeños a cajas grandes", "Amplio: de figuras sueltas a escenarios grandes"], ["Compatibilidad", "Universal entre sets LEGO", "Solo dentro de la línea"], ["Creatividad", "Máxima (piezas sueltas)", "Alta (escenarios completos)"]] } },
    { heading: "¿Cuándo elegir LEGO?", list: ["Si tu hijo tiene más de 5 años", "Si le gusta construir y ensamblar", "Si quieres fomentar la creatividad sin instrucciones (LEGO Classic)", "Si te interesa la programación y la robótica (LEGO Boost)", "Si es fan de Star Wars, Harry Potter o Marvel (sets temáticos)"] },
    { heading: "¿Cuándo elegir Playmobil?", list: ["Si tu hijo tiene entre 3 y 6 años (piezas más seguras)", "Si le gusta el juego de rol y las historias", "Si prefieres escenarios completos ya definidos", "Si quieres fomentar la narrativa y el juego dramático", "Si hay riesgo de ingestión de piezas pequeñas"] },
    { heading: "LEGO Classic vs LEGO Boost vs LEGO Technic", text: "Dentro de LEGO, la gama es enorme. Para empezar recomendamos LEGO Classic (construcción libre), que es el más versátil y educativo. LEGO Boost es perfecto para introducir la programación. LEGO Technic para mayores de 10 años." },
    { faqs: [{ q: "¿Son las piezas LEGO peligrosas para niños de 3 años?", a: "Sí. Las piezas LEGO estándar son pequeñas y representan riesgo de atragantamiento para menores de 3 años. Para esta edad, LEGO tiene la línea DUPLO con piezas mucho más grandes y seguras." }, { q: "¿Se pueden mezclar LEGO de diferentes sets?", a: "Sí, todos los sets LEGO son compatibles entre sí. Esta es una de las grandes ventajas de LEGO: las piezas de un set de hace 30 años son compatibles con las actuales." }, { q: "¿Cuánto duran los juguetes Playmobil?", a: "Playmobil es conocido por su extraordinaria durabilidad. Los sets de hace 20-30 años siguen funcionando perfectamente. Son juguetes que literalmente pasan de generación en generación." }, { q: "¿Qué LEGO es mejor para niñas?", a: "LEGO no tiene género. LEGO Friends (con escenarios y personajes) puede atraer a niñas que prefieren el juego narrativo, pero LEGO Classic y LEGO City son igualmente válidos para todos." }, { q: "¿A qué edad puede un niño usar LEGO sin supervisión?", a: "A partir de los 6-7 años la mayoría de niños pueden usar sets LEGO estándar sin supervisión constante, aunque siempre es recomendable revisar que no haya piezas perdidas en el suelo." }] },
  ],

  "como-elegir-juguete-educativo": [
    { text: "El mercado de juguetes educativos mueve muchísimo dinero y casi cualquier fabricante incluye hoy la palabra 'educativo' en su packaging. Pero la realidad es que muy pocos juguetes etiquetados como educativos tienen respaldo científico real. ¿Cómo distinguir los buenos de los que solo son marketing?" },
    { heading: "El problema con el marketing educativo", text: "Los fabricantes de juguetes han aprendido que los padres pagan más por productos etiquetados como educativos. Resultado: luces, sonidos y pantallas que prometen enseñar inglés o matemáticas a bebés de 6 meses. La ciencia, sin embargo, dice lo contrario." },
    { list: ["Los juguetes con luces y sonidos pasivos reducen el tiempo de juego activo", "Los bebés aprenden mejor a través de la interacción humana, no de pantallas", "Los juguetes sobreestimulantes dificultan la concentración", "La investigación de la Academia Americana de Pediatría no recomienda pantallas antes de los 2 años"] },
    { heading: "Los 5 criterios de un juguete realmente educativo", text: "Según investigadores del MIT y la Universidad de Harvard, los juguetes que mejor estimulan el desarrollo tienen estas características:" },
    { list: ["Activos, no pasivos: el niño hace algo, no solo observa", "Abiertos: permiten múltiples usos, no solo uno", "Desafiantes: suponen un esfuerzo cognitivo adecuado a la edad", "Sociales: favorecen la interacción con otros niños o adultos", "Iterativos: invitan a repetir y mejorar"] },
    { heading: "Red flags: señales de que un juguete NO es educativo", list: ["Promete resultados concretos ('aprende inglés en 30 días')", "Tiene muchas luces, sonidos y animaciones automáticas", "El niño es pasivo: solo pulsa botones y observa", "No hay posibilidad de error o corrección", "Pierde interés en menos de 15 minutos de uso real"] },
    { heading: "Los mejores juguetes educativos según la ciencia", text: "Los materiales Montessori, los kits de construcción, los juegos de mesa y los libros de divulgación son consistentemente los más respaldados por la investigación pedagógica. Aquí algunos de nuestros favoritos:" },
    { faqs: [{ q: "¿Son los juguetes Montessori realmente mejores?", a: "La investigación sugiere que los juguetes de madera con propósito único y control del error, típicos de Montessori, desarrollan la concentración y la motricidad fina mejor que los juguetes de plástico con múltiples funciones." }, { q: "¿A qué edad puedo darle una tablet a mi hijo?", a: "La Academia Americana de Pediatría recomienda no exponer a pantallas a menores de 18-24 meses (excepto videollamadas). Entre 2 y 5 años, máximo 1 hora al día de contenido de calidad. Siempre acompañado de un adulto." }, { q: "¿Los juguetes educativos son más caros?", a: "No necesariamente. Un sencillo ábaco de madera puede ser más educativo que un juguete electrónico mucho más caro. El precio no garantiza la calidad educativa. Busca simplicidad, durabilidad y apertura." }, { q: "¿Qué hace que un juego de mesa sea educativo?", a: "Un juego de mesa educativo desarrolla habilidades reales: matemáticas (contar, calcular), lenguaje, pensamiento estratégico, gestión emocional. Lo diferencia de uno puramente de azar que solo depende de la suerte." }, { q: "¿Son los kits STEM realmente eficaces?", a: "Los kits STEM de calidad como Thames & Kosmos o la línea National Geographic tienen respaldo pedagógico real. La clave es que el niño experimente, formule hipótesis y compruebe resultados, no que solo siga instrucciones." }] },
  ],

  "juguetes-regalo-navidad-ninos": [
    { text: "En Navidad se compran más juguetes que en el resto del año, y también es cuando más regalos acaban olvidados antes de Reyes. Para acertar no hace falta gastar más, sino ajustar el juguete a la etapa del niño: uno demasiado avanzado frustra y uno demasiado sencillo aburre a los diez minutos. Esta guía de Navidad 2026 ordena nuestras recomendaciones por edades, con juguetes de nuestro catálogo que siguen teniendo sentido semanas después del 25 de diciembre." },
    { heading: "Nuestras 3 recomendaciones rápidas", text: "Si tienes poco tiempo, estos tres regalos encajan con muchos niños y se siguen usando mucho después de Navidad. Debajo tienes la guía completa por edades.", picks: [{ asin: "B00PY3EYQO", name: "LEGO Classic 10698 Caja Grande", text: "790 piezas en 33 colores para construcción libre, compatibles con cualquier LEGO. Desde 4 años." }, { asin: "B07WC54XF8", name: "Catán Junior", text: "Estrategia y comercio para 2-4 jugadores en partidas de unos 30 minutos, en español. Desde 6 años." }, { asin: "B0CFW1BMCX", name: "LEGO Creator 3 en 1 Casa en el Árbol 31150", text: "1426 piezas y tres modelos distintos para varias tardes de montaje. Desde 8 años." }] },
    { heading: "Calendario de compras: Navidad 2026 y Reyes 2027", table: { headers: ["Fecha", "Qué significa para tus compras"], rows: [["27 de noviembre de 2026", "Black Friday: buen momento para cerrar la lista si ya sabes qué quieres"], ["Primera quincena de diciembre", "Margen cómodo para pedir los regalos de Navidad sin depender de envíos de última hora"], ["25 de diciembre de 2026", "Navidad"], ["6 de enero de 2027", "Reyes Magos"]] } },
    { text: "Los plazos de entrega dependen del vendedor, del producto y de tu código postal, y en diciembre se alargan. Antes de pedir, revisa la fecha estimada que aparece en la ficha y no lo dejes para la última semana." },
    { heading: "Regalos para 0-2 años: manipular, apilar y descubrir", text: "Hasta los 2 años el juego es sensorial y motor: coger, meter, sacar, apilar y repetir. Funcionan mejor los juguetes sencillos, de madera o de tela, sin piezas pequeñas y que el niño pueda usar a su ritmo.", list: ["Arcoíris de madera XL de small foot: 12 arcos y 2 bolas que sirven de puzle, túnel o construcción. Desde 12 meses y con recorrido para años.", "Juego de pesca de tela de hahaland: caña, 15 peces, 5 cubos apilables y un tapete que se cierra como bolsa. Todo blando y sin piezas pequeñas.", "Juguete de apilar y clasificar de Sweety Fox: 20 piezas de madera para trabajar formas, colores y conteo desde los 12 meses.", "LEGO Duplo Tren de Vapor 10874: para cuando ya han pasado esta etapa (el fabricante lo indica desde 30 meses), con piezas grandes y una locomotora que se maneja desde una app gratuita."], links: [{ href: "/tienda/juguetes-montessori", text: "Ver todos los juguetes Montessori" }, { href: "/blog/juguetes-educativos-1-ano", text: "Juguetes educativos para niños de 1 año: guía de 12 a 24 meses" }, { href: "/blog/juguetes-0-2-anos-desarrollo", text: "Guía: juguetes para el desarrollo de 0 a 2 años" }, { href: "/blog/regalos-ninos-2-3-anos", text: "Regalos para niños de 2 y 3 años: ideas por tipo de niño" }] },
    { text: "Si solo vas a regalar uno a esta edad, el arcoíris XL es el que más tiempo se usa: empieza como juguete para apilar y acaba formando parte del juego simbólico.", cta: { asin: "B07XDRVG99", label: "Ver el arcoíris small foot XL →" } },
    { heading: "Regalos para 3-5 años: construir, contar y primeros juegos de mesa", text: "Entre los 3 y los 5 años llegan la construcción libre, el juego simbólico y las primeras reglas. Es buen momento para juguetes abiertos que admiten muchas formas de jugar y para juegos de mesa cortos.", list: ["Magna-Tiles Clear Colors 32 piezas: construcción magnética en 2D y 3D para trabajar geometría y visión espacial en juego libre.", "Geomag Classic Color 91 piezas: barras magnéticas y bolas de acero para construir en 3D; las piezas pequeñas piden vigilancia adulta.", "Ratón robot Colby de Learning Resources: programación sin pantallas; el niño monta un laberinto y programa al ratón para llegar al queso. De 4 a 8 años.", "Ubongo Junior: puzles geométricos rápidos con modo cooperativo y competitivo, de 4 a 7 años.", "Regletas Goula 10x10: 300 regletas de madera para entender los números con las manos, desde los 3 años."], links: [{ href: "/tienda/construccion-lego", text: "Ver sets de construcción" }, { href: "/blog/juguetes-educativos-3-anos", text: "Guía: juguetes educativos para niños de 3 años" }, { href: "/blog/mejores-juguetes-4-anos", text: "Guía: los mejores juguetes para niños de 4 años" }] },
    { text: "Nuestra elección para esta franja es Magna-Tiles: sirve igual a los 3 que a los 6 años y se puede ampliar con otros sets de la marca.", cta: { asin: "B000CBSNKQ", label: "Ver Magna-Tiles Clear Colors →" } },
    { heading: "Regalos para 6-8 años: ciencia práctica, estrategia y construcción", text: "A partir de los 6 años aguantan más tiempo concentrados y disfrutan siguiendo instrucciones y reglas. Los kits de ciencia, los primeros juegos de estrategia y las cajas grandes de LEGO empiezan a tener todo el sentido.", list: ["LEGO Classic 10698 Caja Grande: 790 piezas en 33 colores para construcción libre, combinables con cualquier LEGO que ya tenga.", "National Geographic Mega Kit de Excavación: 15 gemas y minerales reales que excavar e identificar con la guía. Desde 6 años y mejor con la mesa protegida.", "Catán Junior de Devir: estrategia y comercio para 2-4 jugadores, partidas de unos 30 minutos y en español.", "Science4you Robotics Alfabot: 238 piezas para montar 3 robots que se mueven con motor. Las pilas AA no vienen incluidas.", "Thames & Kosmos Kids First Science Kit: 12 experimentos de química para los que empiezan, desde 5 años y con supervisión."], links: [{ href: "/tienda/juguetes-stem", text: "Ver juguetes STEM y de ciencia" }, { href: "/blog/juguetes-educativos-6-anos", text: "Guía: juguetes educativos para niños de 6 años" }, { href: "/blog/mejores-kits-ciencia-ninos", text: "Guía: los mejores kits de ciencia para niños" }] },
    { text: "Si dudas entre varias opciones, el Mega Kit de Excavación es el que mejor funciona cuando no conoces bien los gustos del niño: la recompensa es inmediata y las gemas se quedan de recuerdo.", cta: { asin: "B0DTYJ3VKH", label: "Ver el Mega Kit de Excavación →" } },
    { heading: "Regalos para 9-12 años: proyectos largos y ciencia de verdad", text: "En esta etapa buscan retos que duren varias tardes y resultados que puedan enseñar. Los sets con mecanismos, los instrumentos de observación reales y los kits de química con un buen manual encajan muy bien.", list: ["LEGO Creator 3 en 1 Casa en el Árbol 31150: 1426 piezas y tres modelos distintos (árbol, playa y montaña). Desde 8 años, para varias sesiones de montaje.", "LEGO Technic Cohete NASA Artemis 42221: 632 piezas y una manivela que reproduce la separación del cohete en 3 fases. Desde 9 años.", "Bresser Junior Telescopio 70/400: 70 mm de apertura, 3 oculares, trípode, mochila y soporte para el móvil. Desde 8 años.", "Thames & Kosmos Intro to Chemistry: 27 experimentos y manual a todo color de 48 páginas, de 8 a 12 años. Las instrucciones están principalmente en inglés.", "Ingeniería Increíble (Ideaka): 35 proyectos con objetos cotidianos para 10-12 años; buen complemento si el regalo principal es un kit."], links: [{ href: "/tienda/telescopios-microscopios", text: "Ver telescopios y microscopios" }, { href: "/blog/juguetes-educativos-10-anos", text: "Guía: juguetes educativos para niños de 10 años" }, { href: "/blog/mejor-telescopio-ninos-principiantes-2025", text: "Guía: el mejor telescopio para niños principiantes" }] },
    { text: "Para un niño que mira al cielo, el Bresser Junior 70/400 es el regalo con más recorrido de esta lista: con 70 mm de apertura se ven bien la Luna, los anillos de Saturno y las lunas de Júpiter.", cta: { asin: "B0CT3D2W6L", label: "Ver el telescopio Bresser Junior 70/400 →" } },
    { heading: "Regalos para más de 12 años: instrumentos y juegos que también usan los adultos", text: "Con adolescentes conviene dejar atrás lo que suene a «juguete» y apostar por instrumentos que usaría también un adulto o por juegos que reúnan a toda la familia.", list: ["Telescopio refractor 80/500: 80 mm de apertura, oculares de 10 y 25 mm, lente Barlow 3× y buscador de punto rojo. Pensado para adultos y niños principiantes.", "Bresser Junior Set de Microscopio 40x-1024x: 3 objetivos, iluminación LED y ocular-cámara USB para ver las muestras en el ordenador.", "Dixit: el juego de cartas ilustradas ganador del Spiel des Jahres, para 3 a 8 jugadores desde 8 años y sin límite de edad por arriba.", "Rummikub de Goliath: edición para hasta 6 jugadores, con series, patrones y cálculo mental en cada turno."], links: [{ href: "/tienda/juegos-mesa-educativos", text: "Ver juegos de mesa educativos" }, { href: "/blog/mejores-juegos-mesa-familia", text: "Guía: los mejores juegos de mesa para toda la familia" }] },
    { text: "Dixit es de los pocos regalos que funcionan igual con 9 que con 15 años, o con los abuelos en la sobremesa.", cta: { asin: "B001OH9EDW", label: "Ver Dixit →" } },
    { heading: "Resumen por edades", table: { headers: ["Edad", "Recomendación principal", "Alternativa", "Qué trabaja"], rows: [["0-2 años", "Arcoíris small foot XL", "Pesca de tela hahaland", "Motricidad y coordinación"], ["3-5 años", "Magna-Tiles Clear Colors", "Ratón robot Colby", "Visión espacial y lógica"], ["6-8 años", "NatGeo Mega Kit Excavación", "Catán Junior", "Ciencia y estrategia"], ["9-12 años", "Bresser Junior 70/400", "LEGO Technic Artemis 42221", "Astronomía y mecánica"], ["Más de 12 años", "Telescopio refractor 80/500", "Dixit", "Observación y creatividad"]] } },
    { heading: "Presupuesto: cómo repartirlo sin mirar solo el precio", text: "Los precios cambian a diario, y más en noviembre y diciembre, así que no los publicamos: el precio vigente es el que ves en Amazon al hacer clic. Lo que sí te podemos dar es un criterio para repartir el presupuesto:", list: ["Regalo principal: un juguete abierto o con progresión (una caja grande de LEGO, construcción magnética, un telescopio o un microscopio) que se use durante meses.", "Complemento: un juego de mesa o de cartas para jugar en familia durante las vacaciones, como Dobble, Ubongo Junior o Catán Junior.", "Detalle: un libro de experimentos o un set de viaje, como Mi Gran Libro de Experimentos de Susaeta o Magna-Tiles microMAGS."], links: [{ href: "/blog/black-friday-juguetes-educativos", text: "Guía de Black Friday: qué juguetes educativos merece la pena comprar" }] },
    { faqs: [{ q: "¿Cuándo conviene comprar los juguetes de Navidad 2026?", a: "Cuanto antes cierres la lista, más margen tienes. Black Friday (27 de noviembre de 2026) o la primera quincena de diciembre son buenos momentos. Los plazos de entrega varían según el vendedor y la zona, así que revisa siempre la fecha estimada en la ficha antes de pedir." }, { q: "¿Qué juguete educativo regalar a un niño de 6 años en Navidad?", a: "A los 6 años funcionan bien el Mega Kit de Excavación de National Geographic, Catán Junior o la caja LEGO Classic 10698. Elige según sea más de experimentar, de jugar en familia o de construir." }, { q: "¿Es mejor regalar un juguete grande o varios pequeños?", a: "Para menores de 6 años, uno o dos juguetes abiertos suelen dar más juego que muchos paquetes. Con niños mayores, un regalo principal con recorrido, como un set grande de LEGO o un telescopio, genera más ilusión y más horas de uso." }, { q: "¿Cómo sé si un juguete es seguro para un bebé?", a: "Busca el marcado CE, respeta la edad recomendada por el fabricante y evita piezas pequeñas en menores de 3 años. En esta guía, los juguetes para 0-2 años son de madera o de tela y están indicados a partir de los 12 meses." }, { q: "¿Qué hago si el regalo no acierta?", a: "Antes de comprar, consulta la política de devoluciones del vendedor en la ficha del producto. En campaña navideña algunos vendedores amplían los plazos, pero las condiciones cambian cada año, así que conviene comprobarlas en el momento de la compra." }] },
  ],

  "introduccion-programacion-ninos": [
    { text: "La programación es el lenguaje del siglo XXI. Los niños que aprendan a programar antes de los 12 años tendrán una ventaja competitiva enorme en el mercado laboral del futuro. Pero, ¿cómo enseñarles de forma que sea divertido y no una obligación?" },
    { heading: "¿A qué edad es recomendable empezar?", text: "Los especialistas en educación tecnológica sugieren estas franjas:" },
    { list: ["3-5 años: Juegos de secuencias y algoritmos sin pantalla (ScratchJr en tablet con supervisión)", "6-8 años: Programación visual por bloques (Scratch, Hour of Code)", "7-12 años: Robótica con LEGO Boost, Microbit o Arduino", "10+ años: Python básico, desarrollo web, JavaScript"] },
    { heading: "El método correcto: primero sin pantalla", text: "Los mejores programas de introducción a la programación para menores de 6 años empiezan sin pantalla. Juegos como 'Robot Turtles' o actividades de algoritmos con juguetes físicos crean la base conceptual antes de tocar un ordenador." },
    { heading: "LEGO Boost: la mejor introducción física", text: "LEGO Boost es, sin duda, el mejor juguete para introducir la programación y la robótica entre los 7 y 12 años. Los niños construyen robots y los programan con una app visual por bloques. El aprendizaje es gradual, divertido y muy efectivo." },
    { heading: "Scratch: la herramienta gratuita más potente", text: "Scratch, desarrollado por el MIT, es la herramienta de programación más usada en escuelas de todo el mundo. Es gratuita, visual y permite crear juegos, animaciones e historias interactivas. El libro 'Aprende Programación con Scratch' es la guía perfecta para empezar." },
    { table: { headers: ["Herramienta", "Edad", "Tipo", "Ventaja principal"], rows: [["LEGO Boost", "7-12", "Físico + App", "Robótica tangible"], ["Scratch (libro)", "8-12", "Ordenador", "Gratuito y potente"], ["Hour of Code", "6+", "Web", "Sin instalación"]] } },
    { heading: "Errores comunes al enseñar programación a niños", list: ["Empezar demasiado pronto con código real (texto)", "Forzar el aprendizaje cuando no hay interés genuino", "No celebrar los errores como parte del proceso", "Usar herramientas demasiado complejas sin escalado progresivo", "No conectarlo con algo que le guste al niño (juegos, música, arte)"] },
    { faqs: [{ q: "¿Scratch es seguro para niños?", a: "Sí, Scratch tiene una versión offline y una comunidad moderada. Para menores de 13 años se recomienda la versión sin cuenta o con supervisión parental en la comunidad online." }, { q: "¿LEGO Boost es complicado de montar?", a: "LEGO Boost está diseñado para ser montado por niños de 7 años con la app como guía. La mayoría de niños pueden montar el primer modelo en 2-3 horas. La app guía paso a paso con instrucciones animadas." }, { q: "¿Hay diferencia entre programación para niños y para adultos?", a: "Los conceptos fundamentales son los mismos (secuencias, bucles, condicionales, variables), pero las herramientas están adaptadas. Scratch usa bloques visuales en lugar de código de texto, lo que elimina la barrera de la sintaxis." }, { q: "¿Debo comprar un ordenador específico para que mi hijo aprenda a programar?", a: "No. Scratch funciona en cualquier ordenador, tablet o Chromebook. LEGO Boost requiere un iPad o tablet Android. No necesitas invertir en hardware específico para empezar." }, { q: "¿Mi hijo necesita ser bueno en matemáticas para programar?", a: "No necesariamente. Muchos aspectos de la programación (narrativa, diseño visual, juegos) no requieren matemáticas avanzadas. La lógica y la resolución de problemas son más importantes que las matemáticas puras." }] },
  ],

  "beneficios-juego-libre-montessori": [
    { text: "En una era de agendas infantiles sobrecargadas, clases extraescolares y apps educativas, el juego libre es cada vez más escaso. Sin embargo, la investigación científica es unánime: el juego libre no estructurado es esencial para el desarrollo sano de los niños." },
    { heading: "¿Qué es el juego libre?", text: "El juego libre es aquel que el niño elige, dirige y controla sin instrucciones de adultos. No hay objetivo externo, no hay ganadores ni perdedores. El proceso es el fin en sí mismo. No es ver la tele ni usar una tablet: requiere actividad propia del niño." },
    { heading: "Los beneficios demostrados del juego libre", list: ["Desarrollo de la creatividad e imaginación", "Regulación emocional: los niños aprenden a gestionar frustraciones", "Resolución de problemas sin ayuda adulta", "Habilidades sociales: negociar, ceder, liderar", "Independencia y autoconfianza", "Concentración y atención sostenida", "Reducción de la ansiedad y el estrés infantil"] },
    { heading: "La filosofía Montessori y el juego libre", text: "María Montessori llamaba al juego libre 'el trabajo del niño'. Su método no es una serie de actividades prescritas, sino un entorno preparado que invita al niño a explorar de forma autónoma. El adulto observa y facilita, pero no dirige." },
    { heading: "Cómo preparar el entorno Montessori en casa", list: ["Reduce la cantidad de juguetes: menos opciones, más concentración", "Organiza los materiales a la altura del niño (acceso autónomo)", "Elige materiales abiertos: bloques, telas, figuras de animales", "Reserva tiempo sin estructurar en la agenda diaria", "Resiste el impulso de intervenir: observa antes de ayudar", "Rota los juguetes cada 2-3 semanas para renovar el interés"] },
    { heading: "Los mejores juguetes para el juego libre en casa", text: "Los materiales que mejor apoyan el juego libre son los que no tienen una función única. Aquí nuestras recomendaciones:" },
    { table: { headers: ["Juguete", "Por qué favorece el juego libre", "Edad"], rows: [["PlanToys Tablero", "6 actividades abiertas, el niño decide", "+18m"], ["Geomag 88 piezas", "Construcción libre sin instrucciones", "+3 años"], ["LEGO Classic", "Piezas sueltas para crear sin límites", "+4 años"]] } },
    { faqs: [{ q: "¿Cuánto tiempo de juego libre necesitan los niños al día?", a: "Los expertos recomiendan al menos 1-2 horas diarias de juego libre no estructurado para niños en edad preescolar, y al menos 1 hora para niños en edad escolar. El tiempo total de pantallas debería ser inferior." }, { q: "¿El juego libre es lo mismo que el juego sin supervisión?", a: "No exactamente. El juego libre puede tener supervisión adulta (especialmente en menores de 3 años por seguridad), pero el adulto no dirige ni organiza el juego. Supervisa la seguridad, no el contenido del juego." }, { q: "¿Cómo sé si mi hijo está aburrido o simplemente jugando libre?", a: "El aburrimiento sano es el preludio de la creatividad. Si tu hijo dice 'no sé qué hacer', espera 10-15 minutos antes de sugerir actividades. La mayoría de las veces encontrará algo por sí solo." }, { q: "¿Los deberes y las extraescolares son compatibles con el juego libre?", a: "Sí, pero requiere planificación consciente. Muchos niños tienen agendas tan llenas que el juego libre brilla por su ausencia. Prioriza al menos 1 hora al día sin actividades estructuradas." }, { q: "¿El método Montessori funciona en casa sin ser una escuela Montessori?", a: "Absolutamente. Los principios básicos — entorno preparado, materiales naturales, autonomía, observación — son perfectamente aplicables en casa. No necesitas una certificación Montessori para aplicar sus principios." }] },
  ],

  "torre-aprendizaje-bebe-guia": [
    { text: "La torre de aprendizaje es uno de los accesorios Montessori con mayor impacto en el desarrollo de la autonomía del niño pequeño. Permite que el niño participe activamente en las actividades de la cocina, lavabo y escritorio desde una altura segura. Esta guía explica qué mirar antes de comprar." },
    { heading: "¿Qué es una torre de aprendizaje y para qué sirve?", text: "La torre de aprendizaje (también llamada helper tower o torre de cocina) es una estructura de madera con barandillas de seguridad que eleva al niño a la altura del adulto. No es solo un taburete — la barandilla perimetral evita caídas y permite que el niño se mueva con libertad dentro de la plataforma. El objetivo Montessori es la participación activa en las actividades cotidianas: amasar pan, lavar verduras, pintar, o simplemente observar lo que hace el adulto desde su altura. Esta participación desarrolla la motricidad fina, la concentración y la autonomía de forma natural." },
    { heading: "Los 4 criterios de seguridad que no son negociables", list: ["Antivuelco — el sistema más importante: la torre debe impedir que el niño la tire hacia adelante apoyándose en la barandilla", "Barandilla cerrada — perimetral completa, no solo barras frontales, para que no pueda caerse por los lados", "Altura ajustable — una torre que crece con el niño (de 18 meses a 6 años) tiene mucho más valor que una fija", "Madera certificada — sin tratamientos tóxicos, con certificación CE europea"] },
    { heading: "Cosyland — la más segura con sistema antivuelco", text: "La Cosyland destaca por su sistema antivuelco patentado que ancla la base al suelo sin necesidad de tornillos. Altura ajustable en 3 posiciones. Madera de pino con acabado no tóxico. La opción para quienes priorizan la seguridad por encima de todo." },
    { heading: "Beeloom Panda Tower — la más completa", text: "El diseño de panda de la Beeloom combina funcionalidad con una estética que encanta a los niños. Altura regulable, barandilla perimetral, apertura frontal con puerta. Su puerta frontal facilita que el niño suba y baje solo, lo que ayuda a integrarla en la rutina diaria." },
    { heading: "Tabla comparativa", table: { headers: ["Criterio", "Cosyland", "Beeloom Panda"], rows: [["Precio", "Consultar precio", "Consultar precio"], ["Antivuelco", "Sistema patentado", "Base estable"], ["Altura ajustable", "3 posiciones", "Sí"], ["Apertura frontal", "No", "Sí con puerta"], ["Mejor para", "Máxima seguridad", "Uso diario integrado"]] } },
    { heading: "Conclusión", text: "La elección entre las dos torres depende de si priorizas el sistema antivuelco más robusto (Cosyland) o la integración más natural en la rutina del niño (Beeloom). Ambas son excelentes opciones dentro de la filosofía Montessori de autonomía y participación activa." },
    { faqs: [{ q: "¿A qué edad puede usar el niño una torre de aprendizaje?", a: "A partir de los 18 meses, cuando el niño ya se mantiene de pie con estabilidad. Algunos niños la usan desde los 12 meses con supervisión adulta. La altura ajustable permite adaptarla según va creciendo hasta los 5-6 años." }, { q: "¿Es segura una torre de aprendizaje para niños de 2 años?", a: "Sí, si tiene sistema antivuelco y barandilla perimetral completa. Los modelos de calidad están diseñados específicamente para este rango de edad con todos los controles de seguridad necesarios." }, { q: "¿Se puede usar la torre de aprendizaje en el baño?", a: "Sí, para el lavabo. Es uno de los usos más frecuentes para que el niño se lave las manos y se cepille los dientes de forma autónoma. Asegúrate de que el suelo no esté mojado antes de usar la torre." }, { q: "¿Cuánto peso aguanta una torre de aprendizaje?", a: "Los modelos de calidad aguantan entre 50 y 100 kg. Para uso infantil estándar (hasta 30 kg), todos los modelos del catálogo son seguros. Consulta la especificación exacta en la ficha del producto." }] },
  ],

  "torre-rosa-montessori-beneficios": [
    { text: "La Torre Rosa es uno de los materiales más reconocibles del método Montessori y uno de los más malentendidos. No es solo una torre de cubos de colores — es un material de precisión diseñado para desarrollar la discriminación visual del tamaño, la coordinación motriz y la concentración. Esta guía explica qué hace exactamente y cómo usarla bien." },
    { heading: "Qué desarrolla la Torre Rosa: la pedagogía detrás del juguete", text: "Maria Montessori diseñó la Torre Rosa en el siglo XX como material sensorial para el período sensitivo del orden (18 meses - 4 años). Los 10 cubos de madera van de 1 cm³ a 10 cm³ en incrementos precisos de 1 cm. Al construirla, el niño trabaja la discriminación visual de tamaños, la coordinación ojo-mano al colocar cada cubo con precisión, la concentración sostenida y el concepto matemático implícito de seriación sin necesidad de números." },
    { heading: "Cómo presentar la Torre Rosa al niño: la técnica Montessori", list: ["Extiende una alfombra pequeña en el suelo — delimita el espacio de trabajo", "Saca los cubos de la estantería uno a uno y colócalos en desorden sobre la alfombra", "Sin hablar, construye la torre de mayor a menor con movimientos lentos y deliberados", "Desármala y deja al niño intentarlo", "No corrijas verbalmente: si se equivoca, el propio material le da feedback (la torre se cae o queda torcida)"] },
    { heading: "Torre Rosa Montessori 10 cubos — análisis del producto", text: "La versión del catálogo tiene los 10 cubos en madera natural con acabado liso, tamaños precisos en la escala original de Montessori (1 a 10 cm). La madera maciza da el peso correcto a cada cubo para que el control motor sea real. Apta desde 18 meses." },
    { heading: "Actividades adicionales con la Torre Rosa más allá de apilar", text: "La Torre Rosa tiene extensiones que amplían su uso hasta los 5-6 años: construcción horizontal en lugar de vertical, combinación con las Barras Rojas Montessori, uso como puente para coches pequeños, y clasificación por tamaño de otros objetos usando los cubos como referencia. Un material bien aprovechado dura años de uso activo." },
    { heading: "Tabla de progresión por edad", table: { headers: ["Edad", "Actividad recomendada", "Habilidad desarrollada"], rows: [["18m - 2 años", "Apilar de mayor a menor con ayuda", "Discriminación visual básica"], ["2 - 3 años", "Construir la torre de forma independiente", "Concentración y coordinación"], ["3 - 4 años", "Construir sin modelo visual", "Memoria y abstracción"], ["4 - 6 años", "Extensiones horizontales y combinadas", "Pensamiento matemático"]] } },
    { heading: "Conclusión", text: "La Torre Rosa es uno de los materiales Montessori con mejor retorno de inversión: asequible, duradera, y con una curva de uso que se extiende durante años con diferentes actividades. Su simplicidad es engañosa — detrás hay décadas de pedagogía validada." },
    { faqs: [{ q: "¿La Torre Rosa Montessori es solo para niños en colegios Montessori?", a: "No. Es un material diseñado para el hogar. Cualquier niño de 18 meses a 5 años se beneficia de trabajar con ella, independientemente de si va a un colegio Montessori o convencional." }, { q: "¿Cuántos cubos tiene la Torre Rosa original?", a: "10 cubos, que van de 1 cm × 1 cm × 1 cm hasta 10 cm × 10 cm × 10 cm. La escala es exacta — cada cubo es exactamente 1 cm mayor que el anterior en cada dimensión." }, { q: "¿Se puede pintar la Torre Rosa o añadirle colores?", a: "El material original es intencionalmente de un solo color (rosa o madera natural) para que el único criterio de discriminación sea el tamaño. Añadir colores elimina ese aislamiento de la cualidad y reduce el valor pedagógico." }, { q: "¿Qué diferencia hay entre la Torre Rosa y una torre de apilar de colores normal?", a: "Las torres de apilar de colores mezclan varios estímulos (color, forma, tamaño). La Torre Rosa aísla una sola variable (el tamaño) con precisión matemática. Eso hace que el aprendizaje sea más profundo y transferible." }] },
  ],

  "juguetes-montessori-casa-ambiente-preparado": [
    { text: "El ambiente Montessori en casa no requiere una sala dedicada ni una inversión grande. Requiere entender tres principios y aplicarlos con coherencia. Esta guía explica cómo hacerlo de forma práctica y económica." },
    { heading: "Los 3 principios del ambiente Montessori en casa", list: ["Accesibilidad — el niño debe poder alcanzar, usar y guardar sus materiales de forma independiente: estanterías bajas, perchas a su altura, vasos de su tamaño", "Orden — cada cosa en su lugar, siempre. El orden externo crea orden interno: pocos materiales bien organizados son mejor que muchos en cajas", "Belleza — el ambiente debe ser estético y calmado, no estimulante en exceso: sin demasiados colores, sin juguetes con luces y sonidos constantes"] },
    { heading: "El dormitorio Montessori: lo esencial", text: "Cama en el suelo o muy baja para que el niño entre y salga solo. Espejo a su altura, que favorece la conciencia corporal. Estantería baja con 4-6 materiales rotados semanalmente. Percha baja para que elija su ropa. Estos cambios no requieren comprar nada especial — son ajustes de altura y cantidad.", links: [{ href: "/blog/cama-montessori-como-elegir", text: "Si vas a comprar cama: cómo elegir una cama Montessori de suelo, casita o con barreras" }] },
    { heading: "La cocina como ambiente Montessori", text: "La torre de aprendizaje es el elemento más impactante del ambiente Montessori en cocina. Permite al niño participar en la preparación de alimentos, lavar verduras y amasar. Es el espacio donde más autonomía práctica se desarrolla en los primeros años, y donde una torre como la Cosyland con sistema antivuelco marca la diferencia." },
    { heading: "Los materiales sensoriales para casa", text: "No es necesario comprar toda la dotación Montessori de un aula. Los 3 materiales con mejor relación coste-impacto para casa son la Torre Rosa (discriminación de tamaños), las Barras Rojas (longitud) y las Tablillas de colores (discriminación cromática). La Torre Rosa del catálogo es el punto de entrada más directo." },
    { heading: "Rotación de materiales: la clave que más se ignora", text: "El ambiente Montessori no tiene todos los materiales disponibles a la vez. Se rotan cada 1-2 semanas según el interés del niño. Un material que vuelve después de 2 semanas de ausencia genera más interés que uno siempre disponible. Esta rotación es gratuita y produce resultados notables en la concentración." },
    { heading: "Presupuesto por área de la casa", table: { headers: ["Área de casa", "Adaptación Montessori", "Presupuesto orientativo"], rows: [["Dormitorio", "Cama baja, estantería baja, percha", "Mínimo (ajustes de lo que hay)"], ["Cocina", "Torre de aprendizaje", "Medio-alto (la principal inversión)"], ["Sala de juego", "Estantería baja + rotación materiales", "Mínimo o bajo"], ["Baño", "Taburete o torre, jabón accesible", "Mínimo"]] } },
    { heading: "Conclusión", text: "Crear un ambiente Montessori en casa es principalmente un cambio de perspectiva sobre el orden y la accesibilidad, más que una inversión económica. Los materiales específicos como la Torre Rosa o la torre de aprendizaje completan el entorno pero no son el punto de partida." },
    { faqs: [{ q: "¿Necesito comprar materiales Montessori certificados para aplicar el método en casa?", a: "No. Muchos principios Montessori se aplican con ajustes del entorno (altura de muebles, accesibilidad) y actividades de vida práctica (cocinar, ordenar, cuidar plantas) que no requieren ningún material específico." }, { q: "¿El método Montessori es compatible con los juguetes convencionales?", a: "Sí. No es necesario eliminar todos los juguetes convencionales. La clave es la rotación, el orden y que haya siempre disponibles algunos materiales de calidad que favorezcan la concentración y la autonomía." }, { q: "¿A qué edad empezar con el ambiente Montessori?", a: "Desde el nacimiento, con adaptaciones. Para bebés de 0-12 meses: móviles Montessori y espacio de movimiento libre en el suelo; para dormir, la AEP recomienda la cuna en la habitación de los padres. De 12-18 meses: materiales sensoriales simples. De 18 meses en adelante: materiales de vida práctica y torre de aprendizaje." }, { q: "¿Cuántos materiales debe haber disponibles a la vez?", a: "Entre 6 y 12 materiales en la estantería, rotados cada 1-2 semanas. Más materiales disponibles producen saturación y reducen la concentración. Menos materiales bien elegidos y rotados son siempre preferibles." }] },
  ],

  "juguetes-madera-vs-plastico-diferencias": [
    { text: "El debate madera vs plástico en juguetes no tiene una respuesta única. Cada material tiene ventajas reales en contextos diferentes. Esta guía analiza las diferencias objetivas para que la elección sea informada, no ideológica." },
    { heading: "Ventajas reales de los juguetes de madera", text: "Durabilidad: un juguete de madera de calidad dura décadas y puede pasarse de generación en generación. Peso y tacto: la madera tiene un peso y una textura que el plástico no replica, y eso importa en el desarrollo sensorial de los bebés y niños pequeños. Sin pilas: los juguetes de madera no requieren energía externa, lo que favorece el juego imaginativo sin interrupciones. Estética: se integran mejor en cualquier entorno del hogar sin crear ruido visual." },
    { heading: "Cuándo el plástico tiene ventajas objetivas", text: "Precio: para accesorios de juego imaginativo (cocinitas, sets de médicos, herramientas) el plástico permite precios mucho más accesibles sin sacrificar funcionalidad. Seguridad en agua: juguetes de baño, piscina y playa. Ligereza: para juguetes que el niño lleva mucho consigo. Piezas pequeñas: el plástico permite formas más precisas para piezas pequeñas de construcción." },
    { heading: "La Torre Rosa: por qué la madera importa aquí", text: "La Torre Rosa de madera tiene un peso que el plástico no puede replicar. El cubo de 10 cm × 10 cm pesa lo suficiente para que el niño sienta el esfuerzo de levantarlo y colocarlo con precisión. Ese feedback sensorial es parte del diseño pedagógico." },
    { heading: "Geomag: cuando el plástico es la mejor opción", text: "Los Geomag son de plástico y metal magnético, y son exactamente el material correcto para lo que hacen: construcción magnética que no puede replicarse en madera. La elección del material debe seguir la función, no la ideología." },
    { heading: "Tabla comparativa", table: { headers: ["Criterio", "Madera", "Plástico"], rows: [["Durabilidad", "10-50 años con cuidado", "3-10 años"], ["Precio", "Mayor", "Menor"], ["Peso y tacto", "Natural y variable", "Uniforme y ligero"], ["Sin pilas", "Siempre", "Depende del juguete"], ["Mejor para", "Materiales sensoriales y construcción", "Juego imaginativo y agua"]] } },
    { heading: "Conclusión", text: "El material correcto depende de la función del juguete. Para materiales sensoriales y de construcción donde el peso y la textura importan pedagógicamente, la madera. Para juego imaginativo, accesorios de rol y juguetes de agua, el plástico funciona igual de bien a menor precio." },
    { faqs: [{ q: "¿Los juguetes de madera son más seguros que los de plástico?", a: "No necesariamente. Lo que importa es la certificación CE y la ausencia de sustancias tóxicas, que aplica a ambos materiales. Un juguete de madera sin certificar puede ser más peligroso que uno de plástico certificado." }, { q: "¿Los juguetes de madera son mejores para el desarrollo cognitivo?", a: "Para algunos tipos de juego sí — especialmente los materiales sensoriales donde el peso y la textura aportan información que el plástico no da. Para juego imaginativo, la diferencia de impacto cognitivo entre madera y plástico es mínima." }, { q: "¿Cómo limpiar los juguetes de madera?", a: "Con un paño húmedo y jabón neutro. No sumergirlos en agua. Dejar secar completamente al aire. Evitar productos de limpieza agresivos que penetren en la madera." }, { q: "¿Los juguetes de madera son más ecológicos?", a: "Si la madera proviene de bosques certificados (FSC) y los acabados son no tóxicos, sí tienen menor impacto ambiental que el plástico virgen. El plástico reciclado reduce esta diferencia. La clave es buscar las certificaciones correspondientes." }] },
  ],

  "beeloom-panda-tower-analisis": [
    { text: "La Beeloom Panda Tower es una de las torres de aprendizaje Montessori más populares en España. Su diseño de panda la hace inmediatamente atractiva para los niños, pero lo que la distingue realmente es su construcción y su funcionalidad diaria. Esta guía analiza qué hay detrás de su popularidad." },
    { heading: "Diseño y construcción: lo que los usuarios destacan", text: "La Beeloom Panda Tower está fabricada en madera de abedul con acabado natural no tóxico. El diseño de panda (orejas redondeadas en la parte superior de la barandilla) no es solo estético — las orejas sirven de asidero natural para que el niño se apoye al entrar y salir. La plataforma tiene una superficie antideslizante que evita resbalones. El sistema de apertura frontal con puerta permite que el niño entre y salga de forma autónoma sin necesidad del adulto." },
    { heading: "Altura ajustable: cómo funciona en la práctica", text: "La Panda Tower tiene 3 posiciones de altura que se ajustan con un sistema de tornillos simples, sin herramientas especiales. La diferencia entre posiciones es de aproximadamente 8-10 cm, lo que cubre el crecimiento del niño de los 18 meses a los 5-6 años. El ajuste lleva aproximadamente 2-3 minutos." },
    { heading: "Para quién es la Beeloom Panda Tower", text: "La Panda Tower es la elección correcta para familias que quieren una torre de aprendizaje de uso diario integrada en la cocina o el baño, con un diseño que encanta a los niños y no desentona en el hogar. Es la opción cuando el aspecto estético y la autonomía del niño para entrar y salir por la puerta frontal son los criterios principales." },
    { heading: "Beeloom vs Cosyland: cuál elegir", text: "La Cosyland tiene un sistema antivuelco más robusto y es ligeramente más sólida en términos de estabilidad. La Beeloom tiene mejor diseño, apertura frontal con puerta y acabado más cuidado. Para entornos de alta actividad o niños con mucha energía, la Cosyland. Para uso estándar diario con prioridad en el diseño y la autonomía, la Beeloom." },
    { heading: "Tabla comparativa", table: { headers: ["Aspecto", "Beeloom Panda Tower", "Cosyland"], rows: [["Diseño", "Panda — muy atractivo para niños", "Funcional y sólido"], ["Apertura frontal", "Sí con puerta", "No"], ["Antivuelco", "Base estable", "Sistema patentado"], ["Material", "Abedul natural", "Pino natural"], ["Mejor para", "Diseño + autonomía diaria", "Máxima seguridad"]] } },
    { heading: "Conclusión", text: "La Beeloom Panda Tower es una de las mejores torres de aprendizaje del mercado español por la combinación de diseño, calidad de materiales y funcionalidad diaria. La apertura frontal con puerta es un detalle que marca la diferencia en el uso real con niños de 2-4 años." },
    { faqs: [{ q: "¿La Beeloom Panda Tower aguanta bien niños activos?", a: "Sí. La base amplia y el peso de la madera de abedul le dan una estabilidad sólida para uso normal. Para niños con mucha energía que se apoyan con fuerza en la barandilla, el sistema antivuelco de la Cosyland puede ser más adecuado." }, { q: "¿La puerta frontal se puede quitar o bloquear?", a: "La puerta se puede mantener abierta o cerrada. No hay un mecanismo de bloqueo permanente, lo que es intencional: el objetivo es que el niño entre y salga de forma autónoma." }, { q: "¿Cuánto tarda en montarse la Beeloom Panda Tower?", a: "Aproximadamente 30-45 minutos con dos adultos. Las instrucciones son claras y todos los tornillos y herramientas necesarias vienen incluidos." }, { q: "¿La Beeloom Panda Tower tiene certificación de seguridad europea?", a: "Sí, tiene certificación CE. Es un requisito imprescindible para cualquier juguete o accesorio infantil vendido en Europa." }] },
  ],

  "juguetes-0-2-anos-desarrollo": [
    { text: "Los primeros dos años de vida son el período de mayor plasticidad neuronal del desarrollo humano. Los juguetes correctos en esta etapa no aceleran el desarrollo — lo acompañan y estimulan de forma adecuada. Esta guía explica qué necesita un bebé en cada fase y qué evitar." },
    { heading: "0-3 meses: estimulación visual y auditiva", text: "El recién nacido solo distingue contraste alto (blanco-negro) y formas simples. Móviles de alto contraste, sonajeros suaves y superficies de diferentes texturas para explorar con las manos son los estímulos correctos. Nada de pantallas, nada de juguetes con luces estroboscópicas." },
    { heading: "3-6 meses: agarre y exploración oral", text: "El bebé empieza a cerrar la mano intencionalmente y lleva todo a la boca. Mordedores de materiales seguros (silicona o madera de haya), sonajeros con agarre fácil y juguetes de texturas variadas son los más adecuados. El tamaño mínimo de cualquier pieza debe superar los 3 cm de diámetro para evitar atragantamiento." },
    { heading: "6-12 meses: gateo, permanencia del objeto y primeros apilados", text: "El gateo activa la coordinación bilateral y la integración sensorial. Los materiales más útiles son los que generan causa-efecto simple (apretar produce sonido), los primeros apilados de cilindros de madera y los encajables simples. La Torre Rosa puede introducirse de forma simplificada desde los 9-10 meses con los 3-4 cubos más grandes." },
    { heading: "12-18 meses: primeros pasos y manipulación fina", text: "El niño que camina empieza a explorar el espacio de forma activa. Los juguetes de arrastre, los primeros puzzles con manija y los materiales de encaje son los más adecuados. La torre de aprendizaje puede introducirse a partir de los 14-15 meses, cuando el niño ya sube escalones con apoyo.", links: [{ href: "/blog/juguetes-educativos-1-ano", text: "Guía de compra: juguetes educativos para niños de 1 año (12-24 meses)" }] },
    { heading: "18-24 meses: juego paralelo y primeros materiales Montessori", text: "A partir de los 18 meses comienza el período sensitivo del orden y la manipulación fina. La Torre Rosa completa, los primeros materiales de vida práctica y la torre de aprendizaje para participar en las actividades del adulto son los materiales con mayor impacto en esta fase." },
    { heading: "Tabla por etapa de desarrollo", table: { headers: ["Edad", "Hito clave", "Material recomendado"], rows: [["0-3 meses", "Seguimiento visual", "Móviles contraste alto"], ["3-6 meses", "Agarre intencional", "Mordedores y sonajeros"], ["6-12 meses", "Permanencia del objeto", "Apilados simples y causa-efecto"], ["12-18 meses", "Primeros pasos", "Puzzles con manija y encajables"], ["18-24 meses", "Manipulación fina", "Torre Rosa y torre de aprendizaje"]] } },
    { heading: "Conclusión", text: "Los mejores juguetes para bebés son los que se adaptan a la etapa de desarrollo actual, no los que intentan anticiparla. Un bebé de 6 meses con materiales de 18 meses se frustrará. El material correcto en el momento correcto produce concentración, satisfacción y aprendizaje real." },
    { faqs: [{ q: "¿Cuántos juguetes debe tener un bebé disponibles a la vez?", a: "Entre 4 y 8 materiales rotativos. Demasiados juguetes producen dispersión y falta de concentración. La rotación semanal mantiene el interés sin necesitar comprar más." }, { q: "¿Las pantallas son malas para bebés menores de 2 años?", a: "La OMS y la Academia Americana de Pediatría recomiendan evitar las pantallas en menores de 18-24 meses (excepto videollamadas). El cerebro en desarrollo procesa mejor los estímulos tridimensionales y táctiles que los bidimensionales de pantalla." }, { q: "¿Los juguetes con luces y sonidos son malos?", a: "No son malos en sí, pero hacen el trabajo por el niño: la luz y el sonido son la recompensa, no el resultado de la acción del niño. Los materiales donde el niño produce el efecto (apila, encaja, arrastra) desarrollan más la agencia y la concentración." }, { q: "¿Cuándo empezar con juguetes STEM?", a: "Los primeros conceptos STEM (causa-efecto, clasificación, seriación) están implícitos en materiales Montessori desde los 12-18 meses. Los kits de ciencia formales son apropiados a partir de los 5-6 años." }] },
  ],

  "microscopio-ninos-guia-compra": [
    { text: "El microscopio infantil es uno de los regalos STEM más solicitados y más decepcionantes del mercado. La diferencia entre un microscopio que abre el mundo de la ciencia y uno que acaba en el armario está en la calidad óptica real, no en los aumentos anunciados en la caja. Esta guía explica cómo elegir bien." },
    { heading: "Aumentos reales vs aumentos de marketing: la diferencia que importa", text: "Un microscopio que anuncia 1200x pero tiene óptica de baja calidad produce imágenes borrosas e inútiles a esa ampliación. La ampliación útil real de un microscopio doméstico de calidad está entre 40x y 400x. Por encima de 400x, la calidad óptica necesaria para obtener imagen nítida dispara el coste de fabricación. Desconfía de cualquier microscopio infantil de gama de entrada que prometa 1000x o más." },
    { heading: "Edad mínima real para usar un microscopio", text: "Un microscopio requiere enfocar manualmente (control motor fino), preparar muestras (paciencia y precisión) e interpretar lo que se ve (abstracción). La edad mínima realista es 8 años para uso con supervisión adulta. A partir de los 10-11 años, uso independiente. Los kits con preparaciones ya hechas reducen la barrera de entrada y son más adecuados para empezar." },
    { heading: "National Geographic Kit 37 piezas — para primeros pasos", text: "El kit de 37 piezas de National Geographic incluye preparaciones ya hechas, pinzas, portaobjetos y todo lo necesario para empezar sin preparación previa. La óptica está bien calibrada para el rango de 40-400x. La marca National Geographic en productos científicos infantiles es garantía de que han pasado pruebas de calidad real." },
    { heading: "National Geographic Microscopio 800x con smartphone — para usuarios avanzados", text: "El modelo con adaptador para smartphone permite fotografiar y grabar lo que se ve, lo que añade una dimensión de documentación científica real. Para niños de 10 años en adelante con interés genuino en la biología, esta función cambia completamente la experiencia: pueden crear su propio archivo de imágenes y comparar muestras." },
    { heading: "Tabla comparativa", table: { headers: ["Criterio", "NG Kit 37 piezas", "NG Microscopio 800x smartphone"], rows: [["Aumentos", "40-400x", "Hasta 800x"], ["Adaptador smartphone", "No", "Sí"], ["Preparaciones incluidas", "Sí — 10 preparadas", "Consultar ficha"], ["Edad recomendada", "8-12 años", "10+ años"], ["Mejor para", "Primeros pasos en microscopía", "Documentación y uso avanzado"]] } },
    { heading: "Conclusión", text: "El microscopio correcto para empezar es el que tiene buena óptica en el rango 40-400x, preparaciones incluidas y está diseñado para la edad del niño. El adaptador para smartphone es una función que añade mucho valor para niños con interés sostenido en la ciencia." },
    { faqs: [{ q: "¿A qué edad puede usar un niño un microscopio de forma independiente?", a: "A partir de los 10-11 años con práctica previa supervisada. A los 8-9 años, con supervisión adulta para la preparación de muestras y el manejo del equipo." }, { q: "¿Qué se puede ver con un microscopio infantil de 400x?", a: "Células de cebolla, glóbulos rojos en preparaciones comerciales, alas de insectos, pólenes, fibras de tejido, cristales de sal y azúcar. Con preparaciones caseras simples hay mucho material para explorar durante meses." }, { q: "¿Necesita el microscopio una fuente de luz propia?", a: "Sí, los modelos de calidad tienen iluminación LED integrada tanto por arriba como por abajo del portaobjetos. Sin iluminación adecuada, la imagen es oscura e inútil. Verifica que incluya iluminación en las especificaciones." }, { q: "¿Se puede preparar muestras caseras para el microscopio?", a: "Sí y es la parte más educativa. Hojas de plantas en corte transversal, pelos, agua de charco, alas de mosca, sal disuelta y evaporada. Un kit de preparación básico (bisturí, pinzas, portaobjetos) es un complemento sencillo y muy útil." }] },
  ],

  "kits-quimica-ninos-seguros-guia": [
    { text: "Los kits de química para niños tienen mala fama injustificada. Los modelos de calidad de marcas como Thames & Kosmos usan reactivos seguros con resultados espectaculares — volcanes, cristales, reacciones de color — sin ningún peligro real para niños desde 8 años. Esta guía explica cómo identificar los seguros." },
    { heading: "Cómo identificar un kit de química seguro: las certificaciones que importan", list: ["Marcado CE — obligatorio en Europa para juguetes", "ASTM F963 — estándar americano de seguridad en juguetes, adoptado por muchas marcas premium", "Reactivos clasificados como no peligrosos — ácidos débiles (ácido cítrico), bases suaves (bicarbonato) y colorantes alimentarios", "Instrucciones en español — fundamental para que el niño pueda seguirlas de forma autónoma"] },
    { heading: "Thames & Kosmos Kids First Science Kit — para 5-9 años", text: "El kit de entrada de Thames & Kosmos está diseñado para los primeros experimentos científicos con énfasis en la observación y la metodología. Los experimentos son visuales y de causa-efecto inmediata: mezclas de colores, reacciones físicas, experimentos con agua y aire. Sin reactivos químicos — todo con materiales domésticos guiados." },
    { heading: "Thames & Kosmos Intro to Chemistry — para 8-13 años", text: "El kit de introducción a la química de Thames & Kosmos incluye 27 experimentos con reactivos químicos reales pero seguros: indicadores de pH, reacciones de precipitación, electroforesis simple. Es el primer kit donde el niño trabaja con el concepto real de reacción química, no solo física. Incluye gafas de seguridad y manual completo." },
    { heading: "Cómo sacar el máximo de un kit de química", text: "Los errores más frecuentes al usar kits de química: hacer todos los experimentos el primer día (en una semana no queda nada), no anotar observaciones (elimina el método científico) y no relacionar los experimentos con la química real (los volcanes de bicarbonato y vinagre son reacciones ácido-base). Una libreta de laboratorio donde el niño anota hipótesis, proceso y resultado multiplica el valor educativo del kit." },
    { heading: "Tabla comparativa", table: { headers: ["Criterio", "Kids First Science Kit", "Intro to Chemistry 27 exp."], rows: [["Edad recomendada", "5-9 años", "8-13 años"], ["Tipo de experimentos", "Físicos y observacionales", "Químicos reales seguros"], ["Reactivos incluidos", "Materiales domésticos", "Reactivos seguros certificados"], ["Nº experimentos", "Consultar ficha", "27"], ["Mejor para", "Primeros pasos en ciencia", "Química real para intermedios"]] } },
    { heading: "Conclusión", text: "Los kits de Thames & Kosmos son el estándar de calidad en ciencia educativa para niños. La elección entre Kids First e Intro to Chemistry depende únicamente de la edad y el nivel previo del niño. Ambos son seguros y producen experiencias científicas reales." },
    { faqs: [{ q: "¿Son peligrosos los kits de química para niños?", a: "Los de marcas de calidad como Thames & Kosmos no. Usan reactivos clasificados como no peligrosos y están diseñados con múltiples medidas de seguridad. Siempre con supervisión adulta para menores de 10 años." }, { q: "¿Qué hacer si se acaban los reactivos del kit?", a: "Thames & Kosmos vende reactivos de repuesto para la mayoría de sus kits. También puedes reproducir muchos experimentos con materiales domésticos (vinagre, bicarbonato, agua oxigenada de farmacia) siguiendo las instrucciones del kit." }, { q: "¿Los kits de química enseñan química real o son solo espectáculo?", a: "Los buenos kits enseñan conceptos reales: pH, reacciones ácido-base, precipitación, densidad. El espectáculo es el gancho, pero el concepto subyacente es química real. La calidad del manual es el mejor indicador: si explica el por qué de cada reacción, es un kit educativo de verdad." }, { q: "¿A qué edad puede usar un niño un kit de química sin supervisión adulta?", a: "A partir de los 10-11 años para los kits de nivel intermedio como Intro to Chemistry. Siempre con el manual delante y con las gafas de seguridad puestas. Para los kits Kids First, sin reactivos, desde los 6-7 años con autonomía." }] },
  ],

  "robotica-ninos-primeros-pasos": [
    { text: "La robótica educativa para niños ha evolucionado mucho en los últimos años. Ya no se trata solo de montar un robot — los mejores kits enseñan los principios de programación, electrónica y mecánica de forma integrada. Esta guía explica cómo empezar y qué esperar." },
    { heading: "Qué aprende un niño con un kit de robótica", list: ["Pensamiento secuencial — la base de la programación", "Causa-efecto en sistemas mecánicos", "Depuración de errores: cuando algo no funciona, ¿por qué?", "Perseverancia ante la frustración técnica"] },
    { heading: "Progresión de aprendizaje en robótica educativa", text: "Nivel 1 (5-8 años): robots de construcción sin programación — se monta, se enciende, funciona. Desarrolla la mecánica básica. Nivel 2 (8-11 años): robots con programación visual por bloques como el Science4you Alfabot, donde el niño diseña el comportamiento del robot sin escribir código. Nivel 3 (11 años en adelante): programación en Python o C++ con placas Arduino o Raspberry Pi, el salto al código real." },
    { heading: "Science4you Robotics Alfabot — análisis", text: "El Alfabot de Science4you es un kit de nivel 2: 238 piezas para montar el robot y programación visual mediante app. Permite crear comportamientos como seguir una línea, esquivar obstáculos y moverse en patrones. El manual incluye 10 misiones con dificultad progresiva que estructuran el aprendizaje. Para niños de 8-12 años con interés en tecnología." },
    { heading: "Después del Alfabot: ¿cuál es el siguiente paso?", text: "Cuando el niño ha completado las misiones del Alfabot y quiere más, el siguiente paso natural son los kits de Arduino básico o los robots LEGO Mindstorms si el presupuesto lo permite. La programación visual del Alfabot es un puente excelente hacia la programación en bloques de Scratch, que a su vez es el puente hacia Python." },
    { heading: "Tabla de progresión", table: { headers: ["Nivel", "Kit recomendado", "Edad", "Programación"], rows: [["Iniciación", "Thames & Kosmos Kids First", "5-8 años", "No — solo mecánica"], ["Intermedio", "Science4you Alfabot", "8-12 años", "Visual por bloques"], ["Avanzado", "Arduino Starter Kit", "11+ años", "Código real (C++)"]] } },
    { heading: "Conclusión", text: "La robótica educativa es una de las inversiones STEM con mayor retorno a largo plazo porque conecta directamente con habilidades del mercado laboral futuro. El Science4you Alfabot es el punto de entrada más equilibrado para niños de 8-12 años en términos de precio, complejidad y curva de aprendizaje." },
    { faqs: [{ q: "¿A qué edad puede empezar un niño con robótica?", a: "Con kits de construcción sin programación, desde los 5-6 años. Con programación visual, desde los 7-8 años. Con programación real en código, desde los 11-12 años con base matemática sólida." }, { q: "¿Necesita el niño saber programar para usar el Science4you Alfabot?", a: "No. El Alfabot incluye programación visual por bloques que no requiere conocimientos previos de programación. Las instrucciones son paso a paso y las misiones tienen dificultad progresiva." }, { q: "¿El Science4you Alfabot funciona con Android e iOS?", a: "Sí, la app es compatible con ambos sistemas. Verifica la versión mínima de sistema operativo requerida en la ficha del producto antes de comprar." }, { q: "¿Qué pasa cuando el niño completa todas las misiones del kit?", a: "El niño puede diseñar sus propias misiones y comportamientos. También puede explorar otros kits de la misma línea Science4you o dar el salto a plataformas más avanzadas como Arduino." }] },
  ],

  "national-geographic-juguetes-educativos-analisis": [
    { text: "National Geographic es una de las marcas con mayor reconocimiento en ciencia divulgativa. Su línea de juguetes educativos traslada ese prestigio al formato de kit infantil. Esta guía analiza si la calidad real justifica el nombre y el precio." },
    { heading: "La propuesta de valor de National Geographic en juguetes educativos", text: "National Geographic no fabrica los juguetes más baratos del mercado. Su propuesta es contenido educativo de calidad respaldado por la credibilidad de la marca: guías con información científica real, componentes de mayor calidad que los genéricos, y diseño que combina el juego con el aprendizaje real. Para padres que quieren que el juguete enseñe algo real, no solo entretenga, la marca ofrece esa garantía." },
    { heading: "Mega Kit de Excavación de Gemas — análisis", text: "El kit de excavación incluye bloques de yeso con gemas reales incrustadas (amatista, cuarzo, jaspe entre otras), herramientas de excavación y una guía de identificación de minerales. La experiencia de excavar y descubrir la gema es inmersiva y simula de forma simplificada el trabajo del geólogo. Para niños de 6-12 años con interés en ciencias naturales." },
    { heading: "Microscopio Kit 37 piezas — análisis", text: "El microscopio de 37 piezas de National Geographic es el punto de entrada correcto en microscopía infantil. Las preparaciones ya hechas incluidas eliminan la barrera de entrada técnica y permiten que el niño vea resultados desde el primer día. La óptica en el rango 40-400x produce imágenes nítidas y útiles." },
    { heading: "Microscopio con adaptador smartphone — para documentar la ciencia", text: "El modelo con adaptador para smartphone permite fotografiar y grabar lo que se ve en el ocular. Para niños con interés genuino en la biología, esta función transforma el microscopio en una herramienta de documentación científica real: pueden crear álbumes de preparaciones, comparar muestras y compartir descubrimientos." },
    { heading: "Tabla comparativa de la gama", table: { headers: ["Producto", "Edad recomendada", "Tipo de ciencia", "Precio aprox."], rows: [["Mega Kit Excavación Gemas", "6-12 años", "Geología y mineralogía", "Consultar precio"], ["Microscopio Kit 37 piezas", "8-12 años", "Biología y microscopía", "Consultar precio"], ["Microscopio 800x smartphone", "10+ años", "Biología avanzada + documentación", "Consultar precio"]] } },
    { heading: "Conclusión", text: "La gama National Geographic de juguetes educativos justifica el nombre y el precio con calidad de materiales y contenido educativo real. Son los kits correctos para niños con interés genuino en las ciencias naturales que quieren ir más allá del juego superficial." },
    { faqs: [{ q: "¿Las gemas del kit de excavación son reales?", a: "Sí. Los kits de National Geographic incluyen minerales y gemas reales, no sintéticas: amatista, cuarzo rosa, jaspe, entre otras según el kit específico. Esto es parte de la propuesta de valor de la marca." }, { q: "¿Se pueden hacer más excavaciones después de terminar el kit?", a: "Se pueden comprar bloques de excavación adicionales en tiendas online o especializadas. También se pueden crear bloques caseros con yeso, arena y piedras del jardín para una experiencia más económica y personalizable." }, { q: "¿El microscopio National Geographic es bueno para adultos también?", a: "Para observaciones básicas (células vegetales, insectos, cristales), sí. No es un microscopio de laboratorio profesional, pero produce imágenes de calidad suficiente para uso educativo y aficionado." }, { q: "¿La guía del kit de excavación está en español?", a: "Verifica en la ficha del producto antes de comprar: algunos kits incluyen guía en español, otros solo en inglés. Los modelos vendidos específicamente en España suelen incluir guía multiidioma con el español incluido." }] },
  ],

  "thames-kosmos-analisis-gama-completa": [
    { text: "Thames & Kosmos es la marca de referencia mundial en kits de ciencia educativa para niños. Sus productos se distinguen por la calidad de los materiales, la precisión científica de los manuales y el rigor en la seguridad. Esta guía analiza los dos kits disponibles en el catálogo y cómo encajan en la progresión educativa." },
    { heading: "Por qué Thames & Kosmos es diferente a otros kits de ciencia", text: "La diferencia fundamental está en el manual. Thames & Kosmos no solo dice qué hacer — explica por qué funciona cada experimento con el concepto científico real detrás. Un kit de volcán básico te dice que mezcles vinagre y bicarbonato. El manual de Thames & Kosmos explica la reacción ácido-base, el CO2 generado y por qué el gas produce espuma. Esa diferencia en la explicación es la diferencia entre entretenimiento y educación." },
    { heading: "Kids First Science Kit — la entrada perfecta a la ciencia", text: "El kit de entrada de Thames & Kosmos está diseñado para los primeros contactos con el método científico. Sin reactivos químicos: todos los experimentos usan materiales domésticos. El énfasis está en observar, predecir y concluir. Para niños de 5-9 años que dan sus primeros pasos en pensar como científicos." },
    { heading: "Intro to Chemistry — el salto a la química real", text: "Con 27 experimentos y reactivos reales, seguros y certificados, el kit de introducción a la química es un salto cualitativo respecto al nivel anterior. El niño trabaja con conceptos como pH, indicadores, reacciones de color y precipitación. El manual tiene el nivel de un libro de texto de primaria avanzada, pero presentado de forma accesible y con resultados visuales espectaculares." },
    { heading: "Cuándo pasar de uno a otro", text: "La señal para subir de Kids First a Intro to Chemistry no es solo la edad — es el nivel de atención y la capacidad de seguir instrucciones de múltiples pasos de forma autónoma. Un niño de 9 años con buena concentración puede hacer perfectamente el Intro to Chemistry. Uno de 11 años que se dispersa fácilmente puede necesitar más tiempo con el nivel anterior." },
    { heading: "Tabla comparativa", table: { headers: ["Criterio", "Kids First Science Kit", "Intro to Chemistry"], rows: [["Edad recomendada", "5-9 años", "8-13 años"], ["Reactivos químicos", "No — materiales domésticos", "Sí — seguros y certificados"], ["Nº experimentos", "Consultar ficha", "27"], ["Nivel del manual", "Introductorio observacional", "Científico con conceptos reales"], ["Mejor para", "Primer contacto con ciencia", "Química real educativa"]] } },
    { heading: "Conclusión", text: "Thames & Kosmos es la marca correcta para padres que quieren un kit de ciencia que realmente enseñe, no que solo entretenga. La progresión de Kids First a Intro to Chemistry es coherente y bien diseñada para acompañar el desarrollo cognitivo del niño." },
    { faqs: [{ q: "¿Los kits de Thames & Kosmos están en español?", a: "Los modelos vendidos en España incluyen manual en español entre los idiomas disponibles. Verifica en la ficha antes de comprar — algunos modelos tienen el español en la versión europea del manual." }, { q: "¿Se pueden repetir los experimentos de Thames & Kosmos?", a: "La mayoría sí, al menos 2-3 veces con los reactivos incluidos. Algunos se pueden reproducir indefinidamente con materiales domésticos sustitutos. El manual indica cuáles." }, { q: "¿Thames & Kosmos tiene garantía de seguridad?", a: "Sí. Todos los kits tienen certificación CE y cumplen la normativa europea EN71 de seguridad en juguetes. Los reactivos están clasificados como no peligrosos según el Reglamento CLP europeo." }, { q: "¿Qué diferencia hay entre Thames & Kosmos y Science4you?", a: "Thames & Kosmos se especializa en ciencias naturales (química, física, biología). Science4you tiene una línea más amplia que incluye robótica y tecnología. Para ciencia pura, Thames & Kosmos. Para robótica y tecnología, Science4you." }] },
  ],

  "juguetes-stem-ninas-guia": [
    { text: "Las niñas tienen el mismo potencial para la ciencia, la tecnología, la ingeniería y las matemáticas que los niños. La brecha de género en carreras STEM no es biológica — es cultural y empieza en los juguetes, las expectativas y los mensajes que reciben desde los primeros años. Esta guía explica cómo actuar desde casa." },
    { heading: "La brecha STEM de género: de dónde viene", text: "Estudios de la Universidad de Illinois publicados en 2017 muestran que a los 6 años las niñas ya se consideran menos brillantes que los niños en matemáticas y ciencias, aunque su rendimiento real sea equivalente o superior. Esta percepción viene de los mensajes del entorno, no del rendimiento real. Los juguetes son parte de ese entorno: si los kits de ciencia van siempre en cajas azules con niños en la portada, el mensaje es claro aunque nadie lo diga explícitamente." },
    { heading: "Cómo elegir juguetes STEM sin sesgo de género", text: "La regla más simple: ignora el color de la caja y lee el contenido. Los mejores juguetes STEM para niñas son exactamente los mismos que para niños: kits de química, microscopios, kits de excavación, robots. National Geographic y Thames & Kosmos tienen embalajes neutros que no asignan género al interés científico." },
    { heading: "El kit de excavación de gemas — especialmente popular entre niñas", text: "El kit de excavación de gemas de National Geographic es uno de los productos STEM con mayor proporción de compra para niñas, sin que sea para niñas en ningún sentido explícito. La estética de las gemas y la experiencia de descubrimiento conectan muy bien con el perfil de muchas niñas de 6-12 años. Un ejemplo perfecto de STEM sin sesgo." },
    { heading: "Referentes femeninos en ciencia: cómo usarlos", text: "Junto al kit de ciencia, compartir historias de Marie Curie, Rosalind Franklin, Ada Lovelace o Katherine Johnson normaliza la imagen de la mujer científica. No como excepción heroica, sino como profesión normal y apasionante. Los libros de la colección Mujeres en la ciencia de Rachel Ignotofsky son un complemento perfecto a cualquier kit del catálogo." },
    { heading: "Tabla de kits recomendados", table: { headers: ["Kit", "Por qué conecta con niñas", "Edad"], rows: [["NG Kit Excavación Gemas", "Descubrimiento + estética natural", "6-12 años"], ["Thames & Kosmos Kids First", "Método científico sin sesgo", "5-9 años"], ["NG Microscopio Kit", "Mundo invisible fascinante", "8-12 años"]] } },
    { heading: "Conclusión", text: "El mejor juguete STEM para una niña es el que le interesa a ella, no el que tiene un envase rosa. La clave está en exponer a las niñas a la ciencia de forma natural desde los primeros años, con kits de calidad que no asignen género al conocimiento." },
    { faqs: [{ q: "¿Existen kits STEM específicos para niñas?", a: "Existen kits con embalaje orientado a niñas, pero los contenidos son idénticos a los generales. La recomendación es priorizar la calidad del contenido sobre el color del embalaje." }, { q: "¿A qué edad empieza el interés por la ciencia en niñas?", a: "El interés científico (curiosidad, experimentación, preguntas sobre el por qué) está presente desde los 2-3 años en todos los niños. La diferencia de género en ese interés inicial es mínima — emerge con la socialización posterior." }, { q: "¿Cómo fomentar el interés STEM en una niña que dice que la ciencia no es lo suyo?", a: "Encuentra el ángulo correcto: si le gustan los animales, la biología y el microscopio. Si le gustan los cristales y las gemas, la geología. Si le gusta cocinar, la química de los alimentos. La ciencia está en todos los intereses — hay que encontrar la puerta de entrada correcta para cada persona." }, { q: "¿Los videojuegos STEM sirven como complemento?", a: "Sí, especialmente los de construcción y programación como Minecraft con mods educativos, Scratch o Code.org. Son complementos al trabajo con materiales físicos, no sustitutos." }] },
  ],

  "juegos-mesa-educativos-primaria": [
    { text: "Los mejores juegos de mesa educativos para primaria no son los que parecen ejercicios disfrazados de juego — son los que desarrollan habilidades cognitivas reales mientras los niños están genuinamente entretenidos. Esta guía analiza los tres juegos del catálogo con lente educativa." },
    { heading: "Qué hace que un juego de mesa sea realmente educativo", list: ["Pensamiento estratégico: anticipar consecuencias de las decisiones", "Gestión de recursos y decisiones bajo incertidumbre", "Habilidades sociales: negociación, empatía, gestión de la derrota", "Pensamiento creativo y narrativo", "Contenido académico integrado de forma no forzada"] },
    { heading: "Dixit — creatividad y vocabulario emocional", text: "Dixit desarrolla la capacidad de descripción metafórica, el vocabulario emocional y la perspectiva de los otros: qué imagen elegirán mis compañeros para mi pista. Es uno de los juegos con mayor valor educativo para el desarrollo del lenguaje y la inteligencia emocional. Adecuado desde los 6 años." },
    { heading: "Catan Junior — iniciación al pensamiento estratégico", text: "Catan Junior introduce los conceptos de gestión de recursos, comercio e intercambio, y planificación a largo plazo en un formato accesible desde los 6 años. Es el puente perfecto entre los juegos de reglas simples y el Catan adulto, que puede introducirse a los 10-12 años." },
    { heading: "Virus! — biología de salón", text: "Virus! introduce vocabulario y conceptos de biología básica (órganos del cuerpo humano, enfermedades, sistema inmune) de forma implícita a través del juego de cartas. Es rápido, altamente rejugable y funciona desde los 8 años. La mecánica de ataque y defensa hace la biología divertida sin que nadie sienta que está estudiando." },
    { heading: "Tabla comparativa", table: { headers: ["Juego", "Habilidad principal", "Edad", "Duración"], rows: [["Dixit", "Creatividad y lenguaje", "6+ años", "30 min"], ["Catan Junior", "Estrategia y recursos", "6+ años", "45-60 min"], ["Virus!", "Biología implícita", "8+ años", "20-30 min"]] } },
    { heading: "Conclusión", text: "Los tres juegos desarrollan habilidades cognitivas diferentes y son complementarios. Para una familia que quiere cubrir creatividad, estrategia y conocimiento científico, los tres juntos forman una colección educativa completa y entretenida." },
    { faqs: [{ q: "¿Los juegos de mesa ayudan con las matemáticas en la escuela?", a: "Los juegos de gestión de recursos como Catan Junior desarrollan el sentido numérico y el razonamiento matemático de forma práctica. No sustituyen el trabajo escolar, pero complementan y refuerzan conceptos de forma motivadora." }, { q: "¿A qué edad pueden los niños aprender a perder en un juego de mesa?", a: "La frustración ante la derrota es normal hasta los 7-8 años. A partir de esa edad, con los modelos correctos del adulto, los niños aprenden a gestionar la derrota como parte del juego. Los juegos cooperativos son una buena transición para niños más sensibles." }, { q: "¿Cuánto tiempo al día es adecuado para juegos de mesa?", a: "No hay un límite fijo. Los juegos de mesa son una actividad de calidad sin pantalla que desarrolla habilidades cognitivas y sociales. 30-60 minutos de juego familiar varias veces por semana tiene efectos positivos demostrados en el desarrollo lingüístico y social." }, { q: "¿Los juegos de mesa digitales (apps) son igual de educativos?", a: "Para las habilidades sociales (negociación, gestión de la derrota, interacción cara a cara) no. Para el contenido cognitivo puro (estrategia, lógica), las versiones digitales son comparables pero eliminan la dimensión social que es parte del valor educativo del juego de mesa físico." }] },
  ],

  "dixit-juego-analisis-opinion": [
    { text: "Dixit ha ganado el Spiel des Jahres, el Nobel de los juegos de mesa, y lleva más de una década siendo uno de los juegos más populares en España. Su sencillez aparente esconde una profundidad creativa y social que lo hace valioso desde los 6 hasta los 99 años. Esta guía explica por qué." },
    { heading: "Cómo se juega Dixit: las reglas en 3 minutos", list: ["El narrador elige una carta de su mano y da una pista: una palabra, un sonido o una frase", "El resto de jugadores eligen de su mano la carta que mejor encaja con la pista y la entregan boca abajo", "Se mezclan todas las cartas, incluida la del narrador, y se revelan", "Cada jugador vota cuál cree que es la carta del narrador", "El narrador puntúa si algunos (no todos) adivinan su carta: hay que ser claro para que algunos entiendan, pero no tan obvio que todos adivinen"] },
    { heading: "Por qué Dixit desarrolla habilidades únicas", text: "La mecánica de Dixit obliga al jugador a ponerse en el lugar de los otros (¿qué asociación harán con mi pista?), a expresar conceptos abstractos con palabras (de la imagen onírica a la pista verbal) y a tolerar la ambigüedad, porque no hay una respuesta correcta única. Estas tres habilidades son parte del pensamiento creativo y la inteligencia emocional que ningún juego académico puede desarrollar de la misma forma." },
    { heading: "Dixit con niños: cómo adaptarlo", text: "Con niños de 6-8 años, simplifica las pistas a una sola palabra. Acepta pistas muy literales sin penalizarlas: el desarrollo de la abstracción llega con la práctica. No uses la puntuación estricta las primeras partidas — juega solo para explorar las cartas y las pistas. El adulto que juega con el niño y modela pistas creativas (metáforas, descripciones emocionales) es el mejor maestro del juego." },
    { heading: "Las expansiones de Dixit: cuándo y cuáles", text: "El Dixit base tiene 84 cartas. Las expansiones (Odyssey, Quest, Journey) añaden 84 cartas nuevas cada una. Cuando el grupo ya conoce todas las cartas del base, las pistas empiezan a ser predecibles y el juego pierde espontaneidad. Ese es el momento de añadir una expansión, típicamente después de 15-20 partidas." },
    { heading: "Tabla de versiones", table: { headers: ["Versión", "Cartas", "Característica", "Mejor para"], rows: [["Dixit base", "84", "El original — ilustraciones surrealistas", "Empezar"], ["Dixit Odyssey", "84 nuevas", "Más jugadores (hasta 12)", "Grupos grandes"], ["Dixit Quest", "84 nuevas", "Ilustraciones más narrativas", "Expansión estándar"]] } },
    { heading: "Conclusión", text: "Dixit es uno de esos juegos que mejoran con el tiempo porque el grupo aprende a jugar mejor juntos. No caduca, no tiene una estrategia óptima fija, y cada partida produce momentos únicos de conexión creativa. Un clásico bien merecido." },
    { faqs: [{ q: "¿Cuántos jugadores necesita Dixit?", a: "De 3 a 6 jugadores con el juego base. Con la expansión Odyssey, hasta 12. Lo ideal son 4-6 jugadores para que la mecánica de votar tenga suficiente variedad." }, { q: "¿Dixit es solo para adultos?", a: "No. Desde los 6 años con adaptaciones simples. La mecánica es accesible para niños y los adultos que juegan con ellos descubren que los niños tienen asociaciones sorprendentemente creativas y originales." }, { q: "¿Qué diferencia hay entre Dixit y Dixit Odyssey?", a: "El contenido es diferente (84 cartas nuevas) y Odyssey permite hasta 12 jugadores. Las reglas son idénticas. Son compatibles — puedes mezclar cartas de ambos." }, { q: "¿Se puede jugar Dixit online?", a: "Existe una versión digital en Board Game Arena, gratuita con registro. Funciona bien para jugar a distancia con familia o amigos, aunque pierde la dimensión táctil y la reacción en tiempo real de los jugadores." }] },
  ],

  "catan-junior-analisis-estrategia": [
    { text: "Catan Junior es la versión adaptada del clásico Catan para niños de 6 años en adelante. No es una versión simplificada sin profundidad — es una versión con profundidad adecuada para la edad, que enseña los mismos principios de pensamiento estratégico del Catan original pero con mecánicas accesibles." },
    { heading: "Qué diferencia Catan Junior del Catan original", text: "El tablero es fijo, no se construye aleatoriamente, lo que reduce la complejidad inicial. Los recursos son 4 en lugar de 5. No hay ciudades ni cartas de desarrollo. El objetivo es construir 7 guaridas en lugar de alcanzar 10 puntos de victoria. El comercio es más sencillo y fluido. El resultado es el mismo núcleo estratégico — gestionar recursos, expandirse, bloquear al rival — en un formato que un niño de 6 años puede dominar en 2-3 partidas." },
    { heading: "Qué habilidades estratégicas enseña", list: ["Planificación a corto y medio plazo: qué construyo primero y por qué", "Gestión de recursos escasos: tengo madera pero necesito metal, ¿comercio o espero?", "Lectura del tablero: dónde está colocado el rival y qué le falta", "Gestión de la frustración ante tiradas malas y bloqueos del rival"] },
    { heading: "Cómo jugar Catan Junior por primera vez con niños", text: "Primera partida: juega con las cartas de recursos visibles para todos, sin secretos. Explica en voz alta tus propias decisiones. Deja que el niño cometa errores y descubra las consecuencias por sí mismo, sin corregir en tiempo real. Segunda partida: juego normal con reglas completas. El salto de comprensión entre la primera y la segunda partida suele ser notable." },
    { heading: "Cuándo pasar al Catan original", text: "Cuando el niño domina Catan Junior, gana con regularidad y empieza a encontrarlo poco desafiante — normalmente entre los 9 y 12 años según el nivel del niño — es el momento de introducir el Catan original. La transición es natural: las mecánicas adicionales (ciudades, cartas de desarrollo, tablero aleatorio) añaden capas de profundidad sin cambiar el núcleo que ya domina." },
    { heading: "Tabla comparativa", table: { headers: ["Criterio", "Catan Junior", "Catan Original"], rows: [["Edad recomendada", "6+ años", "10+ años"], ["Duración", "30-45 min", "60-120 min"], ["Complejidad", "Media — tablero fijo", "Alta — tablero aleatorio"], ["Nº recursos", "4 tipos", "5 tipos"], ["Objetivo", "7 guaridas", "10 puntos de victoria"]] } },
    { heading: "Conclusión", text: "Catan Junior es la puerta de entrada perfecta al pensamiento estratégico de los juegos de gestión de recursos. Para familias que quieren llevar a sus hijos al Catan adulto, Catan Junior es el camino correcto." },
    { faqs: [{ q: "¿Puede un niño de 5 años jugar Catan Junior?", a: "Con adaptaciones sí: tablero visible, ayuda adulta para gestionar recursos y sin énfasis en ganar. La mecánica básica de construir y recolectar es accesible, aunque la estrategia completa llega después de los 6-7 años." }, { q: "¿Catan Junior y Catan original son compatibles?", a: "No directamente — son juegos separados con tableros y componentes distintos. Son independientes y no se mezclan." }, { q: "¿Cuántos jugadores necesita Catan Junior?", a: "De 2 a 4 jugadores. Con 2 jugadores funciona pero es menos dinámico. Con 3-4 jugadores la interacción comercial y el bloqueo son más ricos y educativos." }, { q: "¿El Catan Junior tiene modo cooperativo?", a: "No. Es un juego competitivo. Para familias con niños que no toleran bien la derrota, los primeros turnos pueden jugarse de forma cooperativa, todos construyendo juntos sin oponentes, hasta que el niño desarrolle la resiliencia ante la derrota." }] },
  ],

  "juegos-cartas-educativos-familia": [
    { text: "Los juegos de cartas tienen ventajas específicas sobre los de tablero: son más portátiles, más rápidos, más fáciles de guardar y tienen reglas generalmente más simples de aprender. Esta guía analiza los mejores para familia con valor educativo real." },
    { heading: "Por qué los juegos de cartas son perfectos para familia", text: "Portabilidad: caben en cualquier bolso o mochila, y son el juego de viaje, de restaurante y de visita a los abuelos. Tiempo de partida: 15-30 minutos, se puede jugar una partida antes de cenar. Curva de aprendizaje: las reglas suelen explicarse en 5 minutos, así que el niño puede empezar a jugar casi de inmediato. Precio: generalmente más económicos que los juegos de tablero." },
    { heading: "Virus! — biología de salón en 20 minutos", text: "Virus! de Tranjis Games es el juego de cartas educativo español más exitoso de los últimos años. Introduce vocabulario de biología (órganos del cuerpo, enfermedades, tratamientos) de forma implícita mientras los jugadores atacan y defienden cuerpos. El humor y el ritmo rápido lo hacen muy rejugable." },
    { heading: "Cómo usar Virus! para reforzar el vocabulario de ciencias", text: "Después de varias partidas, el niño conoce de forma natural los nombres de los órganos principales (cerebro, corazón, hueso, estómago) y los conceptos de enfermedad y tratamiento. Un juego de preguntas sobre las cartas después de la partida puede reforzar ese vocabulario sin que el niño lo perciba como estudio." },
    { heading: "Otros juegos de cartas con valor educativo", text: "Más allá del catálogo: Dobble desarrolla la velocidad de reacción y el reconocimiento visual desde los 4 años; Codenames trabaja vocabulario y asociación de conceptos desde los 10 años; Timeline enseña historia y cronología desde los 8 años. Cada uno desarrolla habilidades cognitivas distintas y se complementan entre sí." },
    { heading: "Tabla comparativa", table: { headers: ["Juego de cartas", "Habilidad", "Edad", "Duración"], rows: [["Virus!", "Biología y vocabulario", "8+ años", "15-20 min"], ["Dobble", "Velocidad y percepción visual", "4+ años", "10-15 min"], ["Timeline", "Historia y cronología", "8+ años", "15-20 min"], ["Codenames", "Vocabulario y asociación", "10+ años", "15-20 min"]] } },
    { heading: "Conclusión", text: "Los juegos de cartas son el formato más accesible y portable de juego educativo familiar. Virus! en particular destaca por su combinación de contenido científico real, humor y rejugabilidad. Un juego que los niños piden repetir es el mejor indicador de que funciona." },
    { faqs: [{ q: "¿Cuándo es demasiado joven para jugar juegos de cartas?", a: "La mayoría de juegos de cartas educativos tienen edad mínima de 6-8 años por la complejidad de las reglas. Por debajo de esa edad, los juegos de memoria con cartas ilustradas, sin reglas complejas, son más adecuados." }, { q: "¿Los juegos de cartas educativos son adecuados para clase?", a: "Sí, muchos profesores usan Virus! y similares como actividad de refuerzo en clases de ciencias naturales. La mecánica de juego hace que los alumnos recuerden mejor el vocabulario que con métodos de estudio tradicionales." }, { q: "¿Se puede jugar Virus! con 2 personas?", a: "El mínimo recomendado son 2 jugadores, aunque con 3-4 jugadores la dinámica de ataque y defensa es más rica. Con 2 jugadores la partida es más directa y rápida." }, { q: "¿Virus! tiene expansiones?", a: "Sí. Tranjis Games ha publicado expansiones que añaden nuevas mecánicas y cartas. Las expansiones son compatibles con el juego base y amplían la rejugabilidad." }] },
  ],

  "lego-vs-otras-marcas-construccion": [
    { text: "LEGO domina el mercado de la construcción infantil con una posición casi monopolística. Pero hay alternativas que en algunos contextos son superiores — especialmente Geomag para construcción magnética. Esta guía analiza las diferencias reales." },
    { heading: "Por qué LEGO sigue siendo el estándar", text: "La propuesta de LEGO tiene tres pilares irremplazables: precisión de encaje, con tolerancias de 0,004 mm que garantizan que cada pieza encaja perfectamente; ecosistema acumulable, ya que las piezas de 1960 son compatibles con las actuales; y catálogo infinito de instrucciones gratuitas en la app. Ninguna otra marca ha replicado estos tres pilares juntos." },
    { heading: "LEGO Classic: la mejor entrada al sistema LEGO", text: "Las cajas Classic son la forma más inteligente de empezar con LEGO: piezas básicas en cantidad suficiente para construir libremente sin seguir instrucciones. La caja grande 10698 tiene más de 750 piezas en muchos colores. La XXL 10697 supera las 1500 piezas. Para niños de 4-12 años que quieren construir lo que imaginen." },
    { heading: "Geomag: cuando la construcción magnética es la respuesta", text: "Geomag no compite con LEGO — resuelve un problema diferente. La construcción magnética permite estructuras tridimensionales (esferas, poliedros, torres complejas) que los ladrillos LEGO no pueden replicar de la misma forma. Las 91 piezas del set Classic Color cubren construcciones de complejidad media-alta con el sistema de varillas y bolas." },
    { heading: "Compatibilidad entre marcas de ladrillos", text: "Las marcas alternativas a LEGO (Cobi, Oxford Bricks, Sluban) son compatibles en teoría con las piezas LEGO, pero con tolerancias inferiores que producen encajes menos precisos y que con el tiempo deterioran las piezas de LEGO mezcladas. Si ya tienes LEGO, la mejor decisión es seguir añadiendo LEGO." },
    { heading: "Tabla comparativa", table: { headers: ["Marca", "Tipo de construcción", "Mejor para", "Precio relativo"], rows: [["LEGO Classic", "Ladrillos apilables", "Construcción libre y sets temáticos", "Alto"], ["Geomag", "Magnética 3D", "Estructuras geométricas complejas", "Medio-alto"], ["Marcas alternativas", "Ladrillos apilables", "Presupuesto ajustado", "Bajo"]] } },
    { heading: "Conclusión", text: "LEGO y Geomag no son rivales — son complementarios. LEGO para la construcción narrativa y temática; Geomag para la construcción geométrica y estructural. Tener ambos en casa cubre dos dimensiones del pensamiento espacial que ninguno de los dos cubre solo." },
    { faqs: [{ q: "¿Las piezas LEGO son compatibles con Duplo?", a: "Sí. Las piezas LEGO Classic encajan en las piezas Duplo, lo que permite una transición natural del Duplo (2-4 años) al LEGO Classic (4+ años) reutilizando las piezas Duplo como base." }, { q: "¿Cuántas piezas LEGO necesita un niño para empezar?", a: "Con 200-300 piezas básicas (2x4, 2x2, 1x4 en varios colores) ya se pueden hacer construcciones significativas. Las cajas Classic de 750 piezas o más son el punto donde la creatividad realmente no tiene limitaciones de cantidad." }, { q: "¿Los sets de LEGO temáticos son mejores que los Classic para aprender?", a: "Los sets temáticos (Star Wars, City, Technic) siguen instrucciones y desarrollan la lectura de esquemas técnicos. Los Classic sin instrucciones desarrollan más la creatividad y la resolución de problemas propios. Ambos tienen valor — la mezcla de los dos es lo ideal." }, { q: "¿A qué edad se pueden dejar a los niños con LEGO sin supervisión?", a: "Las piezas LEGO Classic son para mayores de 4 años y no son adecuadas para menores de 3 por el riesgo de atragantamiento. A partir de los 4-5 años, la supervisión directa puede reducirse. La app LEGO con instrucciones en vídeo permite que los niños construyan de forma autónoma desde los 6-7 años." }] },
  ],

  "lego-classic-10698-analisis": [
    { text: "La LEGO Classic 10698 es una de las cajas de LEGO más conocidas. Su combinación de cantidad de piezas, variedad de colores y precio la ha hecho el punto de entrada estándar al sistema LEGO. Esta guía analiza si sigue siendo la mejor opción." },
    { heading: "Qué incluye la caja 10698: el inventario real", text: "La 10698 incluye aproximadamente 790 piezas en más de 30 colores. La distribución incluye ladrillos básicos (2x4, 2x2, 1x4, 1x2), placas planas, puertas y ventanas, y ojos decorativos. No incluye ruedas ni piezas Technic: es una caja de construcción libre, no temática. Viene con instrucciones para 3 construcciones sugeridas, pero el 95% del valor está en la libertad de construcción sin instrucciones." },
    { heading: "Para quién es la 10698 y para quién no", text: "Sí es para: niños de 4-10 años que empiezan con LEGO, familias que quieren una base de piezas para construcción libre, y como regalo que completa una colección existente. No es para: niños menores de 3 años por las piezas pequeñas, adolescentes que quieren el desafío técnico (mejor Technic), o niños que prefieren seguir instrucciones temáticas específicas (mejor un set City o Technic)." },
    { heading: "10698 vs 10697 XXL: cuál comprar", text: "La diferencia principal entre la 10698 grande y la 10697 XXL no es solo la cantidad de piezas — es la distribución. La XXL tiene más placas planas y piezas especiales que la grande. Para colecciones ya existentes, la XXL añade más variedad. Para empezar desde cero, la 10698 tiene la mezcla más equilibrada de piezas básicas." },
    { heading: "La 10698 como base de una colección creciente", text: "La 10698 es la base perfecta sobre la que construir una colección LEGO. A partir de ella se pueden añadir sets temáticos específicos (City, Creator, Architecture) según los intereses del niño, sabiendo que las piezas de todos son 100% compatibles y acumulables." },
    { heading: "Tabla comparativa", table: { headers: ["Caja", "Piezas aprox.", "Mejor para", "Característica"], rows: [["LEGO Classic 10698", "~790", "Empezar con LEGO", "Mezcla equilibrada básica"], ["LEGO Classic 10697 XXL", "~1500", "Ampliar colección existente", "Más placas y piezas especiales"]] } },
    { heading: "Conclusión", text: "La 10698 sigue siendo la mejor caja de entrada al sistema LEGO para niños de 4-10 años. Si el niño ya tiene una base de piezas LEGO, la 10697 XXL añade más valor por su mayor variedad de piezas especiales." },
    { faqs: [{ q: "¿Las piezas de la 10698 son compatibles con sets LEGO temáticos?", a: "Sí, al 100%. Todas las piezas LEGO Classic son compatibles con cualquier otro set LEGO (City, Creator, Technic, Star Wars). Es la mayor ventaja del sistema LEGO frente a otras marcas." }, { q: "¿La caja 10698 incluye instrucciones?", a: "Incluye instrucciones para 3 construcciones sugeridas. Pero el espíritu de las cajas Classic es la construcción libre. La app LEGO tiene instrucciones gratuitas adicionales para hacer con piezas Classic." }, { q: "¿Cuánto tiempo entretiene la 10698 a un niño?", a: "A diferencia de los sets temáticos que se montan en unas horas y quedan como maquetas, una caja Classic se usa indefinidamente porque las construcciones se deshacen y rehacen. El valor de uso es mucho mayor a largo plazo." }, { q: "¿La 10698 es adecuada para niños de 3 años?", a: "No. Las piezas LEGO Classic son para mayores de 3 años según la indicación de la caja. Para niños de 2-3 años, LEGO Duplo es el sistema adecuado: piezas más grandes y sin riesgo de atragantamiento." }] },
  ],

  "geomag-magnetico-construccion-guia": [
    { text: "Los Geomag son varillas magnéticas y bolas de acero que permiten construir estructuras tridimensionales imposibles con ladrillos convencionales. En 25 años de mercado se han convertido en el referente de la construcción magnética educativa. Esta guía explica qué los hace únicos." },
    { heading: "Cómo funciona el sistema Geomag", text: "Las varillas de Geomag tienen un imán en cada extremo. Las bolas de acero inoxidable actúan como conectores entre varillas. El sistema permite construir cualquier poliedro o estructura geométrica: triángulos, cuadrados y pentágonos se ensamblan en pirámides, cubos y dodecaedros. La atracción magnética da feedback inmediato de si la construcción es estable: si las varillas se separan, la estructura no es geométricamente correcta." },
    { heading: "Qué desarrollan los Geomag que LEGO no puede", text: "LEGO desarrolla la construcción bidimensional escalonada, como una arquitectura de ladrillos. Geomag desarrolla el pensamiento tridimensional puro: el niño construye esferas, estructuras octaédricas y redes tridimensionales que requieren entender el espacio en tres dimensiones de forma intuitiva. Esta habilidad es directamente precursora del pensamiento matemático espacial y la geometría." },
    { heading: "Geomag Classic Color 91 piezas — análisis", text: "El set de 91 piezas incluye varillas de colores y bolas de acero suficientes para construcciones de complejidad media-alta. Con 91 piezas se puede construir una esfera compleja, un dodecaedro o una torre de varios pisos. Para construcciones más grandes, los sets pueden combinarse, ya que las piezas Geomag son 100% compatibles entre sí." },
    { heading: "Seguridad de los Geomag: lo que hay que saber", text: "Los imanes de Geomag son potentes pero seguros en el contexto de uso correcto: niños de 3 años en adelante que no se los llevan a la boca. El peligro real de los imanes potentes es la ingestión de varios separados, que se atraen a través del tejido intestinal. Geomag tiene certificación de seguridad europea y las varillas encapsulan los imanes de forma que no son accesibles. No son adecuados para menores de 3 años." },
    { heading: "Tabla comparativa", table: { headers: ["Característica", "Geomag Classic", "LEGO Classic"], rows: [["Tipo de construcción", "Geométrica 3D magnética", "Apilado modular"], ["Pensamiento espacial", "Tridimensional puro", "Bidimensional escalonado"], ["Feedback inmediato", "Magnético — atrae o repele", "Mecánico — encaja o no"], ["Compatibilidad", "Solo con otros Geomag", "Con todo el sistema LEGO"], ["Edad mínima", "3+ años", "4+ años"]] } },
    { heading: "Conclusión", text: "Geomag y LEGO son complementarios, no rivales. Geomag para el pensamiento espacial y geométrico tridimensional; LEGO para la construcción modular y narrativa. Tener ambos cubre dimensiones del pensamiento constructor que ninguno abarca solo." },
    { faqs: [{ q: "¿Los Geomag son seguros para niños de 3 años?", a: "Sí, si el niño ya no se lleva objetos a la boca. La certificación CE y la encapsulación de los imanes hacen que los Geomag sean seguros para niños de 3 años en adelante con la supervisión habitual para cualquier juguete de este tipo." }, { q: "¿Los diferentes sets de Geomag son compatibles entre sí?", a: "Sí, todas las piezas Geomag (Classic, Panels, Mechanics, Glitter) son compatibles entre sí. Se pueden mezclar sets de distintas gamas para construcciones más complejas." }, { q: "¿Los Geomag pasan el control de seguridad en aeropuertos?", a: "Los imanes de Geomag pueden activar los detectores de metal en seguridad. No están prohibidos para llevar en el equipaje de mano, pero conviene guardarlos en el equipaje facturado para evitar revisiones." }, { q: "¿Qué pasa si un imán de Geomag toca una tarjeta de crédito o un smartphone?", a: "Las tarjetas de crédito modernas con chip no se ven afectadas por los imanes de Geomag. Las tarjetas de banda magnética antigua sí pueden desmagnetizarse. Los smartphones modernos tampoco se ven afectados; la pantalla puede verse ligeramente afectada si se apoya el imán directamente sobre ella, pero sin contacto directo no hay problema." }] },
  ],

  "construccion-magnetica-beneficios-educativos": [
    { text: "La construcción magnética es una de las actividades con mayor densidad de aprendizaje por minuto de juego. Esta guía explica por qué desde una perspectiva de desarrollo cognitivo y cómo integrarla en el aprendizaje en casa." },
    { heading: "El pensamiento espacial: la habilidad más subestimada del desarrollo", text: "El pensamiento espacial, la capacidad de visualizar y manipular objetos en el espacio mental, es uno de los mejores predictores del rendimiento en matemáticas, ciencias e ingeniería. Y es una de las habilidades más entrenables con juego físico. Los bloques de construcción, y especialmente la construcción magnética, son los materiales con mayor impacto en el desarrollo del pensamiento espacial." },
    { heading: "Por qué la construcción magnética desarrolla más el pensamiento espacial que los ladrillos", text: "Los ladrillos como LEGO o Duplo construyen principalmente en el eje vertical. La construcción magnética obliga al niño a pensar en 3 ejes simultáneamente desde el primer momento. Para construir una esfera con Geomag, el niño debe entender intuitivamente cómo los pentágonos y hexágonos se relacionan en el espacio — la misma geometría de un balón de fútbol." },
    { heading: "Geomag como material de aprendizaje de geometría", text: "Con Geomag se pueden reproducir todos los sólidos platónicos: tetraedro con 4 triángulos, cubo con 6 cuadrados, octaedro con 8 triángulos, dodecaedro con 12 pentágonos e icosaedro con 20 triángulos. Construirlos es la mejor introducción intuitiva a la geometría tridimensional, mucho antes de que aparezca en el currículo escolar." },
    { heading: "Cómo integrar la construcción magnética en el aprendizaje en casa", list: ["Nivel 1 (4-6 años): construir figuras bidimensionales simples (triángulos, cuadrados) y unirlas", "Nivel 2 (6-8 años): construir los primeros sólidos tridimensionales (cubo, pirámide)", "Nivel 3 (8-10 años): construir los 5 sólidos platónicos y nombrarlos", "Nivel 4 (10+ años): investigar qué otros sólidos pueden construirse y por qué"] },
    { heading: "Tabla comparativa", table: { headers: ["Material", "Pensamiento espacial", "Geometría", "Narrativa"], rows: [["Geomag", "Muy alto", "Muy alto", "Bajo"], ["LEGO Classic", "Alto", "Medio", "Alto"], ["Bloques de madera", "Medio-alto", "Bajo-medio", "Medio"]] } },
    { heading: "Conclusión", text: "La construcción magnética es la actividad STEM con mayor impacto directo en el pensamiento espacial y la geometría intuitiva. No compite con LEGO — lo complementa cubriendo una dimensión del desarrollo espacial que los ladrillos no alcanzan de la misma forma." },
    { faqs: [{ q: "¿A qué edad se puede empezar con construcción magnética?", a: "A partir de los 3 años con supervisión. A los 4-5 años, con suficiente autonomía para construcciones simples sin riesgo. Los Geomag tienen certificación para 3 años en adelante." }, { q: "¿Cuántas piezas necesita un niño para empezar con construcción magnética?", a: "Con 40-50 piezas ya se pueden hacer construcciones interesantes. El set de 91 piezas Geomag Classic Color permite construcciones de complejidad media-alta sin quedarse corto de piezas." }, { q: "¿La construcción magnética interfiere con otros materiales electrónicos?", a: "Los imanes de juguetes educativos certificados tienen la potencia justa para el juego y no interfieren con dispositivos electrónicos a distancias normales de uso. No es necesario alejarlos del televisor o el ordenador." }, { q: "¿Se pueden combinar Geomag con otras marcas de construcción magnética?", a: "No. Los sistemas de construcción magnética de distintas marcas no son compatibles entre sí, porque usan distintos tamaños de varillas y distintas fuerzas magnéticas. Dentro de la marca Geomag, todas las gamas son compatibles." }] },
  ],

  "regalos-educativos-cumpleanos-guia": [
    { text: "Un regalo de cumpleaños educativo no es un regalo aburrido — es un regalo que entretiene y además desarrolla algo. Esta guía propone opciones concretas por edad y presupuesto para hacer la elección más fácil." },
    { heading: "Los criterios de un buen regalo educativo", list: ["Adecuación a la edad: ni demasiado fácil (se aburre) ni demasiado difícil (se frustra)", "Interés del niño: el mejor regalo educativo conecta con algo que ya le interesa y lo profundiza", "Abierto vs cerrado: los juguetes abiertos (LEGO, Geomag, materiales Montessori) duran más que los cerrados", "Calidad sobre cantidad: un solo kit bueno tiene más valor que tres kits mediocres"] },
    { heading: "Para niños de 3-5 años", text: "Los materiales sensoriales y de construcción son los más adecuados: Torre Rosa Montessori, Geomag básico, primeros puzzles de calidad. A esta edad lo más importante es la manipulación física de objetos de calidad, no el contenido académico." },
    { heading: "Para niños de 6-8 años — el kit de excavación de gemas", text: "El kit de excavación de National Geographic es uno de los regalos de cumpleaños más acertados para este rango de edad. La experiencia de excavar y descubrir la gema es autónoma, emocionante y educativa. Se hace en 1-2 horas pero el interés por las gemas suele durar mucho más." },
    { heading: "Para niños de 8-10 años — kits de ciencia", text: "Thames & Kosmos Kids First es el punto de entrada correcto. Para niños más avanzados, el Intro to Chemistry o el Science4you Alfabot. A esta edad el niño puede seguir instrucciones de múltiples pasos de forma autónoma, lo que abre los kits más complejos." },
    { heading: "Para niños de 10-12 años — robótica", text: "El Science4you Robotics Alfabot es el regalo STEM más completo para este rango de edad: construcción mecánica, programación visual y misiones con dificultad progresiva. El tipo de regalo que puede ocupar semanas de entretenimiento activo." },
    { heading: "Tabla por edad y presupuesto", table: { headers: ["Edad", "Regalo recomendado", "Presupuesto", "Tipo de aprendizaje"], rows: [["3-5 años", "Torre Rosa / Geomag básico", "Ajustado", "Sensorial y espacial"], ["6-8 años", "NG Kit Excavación Gemas", "Consultar precio", "Ciencias naturales"], ["8-10 años", "Thames & Kosmos Kids First", "Consultar precio", "Método científico"], ["10-12 años", "Science4you Alfabot", "Consultar precio", "Robótica y programación"]] } },
    { heading: "Conclusión", text: "El regalo educativo perfecto no existe universalmente — existe el correcto para el niño concreto. La guía de arriba da el punto de partida, pero siempre conviene preguntar a los padres qué le interesa al niño antes de comprar un kit de ciencia." },
    { faqs: [{ q: "¿Es un regalo educativo aburrido para un niño?", a: "No si está bien elegido. Un kit de robots o de química bien elegido es más emocionante para un niño de 10 años que muchos juguetes convencionales. La clave es que conecte con algo que al niño le interesa." }, { q: "¿Se puede regalar algo educativo a un niño sin conocerlo bien?", a: "El kit de excavación de gemas y las cajas de LEGO Classic son regalos educativos seguros para casi cualquier niño de 6-10 años porque conectan con el juego libre y la exploración natural. Son los regalos educativos con menor riesgo de no gustar." }, { q: "¿Hay regalos educativos para niños a los que no les gusta estudiar?", a: "Sí. Los kits de robótica, los juegos de mesa estratégicos y la construcción magnética no se perciben como educativos por los niños — son juguetes que entretienen. El aprendizaje ocurre de forma implícita." }, { q: "¿Cuánto gastar en un regalo de cumpleaños educativo?", a: "No hay una cifra única. En la gama más básica es más fácil encontrar materiales de peor calidad; en la gama media están muchos de los mejores kits; y en la gama alta los kits son buenos, pero la mejora respecto a la gama media suele ser menor. Fíjate antes en los materiales, la guía didáctica y la edad recomendada que en el importe." }] },
  ],

  "juguetes-educativos-6-anos": [
    { text: "Los 6 años son un punto de inflexión en el desarrollo cognitivo. El niño entra en la etapa de las operaciones concretas descrita por Piaget: puede seguir instrucciones de múltiples pasos, clasificar y seriar con abstracción, y entender reglas de juego complejas. Esto abre un catálogo de juguetes educativos mucho más amplio que a los 4-5 años." },
    { heading: "Qué cambia cognitivamente a los 6 años", list: ["Entiende que la cantidad no cambia si cambia la forma (conservación)", "Clasifica por múltiples criterios a la vez", "Seria objetos de mayor a menor con abstracción", "Sigue instrucciones de 5-6 pasos sin perder el hilo", "Entiende reglas de juego con consecuencias diferidas"] },
    { heading: "Catan Junior: el primer juego de estrategia real", text: "Los 6 años son la edad perfecta para Catan Junior. El niño ya puede entender la gestión de recursos, el comercio y la planificación a 2-3 turnos vista. Si los padres también juegan, Catan Junior se convierte en una actividad familiar de alto valor educativo y relacional." },
    { heading: "Kit de excavación de gemas: ciencia y descubrimiento", text: "A los 6 años el niño tiene la paciencia y la coordinación motriz fina para excavar con las herramientas incluidas sin necesitar ayuda adulta constante. La experiencia de descubrir la gema es profundamente satisfactoria y genera conversaciones naturales sobre geología y minerales." },
    { heading: "Geomag: geometría intuitiva desde los 6 años", text: "A los 6 años el pensamiento espacial está en pleno desarrollo. Los Geomag con 91 piezas permiten construcciones tridimensionales que desafían al niño sin frustrarlo. El feedback magnético instantáneo hace que los errores sean visibles y corregibles de forma autónoma." },
    { heading: "Tabla comparativa", table: { headers: ["Juguete", "Habilidad principal", "Tiempo de uso", "Precio"], rows: [["Catan Junior", "Estrategia y recursos", "Indefinido — rejugable", "Consultar precio"], ["NG Excavación Gemas", "Ciencias naturales", "1-2 horas de excavación", "Consultar precio"], ["Geomag 91 piezas", "Pensamiento espacial", "Indefinido — creativo", "Consultar precio"]] } },
    { heading: "Conclusión", text: "Los 6 años son la edad donde el niño puede empezar a disfrutar de juguetes educativos de verdad: estratégicos, científicos y de construcción compleja. Los tres productos analizados son complementarios y cubren dimensiones distintas del desarrollo cognitivo." },
    { faqs: [{ q: "¿Cuánto tiempo al día debe jugar un niño de 6 años?", a: "La OMS recomienda 60 minutos diarios de actividad física para esta edad, y el juego activo (construcción, exploración) cuenta. El tiempo de juego creativo sin pantallas no tiene un límite superior recomendado." }, { q: "¿Los niños de 6 años ya pueden jugar solos sin supervisión con juguetes educativos?", a: "Depende del juguete. Con LEGO, Geomag y puzzles: sí. Con kits de química o herramientas de excavación: supervisión ocasional. Con juegos de mesa necesitan un adulto u otro niño para jugar." }, { q: "¿Es normal que un niño de 6 años prefiera juegos digitales a juguetes físicos?", a: "Es frecuente. La respuesta inmediata y el estímulo constante de los juegos digitales compiten en ventaja frente a los juguetes físicos que requieren más esfuerzo inicial. Limitar el tiempo de pantalla y tener juguetes físicos accesibles y atractivos es la estrategia más efectiva." }, { q: "¿Los juguetes educativos mejoran el rendimiento escolar?", a: "Los estudios muestran correlación positiva entre juego de construcción y rendimiento en matemáticas y ciencias. El juego de mesa con reglas mejora la atención y la memoria de trabajo. La relación es real pero no directa — no hay un kit que mejore las notas por sí solo." }] },
  ],

  "juguetes-educativos-10-anos": [
    { text: "Los 10 años marcan el inicio del pensamiento hipotético-deductivo. El niño puede razonar sobre situaciones hipotéticas, trabajar con abstracciones y seguir instrucciones técnicas complejas de forma autónoma. Esto abre los kits de robótica, química avanzada y microscopía seria." },
    { heading: "El salto cognitivo de los 10 años", text: "A los 10 años el pensamiento operacional concreto, que domina desde los 6-7 años, empieza a dar paso al pensamiento formal. El niño puede razonar sobre lo hipotético, entender variables y controles en experimentos, seguir instrucciones técnicas de 10-15 pasos de forma autónoma, y tolerar la frustración técnica: el robot no funciona, busco el error, corrijo." },
    { heading: "Robótica: Science4you Alfabot", text: "Los 10 años son la edad donde la robótica educativa tiene más impacto. El Alfabot combina la construcción mecánica de 238 piezas con la programación visual, produciendo un robot funcional que el niño programa de verdad. Las 10 misiones con dificultad progresiva mantienen el desafío durante semanas." },
    { heading: "Química avanzada: Thames & Kosmos Intro to Chemistry", text: "A los 10 años el niño puede seguir un protocolo de 8-10 pasos de forma autónoma, lo que abre el nivel del Intro to Chemistry de Thames & Kosmos. Los 27 experimentos incluyen reacciones ácido-base, indicadores de pH, precipitación y electroforesis básica. Química real con reactivos certificados seguros." },
    { heading: "Microscopía avanzada: adaptador smartphone", text: "A los 10 años el niño puede preparar sus propias muestras (cortes de hoja, diluciones de agua de charco, preparaciones de tejido) y documentarlas con el adaptador de smartphone. La capacidad de fotografiar lo que ve y crear un archivo de imágenes es un salto cualitativo en el uso del microscopio." },
    { heading: "Tabla comparativa", table: { headers: ["Kit", "Habilidad principal", "Autonomía del niño", "Duración del interés"], rows: [["Science4you Alfabot", "Robótica y programación", "Alta — misiones guiadas", "Semanas"], ["Thames & Kosmos Intro Chemistry", "Química real", "Alta con manual", "Meses"], ["NG Microscopio 800x smartphone", "Biología y documentación", "Alta desde el inicio", "Indefinida"]] } },
    { heading: "Conclusión", text: "Los 10 años son la edad donde los kits STEM más avanzados producen su mayor impacto educativo. La combinación de autonomía cognitiva, interés en la ciencia y capacidad de seguir instrucciones técnicas hace de esta edad el momento óptimo para los tres kits analizados." },
    { faqs: [{ q: "¿Puede un niño de 10 años usar el microscopio de forma completamente autónoma?", a: "Sí. Con las preparaciones ya hechas del kit, desde el primer día. Para preparar muestras propias (cortes, diluciones), las primeras veces con supervisión adulta. En 2-3 sesiones la autonomía es completa." }, { q: "¿El Science4you Alfabot es compatible con Scratch?", a: "La programación visual del Alfabot es similar en concepto a Scratch pero no directamente compatible. El dominio del Alfabot facilita enormemente el aprendizaje de Scratch o cualquier otra plataforma de programación visual." }, { q: "¿El kit de química Thames & Kosmos Intro to Chemistry es difícil de montar?", a: "Los experimentos tienen instrucciones claras paso a paso y un niño de 10 años puede seguirlos de forma autónoma. Algunos experimentos, los que usan fuentes de calor, requieren supervisión adulta y el manual lo indica explícitamente." }, { q: "¿Hay kits STEM para niños de 10 años con interés en programación?", a: "El Alfabot es el punto de partida. El siguiente nivel son los kits Arduino Starter o las plataformas online como Code.org o Khan Academy. A los 10-11 años con interés genuino, Python básico es perfectamente accesible." }] },
  ],

  "excavacion-gemas-minerales-ninos": [
    { text: "Los kits de excavación de gemas son uno de los regalos STEM más exitosos del mercado — y uno de los más malentendidos. Esta guía explica qué son realmente, qué contienen y por qué funcionan tan bien con niños de 6-12 años." },
    { heading: "Cómo funcionan los kits de excavación: la experiencia real", text: "El kit incluye entre 1 y 4 bloques de yeso o arena comprimida con gemas reales incrustadas, herramientas de excavación (pico, cincel, pincel) y una guía de identificación de minerales. El niño excava el bloque con las herramientas, descubre las gemas incrustadas, las limpia con el pincel y las identifica con la guía. La experiencia completa de un bloque dura entre 30 minutos y 2 horas dependiendo del tamaño y la edad del niño." },
    { heading: "¿Las gemas son reales? La pregunta más frecuente", text: "Sí, en los kits de calidad como National Geographic. Las gemas incluidas son minerales naturales reales, no sintéticos: amatista, cuarzo rosa, jaspe, ojo de tigre, lapislázuli, entre otros según el kit específico. No son piedras preciosas de joyería — son minerales semipreciosos y ornamentales de buena calidad para colección y educación." },
    { heading: "National Geographic Mega Kit Excavación Gemas — análisis", text: "El Mega Kit de National Geographic incluye múltiples bloques de excavación con gemas reales, herramientas de calidad y una guía de identificación de minerales con información científica real. Es el kit de excavación con mejor relación contenido-precio del catálogo." },
    { heading: "Después del kit: cómo continuar el interés en mineralogía", text: "Los niños que disfrutan del kit de excavación suelen desarrollar un interés sostenido en los minerales. El siguiente paso natural: visitar un museo de ciencias naturales con exposición de minerales, comprar una lupa 10x para observar los cristales de cerca, o buscar minerales en el entorno natural (cuarzo en gravilla, mica en granito). Y el microscopio: algunas gemas como la pirita o la geoda de cuarzo tienen estructuras cristalinas fascinantes bajo el microscopio." },
    { heading: "Tabla comparativa", table: { headers: ["Aspecto", "Kit de excavación básico", "National Geographic Mega Kit"], rows: [["Gemas", "A veces sintéticas o muy básicas", "Reales y variadas"], ["Guía identificación", "Mínima o sin guía", "Completa con información científica"], ["Herramientas", "Plástico de baja calidad", "Resistentes y funcionales"], ["Nº bloques", "1", "Múltiples"], ["Presupuesto", "Ajustado", "Medio"]] } },
    { heading: "Conclusión", text: "Los kits de excavación de gemas son una de las mejores puertas de entrada a las ciencias naturales para niños de 6-12 años. La experiencia de descubrir algo real escondido dentro del bloque es una metáfora perfecta del trabajo científico: explorar, descubrir, identificar." },
    { faqs: [{ q: "¿Se pueden hacer bloques de excavación caseros?", a: "Sí. Mezcla yeso de París con agua en proporción 2:1, añade piedras y gemas de tienda de manualidades antes de que fragüe, y deja secar 24 horas. El yeso casero es más blando que el del kit comercial, lo que facilita la excavación pero también la hace más rápida. Una actividad adicional muy económica." }, { q: "¿Cuánto tiempo dura la excavación de un bloque?", a: "Entre 30 minutos y 2 horas dependiendo del tamaño del bloque, la dureza del yeso y la edad del niño. El Mega Kit de National Geographic tiene bloques más grandes que se excavan durante más tiempo." }, { q: "¿Qué hacer con las gemas después de excavarlas?", a: "Exponerlas en una caja de colección (se encuentran en tiendas de manualidades), crear un fichero de identificación con el nombre y las propiedades de cada una, o usarlas en proyectos de manualidades. Muchos niños empiezan colecciones de minerales que duran años." }, { q: "¿Los kits de excavación son adecuados para niños de 5 años?", a: "Con supervisión adulta sí. La coordinación motriz fina necesaria para las herramientas de excavación está presente desde los 5-6 años. Por debajo de esa edad, la frustración de no poder excavar bien puede superar el disfrute." }] },
  ],

  "juguetes-stem-casa-sin-comprar": [
    { text: "Los mejores kits STEM del mercado son excelentes, pero no son imprescindibles para hacer ciencia en casa. Esta guía propone 10 actividades STEM con materiales domésticos que cualquier familia puede hacer hoy mismo." },
    { heading: "Actividades de ciencia con materiales domésticos", list: ["El volcán clásico (bicarbonato + vinagre + colorante): enseña reacciones ácido-base y producción de CO2", "Indicador de pH con col lombarda: las antocianinas cambian de color con el pH, azul en básico y rojo en ácido", "Cromatografía con rotuladores y papel de cocina: los rotuladores se separan en sus colores componentes", "Puente de papel: ¿cuántos libros aguanta un puente construido con 10 hojas? Introduce la ingeniería estructural", "Slime con pegamento PVA y bórax (o líquido de lentillas como alternativa sin bórax): introduce los polímeros"] },
    { heading: "Actividades de matemáticas y lógica", list: ["Tangram casero: recortar las 7 piezas en cartón y resolver los puzzles, la geometría más antigua de la historia", "La espiral de Fibonacci con semillas de girasol o piñas: la naturaleza y las matemáticas en el jardín", "Criptografía simple: crear y descifrar mensajes con cifrado César, una introducción a la informática"] },
    { heading: "Cuándo los kits comerciales añaden valor real", text: "Las actividades domésticas tienen límites: los reactivos caseros no permiten la precisión de los kits certificados, los microscopios de smartphone no tienen la óptica de los de calidad, y los robots de cartón no programan de verdad. Cuando el niño ha agotado las posibilidades de las actividades caseras y quiere más, ese es el momento correcto para invertir en un kit de calidad como el Thames & Kosmos Kids First." },
    { heading: "El kit de excavación casero", text: "Una de las actividades más populares: hacer bloques de excavación caseros con yeso de París (de tienda de manualidades), piedras del jardín o gemas de tienda de manualidades, y los moldes que quieras (vasos de yogur, cajas de cartón forradas). Mucho más económico que el kit comercial, y el proceso de fabricar el bloque es en sí mismo una actividad STEM." },
    { heading: "Tabla comparativa", table: { headers: ["Tipo de actividad", "Presupuesto", "Precisión científica", "Durabilidad"], rows: [["Actividades domésticas", "Mínimo", "Baja-media", "Uso puntual"], ["Kits comerciales básicos", "Ajustado-medio", "Media-alta", "Meses de uso"], ["Kits comerciales avanzados", "Medio-alto", "Alta", "Años de uso"]] } },
    { heading: "Conclusión", text: "Las actividades STEM domésticas son el punto de partida perfecto y la forma de identificar qué áreas de la ciencia interesan realmente al niño. Los kits comerciales de calidad son el siguiente paso cuando ese interés está identificado y quiere profundizarse." },
    { faqs: [{ q: "¿El volcán de bicarbonato y vinagre es realmente educativo?", a: "Sí si se hace con el enfoque correcto: hipótesis previa, observación y explicación del por qué. Si solo se hace para ver la espuma, es entretenimiento. Si el niño aprende que el bicarbonato es una base, el vinagre un ácido, y que la reacción produce CO2 que crea la espuma, es química real." }, { q: "¿La cromatografía con rotuladores requiere materiales especiales?", a: "No. Solo papel de cocina, rotuladores de agua (no permanentes) y agua. Los rotuladores permanentes no funcionan porque no son solubles en agua. El resultado con rotuladores de colores es muy llamativo." }, { q: "¿Se puede hacer un indicador de pH con zumo de remolacha en lugar de col?", a: "Sí. Cualquier vegetal con antocianinas funciona: col lombarda, remolacha, arándanos. La col lombarda produce los colores más llamativos y el rango más amplio de colores." }, { q: "¿A qué edad pueden los niños hacer estas actividades de forma autónoma?", a: "Las actividades de construcción (tangram, puente de papel) desde los 5-6 años. Los experimentos con agua y materiales domésticos desde los 6-7 años. Los que implican bicarbonato y vinagre, desde los 5 años con supervisión. Los que usan materiales que manchan conviene hacerlos en un espacio protegido." }] },
  ],

  "aprendizaje-basado-proyectos-casa": [
    { text: "El aprendizaje basado en proyectos (ABP) es una metodología educativa que organiza el aprendizaje alrededor de proyectos reales que el alumno lidera. En casa, con los materiales correctos, produce resultados notables en motivación, retención y desarrollo de habilidades transversales." },
    { heading: "Qué es el aprendizaje basado en proyectos y por qué funciona", text: "El ABP parte de una pregunta o problema real: ¿cómo podría construir un robot que esquive obstáculos? o ¿de qué minerales está hecha la arena de la playa? El niño investiga, experimenta y produce un resultado tangible. La diferencia con el aprendizaje tradicional: el niño tiene agencia real sobre el proceso, lo que multiplica la motivación y la retención." },
    { heading: "Proyecto 1: el robot que aprende", text: "Con el Science4you Alfabot, el niño monta el robot (construcción mecánica), lo programa para completar las misiones (programación visual) y luego diseña una misión propia (creación). El proyecto completo puede durar 2-4 semanas con sesiones de 30-45 minutos. Al final tiene un robot funcional que él mismo ha programado." },
    { heading: "Proyecto 2: el laboratorio de química", text: "Con el Thames & Kosmos Intro to Chemistry, el niño crea una libreta de laboratorio con hipótesis, proceso, resultado y conclusión para cada experimento, compara resultados entre experimentos y al final presenta sus descubrimientos a la familia. La libreta de laboratorio transforma el kit de ciencia en un proyecto real con documentación." },
    { heading: "Proyecto 3: el atlas de lo invisible", text: "Con el microscopio National Geographic, el niño crea un atlas de lo invisible fotografiando muestras. Una muestra por semana durante 10 semanas: sal, azúcar, hilo de lana, ala de mosca, pelo, hoja de planta, agua del grifo, agua de río, arena de playa y cristal de hielo. Al final tiene un documento fotográfico propio de 10 páginas de microscopía real." },
    { heading: "Tabla de proyectos", table: { headers: ["Proyecto", "Duración", "Resultado tangible", "Habilidades"], rows: [["El robot que aprende", "2-4 semanas", "Robot funcionando con misiones propias", "Mecánica + programación"], ["El laboratorio de química", "4-6 semanas", "Libreta de laboratorio documentada", "Método científico"], ["El atlas de lo invisible", "10 semanas", "Álbum fotográfico de microscopía", "Biología + documentación"]] } },
    { heading: "Conclusión", text: "El aprendizaje basado en proyectos convierte cualquier kit educativo en una experiencia de aprendizaje profundo. La clave es añadir la estructura del proyecto — pregunta, investigación, resultado, presentación — sobre el material que el niño ya tiene." },
    { faqs: [{ q: "¿Cuánto tiempo requiere el ABP en casa por semana?", a: "Entre 30 y 60 minutos semanales de trabajo activo en el proyecto, más el tiempo de reflexión y documentación informal. No es una carga adicional — reemplaza el tiempo de juego menos estructurado con juego más dirigido." }, { q: "¿Los niños con dificultades de concentración se benefician del ABP?", a: "Sí, especialmente. El proyecto da un marco claro y un resultado visible que ancla la atención. La sensación de progreso (el robot avanza, el atlas crece) es especialmente motivadora para niños que se frustran con el aprendizaje abstracto." }, { q: "¿Es necesario un adulto presente durante todo el proyecto?", a: "Para niños de 8-10 años, las sesiones de trabajo pueden ser autónomas. El adulto hace el arranque del proyecto, está disponible para dudas y hace el seguimiento semanal de progreso. No es necesaria supervisión constante." }, { q: "¿El ABP sustituye los deberes o el trabajo escolar?", a: "No. Es un complemento del aprendizaje formal, no un sustituto. La mayoría de los beneficios del ABP son en habilidades transversales (autonomía, perseverancia, presentación) que el currículo escolar estándar desarrolla menos." }] },
  ],

  "juguetes-educativos-navidad-2025": [
    { text: "Navidad concentra buena parte de las compras de juguetes del año, y también buena parte de los regalos que se olvidan antes de que acaben las vacaciones. Esta guía de Navidad 2026 propone un criterio sencillo para acertar con un juguete educativo: que se siga usando en marzo, no solo la mañana del 25 de diciembre." },
    { heading: "Nuestras 3 recomendaciones rápidas", text: "Tres juguetes que superan con nota el criterio de esta guía, uno por cada etapa:", picks: [{ asin: "B07XDRVG99", name: "Arcoíris de madera small foot XL", text: "12 arcos y 2 bolas que sirven de puzle, túnel o construcción. Desde 12 meses (0-2 años)." }, { asin: "B000CBSNKQ", name: "Magna-Tiles Clear Colors 32 piezas", text: "Construcción magnética en 2D y 3D para trabajar geometría y visión espacial. Para 3-5 años y más." }, { asin: "B0C5MRSLP3", name: "UNGLINGA 150 experimentos", text: "Un kit de ciencia con muchas actividades distintas en una sola caja, ideal para 9-12 años." }] },
    { heading: "El criterio de los 3 meses", text: "Antes de comprar, pregúntate: ¿seguirá usándose dentro de 3 meses? Los juguetes cerrados, los que se completan una vez y quedan de adorno, rara vez superan ese filtro. Los abiertos (cajas de LEGO Classic, construcción magnética, materiales Montessori) y los que tienen progresión (kits de experimentos, robótica, instrumentos de observación) suelen superarlo, porque cada sesión es distinta de la anterior." },
    { heading: "Juguetes abiertos o con progresión: ejemplos", table: { headers: ["Tipo", "Por qué dura", "Ejemplos de nuestro catálogo"], rows: [["Construcción libre", "No se acaba: cada día se construye algo distinto", "LEGO Classic 10698, Magna-Tiles, Geomag Classic"], ["Material manipulativo", "Acompaña varios cursos escolares", "Regletas Goula 10x10, arcoíris small foot XL"], ["Kits de experimentos", "Muchas actividades distintas en una sola caja", "UNGLINGA 150 experimentos, Thames & Kosmos Intro to Chemistry"], ["Instrumentos de observación", "Cualquier hoja, insecto o piedra es una muestra nueva", "Microscopio 300×-1200× LED, USCAMEL binocular"], ["Juegos cooperativos", "Se rejuegan en familia una y otra vez", "Ludilo Pillado, Ubongo Junior"]] } },
    { heading: "Qué juguete educativo elegir según la edad", list: ["0-2 años: el arcoíris de madera small foot XL o el juego de apilar y clasificar de Sweety Fox. Manipular y repetir es el aprendizaje de esta etapa.", "3-5 años: Magna-Tiles Clear Colors o las regletas Goula 10x10, que convierten los números en algo que se toca.", "6-8 años: el Mega Kit de Excavación de National Geographic, el Science4you Robotics Alfabot o el juego cooperativo Ludilo Pillado.", "9-12 años: el kit UNGLINGA de 150 experimentos, el Gran Libro de Experimentos de Usborne o un microscopio óptico como el USCAMEL binocular, pensado para 8-12 años.", "Más de 12 años: el set de microscopio Bresser Junior 40x-1024x con ocular-cámara USB o el telescopio refractor 80/500."], links: [{ href: "/blog/juguetes-regalo-navidad-ninos", text: "Guía completa de juguetes de Navidad 2026 por edades" }, { href: "/blog/juguetes-educativos-1-ano", text: "Para 1 y 2 años: guía de juguetes educativos de 12 a 24 meses" }], cta: { asin: "B001UJE4XY", label: "Ver el set de microscopio Bresser Junior en Amazon →" } },
    { heading: "LEGO Classic 10698: el regalo con menos riesgo de fallar", text: "Si hay que elegir un solo regalo para un niño de 4 a 10 años sin conocer bien sus gustos, una caja grande de LEGO Classic es difícil de superar. Sus 790 piezas en 33 colores, con ventanas, puertas, ruedas y ojos, permiten construcción libre indefinida y se suman a cualquier set LEGO que ya haya en casa.", cta: { asin: "B00PY3EYQO", label: "Ver la caja LEGO Classic 10698 →" } },
    { heading: "Science4you Robotics Alfabot: para el que quiere ver moverse lo que monta", text: "Para niños de 6 a 10 años que ya han pasado por la construcción libre y piden un reto técnico. Con 238 piezas se montan 3 robots diferentes que se mueven gracias a un motor, y el libro viene en 9 idiomas, español incluido. El montaje pide paciencia, lo que lo convierte en un buen plan para varias tardes de vacaciones. Ojo: las pilas AA no vienen en la caja.", cta: { asin: "B07B495BJG", label: "Ver Science4you Robotics Alfabot →" } },
    { heading: "Mega Kit de Excavación de National Geographic: el regalo sorpresa", text: "Es el regalo que mejor funciona con niños de 6 a 10 años cuyos intereses no conoces bien. Excavar el bloque y encontrar 15 gemas y minerales reales engancha casi siempre, y la guía de identificación y la bolsa de colección alargan el interés más allá de la excavación. Conviene proteger la mesa antes de empezar.", cta: { asin: "B0DTYJ3VKH", label: "Ver el Mega Kit de Excavación →" } },
    { heading: "Un microscopio para principiantes: ciencia que no se agota", text: "Un microscopio es el ejemplo perfecto de juguete con progresión: cada hoja, cada pelo o cada gota de agua de un charco es una muestra nueva. Este modelo de iniciación de 300× a 1200× trae tres objetivos, iluminación LED que no calienta, estructura metálica y 5 portaobjetos preparados para empezar el mismo día.", cta: { asin: "B0DFG88GYG", label: "Ver el microscopio 300×-1200× →" } },
    { heading: "Antes de comprar: fechas y presupuesto", list: ["Black Friday es el 27 de noviembre de 2026; Navidad, el 25 de diciembre, y Reyes, el 6 de enero de 2027. Si en casa hay regalos en las dos fechas, decide ya qué va en cada una.", "Pide con margen: en diciembre los plazos de entrega se alargan y dependen del vendedor y de la zona. Mira la fecha estimada en la ficha antes de confirmar.", "No publicamos precios porque cambian a diario. Más que gastar más, compensa elegir un juguete abierto o con progresión: un solo regalo bien elegido da más horas de juego que tres que se abandonan en enero."], links: [{ href: "/blog/black-friday-juguetes-educativos", text: "Black Friday 2026: qué juguetes educativos merece la pena comprar" }, { href: "/blog/juguetes-reyes-magos-2026", text: "Guía de juguetes para Reyes Magos 2027" }, { href: "/blog/regalos-navidad-ninos-inteligentes", text: "Regalos de Navidad para niños curiosos, por perfil" }] },
    { faqs: [{ q: "¿Cuántos regalos de Navidad son adecuados para un niño?", a: "No hay una cifra correcta, pero abrir muchos regalos a la vez produce dispersión: el niño pasa de uno a otro sin llegar a explorar ninguno. Pocos regalos bien elegidos, abiertos con calma, generan más juego real que una montaña de paquetes." }, { q: "¿Es mejor regalar juguetes educativos o los que el niño pide?", a: "Los que el niño pide tienen la ventaja de la motivación. La mejor estrategia es combinar: un regalo de su lista y un regalo educativo elegido por los adultos que conecte con algún interés que ya haya mostrado." }, { q: "¿Cuándo comprar los juguetes de Navidad para no quedarse sin ellos?", a: "Los kits STEM y las cajas de construcción más populares pueden agotarse en las semanas previas a Navidad. Comprar entre finales de noviembre y la primera quincena de diciembre da margen para que lleguen a tiempo y para cambiar de opción si algo no está disponible." }, { q: "¿Los juguetes educativos son buenos regalos de Reyes también?", a: "Sí, y con una ventaja: al llegar después de Navidad, el niño ya ha agotado la novedad de los otros regalos y puede dedicarles atención. Los kits que requieren varias sesiones (robótica, química) funcionan especialmente bien como regalo de Reyes." }] },
  ],

  "mejores-juguetes-4-anos": [
    { text: "A los 4 años el niño ya domina el lenguaje, tiene control motor fino suficiente para manipular piezas pequeñas y empieza a construir con intención, no solo a apilar. Es una edad bisagra: los juguetes de bebé se le quedan cortos y los kits de ciencia todavía le quedan grandes. Esta guía explica qué encaja exactamente en esa franja." },
    { heading: "Qué puede hacer un niño de 4 años (y qué todavía no)", text: "A los 4 años el niño puede seguir instrucciones de 2-3 pasos, clasificar por un criterio (color o tamaño, pero no ambos a la vez), construir con una idea previa en mente y mantener la concentración en una actividad entre 10 y 20 minutos. Todavía no puede razonar sobre lo hipotético, seguir reglas de juego con consecuencias diferidas ni trabajar con abstracciones numéricas. Los juguetes que exigen esas capacidades producen frustración, no aprendizaje." },
    { heading: "Torre Rosa Montessori: seriación y precisión", text: "A los 4 años el niño construye la Torre Rosa de forma independiente y sin modelo visual, que es exactamente el nivel de desafío correcto. Ya no es la actividad de apilar de los 2 años: a esta edad trabaja la seriación consciente, la corrección del error propio y la precisión motora al colocar cada cubo alineado. Es uno de los pocos materiales que sigue siendo desafiante a los 4 años habiéndolo usado desde los 2." },
    { heading: "Geomag: la edad de entrada a la construcción tridimensional", text: "Los 4 años son el momento en que la construcción magnética empieza a tener sentido. El niño puede formar triángulos y cuadrados, unirlos en figuras planas y dar el primer salto a estructuras tridimensionales simples como la pirámide. El feedback magnético inmediato es especialmente valioso a esta edad porque el niño corrige solo, sin necesitar que un adulto le diga qué está mal." },
    { heading: "Torre de aprendizaje: autonomía en la cocina", text: "A los 4 años la torre de aprendizaje deja de ser un accesorio de seguridad para convertirse en una herramienta de participación real: el niño puede lavar verduras, batir huevos, extender masa y poner la mesa. Una torre con sistema antivuelco como la Cosyland permite ese nivel de actividad con seguridad y sigue siendo útil hasta los 6 años gracias a la altura ajustable." },
    { heading: "Tabla comparativa", table: { headers: ["Juguete", "Qué desarrolla a los 4 años", "Autonomía", "Vida útil restante"], rows: [["Torre Rosa Montessori", "Seriación y precisión motora", "Total", "Hasta los 6 años"], ["Geomag 91 piezas", "Pensamiento espacial 3D", "Alta", "Hasta los 12 años"], ["Torre de aprendizaje", "Autonomía práctica en cocina", "Total con supervisión", "Hasta los 6 años"]] } },
    { heading: "Conclusión", text: "Los mejores juguetes para 4 años son los que el niño ya puede usar solo pero todavía no domina del todo. La Torre Rosa, el Geomag y la torre de aprendizaje cubren tres dimensiones distintas — sensorial, espacial y de vida práctica — y las tres siguen siendo útiles durante años." },
    { faqs: [{ q: "¿Un niño de 4 años puede jugar con piezas pequeñas?", a: "Sí, la mayoría de niños de 4 años ya no se llevan objetos a la boca y pueden usar juguetes marcados para mayores de 3 años. Si el niño todavía explora oralmente, o hay hermanos menores en casa, conviene esperar o supervisar." }, { q: "¿Cuántos juguetes debe tener disponibles un niño de 4 años?", a: "Entre 8 y 12 materiales accesibles a la vez, rotados cada 2 semanas. A esta edad el exceso de opciones reduce el tiempo de concentración por actividad: el niño salta de un juguete a otro sin profundizar en ninguno." }, { q: "¿Es tarde para empezar con materiales Montessori a los 4 años?", a: "No. El período sensitivo del orden se extiende hasta los 4-5 años, y los materiales sensoriales siguen siendo válidos hasta los 6. Un niño que empieza a los 4 años recorre las mismas etapas, simplemente más rápido." }, { q: "¿Qué juguetes evitar a los 4 años?", a: "Los que hacen el trabajo por el niño: juguetes electrónicos donde solo se pulsa un botón y ocurre algo, y los kits con un único resultado posible. A esta edad el juego debe tener margen de decisión y posibilidad de error." }] },
  ],

  "pensamiento-critico-ninos-juegos": [
    { text: "El pensamiento crítico no se enseña con una asignatura — se entrena con situaciones que obligan a evaluar información, contrastar hipótesis y cambiar de opinión ante una evidencia nueva. Los juegos de mesa y los experimentos científicos son dos de los entornos donde eso ocurre de forma natural." },
    { heading: "Qué es realmente el pensamiento crítico en un niño", text: "En un niño de 6 a 12 años el pensamiento crítico se manifiesta en cuatro conductas concretas: preguntar por qué antes de aceptar una afirmación, distinguir entre lo que sabe y lo que supone, cambiar de estrategia cuando la que usa no funciona, y aceptar que una evidencia contradiga lo que esperaba. Ninguna de esas cuatro se enseña explicándola — todas se entrenan practicándolas." },
    { heading: "Dixit: leer intenciones y tolerar la ambigüedad", text: "Dixit entrena una habilidad crítica poco obvia: entender que la misma información se interpreta de forma distinta según quién la reciba. Cuando el niño da una pista y nadie acierta, descubre en tiempo real que su interpretación no es universal. Ese descubrimiento — que existen otras formas válidas de leer lo mismo — es la base de la empatía cognitiva y del pensamiento crítico maduro." },
    { heading: "Catan Junior: decisiones bajo incertidumbre", text: "Catan Junior obliga a decidir con información incompleta: no sabes qué saldrá en el dado ni qué hará el rival. El niño aprende a evaluar probabilidades de forma intuitiva, a distinguir entre una mala decisión y un mal resultado (se puede decidir bien y perder), y a revisar su plan cuando el tablero cambia. Esa distinción entre proceso y resultado es una de las lecciones más transferibles del juego de estrategia." },
    { heading: "Thames & Kosmos Intro to Chemistry: el método científico como hábito", text: "Un kit de química bien usado es el entrenamiento más directo del pensamiento crítico: formular una hipótesis, diseñar la comprobación, observar sin sesgo y aceptar el resultado aunque contradiga la expectativa. La clave está en pedir siempre la predicción antes del experimento. Si el niño escribe qué cree que va a pasar y luego compara, el kit deja de ser espectáculo y se convierte en método." },
    { heading: "Tabla de habilidades por material", table: { headers: ["Material", "Habilidad crítica entrenada", "Edad", "Cómo potenciarla"], rows: [["Dixit", "Perspectiva y ambigüedad", "6+ años", "Comentar por qué cada uno votó lo que votó"], ["Catan Junior", "Decisión bajo incertidumbre", "6+ años", "Explicar la decisión en voz alta antes de ejecutarla"], ["Intro to Chemistry", "Hipótesis y evidencia", "8+ años", "Escribir la predicción antes de cada experimento"]] } },
    { heading: "Conclusión", text: "El pensamiento crítico se entrena con preguntas, no con respuestas. Cualquiera de estos tres materiales lo desarrolla si el adulto añade una capa mínima de reflexión: ¿por qué elegiste eso?, ¿qué esperabas que pasara?, ¿qué harías distinto? Sin esa capa son buenos juegos; con ella son entrenamiento cognitivo." },
    { faqs: [{ q: "¿A qué edad se puede empezar a trabajar el pensamiento crítico?", a: "Desde los 4-5 años en su forma más simple: preguntar al niño por qué cree algo y escuchar el razonamiento sin corregirlo inmediatamente. La forma más elaborada (contrastar hipótesis con evidencia) llega hacia los 8 años." }, { q: "¿Corregir al niño cuando se equivoca ayuda o perjudica?", a: "Corregir inmediatamente le priva del descubrimiento. Es más efectivo hacer una pregunta que le lleve a revisar por sí mismo: ¿qué pasó cuando lo intentaste así? Los materiales con control del error incorporado (Montessori, construcción) hacen esto de forma automática." }, { q: "¿Los juegos competitivos son buenos para el pensamiento crítico?", a: "Sí, siempre que se separe la calidad de la decisión del resultado. Un niño que aprende que puede jugar bien y perder, o jugar mal y ganar, ha entendido algo fundamental sobre el azar y el razonamiento que muchos adultos no tienen claro." }, { q: "¿Cómo saber si el niño está desarrollando pensamiento crítico?", a: "La señal más clara es que empieza a preguntar por qué ante afirmaciones de adultos, y que dice no lo sé en lugar de inventar una respuesta. Ambas conductas indican que distingue entre lo que sabe y lo que supone." }] },
  ],

  "juguetes-ninos-altas-capacidades": [
    { text: "Un niño con altas capacidades no necesita juguetes de más edad — necesita juguetes con más profundidad. La diferencia es importante: adelantar el nivel produce frustración motora o emocional; profundizar en el nivel adecuado produce el desafío cognitivo que estos niños buscan de forma natural." },
    { heading: "El error más común: adelantar en lugar de profundizar", text: "La reacción intuitiva ante un niño con altas capacidades es darle material de niños mayores. El problema es que las altas capacidades son cognitivas, no motoras ni emocionales: un niño de 7 años con capacidad intelectual de 10 sigue teniendo la coordinación motriz y la tolerancia a la frustración de un niño de 7. La estrategia correcta es elegir materiales abiertos del nivel de su edad que permitan profundidad ilimitada, no kits diseñados para tres años más." },
    { heading: "Science4you Alfabot: profundidad más allá de las misiones", text: "El Alfabot funciona bien con altas capacidades por una razón concreta: las 10 misiones incluidas son el suelo, no el techo. Un niño que las completa en dos tardes puede seguir diseñando comportamientos propios, combinando sensores de formas no previstas en el manual y estableciendo sus propios retos. El material no se agota cuando termina el contenido oficial." },
    { heading: "Thames & Kosmos Intro to Chemistry: la vía de la investigación propia", text: "Los 27 experimentos del kit son el punto de partida. Un niño con alta capacidad los completa rápido, y ahí empieza lo interesante: variar una condición del experimento y predecir el resultado, repetir con concentraciones distintas, o diseñar un experimento propio para responder una pregunta que le haya surgido. El manual, que explica el por qué de cada reacción, es lo que hace posible esa segunda fase." },
    { heading: "Microscopio 800x con smartphone: proyectos de largo recorrido", text: "El microscopio con adaptador de smartphone es especialmente adecuado para altas capacidades porque permite proyectos autodirigidos sin techo: catalogar muestras durante meses, comparar tejidos, documentar cambios en un cultivo a lo largo del tiempo. La documentación fotográfica convierte la observación puntual en investigación sostenida, que es exactamente el tipo de trabajo que estos niños disfrutan." },
    { heading: "Tabla comparativa", table: { headers: ["Material", "Contenido oficial", "Profundidad adicional", "Edad real recomendada"], rows: [["Science4you Alfabot", "10 misiones guiadas", "Comportamientos propios ilimitados", "8-12 años"], ["Intro to Chemistry", "27 experimentos", "Variación de condiciones y diseño propio", "8-13 años"], ["NG Microscopio 800x", "Observación de muestras", "Proyectos de catalogación de meses", "10+ años"]] } },
    { heading: "Conclusión", text: "Para un niño con altas capacidades el criterio de compra no es la edad indicada en la caja, sino si el material tiene techo. Los tres kits analizados comparten la misma virtud: el contenido incluido es un punto de partida, y lo que viene después lo decide el niño." },
    { faqs: [{ q: "¿Debo comprar juguetes de más edad para un niño con altas capacidades?", a: "Normalmente no. Las altas capacidades son cognitivas, pero la coordinación motriz y la madurez emocional van con la edad cronológica. Es mejor elegir materiales abiertos de su edad que permitan profundizar sin límite que kits pensados para niños tres años mayores." }, { q: "¿Cómo evitar que un niño con altas capacidades se aburra con un kit?", a: "Elige kits donde el contenido oficial sea el suelo y no el techo, y añade siempre una capa de proyecto propio: diseñar un experimento nuevo, programar un comportamiento no previsto, catalogar muestras durante semanas. El aburrimiento aparece cuando el material se agota, no cuando es fácil." }, { q: "¿Los niños con altas capacidades necesitan juguetes distintos a los demás?", a: "No distintos, sino usados de otra forma. Los mismos materiales de calidad funcionan; lo que cambia es la velocidad a la que agotan el contenido guiado y la necesidad de tener siempre una vía abierta para seguir profundizando por su cuenta." }, { q: "¿Los juegos de estrategia son adecuados para altas capacidades?", a: "Sí, y especialmente los que tienen componente de azar. Enseñan que la inteligencia no garantiza el resultado, una lección importante para niños acostumbrados a que las tareas cognitivas les salgan bien a la primera." }] },
  ],

  "mejor-tablet-ninos-educativa-2025": [
  {
    text: "Una tablet educativa bien elegida puede ser una herramienta de aprendizaje potente — o una fuente de distracción cara. La diferencia la marcan el control parental, la durabilidad y el ecosistema de contenido educativo, no solo la pantalla y el procesador.",
  },
  {
    heading: "Qué hace educativa a una tablet",
    list: [
      "Controles parentales nativos robustos: tiempo de pantalla por app, filtrado de contenido por edad y compras bloqueadas de serie.",
      "Contenido educativo licenciado: acceso a plataformas como Khan Academy, ABCmouse o Duolingo dentro del ecosistema cerrado de la tablet.",
      "Durabilidad ante caídas: funda de espuma o carcasa reforzada integrada, no añadida después.",
      "Cámara de calidad suficiente para videollamadas con profesores y exploración del entorno.",
      "Autonomía de batería para una jornada escolar completa: mínimo 8-10 horas de uso activo.",
    ],
  },
  {
    heading: "Por edades: qué tablet elegir",
    text: "De 3 a 5 años: la Amazon Fire HD 8 Kids Edition es la opción más completa de su gama — funda de espuma incluida, garantía de 2 años ante roturas y acceso a Amazon Kids+ con miles de libros, vídeos y juegos educativos. Para uso exclusivamente educativo con menos distracciones, el LeapFrog LeapPad ofrece un ecosistema más cerrado y dirigido, aunque con catálogo limitado.\n\nDe 6 a 9 años: la Amazon Fire HD 10 Kids Pro escala con pantalla más grande orientada al aprendizaje activo. La Samsung Galaxy Tab A9 Kids Edition añade más potencia y mayor catálogo de apps educativas en Google Play con supervisión parental.\n\nDe 10 a 13 años: el iPad (9ª gen) ofrece acceso al App Store completo con control parental a través de Tiempo de Pantalla — la mejor opción cuando las necesidades académicas se vuelven exigentes. El Lenovo Tab M10 Plus es la mejor relación calidad-precio con Google Kids Space integrado para uso escolar controlado.",
  },
  {
    heading: "Control parental: lo imprescindible",
    list: [
      "Tiempo de pantalla por apps: poder limitar un juego a 30 minutos mientras una app educativa permanece sin restricción.",
      "Filtrado de contenido por edad: las categorías deben aplicarse automáticamente sin necesitar configuración manual de cada app.",
      "Compras bloqueadas de serie: ninguna compra in-app ni suscripción sin PIN del adulto.",
      "Historial de uso visible para los padres: saber qué apps usó el niño, cuánto tiempo y qué contenido consumió.",
      "Geolocalización no es necesaria: estas son tablets de uso doméstico — no es un criterio relevante en la decisión.",
    ],
  },
  {
    heading: "¿iPad o tablet dedicada?",
    text: "El iPad dura 5-6 años con actualizaciones de iOS garantizadas, tiene el mejor soporte de apps educativas del mercado y se integra con servicios escolares como Google Classroom y Microsoft Teams. Cuesta más y es más frágil sin funda adicional. Las tablets Kids dedicadas como Amazon Fire o LeapFrog tienen más protección física incorporada, precio inferior y ecosistemas de contenido supervisado, pero el catálogo de apps se queda pequeño rápido y el soporte de software suele cortarse antes. La recomendación práctica: tablets Kids hasta los 8 años, iPad a partir de los 9.",
  },
  {
    heading: "Lo que debes evitar al elegir",
    list: [
      "Tablets genéricas de gama muy baja con Android sin marca: sin actualizaciones de seguridad, sin soporte y con rendimiento que frustra al niño en pocas semanas.",
      "Pantallas de baja resolución por debajo de 1280×800: generan fatiga visual en uso prolongado de lectura y vídeo.",
      "Tablets sin funda protectora para menores de 8 años: el primer impacto contra el suelo no es una cuestión de si sucede, sino de cuándo.",
      "Apps educativas con compras in-app sin aviso visible: revisa los permisos y la política de cada app antes de instalarla.",
    ],
  },
  {
    faqs: [
      {
        q: "¿Desde qué edad se puede dar una tablet a un niño?",
        a: "La OMS recomienda no exponer a pantallas antes de los 2 años. De 2 a 5 años, el máximo recomendado es 1 hora diaria con supervisión activa de un adulto. A partir de los 6 años se puede ampliar progresivamente, siempre con control de contenidos y tiempo de uso.",
      },
      {
        q: "¿Cuánto hay que invertir en una tablet educativa de calidad?",
        a: "Conviene evitar la gama más baja: por debajo de cierto nivel, el rendimiento suele ser tan frustrante que el niño pierde el interés — y no es problema del niño, sino del hardware. Para la mayoría de familias, el punto óptimo está en la gama media, con una marca que garantice actualizaciones y soporte.",
      },
      {
        q: "¿Necesita internet una tablet educativa?",
        a: "No para el contenido ya descargado: libros, juegos y vídeos de plataformas como Amazon Kids+ funcionan offline una vez descargados. Sí para actualizaciones de apps, streaming y contenido nuevo. Una conexión WiFi doméstica es suficiente — no necesita datos móviles.",
      },
    ],
  },
],
  "mejor-telescopio-ninos-principiantes-2025": [
  {
    text: "El telescopio es probablemente el juguete científico con mayor potencial de asombro. Un niño que ve Saturno y sus anillos por primera vez no lo olvida. Pero elegir mal — un telescopio de juguete con óptica deficiente — puede apagar ese interés para siempre.",
  },
  {
    heading: "Tipos de telescopio: cuál es mejor para niños",
    text: "Hay tres tipos principales, y no todos son igual de adecuados para principiantes. El telescopio refractor usa lentes: es el más fácil de usar, requiere prácticamente ningún mantenimiento y es ideal para observar la Luna y planetas — la mejor opción para iniciarse. El reflector newtoniano usa espejos: ofrece la mejor relación apertura/precio, pero necesita colimación (alineación de espejos) periódica, lo que lo hace más adecuado para niños mayores o con ayuda adulta. El catadióptrico (Schmidt-Cassegrain) es compacto y potente, pero su precio es elevado y su uso complejo — no recomendado para principiantes.",
  },
  {
    heading: "La apertura lo es todo",
    text: "El parámetro más importante en un telescopio es la apertura: el diámetro del objetivo. Los aumentos impresos en la caja (50x, 100x, 200x) son datos de marketing; la apertura es lo que determina cuánta luz capta y qué calidad de imagen ofrece realmente. Con 60-70mm de apertura se puede ver la Luna con detalle, Júpiter como disco con sus cuatro lunas galileanas y los anillos de Saturno. Con 80-90mm ya aparecen nebulosas brillantes y cúmulos estelares. Con 100mm o más se entra en observación más seria. La regla práctica: más aumentos con poca apertura produce imágenes borrosas y oscuras — siempre prioriza la apertura sobre el número de aumentos.",
  },
  {
    heading: "Montura: la parte más olvidada",
    text: "La montura es el sistema que mueve el telescopio, y los principiantes casi nunca la tienen en cuenta. La montura altazimutal se mueve en dos ejes — horizontal y vertical — de forma intuitiva, como una cámara en trípode. Es la correcta para niños: simple, estable y sin configuración previa. La montura ecuatorial compensa automáticamente la rotación de la Tierra, lo que facilita seguir los objetos, pero su configuración es compleja y solo tiene sentido para mayores de 12 años con ayuda adulta. Regla simple para niños: siempre montura altazimutal.",
  },
  {
    heading: "Los 5 mejores telescopios para niños",
    table: {
      headers: ["Modelo", "Tipo", "Apertura", "Mejor para"],
      rows: [
        ["Celestron PowerSeeker 70AZ", "Refractor", "70mm", "Primer telescopio, Luna y planetas"],
        ["Bresser Junior 70/700 AZ", "Refractor", "70mm", "Óptica sólida, incluye mapa estelar"],
        ["Orion StarBlast 4.5 Astro", "Reflector", "114mm", "Salto de calidad real, 10+ años"],
        ["Sky-Watcher Heritage 130P", "Dobsoniano", "130mm", "Mejor óptica por precio, 12+ años"],
        ["Celestron AstroMaster 90AZ", "Refractor", "90mm", "Más luminoso, ideal para planetas"],
      ],
    },
  },
  {
    heading: "Qué podrán ver con su telescopio",
    text: "Con 60-70mm de apertura: la Luna con cráteres y montañas con un nivel de detalle impresionante, Júpiter como disco con sus cuatro lunas galileanas visibles y los anillos de Saturno — este último es el momento más impactante para cualquier principiante. Con 80mm en adelante se añaden la nebulosa de Orión y cúmulos estelares como las Pléyades. Lo que no podrán ver: galaxias lejanas con detalle, nebulosas difusas como en las fotografías de la NASA — esas imágenes usan exposiciones de horas con telescopios de 200mm o más. El ojo humano siempre ve bastante menos que una cámara de larga exposición, pero lo que sí se ve sigue siendo extraordinario.",
  },
  {
    heading: "Errores al comprar el primer telescopio",
    list: [
      "Comprar por el número de aumentos en la caja: es un dato de marketing que no refleja la calidad óptica real del instrumento.",
      "Comprar un telescopio de juguete de plástico: la óptica deficiente produce imágenes tan malas que el niño pierde el interés en la primera noche de uso.",
      "No asegurarse de que el trípode es estable: a 100 aumentos, la más mínima vibración arruina la imagen — un trípode endeble inutiliza incluso un buen telescopio.",
      "Esperar ver como las fotos del Hubble: las fotografías astronómicas usan exposición de horas y procesado posterior — el ojo siempre verá mucho menos, aunque siga siendo absolutamente impresionante.",
    ],
  },
  {
    faqs: [
      {
        q: "¿Desde qué edad puede usar un telescopio un niño?",
        a: "Con ayuda adulta, desde los 8 años con un refractor sencillo y montura altazimutal. Solos, con un altazimutal simple como el Celestron PowerSeeker, a partir de los 10-11 años — necesitan paciencia para apuntar al objeto y ajustar el enfoque.",
      },
      {
        q: "¿Dónde es mejor usar el telescopio?",
        a: "Lejos de la ciudad, si es posible. La contaminación lumínica es el mayor enemigo de la observación: en una ciudad grande solo se ven los objetos más brillantes. A 30-40 km de zona urbana el cielo cambia radicalmente. La Luna y los planetas son la excepción: se ven bien desde cualquier lugar.",
      },
      {
        q: "¿Necesita mantenimiento un telescopio para niños?",
        a: "Los refractores prácticamente ninguno: el sistema de lentes es estanco y raramente necesita ajustes. Los reflectores necesitan colimación (realinear los espejos) aproximadamente una vez al año — un proceso de 10 minutos con un colimador que suele venir incluido.",
      },
      {
        q: "¿Qué complementos son útiles desde el primer día?",
        a: "Un ocular adicional de diferente focal para cambiar el aumento según el objeto observado, un filtro lunar que reduce el exceso de luz de la Luna llena para ver más detalle, y una aplicación de astronomía como SkySafari o Stellarium para identificar qué hay en el cielo cada noche.",
      },
    ],
  },
],
  "juguetes-ninos-necesidades-especiales-tdah-tea": [
  {
    text: "Los juguetes no son iguales para todos los niños. Para un niño con TDAH, TEA o dificultades de aprendizaje, el juguete correcto puede ser una herramienta terapéutica — y el incorrecto puede generar frustración, sobrecarga sensorial y rechazo. Esta guía está basada en criterios utilizados por terapeutas ocupacionales y logopedas.",
  },
  {
    heading: "TDAH: juguetes para la atención y la regulación",
    text: "Los niños con TDAH se benefician de juguetes con ciclos cortos de recompensa, actividad física integrada y elementos manipulativos que canalizan la necesidad de movimiento. Los tipos que mejor funcionan son la construcción por bloques — LEGO, Magna-Tiles — con secuencias claras y resultado visual inmediato; los juegos de movimiento con reglas simples como trampolín o pistas de obstáculos; los fidgets y juguetes sensoriales como spinners, cubos antiestrés o slime, que activan el canal propioceptivo y ayudan a la autorregulación; y los juegos de memoria y cartas con sesiones cortas, reglas simples y alta rotación para mantener el interés.",
    list: [
      "Lo que NO funciona con TDAH: juegos de larga duración sin pausa estructurada.",
      "Evitar: juguetes con instrucciones complejas en papel que requieren leer antes de actuar.",
      "Evitar: pantallas sin límite de tiempo — la dopamina de la pantalla compite con el juego físico y pierde.",
    ],
  },
  {
    heading: "TEA: juguetes para la estimulación sensorial y social",
    text: "Los niños en el espectro autista tienen perfiles sensoriales muy variables: algunos son hipersensibles (evitan estímulos intensos) y otros hiposensibles (buscan estímulos fuertes). Antes de elegir un juguete, conviene conocer el perfil sensorial del niño. Para estimulación sensorial funcionan las mantas con peso (grounding sensorial), los kits de arena cinética, los juguetes de texturas variadas y las luces LED con control de intensidad ajustable. Para desarrollo social son útiles los juegos de causa-efecto simples que enseñan relaciones predecibles, los libros de emociones con fotografías reales de caras y los muñecos con expresiones marcadas para practicar el reconocimiento emocional.",
    list: [
      "Evitar para TEA: juguetes con sonidos inesperados o muy agudos sin posibilidad de bajar el volumen.",
      "Evitar: estímulos visuales caóticos o que cambien de forma impredecible.",
      "Evitar: juegos con reglas sociales implícitas no explicadas — las instrucciones deben ser explícitas y visuales.",
    ],
  },
  {
    heading: "Dificultades de aprendizaje: dislexia y discalculia",
    text: "La dislexia no es un problema de visión ni de inteligencia — es una dificultad en el procesamiento fonológico que hace que leer requiera mucho más esfuerzo que al resto de niños. Los juguetes y recursos más útiles evitan el texto convencional: audiolibros, juegos de rimas y fonemas, puzles con letras texturizadas que trabajan la asociación fonema-grafema de forma táctil. La discalculia es la dificultad paralela con los números: los bloques de unidades físicas (regletas Cuisenaire, bloques Dienes), las regletas numéricas y los juegos de medida y peso manipulativos permiten trabajar los conceptos matemáticos sin depender de la abstracción simbólica. Para ambas condiciones, cualquier juego que elimine la presión del tiempo y la competición, que permita intentos múltiples sin penalización y que muestre el progreso de forma visible, tiene más valor terapéutico que cualquier app correctora.",
  },
  {
    heading: "Criterios para elegir: checklist para padres",
    list: [
      "Nivel de estimulación sensorial ajustable: volumen, luz e intensidad controlables por el niño o el adulto.",
      "Ciclo de actividad corto (5-15 minutos) o claramente pausable sin frustración.",
      "Instrucciones visuales o por imágenes disponibles — no solo texto.",
      "Resultado tangible y claro que el niño puede ver o tocar al finalizar la actividad.",
      "Sin competición implícita si genera frustración: mejor cooperativo o de juego libre.",
      "Posibilidad de jugar solo o acompañado según el momento y el estado del niño.",
    ],
  },
  {
    heading: "Marcas y productos reconocidos por terapeutas ocupacionales",
    list: [
      "Hape: madera, estimulación sensorial y motricidad fina. Especialmente recomendada para niños con TEA e hipersensibilidad táctil por sus acabados suaves y colores poco saturados.",
      "Melissa & Doug: desarrollo motor fino, puzles y actividades de coordinación mano-ojo con materiales de alta calidad y piezas grandes.",
      "ThinkFun: resolución de problemas a ritmo propio, sin presión de tiempo. Sus puzles lógicos son especialmente útiles para niños con TDAH que se frustran con el juego competitivo.",
      "Lakeshore Learning: material educativo terapéutico ampliamente utilizado en centros de atención temprana y aulas de educación especial.",
      "Fat Brain Toys: juego sensorial y cognitivo con materiales inusuales que estimulan la curiosidad y la exploración.",
      "LEGO: la gama Duplo para pequeños (piezas grandes, construcción libre sin instrucciones) y la Classic para construcción abierta sin modelo fijo — ambas recomendadas para TDAH por el ciclo corto de recompensa visual.",
    ],
  },
  {
    faqs: [
      {
        q: "¿Necesito un diagnóstico para usar estos juguetes?",
        a: "No. Muchos de estos juguetes benefician a cualquier niño, con o sin diagnóstico. Los juguetes sensoriales, los de construcción libre y los de causa-efecto son herramientas de desarrollo universal. El diagnóstico ayuda a afinar la elección, pero no es necesario para empezar.",
      },
      {
        q: "¿El precio indica calidad terapéutica?",
        a: "No directamente. Un sencillo bote de arena cinética puede ser más útil para un niño con TEA que un juguete electrónico mucho más caro. La calidad terapéutica la determina el ajuste al perfil sensorial del niño, no el precio del juguete. Marcas económicas como Lidl Playtive o Action tienen opciones sensoriales que funcionan muy bien.",
      },
      {
        q: "¿Puedo pedir una recomendación personalizada?",
        a: "Sí, y es lo más recomendable. El terapeuta ocupacional o el logopeda del niño son la mejor fuente de recomendación individualizada: conocen el perfil sensorial, los objetivos terapéuticos del momento y qué tipo de estimulación conviene potenciar o evitar. Esta guía ofrece criterios generales; ellos pueden concretar.",
      },
    ],
  },
],
  "juegos-aprender-matematicas-ninos-por-edad": [
  {
    text: "Las matemáticas que un niño necesita al empezar Primaria no son fórmulas: son contar con soltura, saber qué número es mayor, descomponer cantidades y orientarse en el espacio. Todo eso se puede practicar jugando en casa, sin fichas de ejercicios y sin gastar mucho. En esta guía explicamos qué tipo de juego trabaja cada habilidad, qué dice la investigación sobre los que mejor funcionan y qué elegir según la edad, de 3 a 10 años. Al final tienes una tabla resumen y respuestas a las dudas más habituales de las familias.",
  },
  {
    heading: "Qué habilidades matemáticas se pueden trabajar jugando",
    text: "El currículo de Educación Primaria en España (Real Decreto 157/2022) organiza las matemáticas en seis «sentidos»: numérico, de la medida, espacial, algebraico, estocástico y socioafectivo. Es un mapa muy útil para elegir juegos, porque cada familia de juguetes encaja con uno o dos de ellos:",
    list: [
      "Sentido numérico: contar, comparar cantidades, descomponer números y calcular. Lo trabajan los tableros con casillas numeradas, las regletas y los juegos de fichas o cartas con números.",
      "Sentido de la medida: comparar pesos, volúmenes y longitudes. Lo trabajan las balanzas, los recipientes graduados y las regletas usadas como regla.",
      "Sentido espacial: reconocer formas, girarlas y reproducir modelos. Lo trabajan los juegos de construcción y los puzles de formas.",
      "Sentido algebraico: detectar patrones y regularidades, como las series de colores o de números.",
      "Sentido estocástico: intuir el azar y la probabilidad, algo que aparece de forma natural cada vez que se tira un dado.",
      "Sentido socioafectivo: perder el miedo a equivocarse y tolerar la frustración. El juego es probablemente el mejor contexto para entrenarlo.",
    ],
  },
  {
    heading: "Qué dice la investigación: tres ideas útiles para elegir",
    text: "No todos los juguetes etiquetados como «educativos» tienen el mismo respaldo, pero hay tres ideas con base sólida que ayudan a decidir:",
    list: [
      "Los tableros con casillas numeradas en línea funcionan. En un estudio de Siegler y Ramani publicado en Developmental Science (2008) con niños de preescolar de familias con pocos recursos, jugar a un juego de tablero sencillo con casillas numeradas durante cuatro sesiones de 15 minutos eliminó la diferencia en estimación numérica con sus compañeros; el mismo juego con colores en lugar de números no tuvo ese efecto. Con alrededor de una hora de juego mejoraron además el conteo, la comparación de cantidades y el reconocimiento de cifras, y las mejoras se mantenían nueve semanas después.",
      "La construcción entrena el pensamiento espacial, y este se relaciona con las matemáticas. Verdine y colaboradores (Child Development, 2014) observaron que la habilidad de niños de 3 años para copiar modelos hechos con bloques de construcción se relacionaba con sus habilidades matemáticas tempranas.",
      "Manipular antes de abstraer. Los materiales que se pueden tocar, como regletas, cubos encajables o balanzas, permiten ver una suma o una fracción antes de escribirla. Es la lógica de los materiales manipulativos que se usan en muchas aulas de Infantil y del primer ciclo de Primaria.",
    ],
  },
  {
    text: "Un matiz importante: estos estudios muestran que ciertos tipos de juego ayudan, no que un juguete concreto enseñe matemáticas por sí solo. Lo que marca la diferencia es jugar con frecuencia y que un adulto acompañe: contar en voz alta, hacer preguntas y dejar que el niño se equivoque.",
  },
  {
    heading: "De 3 a 5 años: contar, comparar y clasificar",
    text: "En Educación Infantil el objetivo es que los números dejen de ser palabras sueltas y pasen a representar cantidades. Funcionan los juegos cortos, con piezas manejables y un resultado que se ve:",
    list: [
      "Juegos de recorrido numerado, con la Oca como ejemplo clásico en España: cada tirada obliga a contar casillas y a ver que el 12 está más lejos que el 8. Con los más pequeños se puede usar un solo dado y nombrar cada casilla al avanzar.",
      "Regletas de colores: cada longitud representa un número del 1 al 10, así que comparar dos regletas es comparar dos cantidades. A esta edad basta con ordenarlas en escalera y buscar qué dos regletas juntas miden lo mismo que otra.",
      "Balanzas sencillas: decidir qué pesa más con objetos de casa introduce la medida antes de los números.",
      "Clasificadores de formas y colores: base del sentido espacial y de la idea de conjunto.",
    ],
  },
  {
    heading: "Recomendado de 4 a 6 años: tablero de Parchís y Oca de Fournier",
    text: "Es la forma más asequible de llevar a casa lo que describe la investigación: un recorrido numerado y lineal (la Oca tradicional tiene 63 casillas) en el que hay que contar en cada turno. El mismo producto incluye el Parchís, que añade la decisión de qué ficha mover. Trae 20 fichas, 4 cubiletes y 4 dados para cuatro jugadores, y el fabricante lo recomienda desde los 4 años.",
    pros: ["Recorrido numerado: conteo y comparación de cantidades en cada turno", "Dos juegos clásicos en un solo tablero", "Incluye fichas, cubiletes y dados", "Abuelos, padres e hijos juegan con las mismas reglas"],
    cons: ["Tablero de 33 × 33 cm, mejor para mesa que para suelo", "La Oca es de azar: el aprendizaje depende de contar en voz alta"],
    cta: { asin: "B000M8GZTA", label: "Ver el tablero de Parchís y Oca →" },
  },
  {
    heading: "Recomendado de 3 a 7 años: Regletas 10x10 de Goula",
    text: "Goula, marca del grupo Diset, vende una caja de madera con 300 regletas de colores y una guía pedagógica para el adulto. Con tantas piezas se pueden formar todas las descomposiciones de los números hasta el 10 (7 es 5 + 2, pero también 4 + 3), construir el 100 con diez regletas de 10 o representar una multiplicación como un rectángulo. Es un material que acompaña desde Infantil hasta el primer ciclo de Primaria.",
    pros: ["300 regletas: suficientes para descomponer números y multiplicar", "Caja de madera para guardarlas ordenadas", "Guía pedagógica incluida", "Se aprovecha durante varios cursos"],
    cons: ["Piezas pequeñas: vigilar si hay hermanos menores de 3 años", "Sin retos propuestos por un adulto puede quedarse en simple construcción"],
    cta: { asin: "B0042VNNS4", label: "Ver las regletas Goula 10x10 →" },
  },
  {
    heading: "De 5 a 7 años: descomponer números y medir",
    text: "Con la entrada en Primaria llegan la suma y la resta, las decenas y las primeras medidas. Los mejores juegos a esta edad permiten ver la operación antes de escribirla:",
    list: [
      "Cubos encajables: diez cubos unidos forman una decena; partir la barra y repartirla es restar o dividir.",
      "Balanza con recipientes: llenarlos de agua, arena o arroz y compararlos introduce el volumen y el peso.",
      "Juegos de dados con suma: tirar dos dados y avanzar lo que suman es cálculo mental disfrazado de juego.",
      "Puzles de formas como Ubongo Junior (4-7 años): encajar piezas para completar una figura refuerza el sentido espacial.",
    ],
  },
  {
    heading: "Recomendado de 6 a 8 años: Cubos MathLink de Learning Resources",
    text: "Los cubos MathLink encajan por todas sus caras, así que sirven tanto para contar y agrupar en decenas como para construir figuras. Este set incluye 15 tarjetas de actividades de doble cara y una guía multilingüe con retos que van del valor posicional a la multiplicación, la división, las fracciones y la medida. El fabricante lo recomienda desde los 6 años y es un buen paso siguiente a las regletas.",
    pros: ["Cubos encajables por todas las caras", "15 tarjetas de actividades de doble cara", "Cubre valor posicional, operaciones, fracciones y medida", "Guía multilingüe para el adulto"],
    cons: ["Al principio necesita acompañamiento para seguir las tarjetas", "Para 3-5 años encajan mejor las regletas o la balanza"],
    cta: { asin: "B07M7XDYG7", label: "Ver los cubos MathLink →" },
  },
  {
    heading: "Para medir desde los 3 años: Balanza de cubos de Learning Resources",
    text: "Una balanza de platillos con dos cubos transparentes de 400 ml con indicadores de nivel, tapas y un cajón en la base para guardarlos. Permite comparar pesos de objetos sólidos y volúmenes de líquidos, que es el núcleo del sentido de la medida. En Infantil sirve para el «pesa más, pesa menos» y en Primaria para empezar con mililitros y equivalencias.",
    pros: ["Dos cubos de 400 ml con indicadores de nivel", "Peso y volumen con sólidos y líquidos", "Cajón de almacenaje en la base", "Útil desde Infantil hasta los primeros cursos de Primaria"],
    cons: ["Con líquidos, mejor en la cocina o al aire libre", "Es una balanza de comparación: no da el peso en gramos"],
    cta: { asin: "B000296LRK", label: "Ver la balanza de cubos →" },
  },
  {
    heading: "De 7 a 10 años: cálculo con estrategia",
    text: "A partir del segundo ciclo de Primaria el reto ya no es contar, sino calcular con agilidad y tomar decisiones. Los juegos de mesa con números y elecciones reales son especialmente útiles porque obligan a hacer muchos cálculos seguidos sin que parezca un ejercicio:",
    list: [
      "Juegos de series y combinaciones numéricas, como Rummikub: trabajan el orden, los patrones y la suma mental.",
      "Juegos de estrategia con recursos, como Catan Junior: contar, intercambiar y planificar varios turnos por delante.",
      "Juegos de cartas con operaciones: muchos juegos clásicos de baraja se pueden adaptar para que gane quien sume o reste antes.",
    ],
  },
  {
    heading: "Recomendado desde 7 años: Rummikub Original, edición para 6 jugadores",
    text: "Rummikub se juega con fichas numeradas del 1 al 13 en cuatro colores. Hay que formar escaleras del mismo color o grupos del mismo número y se pueden reorganizar las combinaciones que ya están en la mesa, lo que obliga a ordenar, buscar patrones y sumar mentalmente en cada turno. Esta edición de Goliath añade fichas, comodines y soportes para jugar hasta 6 personas. El fabricante lo indica desde los 6 años; con niños de 6-7 años conviene empezar sin reorganizar la mesa.",
    pros: ["Orden numérico, series y cálculo mental sin parecer un ejercicio", "Hasta 6 jugadores", "Reglas que se pueden simplificar para los más pequeños", "Engancha también a los adultos"],
    cons: ["A los 6 años suele necesitar ayuda", "Si jugáis 4 o menos, la edición estándar ocupa menos"],
    cta: { asin: "B07TLD2M71", label: "Ver Rummikub Original →" },
  },
  {
    heading: "Tabla resumen: qué juego elegir según la edad y la habilidad",
    table: {
      headers: ["Juego", "Edad orientativa", "Habilidad principal", "Sentido matemático"],
      rows: [
        ["Parchís y Oca (Fournier)", "4+", "Contar y comparar cantidades", "Numérico y estocástico"],
        ["Regletas 10x10 (Goula)", "3+", "Descomponer números", "Numérico y algebraico"],
        ["Balanza de cubos (Learning Resources)", "3+", "Comparar pesos y volúmenes", "Medida"],
        ["Ubongo Junior", "4-7", "Encajar formas", "Espacial"],
        ["Cubos MathLink (Learning Resources)", "6+", "Decenas, operaciones y fracciones", "Numérico y medida"],
        ["Rummikub Original", "6+ (mejor desde 7)", "Series y cálculo mental", "Numérico y algebraico"],
      ],
    },
  },
  {
    heading: "Cómo sacarles partido en casa",
    list: [
      "Contad en voz alta casilla a casilla: nombrar el número de cada casilla es lo que convierte un tablero en práctica numérica.",
      "Pregunta en lugar de corregir: «¿cuántas casillas te faltan para llegar a la oca?» enseña más que decir la respuesta.",
      "Sesiones cortas y frecuentes: mejor 10-15 minutos varios días a la semana que una tarde entera de domingo.",
      "Deja que pierda y que gane: el sentido socioafectivo se entrena viviendo las dos cosas.",
      "Sube la dificultad poco a poco: dos dados en lugar de uno, regletas hasta el 20, Rummikub sin comodines al principio.",
    ],
  },
  {
    faqs: [
      {
        q: "¿A qué edad se puede empezar a jugar con las matemáticas?",
        a: "Desde los 3 años, con juegos de contar, clasificar y comparar. No se trata de adelantar contenidos, sino de que los números se asocien a cantidades reales. Las regletas, las balanzas y los tableros con casillas numeradas son adecuados para esa edad con un adulto al lado.",
      },
      {
        q: "¿Son mejores las apps de matemáticas que los juegos físicos?",
        a: "No necesariamente. Las apps pueden servir para practicar cálculo, pero los materiales manipulativos y los juegos de mesa aportan algo que la pantalla no da: tocar las cantidades y jugar con otras personas, que también entrena la tolerancia a la frustración. Lo razonable es combinarlos y limitar el tiempo de pantalla.",
      },
      {
        q: "¿Qué juego de matemáticas regalar a un niño de 6 años?",
        a: "Depende de su punto de partida. Si aún le cuesta descomponer números, las regletas; si ya suma con soltura, los cubos MathLink con tarjetas de actividades; si buscas un juego para toda la familia, un tablero de Oca o Rummikub con las reglas simplificadas.",
      },
      {
        q: "Si mi hijo tiene dificultades con las matemáticas, ¿le ayudarán estos juegos?",
        a: "Pueden reforzar la base de forma motivadora, pero no sustituyen la valoración de su tutor o de un especialista si las dificultades persisten. Si sospechas de discalculia, coméntalo con el centro educativo. En nuestra guía de juguetes para niños con necesidades especiales hablamos de materiales manipulativos útiles en estos casos.",
      },
    ],
  },
],

  "black-friday-juguetes-educativos": [
    { text: "Black Friday cae este año el viernes 27 de noviembre de 2026, a un mes de Navidad y a seis semanas de Reyes. Para muchas familias es el momento de adelantar las compras de juguetes, pero también es cuando más fácil resulta comprar algo por impulso. En esta guía no publicamos descuentos ni precios, porque cambian constantemente durante esos días: te ayudamos a decidir qué juguetes educativos merece la pena tener en la lista y cómo elegirlos por edad, para que cuando veas una oferta sepas si te interesa." },
    { heading: "Nuestras 3 recomendaciones rápidas", text: "Si ya sabes que quieres adelantar el regalo principal, estos tres juguetes educativos no pasan de moda de un año a otro:", picks: [{ asin: "B000CBSNKQ", name: "Magna-Tiles Clear Colors 32 piezas", text: "Construcción magnética que se amplía con otros sets de la marca. Desde 3 años." }, { asin: "B0CT3D2W6L", name: "Bresser Junior Telescopio 70/400", text: "70 mm de apertura, 3 oculares, trípode, mochila y soporte para el móvil. Desde 8 años." }, { asin: "B0H2LDYFQL", name: "Torre de aprendizaje COSYLAND", text: "Torre Montessori de bambú con sistema antivuelco para ganar autonomía en cocina y baño, siempre con un adulto cerca." }] },
    { heading: "Las fechas: del 20 de noviembre al 1 de diciembre", list: ["Semana previa (desde el 20 de noviembre): muchas tiendas adelantan sus campañas. Es el momento de tener la lista hecha.", "Black Friday: viernes 27 de noviembre de 2026.", "Cyber Monday: lunes 30 de noviembre de 2026.", "Después quedan unas cuatro semanas hasta Navidad (25 de diciembre) y unas seis hasta Reyes (6 de enero de 2027): un margen cómodo para recibir los pedidos, aunque los plazos dependen de cada vendedor."] },
    { heading: "Qué merece la pena comprar en Black Friday", text: "Tiene sentido aprovechar estas fechas para los regalos que ya tenías pensados y que suelen ser el regalo principal: juguetes que no pasan de moda de un año a otro y que se usan durante mucho tiempo.", list: ["Cajas grandes de construcción: LEGO Classic 10698 o 10696, o sets como la Casa en el Árbol 31150 de LEGO Creator. No caducan y se combinan con lo que ya hay en casa.", "Construcción magnética: Magna-Tiles o Geomag. Son sistemas que se amplían con los años, así que comprar la base ahora tiene recorrido.", "Instrumentos de observación: telescopios como el Bresser Junior 70/400 o microscopios como el set Bresser Junior 40x-1024x. Son compras meditadas que conviene hacer con calma, no el 23 de diciembre.", "Torres de aprendizaje: la COSYLAND de bambú o la Labebe plegable 3 en 1 son compras para años que suelen decidirse con tiempo.", "Juguetes con tecnología: Osmo Genius Starter Kit, solo si en casa ya hay un iPad compatible."], links: [{ href: "/tienda/construccion-lego", text: "Ver construcción y LEGO" }, { href: "/tienda/telescopios-microscopios", text: "Ver telescopios y microscopios" }, { href: "/tienda/juguetes-montessori", text: "Ver juguetes Montessori y torres de aprendizaje" }] },
    { heading: "Qué no conviene comprar solo porque esté rebajado", list: ["Juguetes para una edad que el niño todavía no tiene «para que le duren»: un kit pensado para 10 años regalado a los 6 suele frustrar y acabar en el armario.", "Novedades que se terminan en una tarde: si no va a seguir usándose dentro de 3 meses, no es buena compra aunque esté rebajado.", "Duplicados: antes de comprar otro set de construcción, revisa qué hay ya en casa. Suele compensar más ampliar lo que usa que empezar algo nuevo.", "Lotes con muchas piezas genéricas: más piezas no significa más juego si la calidad o la compatibilidad no acompañan."], links: [{ href: "/blog/como-elegir-juguete-educativo", text: "Guía: cómo elegir un juguete educativo de verdad" }, { href: "/blog/juguetes-educativos-navidad-2025", text: "El criterio de los 3 meses explicado" }] },
    { heading: "La lista por edades, preparada antes del viernes", text: "Antes de Black Friday, apunta para cada niño una opción principal y una alternativa. Si la principal no está disponible o no te convence, ya tienes plan B sin buscar con prisas.", table: { headers: ["Edad", "Opción principal", "Alternativa", "Por qué"], rows: [["0-2 años", "Arcoíris small foot XL", "Pesca de tela hahaland", "Juguetes abiertos y seguros para manipular"], ["Desde 18 meses", "Torre de aprendizaje COSYLAND", "Torre Labebe plegable 3 en 1", "Autonomía en cocina y baño, siempre con un adulto cerca"], ["3-5 años", "Magna-Tiles Clear Colors", "Geomag Classic 91 piezas", "Geometría y visión espacial en juego libre"], ["6-8 años", "LEGO Classic 10698", "LEGO City Comisaría 60316 (desde 7 años)", "Construcción libre o juego de rol con instrucciones"], ["9-12 años", "Bresser Junior Telescopio 70/400", "LEGO Creator 3 en 1 31150", "Proyectos largos y ciencia real"], ["Más de 12 años", "Set de microscopio Bresser Junior 40x-1024x", "Dobble, para jugar en familia", "Ciencia seria o un juego para todos"]] } },
    { heading: "Opciones principales de la tabla, en Amazon", text: "Para las edades que no aparecen en las recomendaciones rápidas de arriba, aquí tienes la opción principal de cada una:", picks: [{ asin: "B07XDRVG99", name: "Arcoíris de madera small foot XL (0-2 años)", text: "12 arcos y 2 bolas para apilar, encajar y jugar libremente. Desde 12 meses." }, { asin: "B001UJE4XY", name: "Set de microscopio Bresser Junior 40x-1024x (más de 12 años)", text: "Tres objetivos, iluminación LED y ocular-cámara USB para ver las muestras en el ordenador." }] },
    { heading: "Antes de pulsar «comprar»: seis comprobaciones", list: ["Edad recomendada por el fabricante: está en la ficha del producto y es el mejor primer filtro.", "Quién vende y quién envía: la ficha indica si el producto lo vende Amazon o un vendedor externo, y eso influye en plazos y devoluciones.", "Fecha estimada de entrega: compruébala en la ficha, sobre todo si el regalo es para Navidad.", "Política de devoluciones vigente: en campaña navideña algunos vendedores amplían los plazos, pero las condiciones cambian cada año; léelas antes de comprar.", "Pilas, app o dispositivos necesarios: el robot Alfabot necesita pilas AA, el ratón Colby 3 pilas AAA y Osmo Genius un iPad. Mejor saberlo antes de abrir el regalo.", "Referencia exacta: en LEGO y en juegos de mesa hay ediciones parecidas; comprueba el número de set o la edición antes de añadirlo al carrito."] },
    { heading: "Si solo vas a comprar una cosa", text: "Si buscas un único regalo con poco riesgo para un niño de 4 a 10 años, una caja grande de LEGO Classic es la compra más segura: 790 piezas en 33 colores para construcción libre, compatibles con cualquier LEGO que ya tenga.", cta: { asin: "B00PY3EYQO", label: "Ver la caja LEGO Classic 10698 →" } },
    { heading: "Más guías para preparar las fiestas", links: [{ href: "/blog/juguetes-regalo-navidad-ninos", text: "Los mejores juguetes para regalar en Navidad 2026, por edades" }, { href: "/blog/regalos-navidad-ninos-inteligentes", text: "Regalos de Navidad para niños curiosos, por perfil" }, { href: "/blog/juguetes-reyes-magos-2026", text: "Juguetes para Reyes Magos 2027" }, { href: "/tienda", text: "Catálogo completo por categorías" }] },
    { faqs: [{ q: "¿Cuándo es Black Friday en 2026?", a: "El viernes 27 de noviembre de 2026. El Cyber Monday es el lunes 30 de noviembre, y muchas tiendas empiezan sus campañas la semana anterior." }, { q: "¿Merece la pena comprar los regalos de Navidad y Reyes en Black Friday?", a: "Sí, si ya tienes clara la lista. Comprar a finales de noviembre te da margen para recibir los pedidos y para cambiar de opción si algo no está disponible. Lo que no compensa es comprar juguetes que no tenías previstos solo porque estén rebajados." }, { q: "¿Publicáis los descuentos de Black Friday?", a: "No. Los precios y las ofertas cambian varias veces durante la campaña, así que no los publicamos. El precio vigente es el que aparece en Amazon al hacer clic en cada producto." }, { q: "¿Qué juguetes educativos conviene comprar con antelación?", a: "Los que son regalo principal y no pasan de moda: cajas grandes de construcción, sets magnéticos, telescopios, microscopios y torres de aprendizaje. Los juegos de mesa y los libros se pueden dejar para más adelante." }, { q: "¿Cómo sé si un juguete rebajado es adecuado para la edad del niño?", a: "Revisa la edad recomendada por el fabricante en la ficha y piensa en lo que el niño hace hoy, no en lo que hará dentro de dos años. En nuestras guías por edad indicamos la franja de cada juguete." }] },
  ],

  "juguetes-educativos-1-ano": [
    { text: "Entre los 12 y los 24 meses un niño pasa de caminar agarrado a los muebles a correr, de decir «mamá» a juntar dos palabras y de meter un bloque en una taza a construir sus primeras torres. El juguete que encaja con lo que está aprendiendo se usa a diario durante meses; el que se adelanta acaba en el cajón. Esta guía relaciona cada hito de esta edad con el tipo de juguete que lo acompaña, propone juguetes de marcas reconocidas con la edad del fabricante comprobada y repasa seguridad, rotación y errores frecuentes. Sirve para un primer cumpleaños y como lista de regalos de Navidad o Reyes." },
    { heading: "Nuestras recomendaciones rápidas", text: "Un puzle, un juguete musical y una caja de bloques, con la edad del fabricante dentro de los 12 a 24 meses:", picks: [{ asin: "B000FS70QE", name: "Puzle con clavijas Amigos de la Granja (Melissa & Doug)", text: "8 piezas gruesas de madera con pomo para agarrarlas. De 12 meses a 2 años, según el fabricante." }, { asin: "B00712O2D6", name: "Picafuerte con xilófono de Hape", text: "Martillo, bolas que suenan al caer y un xilófono que se saca para tocarlo. Desde 12 meses." }, { asin: "B0FPXGPH6P", name: "LEGO DUPLO Caja Creativa a Todo Color 10479", text: "80 ladrillos DUPLO para las primeras construcciones. Desde 18 meses." }] },
    { heading: "Qué hitos de desarrollo hay entre los 12 y los 24 meses", text: "Los Centros para el Control y la Prevención de Enfermedades de Estados Unidos (CDC) publican en español listas de indicadores del desarrollo: cosas que la mayoría de los niños hacen a una edad determinada. Resumidas, estas son las que más ayudan a elegir juguetes:", list: ["Hacia los 12 meses: mete objetos en un recipiente (un bloque dentro de una taza), busca un juguete que ha visto esconder, coge cosas pequeñas entre el índice y el pulgar y camina apoyándose en los muebles.", "Hacia los 15 meses: da unos pasos solo, coloca al menos dos bloques uno sobre otro, intenta usar los objetos como se usan de verdad (un teléfono, una taza, un libro) y abraza muñecos y peluches.", "Hacia los 18 meses: camina sin apoyo, hace garabatos, mira algunas páginas de un libro con un adulto, imita tareas de casa como barrer y juega de forma sencilla, por ejemplo empujando un carrito.", "Hacia los 24 meses: corre, da patadas a una pelota, sube escalones caminando, junta dos palabras («más leche»), señala dibujos de un libro cuando se le pregunta y combina juguetes, como poner comida de juguete en un plato."] },
    { text: "Son referencias orientativas y cada niño tiene su ritmo. Si te preocupa que no alcance varios indicadores o que pierda habilidades que ya tenía, coméntalo con su pediatra. Para los meses anteriores, nuestra guía de 0 a 2 años repasa el desarrollo desde el nacimiento.", links: [{ href: "/blog/juguetes-0-2-anos-desarrollo", text: "Juguetes para bebés de 0 a 2 años: guía de desarrollo por etapas" }] },
    { heading: "Qué tipo de juguete trabaja cada hito", list: ["Encajables y clasificadores: responden al «meter y sacar» de los 12 meses. Empieza por formas simples (círculo, cuadrado).", "Apilables y arcoíris de madera: apilar dos bloques es un hito de los 15 meses; hacia los 2 años los arcos se convierten en túneles o casas.", "Juguetes de arrastre: acompañan los primeros pasos. Tirar de un juguete mientras se camina exige equilibrio y mirar atrás.", "Primeros puzles con clavija: de 3 a 8 piezas gruesas con pomo. Trabajan la pinza, la asociación figura-hueco y el vocabulario.", "Instrumentos y causa-efecto: tambor, xilófono o banco de martillo. Lo valioso es que el sonido lo provoca el niño, no un botón.", "Cuentos de tela y de cartón: a los 18 meses miran páginas con un adulto y a los 2 años señalan dibujos cuando se les pregunta.", "Torre de aprendizaje: desde los 18 meses, cuando imita las tareas de casa, le sube a la altura de la encimera. Siempre con un adulto al lado.", "Bloques grandes tipo DUPLO: hacia los 18 meses, cuando ya apila con intención y combina varios juguetes en un mismo juego."] },
    { heading: "Primer puzle desde los 12 meses: Melissa & Doug Amigos de la Granja", text: "Tablero de madera con 8 piezas gruesas con clavija: un granjero y animales como el cerdito, la vaca o la oveja. Bajo cada hueco aparece la misma figura ilustrada, así que el niño empareja antes de encajar. Trabaja la pinza y da pie a nombrar animales e imitar sus sonidos. El fabricante lo recomienda de 12 meses a 2 años.", pros: ["Piezas gruesas con clavija, fáciles de coger", "Ilustración bajo cada pieza para emparejar", "Vendido y enviado por Amazon"], cons: ["Se domina en pocas semanas; después toca un puzle de más piezas"], cta: { asin: "B000FS70QE", label: "Ver el puzle Amigos de la Granja →" } },
    { heading: "Causa-efecto y música desde los 12 meses: Picafuerte con xilófono de Hape", text: "Dos juegos en uno: con el martillo, el niño golpea las bolas, que caen y suenan sobre las teclas, y el xilófono se desliza fuera del banco para tocarlo por separado. Madera con pintura a base de agua y acabados no tóxicos; 24 × 15 × 13,5 cm y 1,2 kg. El fabricante lo recomienda a partir de 12 meses.", pros: ["Martillo y xilófono en el mismo juguete", "El sonido lo produce el niño, sin pilas", "Madera con pintura a base de agua"], cons: ["Es ruidoso, como todos los juguetes de martillo", "Con 1,2 kg, mejor para jugar en el suelo"], cta: { asin: "B00712O2D6", label: "Ver el Picafuerte de Hape →" } },
    { heading: "Para los primeros pasos: Teléfono Chatter de arrastre de Fisher-Price", text: "El niño tira del cordón mientras camina y el teléfono suena y mueve los ojos. Sentado, el disco con los números del 0 al 9 y el auricular invitan a imitar, justo cuando, según los CDC, intenta usar un teléfono como se usa de verdad (hacia los 15 meses). Sin pilas. El fabricante lo recomienda a partir de 12 meses.", pros: ["Anima a caminar tirando de un objeto", "Juego de imitación con el auricular", "Vendido y enviado por Amazon"], cons: ["Es de plástico", "El cordón exige supervisión: guárdalo al terminar"], cta: { asin: "B01LZYGY8H", label: "Ver el Teléfono Chatter →" } },
    { heading: "Primeras construcciones desde los 18 meses: LEGO DUPLO 10479", text: "80 ladrillos DUPLO, ladrillos con los números del 1 al 3 y accesorios como ojos, una hélice y piezas curvas, con ideas sencillas (flores, una ballena, un avión). Al principio el niño encajará y separará; hacia los 2 años construirá con intención y usará sus creaciones en el juego simbólico. El fabricante lo recomienda a partir de 18 meses.", pros: ["Ladrillos grandes, fáciles de encajar y separar", "Ideas de construcción para empezar", "Vendido y enviado por Amazon"], cons: ["Antes de los 18 meses se queda en meter y sacar piezas", "Para construcciones grandes habrá que ampliar"], cta: { asin: "B0FPXGPH6P", label: "Ver LEGO DUPLO 10479 →" } },
    { heading: "Tabla de recomendaciones por habilidad", table: { headers: ["Habilidad", "Hito de referencia (CDC)", "Tipo de juguete", "Del catálogo", "Edad del fabricante"], rows: [["Meter, sacar y clasificar", "12 meses: mete un bloque en una taza", "Encajable y clasificador", "Sweety Fox apilar y clasificar", "Desde 12 meses"], ["Apilar", "15 meses: coloca dos bloques uno sobre otro", "Apilables y arcoíris", "Arcoíris small foot XL o Bieco 7 piezas", "Desde 12 meses"], ["Caminar y equilibrio", "15-18 meses: camina solo", "Juguete de arrastre", "Teléfono Chatter de Fisher-Price", "Desde 12 meses"], ["Pinza y asociación", "12 meses: coge cosas con índice y pulgar", "Puzle con clavija", "Melissa & Doug Amigos de la Granja", "12 meses - 2 años"], ["Causa-efecto y ritmo", "15 meses: usa los objetos con intención", "Instrumento o banco de martillo", "Picafuerte con xilófono de Hape", "Desde 12 meses"], ["Lenguaje y juego simbólico", "18-24 meses: mira libros y combina juguetes", "Cuentos de tela o cartón, juego de pesca de tela", "Pesca de tela hahaland", "Desde 12 meses"], ["Autonomía", "18 meses: imita tareas de casa", "Torre de aprendizaje", "Torre COSYLAND", "Desde 18 meses"], ["Construir", "24 meses: juega con varios juguetes a la vez", "Bloques grandes", "LEGO DUPLO 10479", "Desde 18 meses"]] }, links: [{ href: "/tienda/juguetes-montessori", text: "Ver todos los juguetes Montessori del catálogo" }] },
    { heading: "Seguridad: marcado CE, normas EN 71 y piezas pequeñas", text: "En la Unión Europea la seguridad de los juguetes la regula la Directiva 2009/48/CE, aplicada en España por el Real Decreto 1205/2011. Todo juguete vendido en la UE debe llevar el marcado CE de forma visible, legible e indeleble, y los fabricantes suelen demostrar que cumplen ensayándolo con las normas armonizadas EN 71, cuya primera parte trata las propiedades mecánicas y físicas, como el riesgo por piezas pequeñas. Con un niño de 1 a 2 años:", list: ["Piezas pequeñas: el Real Decreto exige que los juguetes para menores de 36 meses, y sus piezas, tengan dimensiones tales que no puedan tragarse ni inhalarse.", "«No conviene para niños menores de 36 meses» (o su pictograma) avisa de que el juguete puede ser peligroso a esa edad. No es orientativo: descártalo.", "Cordones: juguetes de arrastre siempre con supervisión, guardados al terminar y nunca en la cuna.", "Pilas: comprueba que el compartimento no se abre sin herramienta.", "Torre de aprendizaje: aunque sea antivuelco, el niño no debe quedarse solo en ella."] },
    { heading: "Cuántos juguetes y cómo rotarlos al estilo Montessori", text: "En la pedagogía Montessori el entorno se prepara con pocos materiales, a la vista y al alcance del niño, por ejemplo en una estantería baja. En casa, con un niño de 1 a 2 años:", list: ["Pocos juguetes a la vista: entre 6 y 8, cada uno con su sitio, en lugar de un baúl donde todo se mezcla.", "Rotación cada una o dos semanas: guarda los que ya no le llaman la atención y saca otros; al volver parecen nuevos.", "Varias áreas a la vez: encajar, moverse, un instrumento, un libro y algo para construir.", "Observa antes de cambiar: lo que se usa a diario se queda; lo que frustra se guarda y se prueba dentro de un mes."], links: [{ href: "/blog/juguetes-montessori-casa-ambiente-preparado", text: "Cómo crear un ambiente Montessori en casa" }, { href: "/blog/beneficios-juego-libre-montessori", text: "Beneficios del juego libre y la filosofía Montessori" }] },
    { heading: "Errores frecuentes al elegir juguetes para un niño de 1 año", list: ["Comprar «para que le dure»: un juguete de 3 años regalado a los 13 meses frustra y puede llevar piezas pequeñas.", "Confundir educativo con luces y sonidos: si el juguete lo hace todo al pulsar un botón, el niño mira; si el efecto depende de él, aprende.", "Juntar demasiados regalos en Navidad y Reyes: guarda una parte y sácala en las semanas siguientes.", "Puzles de piezas planas sin pomo o con demasiadas piezas: a esta edad, de 3 a 8 piezas gruesas.", "Olvidar los libros: un cuento de cartón leído con un adulto trabaja el lenguaje que despega entre los 18 y los 24 meses."] },
    { heading: "Si es un regalo: Navidad, Reyes o cumpleaños", text: "El mejor regalo para un niño de 1 año es uno que pueda usar desde el primer día y que siga teniendo sentido seis meses después. Si varios familiares preguntan, repartid así: un regalo principal de construcción o música (LEGO DUPLO o el banco de martillo), uno de movimiento (de arrastre) y un libro o un puzle. Si está a punto de cumplir 2 años, sube un escalón: puzles de más piezas, juego simbólico y un primer juego de mesa cooperativo como Los 3 Cerditos de Goula, que el fabricante recomienda desde 2 años.", links: [{ href: "/blog/juguetes-regalo-navidad-ninos", text: "Juguetes para regalar en Navidad, guía por edades" }, { href: "/blog/juguetes-reyes-magos-2026", text: "Juguetes para Reyes Magos: regalos educativos por edad" }, { href: "/blog/regalos-ninos-2-3-anos", text: "Si ya cumple 2: regalos para niños de 2 y 3 años" }, { href: "/blog/torre-aprendizaje-bebe-guia", text: "Torre de aprendizaje para bebés: guía de compra" }] },
    { heading: "Más guías Montessori", links: [{ href: "/blog/mejores-juguetes-montessori-2025", text: "Los mejores juguetes Montessori: guía para padres" }, { href: "/blog/mejores-juguetes-montessori-3-anos", text: "Juguetes Montessori para niños de 3 años" }, { href: "/blog/cama-montessori-como-elegir", text: "Cuándo dejar la cuna y cómo elegir una cama Montessori" }, { href: "/blog/juguetes-madera-vs-plastico-diferencias", text: "Juguetes de madera o de plástico: diferencias reales" }] },
    { faqs: [{ q: "¿Qué juguetes educativos son mejores para un niño de 1 año?", a: "Los que acompañan lo que está aprendiendo: encajables y apilables, juguetes de arrastre para caminar, puzles con clavija, instrumentos sencillos y cuentos de tela o cartón. Desde los 18 meses se suman los bloques tipo DUPLO y la torre de aprendizaje." }, { q: "¿Qué es un juguete Montessori para bebé?", a: "Un juguete sencillo, normalmente de madera o tela, con un objetivo claro que el niño consigue por sí mismo: encajar, apilar o emparejar. Importa más que sea manipulable y adecuado a su edad que la etiqueta." }, { q: "¿Desde qué edad se puede jugar con LEGO DUPLO?", a: "La caja LEGO DUPLO 10479 indica 18 meses como edad mínima del fabricante. Las cajas de LEGO Classic, con piezas más pequeñas, son para más mayores: la 10698 se recomienda desde 4 años." }, { q: "¿Cuántos juguetes necesita un niño de 1 año?", a: "Entre 6 y 8 a la vista, que cubran distintas habilidades, con una rotación cada una o dos semanas." }, { q: "¿Qué significa «No conviene para niños menores de 36 meses»?", a: "Es la advertencia que exige la normativa europea (en España, el Real Decreto 1205/2011) cuando un juguete puede ser peligroso para menores de 3 años, normalmente por piezas pequeñas. Ese juguete no es para un niño de 1 o 2 años." }] },
  ],
  "regalos-ninos-2-3-anos": [
    { text: "Entre los 2 y los 3 años un niño pasa de juntar dos palabras a hacer preguntas con «por qué», de dar de comer a un muñeco a inventar historias enteras y de apilar bloques a construir con intención. Por eso a esta edad acierta más el regalo que encaja con su forma de jugar que el más llamativo. Esta guía ordena las ideas por tipo de niño (el que imita, el que construye, el que no para quieto, el musical, el artista y el que empieza con las reglas), relaciona cada una con los hitos de los 24 a los 36 meses y recoge juguetes de marcas reconocidas con la edad del fabricante comprobada en su ficha. Sirve para Navidad, Reyes o un cumpleaños, tanto si buscas un regalo para un niño como para una niña." },
    { heading: "Nuestras recomendaciones rápidas", text: "Un set de juego simbólico, unos primeros puzles y un juego de mesa cooperativo, con la edad del fabricante dentro de la franja de 2 a 3 años:", picks: [{ asin: "B0CS85Q957", name: "PLAYMOBIL Junior 71656 Aventura en la Granja", text: "Tractor, remolque, 3 figuras y 10 animales de piezas grandes para el juego simbólico. Desde 12 meses según el fabricante." }, { asin: "B01NCRVSYD", name: "Ravensburger My First Puzzles Cute Pets", text: "Cuatro puzles de 2, 4, 6 y 8 piezas grandes para subir de nivel poco a poco. Desde 21 meses según el fabricante." }, { asin: "B00D6JM5EQ", name: "HABA Primer Frutal", text: "El primer juego de mesa cooperativo: todos contra el cuervo. Desde 24 meses según el fabricante." }] },
    { heading: "Qué cambia entre los 24 y los 36 meses", text: "Los Centros para el Control y la Prevención de Enfermedades de Estados Unidos (CDC) publican en español los indicadores del desarrollo: lo que la mayoría de los niños hace a una edad concreta. Estos son los que más ayudan a elegir un regalo:", list: ["Hacia los 2 años: corre, patea una pelota, juega con más de un juguete a la vez (pone comida de juguete en un plato), intenta usar los botones y manijas de los juguetes y señala dibujos de un libro cuando se le pregunta.", "Hacia los 30 meses: juega imaginariamente (alimenta a una muñeca con un bloque como si fuera comida), sabe al menos un color, sigue instrucciones de dos pasos, gira tapas y manijas, salta con los dos pies y juega al lado de otros niños y a veces con ellos.", "Hacia los 3 años: se une a otros niños para jugar, hace preguntas con «qué», «dónde» o «por qué», dibuja un círculo cuando se le enseña y ensarta objetos grandes en un hilo."] },
    { text: "Son referencias orientativas y cada niño tiene su ritmo. Si te preocupa que no alcance varios indicadores o que pierda habilidades que ya tenía, coméntalo con su pediatra. Si el niño aún no ha cumplido los 2 años, empieza por nuestra guía de 12 a 24 meses.", links: [{ href: "/blog/juguetes-educativos-1-ano", text: "Juguetes educativos para niños de 1 año: guía de 12 a 24 meses" }] },
    { heading: "Cómo elegir según el tipo de niño", list: ["El que imita: juega a cocinar, a cuidar muñecos o a conducir. Su regalo es el juego simbólico: una granja, una cocinita, figuras y animales.", "El constructor: apila, encaja y derriba sin parar. Necesita bloques grandes tipo DUPLO y, más adelante, construcción con más piezas.", "El que pregunta y empareja: le gusta encajar, ordenar y nombrar colores. Primeros puzles y juguetes de formas y colores.", "El que no para quieto: corre, salta y empuja. Vehículos para empujar, pelotas blandas y juego al aire libre.", "El musical: golpea todo lo que suena. Instrumentos sencillos en los que el sonido lo produce él.", "El artista: garabatea en cualquier superficie. Ceras gruesas y pasta de modelar, siempre con un adulto cerca.", "El que juega con hermanos o primos: un primer juego de mesa cooperativo le enseña a esperar turno sin que nadie pierda solo."] },
    { heading: "Juego simbólico: PLAYMOBIL Junior Aventura en la Granja (71656)", text: "Hacia los 30 meses, según los CDC, los niños juegan imaginariamente: dan de comer a un muñeco con un bloque como si fuera comida. Este set de PLAYMOBIL Junior, la línea de la marca para los más pequeños, trae 29 piezas: 3 figuras, 10 animales y 16 accesorios, entre ellos un tractor con remolque. El fabricante indica que las piezas tienen un tamaño pensado para manos pequeñas, bordes redondeados y ninguna pieza pequeña que se pueda tragar, y que están hechas con más del 90 % de plásticos de base vegetal. En la ficha de Amazon.es la edad del fabricante es de 12 meses a 3 años.", pros: ["Tractor, remolque, figuras y animales: da para muchas historias", "Piezas grandes y redondeadas", "Vendido y enviado por Amazon"], cons: ["Ocupa espacio: conviene una caja para guardarlo", "Hacia los 4 años pedirá sets con más detalle"], cta: { asin: "B0CS85Q957", label: "Ver PLAYMOBIL Junior 71656 →" } },
    { heading: "Primeros puzles: Ravensburger My First Puzzles Cute Pets (06951)", text: "Después del puzle con clavija, el siguiente paso son los puzles de pocas piezas grandes. Esta caja trae cuatro puzles de mascotas de 2, 4, 6 y 8 piezas de cartón resistente: el niño empieza por el de 2 y sube de nivel a su ritmo, lo que alarga la vida del regalo. Trabaja la motricidad fina, la concentración y el vocabulario. La ficha indica 21 meses como edad mínima del fabricante.", pros: ["Cuatro niveles en la misma caja", "Piezas grandes y gruesas", "Vendido y enviado por Amazon"], cons: ["Sin tablero: mejor montarlo en el suelo o en una mesa despejada"], cta: { asin: "B01NCRVSYD", label: "Ver los puzles Ravensburger 06951 →" } },
    { heading: "Formas y colores: Perro de formas Janod Sweet Cocoon (J04421)", text: "Para el niño que disfruta emparejando: un perro de madera de haya y cerezo con el cuerpo dividido en cuatro cilindros giratorios de formas de colores que hay que alinear. Primero se fija en los colores y después en las formas, justo cuando, según los CDC, empieza a reconocer al menos un color (hacia los 30 meses). Mide 26,4 × 9,9 × 14,7 cm y el fabricante lo recomienda de 24 meses a 5 años.", pros: ["Madera con pintura al agua", "Reto gradual: colores y luego formas"], cons: ["Vendido por un tercero", "Juguete de un solo propósito"], cta: { asin: "B085HZZN58", label: "Ver el perro de formas Janod →" } },
    { heading: "Construcción grande: LEGO DUPLO", text: "A los 2 años el niño pasa de encajar y separar a levantar torres, hacer «casas» y usarlas en sus historias. Los ladrillos DUPLO son grandes y fáciles de encajar. La caja creativa 10479 (80 ladrillos) indica 18 meses como edad mínima del fabricante, así que entra en esta franja. Para el final de la etapa, el Tren de Vapor DUPLO 10874 suma vehículo y construcción; su ficha de Amazon.es indica 30 meses como edad mínima.", cta: { asin: "B0FPXGPH6P", label: "Ver LEGO DUPLO 10479 →" } },
    { heading: "Vehículos y movimiento", text: "Hacia los 2 años corren, patean una pelota y suben escalones caminando. Los vehículos que se empujan, las pelotas blandas y los correpasillos acompañan ese movimiento y se juegan tanto en casa como en el parque. El tractor del set de PLAYMOBIL Junior y el tren DUPLO cubren el gusto por los vehículos dentro del juego simbólico; para moverse, mejor un regalo sencillo y robusto que uno con muchas luces y sonidos." },
    { heading: "Música: Bloques musicales apilables de Hape (E0336)", text: "Cinco bloques de madera de distintos tamaños que se apilan formando una torre con asa y que, separados, son un tambor, un xilófono, un sonajero, un tablero para rascar y un mini-gong, con una baqueta. Combina apilar con explorar ritmos, sin pilas: el sonido lo produce el niño. El fabricante lo recomienda a partir de 18 meses.", pros: ["Cinco instrumentos en un juguete", "Se guarda apilado", "Vendido y enviado por Amazon"], cons: ["Ruidoso, como todo instrumento", "La baqueta es pequeña: guárdala con los bloques"], cta: { asin: "B074N8YF1D", label: "Ver los bloques musicales de Hape →" } },
    { heading: "Arte con materiales seguros: pasta de modelar y ceras gruesas", text: "A los 3 años, según los CDC, la mayoría dibuja un círculo cuando se le enseña. Antes de eso hay meses de garabatos y de amasar. Para empezar, el pack de 4 botes clásicos de Play-Doh, de 112 g cada uno, con edad del fabricante desde 24 meses: amasar, aplastar y hacer churros fortalece la mano que luego sujetará el lápiz. Complétalo con ceras gruesas pensadas para niños pequeños, papel grande pegado a la mesa y un delantal.", list: ["Comprueba la edad indicada por el fabricante en cada material de arte, igual que en un juguete.", "La pasta de modelar lleva harina entre sus ingredientes: revisa la etiqueta si hay alergia al trigo.", "Siempre con un adulto cerca: a esta edad todavía se lo llevan todo a la boca."], cta: { asin: "B01GVGD6C0", label: "Ver el pack de 4 botes de Play-Doh →" } },
    { heading: "Primer juego de mesa: HABA Primer Frutal", text: "Hacia los 3 años los niños se unen a otros para jugar, y un juego cooperativo es una buena manera de empezar con las reglas: todos juntos recogen la fruta antes de que el cuervo Teo llegue al final del camino, así que nadie pierde solo. Las 16 frutas, el cuervo y el dado son de madera de haya con pintura al agua. El fabricante lo recomienda desde 24 meses. Otra opción del catálogo es Goula Los 3 Cerditos, también desde 2 años.", pros: ["Cooperativo: se gana o se pierde en equipo", "Practica turnos, colores y conteo", "Vendido y enviado por Amazon"], cons: ["Se queda corto hacia los 4 años"], cta: { asin: "B00D6JM5EQ", label: "Ver HABA Primer Frutal →" } },
    { heading: "Tabla: qué regalar según el tipo de niño", table: { headers: ["Tipo de niño", "Hito de referencia (CDC)", "Tipo de regalo", "Del catálogo", "Edad del fabricante"], rows: [["El que imita", "30 meses: juego imaginario", "Granja, figuras, cocinita", "PLAYMOBIL Junior 71656", "12 meses - 3 años"], ["El que empareja", "30 meses: sabe al menos un color", "Puzles y formas", "Ravensburger 06951 · Perro Janod", "Desde 21 meses · 24 meses - 5 años"], ["El constructor", "2 años: juega con varios juguetes a la vez", "Bloques grandes", "LEGO DUPLO 10479", "Desde 18 meses"], ["El que no para", "2 años: corre y patea una pelota", "Vehículos y pelota", "Tren de Vapor DUPLO 10874", "Desde 30 meses"], ["El musical", "2 años: usa botones y manijas", "Instrumentos", "Hape Bloques musicales E0336", "Desde 18 meses"], ["El artista", "3 años: dibuja un círculo", "Pasta de modelar y ceras", "Play-Doh 4 botes", "Desde 24 meses"], ["El que juega con otros", "3 años: se une a otros niños", "Juego cooperativo", "HABA Primer Frutal", "Desde 24 meses"]] }, links: [{ href: "/tienda/juguetes-montessori", text: "Ver todos los juguetes Montessori del catálogo" }, { href: "/tienda/juegos-mesa-educativos", text: "Ver juegos de mesa educativos" }] },
    { heading: "Presupuesto sin precios: detalle, regalo medio o regalo principal", text: "Los precios cambian a diario, así que no los publicamos: el vigente es el que ves en Amazon al hacer clic. Sí te podemos dar un criterio para repartir:", list: ["Detalle o regalo de invitado a un cumpleaños: un puzle de pocas piezas o un pack de pasta de modelar.", "Regalo medio: un primer juego de mesa cooperativo o un instrumento.", "Regalo principal o compartido entre familiares: un set de juego simbólico o una caja grande de construcción, que se amplía en próximas fechas."] },
    { heading: "Seguridad: marcado CE, EN 71 y piezas pequeñas hasta los 36 meses", text: "En la Unión Europea la seguridad de los juguetes la regula la Directiva 2009/48/CE, aplicada en España por el Real Decreto 1205/2011. Todo juguete vendido en la UE debe llevar el marcado CE, y los fabricantes suelen demostrar que cumplen ensayándolo con las normas armonizadas EN 71, cuya primera parte trata las propiedades mecánicas y físicas, como el riesgo por piezas pequeñas. Hasta los 3 años:", list: ["El Real Decreto exige que los juguetes para menores de 36 meses, y sus piezas, tengan dimensiones tales que no puedan tragarse ni inhalarse.", "«No conviene para niños menores de 36 meses» (o su pictograma) significa que ese juguete no es para un niño de 2 años, por muy avanzado que esté.", "Imanes: los juegos de construcción magnética del catálogo, como Magna-Tiles o Geomag, indican 3 años como edad mínima. Espera a que los cumpla.", "Pilas: el compartimento no debe abrirse sin herramienta.", "Juguetes de hermanos mayores: guárdalos fuera de su alcance; las piezas de LEGO Classic o de los kits de ciencia no son para esta edad."] },
    { heading: "Ideas para Navidad, Reyes y cumpleaños", list: ["Navidad: los juguetes que se disfrutan en familia durante las vacaciones, como el primer juego de mesa o la pasta de modelar.", "Reyes: el regalo principal (juego simbólico o construcción), que llega cuando ya ha pasado la avalancha de Navidad y recibe más atención.", "Cumpleaños de 2 años: algo que use desde el primer día, como un puzle o un instrumento. Cumpleaños de 3 años: el primer juego de mesa o una ampliación de lo que ya tiene.", "Si varios familiares preguntan, repartid tipos de juego distintos en lugar de varios juguetes parecidos."], links: [{ href: "/blog/juguetes-regalo-navidad-ninos", text: "Juguetes para regalar en Navidad, guía por edades" }, { href: "/blog/juguetes-reyes-magos-2026", text: "Juguetes para Reyes Magos: regalos educativos por edad" }, { href: "/blog/regalos-educativos-cumpleanos-guia", text: "Regalos educativos de cumpleaños: guía" }] },
    { heading: "Errores frecuentes al regalar a un niño de 2 o 3 años", list: ["Comprar para más adelante: un juguete de 4 o 5 años regalado a los 2 frustra y puede llevar piezas pequeñas.", "Elegir por las luces y los sonidos: si el juguete lo hace todo al pulsar un botón, el niño mira; si el efecto depende de él, aprende.", "Regalar por género: las cocinitas, los tractores y los bloques sirven igual a niños y a niñas. Elige por la forma de jugar, no por el color de la caja.", "Juntar muchos regalos el mismo día: guarda una parte y sácala en las semanas siguientes.", "Olvidar el tiempo compartido: un juego de mesa o un puzle hecho con un adulto vale más que un juguete que se usa solo."] },
    { heading: "Más guías por edad", links: [{ href: "/blog/juguetes-educativos-3-anos", text: "Los mejores juguetes educativos para niños de 3 años" }, { href: "/blog/mejores-juguetes-montessori-3-anos", text: "Juguetes Montessori para niños de 3 años" }, { href: "/blog/mejores-juguetes-4-anos", text: "Los mejores juguetes para niños de 4 años" }, { href: "/blog/lego-vs-playmobil-cual-elegir", text: "LEGO vs Playmobil: cuál elegir según la edad" }] },
    { faqs: [{ q: "¿Qué regalar a un niño de 2 años?", a: "Un juguete que acompañe lo que está aprendiendo: juego simbólico (granja, figuras, cocinita), bloques grandes tipo DUPLO, primeros puzles de pocas piezas o un instrumento sencillo. Mejor uno que use desde el primer día que uno «para cuando sea mayor»." }, { q: "¿Qué regalar a una niña de 2 o 3 años?", a: "Lo mismo que a un niño: depende de su forma de jugar, no de su género. Si imita, juego simbólico; si construye, bloques; si le gusta emparejar, puzles; si está siempre con otros niños, un primer juego de mesa cooperativo." }, { q: "¿Qué juguetes educativos son mejores para un niño de 3 años?", a: "Los que piden algo de él: puzles de varias piezas, construcción, juego simbólico con figuras, pasta de modelar y los primeros juegos de mesa con reglas sencillas. Desde los 3 años se pueden sumar los juegos de construcción magnética que indican esa edad mínima." }, { q: "¿Qué significa que un juguete no es apto para menores de 36 meses?", a: "Es la advertencia que exige la normativa europea, aplicada en España por el Real Decreto 1205/2011, cuando un juguete puede ser peligroso para menores de 3 años, normalmente por piezas pequeñas. Si un niño aún no ha cumplido 3 años, ese juguete no es para él." }, { q: "¿A qué edad se puede jugar al primer juego de mesa?", a: "Hay juegos cooperativos pensados para empezar a los 2 años, como el Primer Frutal de HABA o Los 3 Cerditos de Goula, ambos con 2 años como edad del fabricante. Funcionan mejor con un adulto que explique y acompañe la partida." }] },
  ],
  "cama-montessori-como-elegir": [
    { text: "Una cama Montessori es una cama baja en la que el niño puede acostarse y levantarse sin ayuda. Esa es la única condición: puede ser una cama de suelo sin patas, una cama casita con tejado de madera o una cama baja con barreras, para un colchón de cuna o para uno individual. Esta guía explica cuándo tiene sentido dejar la cuna, en qué se diferencian los tipos, qué medida de colchón conviene con las medidas que se venden en España y qué normas y consejos de sueño seguro hay que tener en cuenta. Al final comparamos seis camas Montessori de Amazon.es con los datos de su ficha." },
    { heading: "Nuestras recomendaciones rápidas", text: "Tres camas para empezar, según la medida y el tipo:", picks: [{ asin: "B0DNKGZ8MZ", name: "Weber Industries Pilou 70 x 140 cm", text: "Cama baja con barreras de haya y tilo y somier de 12 láminas. Desde 2 años según el fabricante; vendida y enviada por Amazon." }, { asin: "B08HJHPT1G", name: "[en.casa] Treviolo, cama casita 70 x 140 cm", text: "Cama casita de pino con reja protectora y somier de listones, para que la cama sea también rincón de juego." }, { asin: "B0CND78SP5", name: "smartwood TILA 2L 90 x 190 cm", text: "Cama individual baja con barrera y somier de láminas. El fabricante la recomienda desde 3 años y la da para hasta 230 kg." }] },
    { heading: "Qué es una cama Montessori y qué no es", text: "La idea viene de la pedagogía Montessori, que prepara el entorno para que el niño haga por sí mismo lo que ya es capaz de hacer. En el dormitorio, eso significa una cama a su altura: si se despierta temprano, puede bajar, coger un cuento de la estantería y volver a acostarse sin llamar a nadie. «Montessori» no es un sello ni una certificación, y cualquier fabricante puede ponerlo en el nombre del producto. Lo que hay que comprobar es la altura de acceso, la estabilidad, los acabados y la medida del colchón. En las tiendas aparecen como cama de suelo, cama casita, cama tipi o cama evolutiva, que es la que cambia con el niño, por ejemplo quitando las barreras cuando ya no las necesita." },
    { heading: "Cuándo pasar de la cuna a la cama Montessori", text: "Para el primer año, la Asociación Española de Pediatría (AEP) considera que el lugar más seguro para dormir es la cuna en la habitación de los padres. Entre sus consejos para prevenir la muerte súbita del lactante, que aplica hasta los 12 meses, están acostar al bebé boca arriba, usar un colchón firme y dejar fuera de la cuna las sábanas o edredones sueltos, las almohadas y los juguetes blandos. Si te planteas una cama de suelo para un bebé, coméntalo antes con su pediatra." },
    { text: "Pasado el primer año no hay una edad fija para cambiar de cama. Las señales suelen ser prácticas: el niño intenta trepar por la barandilla, protesta al quedarse dentro o pide bajar solo por las mañanas. La edad mínima de cada cama la fija su fabricante: de las que comparamos más abajo, la Pilou de Weber y la Apache Wonderland de Cool Dreams indican 2 años, y la TILA 2L de smartwood, 3 años. Esa edad mínima se respeta como la de un juguete." },
    { heading: "Tipos de cama Montessori: suelo, casita o con barreras", list: ["Cama de suelo: el colchón queda a ras de suelo, sobre una base de pocos centímetros o un somier sin patas. Es la más baja y la más sencilla. Conviene que lleve somier de láminas, porque un colchón apoyado directamente en el suelo ventila mal.", "Cama casita o cama tipi: una cama baja con una estructura de madera en forma de casa por encima. El tejado no protege de nada; sirve para colgar una tela o unas luces y convierte la cama en un rincón de juego. Ocupa altura: la Bosco de Atmosphera, para colchón de 90 x 190 cm, mide 145,7 cm.", "Cama con barreras: una cama baja con laterales contra caídas y una abertura para entrar y salir. Es la opción más cómoda para la transición desde la cuna, porque el niño sigue teniendo un límite mientras duerme. La abertura varía según el modelo; en la Apache Wonderland es de 33 cm."] },
    { text: "Muchos modelos combinan las tres cosas: una cama casita montessori suele estar a ras de suelo y llevar barreras. Entre unos modelos y otros, lo que más cambia es la medida del colchón." },
    { heading: "Medidas de colchón en España: 60x120, 70x140 o 90x190", table: { headers: ["Medida del colchón", "Qué es", "Ventaja", "Inconveniente"], rows: [["60 x 120 cm", "La medida de la cuna estándar", "Reutilizas el colchón de la cuna", "Es la primera que se queda pequeña"], ["70 x 140 cm", "Cuna grande o cama de transición", "Tamaño recogido y más años de uso que la de 60 x 120", "Más adelante habrá que pasar a una cama individual"], ["90 x 190 o 90 x 200 cm", "Cama individual", "Sirve hasta la adolescencia y el colchón se encuentra en cualquier tienda", "Ocupa más y a los 2 años le sobra mucho espacio"], ["105 x 190 o 120 x 200 cm", "Cama individual grande", "Cabe un adulto al lado para leer el cuento", "Necesita un dormitorio amplio"]] } },
    { text: "El colchón tiene que encajar sin huecos entre el borde y la estructura, y su grosor cuenta: las barreras protegen en relación con la altura del colchón, así que uno más grueso de lo previsto deja el borde más bajo. Por eso algunos fabricantes indican un máximo, como los 15 cm de la Pilou de Weber. La AEP recomienda que sea firme." },
    { heading: "Seguridad: normas UNE-EN 716 y UNE-EN 747", text: "No existe una norma para «camas Montessori». Según cómo esté construida la cama, las referencias útiles son dos normas europeas que UNE publica en España:", list: ["UNE-EN 716-1, cunas y cunas plegables de uso doméstico para niños, con los requisitos de seguridad. La edición vigente es la UNE-EN 716-1:2018+AC:2019. Algunas camas bajas de 70 x 140 cm se venden como cunas convertibles y citan esta norma: la Apache Wonderland, por ejemplo, declara la edición de 2008 con la modificación de 2013. Si el vendedor menciona la norma, pregunta por la edición.", "UNE-EN 747-1:2024, literas y camas altas, con los requisitos de seguridad, resistencia y durabilidad. Se aplica cuando la cara superior de la base de la cama está a 600 mm o más del suelo, con una longitud interior de más de 1 400 mm y una base de hasta 1 200 mm de ancho. Una cama casita a ras de suelo no entra en ella; una casita elevada o una litera, sí, y en ese caso es la norma que hay que pedir."] },
    { text: "En una cama baja sin certificación específica, comprueba en casa lo que sí se puede ver: que no se mueva al empujarla, que los bordes sean redondeados, que no quede hueco entre el colchón y la estructura, que ningún tornillo sobresalga y que la pintura o el barniz sean al agua. Mira también la carga máxima que indica el fabricante. Con una cama baja el niño se levanta solo, así que el resto del dormitorio tiene que estar a su altura: cordones de cortinas y persianas fuera de su alcance y estanterías ancladas a la pared." },
    { heading: "Comparativa de camas Montessori", table: { headers: ["Cama", "Tipo", "Colchón", "Medidas exteriores", "Edad o carga (fabricante)", "Vendedor"], rows: [["Weber Industries Pilou", "Baja con barreras", "70 x 140 cm", "143,5 x 75 x 37,5 cm", "Desde 2 años", "Amazon"], ["Cool Dreams Apache Wonderland", "Baja con barrera", "70 x 140 cm", "144 x 74 x 34 cm", "Desde 2 años", "Tercero"], ["[en.casa] Treviolo", "Casita con reja", "70 x 140 cm", "146 x 75 x 118 cm", "Hasta 70 kg", "Tercero"], ["smartwood Tipi Floor", "Casita tipi con barrera", "60 x 120 cm", "126 x 75 x 95 cm", "Hasta 230 kg", "Tercero"], ["smartwood TILA 2L", "Baja con barrera", "90 x 190 cm", "193 x 93 x 40 cm", "Desde 3 años; hasta 230 kg", "Tercero"], ["Atmosphera Bosco", "Casita con barandillas", "90 x 190 cm", "195 x 98,2 x 145,7 cm", "No indicada", "Tercero"]] }, links: [{ href: "/tienda/juguetes-montessori", text: "Ver las camas y los juguetes Montessori del catálogo" }] },
    { heading: "Cama baja con barreras 70 x 140: Weber Industries Pilou", text: "Mide 143,5 x 75 cm y 37,5 cm de alto, pesa 12,8 kg y trae un somier de 12 láminas. Los cabeceros son de aglomerado blanco y las barreras, de haya y tilo macizos. El fabricante recomienda un colchón de 15 cm de grosor como máximo y advierte de que no es apta para menores de 2 años.", pros: ["Vendida y enviada por Amazon", "Somier incluido", "Barreras de madera maciza"], cons: ["Colchón no incluido", "Cabeceros de aglomerado"], cta: { asin: "B0DNKGZ8MZ", label: "Ver la cama Pilou de Weber →" } },
    { heading: "Haya maciza fabricada en España: Cool Dreams Apache Wonderland 70 x 140", text: "Cama baja de haya maciza con pintura a base de agua, entrada de 33 cm y medidas exteriores de 144 x 74 x 34 cm. Es la única de esta comparativa que cita una norma: el fabricante declara la EN 716-1:2008+A1:2013, anterior a la edición vigente. La indica a partir de 2 años. No incluye colchón.", pros: ["Madera de haya maciza", "Entrada amplia para subir y bajar solo", "Fabricada en España"], cons: ["Vendida por un tercero", "Colchón no incluido"], cta: { asin: "B0CSSYJPCQ", label: "Ver la Apache Wonderland →" } },
    { heading: "Cama casita 70 x 140: [en.casa] Treviolo", text: "Estructura de pino en forma de casa de 146 x 75 cm y 118 cm de alto hasta el tejado, con reja protectora y somier de listones. La base es baja y el acceso, abierto. La ficha indica un peso máximo de 70 kg.", pros: ["Cama y rincón de juego a la vez", "Reja y somier incluidos"], cons: ["Vendida por un tercero", "Peso máximo de 70 kg"], cta: { asin: "B08HJHPT1G", label: "Ver la cama casita Treviolo →" } },
    { heading: "Cama casita 60 x 120 para el colchón de la cuna: smartwood Tipi Floor", text: "Si ya tienes un buen colchón de cuna de 60 x 120 cm, esta cama tipo tipi lo aprovecha. Es de contrachapado de pino de 15 mm con certificado FSC, pintado en blanco con pintura a base de agua, con bordes redondeados, barrera y somier de listones flexibles. Mide 126 x 75 x 95 cm y el fabricante la da para hasta 230 kg.", pros: ["Reutiliza el colchón de la cuna", "Pintura al agua y bordes redondeados"], cons: ["Vendida por un tercero", "La medida de 60 x 120 cm se queda pequeña antes"], cta: { asin: "B0D31LM45N", label: "Ver la Tipi Floor de smartwood →" } },
    { heading: "Cama Montessori 90 x 190 con barrera: smartwood TILA 2L", text: "Para quien prefiere comprar una sola cama hasta la adolescencia. Madera de 15 mm con certificado FSC, bordes redondeados, barandilla y somier de láminas con recortes para ventilar el colchón. Mide 193 x 93 x 40 cm, soporta hasta 230 kg y el fabricante la recomienda desde 3 años, con 5 años de garantía.", pros: ["Medida individual estándar", "Barrera y somier incluidos", "Garantía de 5 años del fabricante"], cons: ["Vendida por un tercero", "Desde 3 años"], cta: { asin: "B0CND78SP5", label: "Ver la TILA 2L de smartwood →" } },
    { heading: "Cama casita 90 x 190: Atmosphera Bosco", text: "La versión individual de la cama casita: estructura de pino en forma de cabaña, barreras protectoras y somier de 16 listones de contrachapado para un colchón de 90 x 190 cm. Mide 195 x 98,2 cm y 145,7 cm de alto, así que conviene medir el techo inclinado o la ventana antes de colocarla. La ficha no indica edad mínima.", pros: ["Medida individual estándar", "Barandillas y somier incluidos"], cons: ["Vendida por un tercero", "Necesita altura libre en el dormitorio"], cta: { asin: "B0B6PMQBDZ", label: "Ver la cama casita Bosco →" } },
    { heading: "Errores frecuentes al elegir una cama Montessori", list: ["Comprar la cama antes que el colchón: mide el colchón que vas a usar o cómpralos juntos.", "Adelantar la cama de suelo al primer año: para esa edad, la recomendación de la AEP es la cuna.", "Elegir por el tejado: la casita luce en las fotos, pero lo que evita caídas son la barrera y la estabilidad.", "Olvidar el resto del dormitorio: si el niño baja solo de la cama, todo lo que tiene a su altura debe ser seguro."] },
    { heading: "La cama casita también es un rincón de juego", text: "Durante el día, una cama casita hace de cabaña, de tienda o de casa de muñecos. Hacia los 30 meses, según los indicadores del desarrollo de los CDC que recogemos en nuestra guía de 2 y 3 años, los niños empiezan a jugar de forma imaginaria, y una casa a su medida les sirve de escenario para el juego simbólico. Si todavía no ha cumplido los 2 años, la guía de 12 a 24 meses repasa qué juguetes acompañan cada etapa.", links: [{ href: "/blog/regalos-ninos-2-3-anos", text: "Regalos para niños de 2 y 3 años: juego simbólico y más ideas" }, { href: "/blog/juguetes-educativos-1-ano", text: "Juguetes educativos para niños de 1 año" }] },
    { heading: "Más guías para preparar un espacio Montessori", links: [{ href: "/blog/juguetes-montessori-casa-ambiente-preparado", text: "Cómo crear un ambiente Montessori en casa" }, { href: "/blog/torre-aprendizaje-bebe-guia", text: "Torre de aprendizaje para bebés: guía de compra" }, { href: "/tienda/juguetes-montessori", text: "Catálogo de juguetes y muebles Montessori" }] },
    { faqs: [{ q: "¿A partir de qué edad se puede usar una cama Montessori?", a: "Depende del modelo: cada fabricante indica una edad mínima, y en las camas que comparamos va de 2 a 3 años. Para los menores de 12 meses, la Asociación Española de Pediatría considera que el lugar más seguro para dormir es la cuna en la habitación de los padres." }, { q: "¿Qué medida de cama Montessori elegir?", a: "70 x 140 cm es la medida habitual de las camas de transición desde la cuna, porque mantiene un tamaño recogido. 90 x 190 cm dura hasta la adolescencia. La de 60 x 120 cm permite aprovechar el colchón de la cuna, pero es la primera que se queda pequeña." }, { q: "¿Una cama Montessori necesita barreras?", a: "Para un niño que acaba de dejar la cuna, conviene que las tenga. La barrera evita caídas mientras duerme y deja una abertura para que entre y salga solo. Muchos modelos permiten quitarlas cuando ya no hacen falta." }, { q: "¿Qué norma de seguridad debe cumplir una cama casita?", a: "Si la base está a ras de suelo, no hay una norma específica para ella. Si la cara superior de la base está a 600 mm o más del suelo, es una cama alta y la referencia es la UNE-EN 747-1:2024. Para las cunas, la norma es la UNE-EN 716-1." }, { q: "¿Puede dormir un bebé en una cama de suelo?", a: "La AEP recomienda que hasta los 12 meses el bebé duerma boca arriba, en una cuna en la habitación de los padres, con colchón firme y sin almohadas ni juguetes blandos. Si te planteas otra opción, coméntalo con su pediatra." }] },
  ],
  "pedagogias-alternativas-juguetes-montessori-waldorf-reggio": [
    {"text": "Quien busca juguetes por pedagogía acaba encontrando tres nombres: Montessori, Waldorf y Reggio Emilia. Los tres nacieron en el ámbito escolar y ninguno es una marca de juguetes, pero cada uno entiende el material de juego de una manera distinta. Esta guía resume qué defiende cada enfoque según sus propias organizaciones, qué juguete le encaja y cuatro opciones de nuestro catálogo. No comparamos resultados entre pedagogías: las fuentes que hemos consultado describen cada enfoque, no los miden entre sí. No ponemos precios porque cambian a diario."},
    {"heading": "Nuestras 4 recomendaciones rápidas", "text": "Una por enfoque, más una segunda opción de construcción abierta. Las edades son las que indica el fabricante o el vendedor.", "picks": [{"asin": "B0C1CMQNMY", "name": "Sweety Fox Juguete Montessori de Madera para Apilar y Clasificar", "text": "Veinte piezas de madera natural para apilar y clasificar por formas y colores, con pintura al agua no tóxica. Desde 12 meses."}, {"asin": "B07XDRVG99", "name": "small foot Arcoíris de Madera XL 12 Piezas con 2 Bolas", "text": "Doce arcos y dos bolas de madera sin una función fija: se apilan, se convierten en túnel o en puente. Desde 1 año."}, {"asin": "B000CBSNKQ", "name": "Magna-Tiles Clear Colors 32 Piezas Magnéticas", "text": "Treinta y dos piezas translúcidas, cuadrados y triángulos, para construir en dos y tres dimensiones. Desde 3 años."}, {"asin": "B01MZ4FJ0N", "name": "Geomag Classic Color 91 Piezas Magnéticas", "text": "Barras de colores y bolas de metal para construcción libre en 3D. Desde 3 años."}]},
    {"heading": "Las tres pedagogías en una tabla", "text": "La tabla resume el origen y lo que cada enfoque suele pedir de un juguete. La última columna es una interpretación nuestra, no una definición oficial.", "table": {"headers": ["Enfoque", "Origen", "Qué suele pedir del material", "Ejemplo del catálogo"], "rows": [["Montessori", "Maria Montessori abrió su primer centro infantil en Roma en 1907, según la American Montessori Society", "Materiales con un objetivo claro, en secuencia, y que permitan al niño ver su propio error sin que el adulto intervenga", "Sweety Fox para apilar y clasificar"], ["Waldorf", "Basado en las ideas de Rudolf Steiner, a principios del siglo XX", "Materiales naturales y sencillos, poca tecnología en los primeros años y juego imaginativo", "Arcoíris de madera small foot"], ["Reggio Emilia", "Nació en la ciudad italiana de Reggio Emilia durante la reconstrucción tras la Segunda Guerra Mundial, con Loris Malaguzzi y las familias", "Materiales con los que el niño pueda expresarse de muchas maneras, los «cien lenguajes»", "Magna-Tiles Clear Colors y Geomag"]]}},
    {"heading": "Montessori: material con un objetivo y que se corrige solo", "text": "La American Montessori Society describe el método como un enfoque centrado en el niño, con materiales manipulativos en secuencia dentro de un entorno preparado. Su folleto de educación infantil, que cubre de 2½ a 6 años, explica que los materiales están diseñados para que cualquier error sea evidente para el niño sin que intervenga un adulto; el ejemplo que da es apilar cubos de mayor a menor. Esa idea es la que distingue a un material Montessori de un juguete de madera cualquiera: importa menos el material que el objetivo concreto y la posibilidad de comprobar el resultado uno mismo. El Sweety Fox de apilar y clasificar se acerca a esa idea, porque cada pieza tiene su sitio por forma y color, aunque es un juguete de inspiración Montessori y no material de aula. Si quieres llevar la idea a casa, tienes la guía del ambiente preparado.", "pros": ["Un objetivo claro: cada pieza tiene su sitio por forma y color", "Madera natural y pintura al agua no tóxica, según el vendedor", "Desde 12 meses, según el vendedor"], "cons": ["Con un niño que ya clasifica sin esfuerzo se queda corto pronto", "Es un juguete de inspiración Montessori, no material certificado de aula"], "cta": {"asin": "B0C1CMQNMY", "label": "Ver Sweety Fox apilar y clasificar en Amazon →"}, "links": [{"href": "/blog/juguetes-montessori-casa-ambiente-preparado", "text": "Juguetes Montessori en casa: el ambiente preparado"}]},
    {"heading": "Waldorf: sencillo, natural y abierto", "text": "Waldorf Education, la organización de escuelas Waldorf de Norteamérica, resume el enfoque de los primeros años como poco tecnológico: juego imaginativo, trabajo manual, actividades al aire libre y artísticas. Añade que en la infancia temprana el entorno busca ritmo, calidez e imitación. La Steiner Waldorf Schools Fellowship habla de juguetes y equipamiento de materiales naturales. De ahí la fama de los juguetes de madera sin rasgos marcados. El arcoíris de small foot encaja: son doce arcos y dos bolas sin una función fija, y lo que sea (túnel, puente, cuna de muñecos) lo decide el niño. La contrapartida es que no trae instrucciones ni reto, y algunos niños necesitan que un adulto les enseñe primero a jugar con él.", "pros": ["Juguete abierto: sirve para muchas edades", "Madera, sin pilas ni pantallas", "Tamaño XL con 12 arcos"], "cons": ["Ocupa espacio, también guardado", "Sin guía ni reto: necesita que el adulto juegue las primeras veces"], "cta": {"asin": "B07XDRVG99", "label": "Ver el arcoíris de madera XL en Amazon →"}, "links": [{"href": "/blog/juguetes-madera-vs-plastico-diferencias", "text": "Juguetes de madera frente a plástico: diferencias"}]},
    {"heading": "Reggio Emilia: los cien lenguajes", "text": "Reggio Children, la organización que promueve el enfoque, lo presenta como una filosofía basada en la imagen de un niño con grandes potencialidades, que aprende a través de los «cien lenguajes» que pertenecen a todos los seres humanos. Según su cronología, la exposición sobre los cien lenguajes de los niños se inauguró en 1981 y la organización Reggio Children se fundó en 1994. Los textos que hemos consultado hablan del niño y de sus formas de expresión, no de una lista de juguetes, así que lo que sigue es nuestra interpretación: encajan los materiales que admiten muchos usos, como construir, componer o jugar con la luz. Las Magna-Tiles Clear Colors, translúcidas, y las piezas de Geomag, para construcción libre en 3D, van en esa línea. Ninguno de los dos es un material Reggio Emilia como tal.", "pros": ["Magna-Tiles: piezas translúcidas y compatibles con otros sets de la marca", "Geomag: barras de colores y bolas de metal para construir en 3D"], "cons": ["Piezas magnéticas pequeñas: no dejarlas al alcance de menores de 3 años", "32 piezas Magna-Tiles se quedan cortas para estructuras grandes"], "cta": {"asin": "B000CBSNKQ", "label": "Ver Magna-Tiles Clear Colors en Amazon →"}, "links": [{"href": "/blog/construccion-magnetica-beneficios-educativos", "text": "Construcción magnética: beneficios educativos"}]},
    {"heading": "Cómo elegir sin casarte con una etiqueta", "list": ["Mira qué hace el juguete, no cómo se llama: si tiene un objetivo que el niño puede comprobar solo, es de tipo Montessori; si admite muchos usos, es abierto.", "Trata «Montessori», «Waldorf» o «Reggio» en una ficha como una descripción del vendedor, no como una garantía.", "Pocos juguetes bien elegidos y a la vista rinden más que un baúl lleno: es un criterio nuestro, no de una de las tres escuelas.", "Respeta la edad del fabricante y retira las piezas pequeñas o magnéticas si hay niños menores de 3 años en casa.", "Observa una semana qué hace el niño: si repite, mejora o inventa, el juguete funciona."]},
    {"heading": "Más guías relacionadas", "links": [{"href": "/blog/beneficios-juego-libre-montessori", "text": "Los beneficios del juego libre"}, {"href": "/blog/elegir-juguetes-segun-etapa-desarrollo", "text": "Cómo elegir juguetes según la etapa del desarrollo"}, {"href": "/tienda/juguetes-montessori", "text": "Ver juguetes Montessori y de madera"}, {"href": "/tienda/construccion-lego", "text": "Ver construcción y LEGO"}]},
    {"faqs": [{"q": "¿Qué pedagogía es mejor para los juguetes?", "a": "Las fuentes que hemos consultado describen cada enfoque, no comparan sus resultados entre sí. Elegir según lo que el niño hace con el juguete es más fiable que elegir por la etiqueta."}, {"q": "¿Un juguete Montessori tiene que ser de madera?", "a": "No. La American Montessori Society describe materiales manipulativos, en secuencia y que permiten corregir el error uno mismo; la madera es habitual, pero lo que define al material es su objetivo y cómo se usa."}, {"q": "¿Los juguetes Waldorf no pueden llevar plástico ni pilas?", "a": "Las organizaciones Waldorf que citamos describen un enfoque poco tecnológico y de materiales naturales en los primeros años. Es una orientación de sus escuelas; en casa cada familia decide."}, {"q": "¿Desde qué edad se usan estos juguetes?", "a": "Según el vendedor, el Sweety Fox y el arcoíris de small foot son desde 12 meses y 1 año, y Magna-Tiles Clear Colors y Geomag Classic, desde 3 años. El material de aula de la American Montessori Society para educación infantil cubre de 2½ a 6 años."}]},
  ],
  "juguetes-viaje-coche-avion-ninos-guia": [
    { text: "Un trayecto largo con niños se lleva mejor con cuatro o cinco cosas bien elegidas que con una mochila llena de juguetes que se caen, hacen ruido o se pierden bajo el asiento. En esta guía te damos cinco criterios para elegir juguetes de viaje, qué llevar en coche, avión o tren según la edad y cómo repartirlos durante el trayecto. Todas las recomendaciones salen de nuestro catálogo, con la edad indicada por el fabricante y sin precios, que cambian a diario." },
    { heading: "Nuestras 3 recomendaciones rápidas", text: "Si tienes poco tiempo, estas tres opciones cubren desde el primer año hasta la primaria y caben en una bolsa de mano:", picks: [{ asin: "B0CX4RLCXW", name: "Magna-Tiles microMAGS Set de Viaje 26 piezas", text: "26 piezas magnéticas en una lata metálica que sirve de caja y de base para construir. Desde 3 años." }, { asin: "B008EK6XEK", name: "Dobble", text: "55 cartas, 5 minijuegos y de 2 a 8 jugadores, con partidas de unos 15 minutos. Desde 6 años." }, { asin: "B0CL7N2D8C", name: "Joyreal Busy Board Montessori con 10 interruptores y 19 LED", text: "Tablero sensorial de madera, portátil, para trabajar la motricidad fina. De 1 a 3 años; funciona con pilas." }] },
    { heading: "Cinco criterios para elegir un juguete de viaje", text: "Un juguete que funciona en el salón puede ser una mala idea en un asiento trasero. Antes de meterlo en la bolsa, comprueba cinco cosas:", list: ["Que se pueda usar en el regazo o sobre una bandeja pequeña, sin necesitar una mesa ni mucho espacio.", "Que tenga pocas piezas sueltas o un contenedor que sirva también de base de juego: lo que cae al suelo del coche rara vez se recupera.", "Que sea silencioso o, al menos, tolerable para el resto de pasajeros durante horas.", "Que se pueda repetir: mejor un juego abierto que se juega de muchas maneras que un juguete que se agota en diez minutos.", "Que sea adecuado para la edad: en viaje es más difícil vigilar de cerca, así que conviene respetar la edad recomendada por el fabricante y evitar piezas pequeñas en niños que se las llevan a la boca."] },
    { heading: "Qué llevar según la edad", text: "Esta tabla resume la selección. Debajo tienes el análisis de cada opción, con sus ventajas y sus puntos débiles.", table: { headers: ["Edad", "Qué llevar", "Por qué funciona", "Qué vigilar"], rows: [["Desde 12 meses", "Juego de pesca de tela hahaland", "Todo de tela, sin piezas pequeñas, y el tapete se cierra como bolsa", "La caña blanda necesita ayuda del adulto al principio"], ["1-3 años", "Busy board Joyreal", "Interruptores y luces para la motricidad fina, de tamaño portátil", "Necesita pilas y tiene luces"], ["3-5 años", "Magna-Tiles microMAGS de viaje", "La lata funciona como base magnética para construir", "Piezas pequeñas: supervisar y no dejar caer al suelo"], ["Desde 6 años", "Dobble", "Se juega en pocos minutos y con varios jugadores", "Hace falta una superficie plana para las cartas"]] } },
    { heading: "Magna-Tiles microMAGS de viaje: construir sin perder piezas", text: "Es la versión de bolsillo de las Magna-Tiles: 26 piezas pequeñas, 12 cuadrados y 14 triángulos, dentro de una lata metálica. Lo más útil para viajar es que la lata hace de caja y de base magnética, de modo que se puede construir en el coche, en el avión o en la mesa de un restaurante sin que las piezas rueden. Las piezas son compatibles con el resto de sets Magna-Tiles, así que se pueden ampliar con lo que ya haya en casa. Es una buena puerta de entrada a la construcción magnética que explicamos en nuestra guía sobre sus beneficios educativos.", pros: ["Formato de viaje con lata que sirve de base", "Compatible con los demás sets Magna-Tiles", "Materiales sin BPA, según la ficha del producto", "Desde 3 años"], cons: ["Las piezas son pequeñas: menos espectacular que el set clásico", "Lo vende un vendedor externo, aunque lo envía Amazon"], cta: { asin: "B0CX4RLCXW", label: "Ver Magna-Tiles microMAGS en Amazon →" }, links: [{ href: "/tienda/construccion-lego/magna-tiles-micromags-viaje-26-piezas", text: "Ficha completa de Magna-Tiles microMAGS" }, { href: "/blog/construccion-magnetica-beneficios-educativos", text: "Construcción magnética: beneficios educativos" }] },
    { heading: "Dobble: el juego de cartas que cabe en un bolsillo", text: "Entre dos cartas cualesquiera del mazo siempre hay un único símbolo en común, y gana la carta quien lo encuentra y lo nombra primero. Se explica en un minuto, admite de 2 a 8 jugadores y trae cinco minijuegos con las mismas cartas, por lo que sirve tanto para dos hermanos en el asiento trasero como para toda la familia en una sala de espera. Trabaja la atención visual y los reflejos y las partidas son cortas, de unos 15 minutos.", pros: ["Reglas muy sencillas, desde 6 años", "De 2 a 8 jugadores y cinco minijuegos", "Partidas de unos 15 minutos", "Ocupa muy poco espacio en la bolsa"], cons: ["Hace falta una superficie plana y algo de sitio para jugar", "Puede generar discusiones si dos jugadores dicen el símbolo a la vez"], cta: { asin: "B008EK6XEK", label: "Ver Dobble en Amazon →" }, links: [{ href: "/tienda/juegos-mesa-educativos/dobble-juego-cartas-asmodee-velocidad-atencion", text: "Ficha completa de Dobble" }, { href: "/blog/juegos-cartas-educativos-familia", text: "Juegos de cartas educativos para jugar en familia" }] },
    { heading: "Para los más pequeños: busy board y pesca de tela", text: "Con niños de 1 a 3 años lo importante es que el juguete sea seguro y silencioso. El Busy Board de Joyreal es un tablero de madera con 10 tipos de interruptores, botones y palancas que encienden 19 luces LED; es lo bastante compacto para llevarlo de viaje, tiene los bordes lisos y los elementos fijados al tablero, aunque funciona con pilas y las luces lo alejan de un juguete Montessori puro. Como alternativa sin electrónica, el juego de pesca de tela de hahaland incluye caña, 15 peces, 5 cubos apilables y un tapete que se cierra como bolsa: todo de poliéster suave, sin piezas pequeñas, desde los 12 meses.", pros: ["Busy board: portátil y con bordes lisos", "Pesca de tela: sin piezas pequeñas y con tapete-bolsa", "Los dos trabajan la coordinación mano-ojo y la motricidad fina"], cons: ["El busy board necesita pilas y tiene luces", "La caña blanda de la pesca requiere ayuda al principio"], cta: { asin: "B0CL7N2D8C", label: "Ver el busy board Joyreal en Amazon →" }, links: [{ href: "/tienda/juguetes-montessori/joyreal-busy-board-montessori-19-led", text: "Ficha del busy board Joyreal" }, { href: "/tienda/juguetes-montessori/hahaland-juego-pesca-tela-montessori", text: "Ficha del juego de pesca de tela hahaland" }, { href: "/blog/juguetes-0-2-anos-desarrollo", text: "Juguetes de 0 a 2 años: guía por etapas de desarrollo" }] },
    { heading: "Cómo repartirlo durante el trayecto", list: ["No lo saques todo al salir: lleva el material en una bolsa de mano, no en la maleta facturada, y ve dando una cosa cada vez que el niño se aburra.", "Guarda una sorpresa para el último tramo, que suele ser el más difícil.", "Alterna actividades tranquilas con otras más activas: un juego de cartas, luego construir, luego mirar por la ventanilla.", "En coche, para a repartir o recoger el material si hace falta: es más seguro que girarse mientras se conduce.", "Aprovecha para jugar tú también: los juegos de varios jugadores como Dobble hacen más corto el trayecto para todos.", "Antes de salir, cuenta las piezas de los sets de construcción y revisa las pilas del busy board."] },
    { heading: "Más guías relacionadas", links: [{ href: "/blog/mejores-juegos-mesa-familia", text: "Los mejores juegos de mesa para jugar en familia" }, { href: "/blog/mejores-juguetes-4-anos", text: "Los mejores juguetes para niños de 4 años" }, { href: "/tienda/construccion-lego", text: "Ver construcción y LEGO" }, { href: "/tienda/juegos-mesa-educativos", text: "Ver juegos de mesa educativos" }] },
    { faqs: [{ q: "¿Qué juguetes llevar en avión con niños?", a: "Los que caben en una bolsa de mano, no hacen ruido y se pueden usar sobre las rodillas: un juego de cartas como Dobble, un set de construcción magnética en formato viaje como Magna-Tiles microMAGS o, para los más pequeños, un juego de tela. Llévalos en cabina, no en la maleta facturada." }, { q: "¿Qué juegos sirven para el coche sin pantallas?", a: "Los de cartas, la construcción magnética con base propia y los juguetes sensoriales portátiles para los más pequeños. Conviene que sean silenciosos y que no tengan muchas piezas sueltas que puedan caer al suelo del vehículo." }, { q: "¿Las piezas de Magna-Tiles microMAGS valen con otros sets de la marca?", a: "Según la ficha del producto, sí: son compatibles con el resto de sets Magna-Tiles, de modo que se pueden combinar con los que ya tengas en casa." }, { q: "¿Desde qué edad es adecuado cada juguete de esta guía?", a: "La pesca de tela, desde los 12 meses; el busy board, de 1 a 3 años; Magna-Tiles microMAGS, desde 3 años; y Dobble, desde 6 años. Respeta siempre la edad indicada por el fabricante." }, { q: "¿Cuántos juguetes conviene llevar en un viaje largo?", a: "Pocos y variados: tres o cuatro opciones de tipos distintos suelen funcionar mejor que muchos juguetes parecidos. Lo importante es repartirlos durante el trayecto en lugar de sacarlos todos a la vez." }] },
  ],
  "juguetes-stem-sin-pantallas-ideas-por-edad": [
    {"text": "Los juguetes STEM no necesitan pantalla para enseñar. Hay robots que se programan con botones y tarjetas, kits de ciencia con materiales reales y sets de construcción que trabajan la ingeniería con las manos. Esta guía reúne ocho opciones de nuestro catálogo para niños de 3 a 12 años, con lo bueno y lo malo de cada una y la edad que indica el fabricante. No ponemos precios porque cambian a diario."},
    {"heading": "Por qué tiene sentido una opción sin pantalla", "text": "Las directrices de la OMS para menores de 5 años, resumidas por la OPS en 2019, dan valor al tiempo sedentario de calidad con un adulto y sin pantallas: leer, contar cuentos, cantar o hacer puzles. Un juguete que se juega con un adulto al lado y sin pantalla encaja en ese hueco. Si quieres los límites de pantalla por edad según la OMS y la AEP, los tienes en nuestra guía sobre tiempo de pantalla.", "links": [{"href": "/blog/tiempo-pantalla-ninos-alternativas-juguetes", "text": "Tiempo de pantalla en niños: qué recomiendan la AEP y la OMS"}]},
    {"heading": "Nuestras 3 recomendaciones rápidas", "text": "Si solo vas a comprar una cosa, estas tres cubren tres edades distintas y no necesitan pantalla:", "picks": [{"asin": "B01A5YMCH4", "name": "Learning Resources Code & Go Ratón Robot Colby", "text": "Se monta un laberinto con 83 piezas y se programa al ratón paso a paso con tarjetas. De 4 a 8 años; funciona con 3 pilas AAA."}, {"asin": "B086S1DXNT", "name": "Clementoni Super Doc Robot Educativo Programable", "text": "Robot de iniciación que se programa con botones y cartas de retos, con disfraces de dragón, mago, hada y caballero. Desde 5 años."}, {"asin": "B0FPXDRV4H", "name": "LEGO Technic Cohete del Sistema de Lanzamiento Espacial Artemis 42221", "text": "632 piezas y una manivela que recrea la separación del cohete en tres fases. Desde 9 años."}]},
    {"heading": "Qué elegir según la edad", "text": "La tabla resume la selección. Debajo tienes el análisis de cada opción, con sus puntos débiles.", "table": {"headers": ["Edad", "Qué elegir", "Qué trabaja", "Qué vigilar"], "rows": [["3-5 años", "Magna-Tiles Clear Colors y regletas Goula", "Geometría, visión espacial y sentido numérico", "Piezas pequeñas en las regletas si hay hermanos menores"], ["4-8 años", "Ratón robot Colby", "Programación secuencial con tarjetas", "Necesita 3 pilas AAA y lo superan pronto los mayores de 8"], ["5-8 años", "Robot Clementoni Super Doc y kit de ciencia Thames & Kosmos", "Programación con botones y experimentos de química sencillos", "Disfraces de cartón delicados; instrucciones del kit sobre todo en inglés"], ["4-7 años", "Ubongo Junior", "Pensamiento espacial y rapidez", "Es un juego de mesa: hace falta jugar acompañado"], ["9-12 años", "LEGO Technic Cohete Artemis y libro Ingeniería Increíble", "Ingeniería, mecánica y paciencia", "632 piezas; algunos proyectos del libro piden herramientas y ayuda adulta"]]}},
    {"heading": "De 3 a 5 años: construir y contar con las manos", "text": "A estas edades la ciencia es manipular. Las Magna-Tiles Clear Colors son 32 piezas translúcidas, 16 cuadrados y 16 triángulos, que se atraen entre sí y permiten construir en dos y tres dimensiones desde los 3 años; son piezas del set original y compatibles con los demás sets de la marca, aunque 32 piezas se quedan cortas para estructuras grandes. Las regletas Goula 10x10 son 300 regletas de madera con una guía pedagógica para entender los números, descomponerlos y hacer las primeras operaciones; sin un reto propuesto por un adulto pueden quedarse en un juego de construcción.", "pros": ["Magna-Tiles: piezas translúcidas resistentes y compatibles con otros sets de la marca", "Regletas: caja de madera, guía pedagógica y uso de los 3 a los 8 años"], "cons": ["Magna-Tiles: 32 piezas se quedan cortas para construcciones grandes", "Regletas: piezas pequeñas, vigilar si hay hermanos menores de 3 años"], "cta": {"asin": "B000CBSNKQ", "label": "Ver Magna-Tiles Clear Colors en Amazon →"}, "links": [{"href": "/tienda/construccion-lego/magna-tiles-clear-colors-32-piezas", "text": "Ficha de Magna-Tiles Clear Colors"}, {"href": "/tienda/juguetes-montessori/goula-regletas-10x10-300-piezas-madera", "text": "Ficha de las regletas Goula"}, {"href": "/blog/construccion-magnetica-beneficios-educativos", "text": "Construcción magnética: beneficios educativos"}]},
    {"heading": "De 4 a 8 años: programar sin pantalla", "text": "El ratón Colby de Learning Resources enseña la idea básica de programar: dar órdenes en orden. El niño construye el laberinto con 83 piezas, elige las tarjetas y el ratón las ejecuta hasta llegar al queso. El robot Clementoni Super Doc es parecido pero más sencillo: se programa con botones y cartas de juego, admite uno o dos jugadores y se puede disfrazar de dragón, mago, hada o caballero. Los dos son de iniciación, así que los niños mayores los agotan pronto. Colby necesita 3 pilas AAA y los disfraces del Clementoni son de cartón, por lo que no aguantan un trato brusco.", "pros": ["Los dos enseñan secuencias sin pantalla", "Se pueden jugar acompañado de un adulto o entre hermanos", "Colby incluye tarjetas y laberintos para ir subiendo de dificultad"], "cons": ["Son de iniciación: los mayores de 8 años los superan", "Colby necesita pilas AAA", "Los disfraces del Clementoni son de cartón"], "cta": {"asin": "B01A5YMCH4", "label": "Ver el ratón Colby en Amazon →"}, "links": [{"href": "/tienda/juguetes-stem/learning-resources-raton-robot-colby", "text": "Ficha del ratón robot Colby"}, {"href": "/tienda/juguetes-stem/clementoni-super-doc-robot-programable", "text": "Ficha del robot Clementoni Super Doc"}, {"href": "/blog/introduccion-programacion-ninos", "text": "Introducción a la programación para niños"}]},
    {"heading": "De 5 a 8 años: ciencia con material y un puzle", "text": "El Kids First Science Kit de Thames & Kosmos propone 12 experimentos de química pensados para pequeños, con herramientas de tamaño infantil y un manual a todo color de 28 páginas; requiere supervisión adulta y sus instrucciones vienen sobre todo en inglés, algo que hay que contar si el niño aún no lee. Como alternativa de mesa, Ubongo Junior consiste en completar un tablero con piezas geométricas antes que los demás; es para 4 a 7 años y de 1 a 4 jugadores.", "pros": ["Thames & Kosmos: 12 experimentos seguros y herramientas de tamaño infantil", "Ubongo Junior: partidas rápidas para jugar en familia"], "cons": ["Thames & Kosmos: supervisión adulta e instrucciones sobre todo en inglés", "Ubongo Junior solo funciona si hay con quién jugar"], "cta": {"asin": "B0DSCJFN67", "label": "Ver el Kids First Science Kit en Amazon →"}, "links": [{"href": "/tienda/libros-educativos/thames-kosmos-kids-first-science-kit", "text": "Ficha del Kids First Science Kit"}, {"href": "/tienda/juegos-mesa-educativos/ubongo-junior-asmodee-puzzle-rapido", "text": "Ficha de Ubongo Junior"}, {"href": "/blog/mejores-kits-ciencia-ninos", "text": "Los mejores kits de ciencia para niños"}]},
    {"heading": "De 9 a 12 años: ingeniería con paciencia", "text": "El cohete LEGO Technic Artemis 42221 tiene 632 piezas, está desarrollado con la NASA y la ESA e incluye una manivela que recrea la separación en tres fases del lanzamiento, además de un panel informativo y cuatro nanofiguras. Es más una maqueta que un juguete de jugar y pide paciencia. El libro Ingeniería Increíble, de Rob Beattie, reúne 35 proyectos de ingeniería estructural, mecánica y eléctrica con objetos cotidianos, desde 10 años; algunos proyectos necesitan herramientas y la ayuda de un adulto.", "pros": ["Cohete: mecanismo que enseña cómo funciona la separación por fases", "Libro: 35 proyectos con materiales cotidianos"], "cons": ["Cohete: 632 piezas, requiere paciencia y es más maqueta que juguete", "Libro: para 10-12 años; algunos proyectos piden herramientas y ayuda adulta"], "cta": {"asin": "B0FPXDRV4H", "label": "Ver el cohete LEGO Technic Artemis en Amazon →"}, "links": [{"href": "/tienda/construccion-lego/lego-technic-cohete-nasa-artemis-42221", "text": "Ficha del cohete LEGO Technic Artemis"}, {"href": "/tienda/libros-educativos/ingenieria-increible-35-proyectos-ideaka", "text": "Ficha de Ingeniería Increíble"}, {"href": "/blog/robotica-ninos-primeros-pasos", "text": "Robótica para niños: primeros pasos"}]},
    {"heading": "Cómo sacarles partido en casa", "list": ["Juega tú también los primeros días: un robot de iniciación o un puzle se aprenden en diez minutos con alguien al lado.", "Plantea un reto concreto, como llegar al queso con un solo giro o construir un puente que aguante un coche de juguete, en lugar de dejar el material sin objetivo.", "Guarda las piezas en cajas con etiquetas para que el niño pueda empezar solo.", "Respeta la edad indicada por el fabricante y retira las piezas pequeñas si hay niños menores de 3 años en casa.", "Si el juguete usa pilas, deja las de repuesto a mano para que no se acabe el juego a mitad de un reto."]},
    {"heading": "Más guías relacionadas", "links": [{"href": "/blog/juguetes-stem-casa-sin-comprar", "text": "Juguetes STEM en casa sin comprar nada"}, {"href": "/blog/juguetes-stem-ninos-8-anos", "text": "Juguetes STEM para niños de 8 años"}, {"href": "/tienda/juguetes-stem", "text": "Ver juguetes STEM y ciencia"}, {"href": "/tienda/construccion-lego", "text": "Ver construcción y LEGO"}]},
    {"faqs": [{"q": "¿Qué juguetes STEM no necesitan pantalla?", "a": "Los robots de iniciación que se programan con botones o tarjetas, como el ratón Colby de Learning Resources o el robot Clementoni Super Doc, los sets de construcción magnética o de ladrillos, los kits de experimentos con materiales reales y los libros de proyectos."}, {"q": "¿Desde qué edad se puede empezar a programar sin pantalla?", "a": "Según los fabricantes, el ratón Colby empieza a los 4 años y el robot Clementoni Super Doc a los 5. Antes de esa edad, la construcción libre con piezas magnéticas o regletas ya trabaja ideas que se usan después al programar, como el orden y la secuencia."}, {"q": "¿Los kits de ciencia son seguros para niños pequeños?", "a": "Respeta la edad indicada por el fabricante y mantén la supervisión de un adulto en los experimentos de química. El Kids First Science Kit de Thames & Kosmos está pensado para desde 5 años y tiene herramientas de tamaño infantil."}, {"q": "¿Qué regalo STEM sin pantalla es mejor para un niño de 10 años?", "a": "Para quien disfruta construyendo, el cohete LEGO Technic Artemis 42221 o el libro Ingeniería Increíble, de 10 a 12 años. Depende de si prefiere seguir unas instrucciones paso a paso o inventar proyectos con objetos cotidianos."}, {"q": "¿Cuántos juguetes STEM hacen falta?", "a": "Con uno o dos bien elegidos para la edad suele bastar. Es preferible un juguete que admita varios retos a muchos que se agotan en una tarde."}]},
  ],
  "puzzle-infantil-como-elegir-por-edad-piezas": [
    {
      "text": "Un puzzle demasiado difícil se abandona a los cinco minutos y uno demasiado fácil se termina sin interés. La edad que indica el fabricante en la caja sirve de punto de partida, pero lo que decide es qué ha montado ya el niño sin ayuda y con ganas de repetir. Esta guía ordena las opciones por etapas y cita fichas del catálogo; las edades que aparecen son las que figuran en cada ficha de Amazon."
    },
    {
      "heading": "Para los más pequeños: encajables de pocas piezas",
      "text": "Los primeros puzzles son tableros de madera o cartón rígido con piezas grandes que se agarran con toda la mano o con un pomo. El objetivo es encajar la pieza en su hueco, no completar una imagen. Fíjate en que la madera esté bien lijada y en que el fabricante indique la edad mínima y el marcado CE, porque a esta edad todo se lleva a la boca.",
      "picks": [
        {
          "asin": "B00HWHNNRG",
          "name": "Melissa & Doug - Puzzle Madera De Animales del Safari",
          "text": "Puzzle de madera con animales del safari: es del tipo de encajable que presenta la ficha como apoyo a la concentración y a la motricidad fina."
        },
        {
          "asin": "B0FF4FGD9T",
          "name": "BONNYCO Pack 16 Puzzle Madera de 4 Piezas, Regalos Cumpleaños Niños Colegio",
          "text": "Pack de 16 puzzles de madera de 4 piezas cada uno, de 14,5 x 14,5 cm, para niños desde los 10 meses según la ficha. Al ser de pocas piezas, permite ir rotando y renovar el interés."
        }
      ],
      "links": [
        {
          "href": "/blog/seguridad-juguetes-marcado-ce-edad-piezas-pequenas",
          "text": "Seguridad de los juguetes: marcado CE, edad y piezas pequeñas"
        }
      ]
    },
    {
      "heading": "De los 3 años: puzzles de suelo",
      "text": "Cuando el niño ya encaja piezas sueltas, un puzzle de suelo con 40 o 50 piezas grandes resulta cómodo: se monta tumbado, ocupa más espacio y las piezas se manejan bien. Mide el hueco disponible, porque una vez montado puede ocupar buena parte de una mesa o de un rincón.",
      "picks": [
        {
          "asin": "B0HFM3YZQJ",
          "name": "Puzzle de Suelo Infantil Desde 3 años, 48 Piezas Animales Marinos",
          "text": "Puzzle infantil de 48 piezas que forman una escena submarina con animales y plantas marinas, indicado desde los 3 años en la ficha."
        }
      ]
    },
    {
      "heading": "De los 5 o 6 años: 100 piezas y láminas conocidas",
      "text": "A partir de esta edad un puzzle de 100 piezas es un reto razonable para quien ya sigue reglas y tiene paciencia. Un tema que le guste al niño ayuda a mantener la atención, y los mapas o ilustraciones con zonas bien diferenciadas facilitan empezar por los bordes y ordenar por colores.",
      "picks": [
        {
          "asin": "B0B3DQ2BCM",
          "name": "Ravensburger - Mapa del Mundo, Puzzle niños 6 años, Puzzle 100 Piezas XXL",
          "text": "Puzzle de 100 piezas con un mapa del mundo, de la serie para 6 años de la marca; un mapa permite agrupar por continentes y colores."
        },
        {
          "asin": "B0CHFB6W7D",
          "name": "Trefl - Puzzle 100 Elementos, El alegre mundo de Bluey, 5+",
          "text": "Puzzle de 100 piezas de Bluey, de 410 x 275 mm una vez montado, recomendado para 5 años o más según la ficha."
        }
      ]
    },
    {
      "heading": "Cómo ayudar sin montar el puzzle por el niño",
      "list": [
        "Empieza por las piezas de borde y por las esquinas: dan un marco al que ir añadiendo el resto.",
        "Agrupa por colores en bandejas o tapas de cajas antes de intentar encajar.",
        "Deja la lámina de la caja a la vista, pero que sea el niño quien decida qué pieza prueba.",
        "Si se atasca, señala una zona en lugar de una pieza concreta.",
        "Guarda cada puzzle en su caja o en una bolsa con cierre para que no se mezclen."
      ]
    },
    {
      "heading": "Seguridad y edad",
      "text": "Respeta la edad mínima del fabricante y comprueba que el producto lleve marcado CE. Los puzzles para menores de tres años no deben tener piezas pequeñas que puedan tragarse; si hay hermanos mayores en casa, guarda aparte los de muchas piezas."
    },
    {
      "faqs": [
        {
          "q": "¿Cuántas piezas debe tener el primer puzzle?",
          "a": "Los primeros encajables llevan entre dos y seis piezas grandes. Cuando el niño los completa sin ayuda se puede pasar a puzzles de unas 20 o 30 piezas y después a los de suelo."
        },
        {
          "q": "¿Es mejor un puzzle de madera o de cartón?",
          "a": "La madera aguanta más el uso y se manipula bien a edades tempranas; el cartón permite más piezas y láminas más detalladas. Para empezar, la madera suele ser más cómoda; para montar con láminas, el cartón."
        },
        {
          "q": "¿Ayudan los puzzles al desarrollo?",
          "a": "Trabajan la observación, la coordinación de la mano y la paciencia. Son una actividad útil dentro del juego, sin que sustituyan a otras formas de jugar."
        }
      ]
    }
  ],
  "primer-instrumento-musical-infantil-que-elegir": [
    {
      "text": "Los instrumentos de juguete valen para descubrir el ritmo y el sonido, pero no todos sirven igual. Un xilófono mal afinado desanima y un instrumento con volumen fijo cansa a toda la casa. Esta guía ordena los más habituales por edad y cita fichas del catálogo; las edades y las características son las que indica cada ficha de Amazon."
    },
    {
      "heading": "Xilófonos: el primer instrumento más fácil",
      "text": "Un xilófono o metalófono permite tocar una nota con cada golpe y reconocer que unas suenan más graves y otras más agudas. Mira que las notas estén afinadas, que las baquetas sean de un tamaño manejable y que el instrumento no se desmonte con los golpes.",
      "picks": [
        {
          "asin": "B07JZ6XRRS",
          "name": "Vilac Xilófono arcoíris de Madera con 2 Baquetas",
          "text": "Xilófono de madera con teclas de colores y dos baquetas incluidas, de formato clásico."
        },
        {
          "asin": "B0G751JBM9",
          "name": "Eichhorn Música Xilófono para niños con 8 Tonos, mazo y Libro de Canciones con 5 Canciones",
          "text": "Xilófono de 8 tonos con varillas de metal de colores, que según la ficha permite tocar melodías sencillas; incluye mazo y libro de canciones."
        }
      ]
    },
    {
      "heading": "Tambores: ritmo sin preocuparse por afinar",
      "text": "El tambor es el instrumento más directo: el niño golpea y escucha. Es el más ruidoso, así que conviene valorar dónde se va a tocar. Una correa para colgarlo facilita tocar de pie, y las baquetas gruesas se agarran mejor a edades tempranas.",
      "picks": [
        {
          "asin": "B09P46X4PJ",
          "name": "Small Foot Tambor Groovy Beats, instru. Infantil, a Partir de 3 años, de Madera, edu. Musical",
          "text": "Tambor de madera con dos baquetas, de la marca small foot y indicado a partir de 3 años en la ficha."
        }
      ]
    },
    {
      "heading": "Pianos y teclados: para empezar a leer notas",
      "text": "Un piano de juguete sirve cuando el niño ya quiere reproducir una melodía y no solo hacer ruido. Comprueba cuántas teclas tiene, si se pueden tocar a la vez y si permite bajar el volumen. Un modelo con libro de canciones ayuda a empezar.",
      "picks": [
        {
          "asin": "B0FL2J94LG",
          "name": "Diset - Yo aprendo a Tocar el Piano, Juego Educativo a Partir de 5 años",
          "text": "Piano infantil de la marca Diset, para aprender a tocar las primeras canciones a partir de 5 años según la ficha."
        }
      ]
    },
    {
      "heading": "Guitarras de juguete",
      "text": "Una guitarra de juguete tiene un tamaño y un tipo de cuerdas muy distintos de una real. Las de cuerdas de nailon suenan más suaves y son más cómodas para unos dedos pequeños. Valora si el niño quiere solo hacerla sonar o si hay interés en aprender, porque para eso hará falta un instrumento de verdad y un profesor.",
      "picks": [
        {
          "asin": "B0DD38B4QV",
          "name": "Lexibook, Stitch Mi Primera Guitarra, K200D",
          "text": "Guitarra infantil de 53 cm con 6 cuerdas de nailon, indicada en la ficha para manos pequeñas."
        }
      ]
    },
    {
      "heading": "Qué mirar antes de comprar",
      "list": [
        "La edad mínima del fabricante y el marcado CE.",
        "Que el volumen sea soportable o que se pueda regular si es electrónico.",
        "Que las notas estén afinadas y que el instrumento no sea frágil.",
        "Qué incluye: baquetas, mazos, libro de canciones.",
        "El espacio disponible para guardarlo y el lugar donde se va a tocar."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Cuál es el mejor primer instrumento para un niño pequeño?",
          "a": "Uno de percusión sencilla, como un xilófono, unas maracas o un tambor. Permiten descubrir ritmo y sonido sin necesidad de técnica."
        },
        {
          "q": "¿Sirven los instrumentos de juguete para aprender música?",
          "a": "Son una puerta de entrada: despiertan el oído y el ritmo. Para aprender un instrumento hará falta uno real y un profesor."
        },
        {
          "q": "¿Cómo evitar que el ruido sea un problema?",
          "a": "Elige instrumentos de sonido suave, como el xilófono, o fija un momento y un lugar para tocar. En los electrónicos, comprueba que se pueda bajar el volumen."
        }
      ]
    }
  ],
  "tren-de-madera-o-circuito-de-coches-que-regalar": [
    {
      "text": "Un tren de vías de madera, una pista flexible de coches y unos vehículos de obras se regalan por motivos parecidos y se juegan de formas muy distintas. Esta guía compara las tres familias: qué edad piden, cuánto espacio ocupan y si necesitan pilas. Las edades y características son las de cada ficha de Amazon, y las citamos como referencia."
    },
    {
      "heading": "Trenes de madera: construir el recorrido",
      "text": "El juego consiste en montar las vías y empujar o conducir el tren. Si el set es compatible con vías de otras marcas, se puede ampliar poco a poco. Comprueba si las locomotoras llevan pilas o se empujan a mano y qué incluye el set: puentes, estaciones, figuras.",
      "picks": [
        {
          "asin": "B07J9NXMQC",
          "name": "Tiny Land Tren Juguete, 39Pcs Trenes de Juguetes & Pistas Madera para Niños",
          "text": "Set de 39 piezas con tren de madera para empujar, sin pilas, según la ficha."
        },
        {
          "asin": "B0D9LXKVNN",
          "name": "SYNCFUN 60 Piezas Tren Madera Juguete Montessori para Edades de 3 4 5 6 7 Años, Tren de",
          "text": "Set de ingeniería de 60 piezas con vías, 3 trenes magnéticos y un carro de carga, para 3 años o más según la ficha."
        },
        {
          "asin": "B0FY61SCVC",
          "name": "25 Piezas vías Tren Madera compatibles Marcas Principales Rectos curvos",
          "text": "25 vías rectas y curvas para ampliar un tren de madera; la ficha, redactada por el vendedor, indica que son compatibles con las principales marcas, algo que conviene confirmar antes de mezclar piezas."
        }
      ]
    },
    {
      "heading": "Pistas flexibles de coches: montar y lanzar",
      "text": "Una pista flexible se pliega, se enrolla y se adapta a la habitación, y sirve a niños que disfrutan viendo correr los coches. Mira cuántos coches incluye, si lleva pilas, si hay que fijarla a una pared o al suelo y cuánto espacio ocupa montada.",
      "picks": [
        {
          "asin": "B0FDBKJVSF",
          "name": "Roll&Race Pista de Coches para Niños, Circuito Flexible y Enrollable 400 cm",
          "text": "Pista de carreras flexible y enrollable de 4 metros, de la marca Roll&Race, según la ficha."
        }
      ]
    },
    {
      "heading": "Vehículos de obras: juego de arena y de suelo",
      "text": "Excavadoras, volquetes y camiones sirven para jugar en el suelo, en el jardín o con arena. Fíjate en el tamaño y en el material: los de plástico duro o metal aguantan golpes, y los de ruedas libres ruedan sin pilas.",
      "picks": [
        {
          "asin": "B0CMHCQMCT",
          "name": "Dickie Toys- Vehículos de Obras Volvo Set Construcción, 3 Vehículos Juguete (Excavadora, Pala",
          "text": "Set de tres vehículos de obras Volvo de la marca Dickie para jugar en el suelo o en la arena."
        }
      ]
    },
    {
      "heading": "Cómo elegir",
      "list": [
        "Para los más pequeños, vehículos grandes y resistentes que se empujan.",
        "Para los mayores, vías o pistas montables, que dan más juego.",
        "Si ya hay vías en casa, comprueba la compatibilidad antes de comprar más.",
        "Cuenta las pilas y el cargador como parte del precio de compra.",
        "Mide el espacio donde se jugará: un circuito montado ocupa mucho."
      ]
    },
    {
      "text": "En todos los casos, respeta la edad mínima indicada por el fabricante y revisa el aviso de piezas pequeñas.",
      "links": [
        {
          "href": "/blog/seguridad-juguetes-marcado-ce-edad-piezas-pequenas",
          "text": "Seguridad de los juguetes: marcado CE, edad y piezas pequeñas"
        }
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Es mejor un tren de madera o uno eléctrico?",
          "a": "Depende de la edad. El de madera, que se empuja, es sencillo y no necesita pilas; el eléctrico da más movimiento, pero requiere pilas o carga."
        },
        {
          "q": "¿Se pueden mezclar vías de marcas distintas?",
          "a": "A veces. Algunas marcas son compatibles entre sí y otras no, así que conviene comprobarlo antes de comprar y no fiarse solo de la foto."
        },
        {
          "q": "¿Qué circuito es mejor para empezar?",
          "a": "Uno con pocas piezas y un montaje claro. Si al niño le gusta, se amplía después con más piezas."
        }
      ]
    }
  ],
  "cocinita-o-supermercado-de-madera-que-elegir": [
    {
      "text": "Una cocinita y una tienda ofrecen el mismo tipo de juego, el de imitar lo que el niño ve hacer en casa, pero ocupan espacios distintos y piden accesorios distintos. Esta guía ayuda a decidir entre las dos familias antes de mirar modelos. Las edades y características son las que figuran en cada ficha de Amazon."
    },
    {
      "heading": "Cocinitas: cocinar, servir y limpiar",
      "text": "Una cocina de juguete sirve sobre todo para el juego de rol dentro de casa: preparar comida, poner la mesa, lavar los platos. Los modelos de madera suelen pesar más y tener más fondo, así que conviene medir el hueco, mirar la altura frente a la del niño y revisar si el montaje exige herramientas.",
      "picks": [
        {
          "asin": "B0CKBZBDPB",
          "name": "WOOMAX Cocinita de madera, Cocina de juguete eléctrica, 60x30x85 cm, Fregadero de juguete, Lavadora",
          "text": "Cocinita de madera de la marca Woomax, recomendada a partir de 3 años según la ficha."
        },
        {
          "asin": "B0F8JDWMNX",
          "name": "mamabrum Cocina Infantil de Madera Montessori con microondas y Horno sonoros",
          "text": "Cocina de madera con horno, microondas y mandos sonoros, de la marca mamabrum; es un modelo con accesorios y sonidos, que conviene valorar si se prefiere un juego más silencioso."
        },
        {
          "asin": "B0CS53B8Q7",
          "name": "Mamabrum Cocina de Juguete para Niños de Madera con Luces LED - Juguetes Cocina Niños Interactiva",
          "text": "Cocina de madera con luces cuya altura se ajusta en dos niveles, según la ficha, de modo que se adapta al crecimiento del niño. Se vende por un tercero en Amazon.es."
        }
      ]
    },
    {
      "heading": "Tiendas y supermercados: comprar, vender y contar",
      "text": "Una tienda mueve al niño a hacer de vendedor y de cliente, algo que se juega mejor entre dos. Fíjate en si trae caja registradora, estantes, alimentos y cestas, y en el espacio que ocupa. Un modelo compacto cabe en un rincón y se guarda con más facilidad.",
      "picks": [
        {
          "asin": "B0HKJHD7WD",
          "name": "Mamabrum Tienda de madera para niños con caja registradora 38 accesorios 3+",
          "text": "Tienda de madera con caja registradora, 4 ganchos de metal y comestibles, de la marca mamabrum."
        },
        {
          "asin": "B0HDCSV6CV",
          "name": "small foot Tienda de Juguete compacta, de Madera y Color Azul, con Techo de Tela, a Partir de 3 años",
          "text": "Tienda compacta de madera de small foot, con mostrador, tres escalones, estantería, techo de tela desmontable y superficies de pizarra, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué mirar antes de comprar",
      "list": [
        "Las medidas montado y el espacio que hay en casa.",
        "La edad mínima del fabricante y el marcado CE.",
        "Si los accesorios van incluidos o se venden aparte.",
        "Si funciona con pilas, luces o sonidos, y si hay modo silencioso.",
        "Que el montaje esté explicado y no exija varias personas.",
        "Si el niño ya imita tareas de cocina o de compra, que es la señal de que el juguete va a usarse."
      ]
    },
    {
      "text": "Si el interés del niño por este tipo de juego aún no está claro, quizá convenga empezar por un set de cocinar o de compra más pequeño y comprobar si le gusta.",
      "links": [
        {
          "href": "/blog/juego-simbolico-juguetes-por-edad",
          "text": "Juego simbólico: cocinitas, médicos, herramientas y tiendas, por edades"
        }
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Desde qué edad se puede dar una cocinita?",
          "a": "Cada ficha indica la edad mínima del fabricante, que en estos modelos suele ser de 3 años. Los más pequeños pueden empezar antes con sets pequeños, de piezas grandes."
        },
        {
          "q": "¿Qué es mejor, una cocinita o una tienda?",
          "a": "Depende de lo que le guste al niño. La cocinita sirve para el juego solitario o con un adulto; la tienda funciona mejor con dos niños, uno de cliente y otro de vendedor."
        },
        {
          "q": "¿Madera o plástico?",
          "a": "La madera suele durar más y se ve mejor en casa, aunque pesa más y a veces cuesta montarla. El plástico es más ligero. Conviene mirar la ficha del producto concreto."
        }
      ]
    }
  ],
  "juegos-de-cartas-para-jugar-en-familia-con-ninos": [
    {
      "text": "Un juego de cartas es una de las formas más baratas y portátiles de jugar en familia, pero no todos sirven para cualquier edad. Los hay de emparejar, de rapidez, de palabras y cooperativos, y cada tipo pide una destreza distinta. Esta guía ordena los más habituales; las edades y el número de jugadores son los de cada ficha de Amazon."
    },
    {
      "heading": "Para empezar: emparejar y reconocer",
      "text": "Los juegos de emparejar son los más sencillos de explicar. Basta con reconocer colores, números o figuras. Una baraja infantil clásica, como la de familias, sirve a la vez para aprender a esperar el turno y para practicar la memoria.",
      "picks": [
        {
          "asin": "B0013H3JUW",
          "name": "Fournier- Familias 7 Países Baraja de cartas infantil clásica, Multicolor (21966)",
          "text": "Baraja infantil clásica de Familias, de la marca Fournier, con las familias de 7 países."
        },
        {
          "asin": "B005I5M2F8",
          "name": "Mattel Games Juego de Cartas UNO, 7+ años, 2-10 Jugadores",
          "text": "UNO, de Mattel, un juego de emparejar colores y números para de 2 a 10 jugadores, a partir de 7 años según la ficha."
        }
      ]
    },
    {
      "heading": "Rapidez y palabras",
      "text": "Son juegos más animados: descartar cartas diciendo una palabra, responder antes que los demás. Funcionan bien con niños que ya leen o que reconocen las cartas con fluidez. Conviene probar si el niño tolera perder en una partida corta, ya que la presión del tiempo puede cansar.",
      "picks": [
        {
          "asin": "B085DTTYP7",
          "name": "Ludilo - Taco Gato Cabra Queso Pizza",
          "text": "Taco Gato Cabra Queso Pizza, de Ludilo: por turnos, cada jugador descarta una carta mientras dice la siguiente palabra de la serie."
        }
      ]
    },
    {
      "heading": "Cooperativos: ganar o perder todos juntos",
      "text": "En un juego cooperativo no hay un ganador: se gana o se pierde entre todos contra el propio juego. Son útiles si en casa hay hermanos de edades distintas o si a algún niño le cuesta perder.",
      "picks": [
        {
          "asin": "B0D8PMT697",
          "name": "Trefl - Spy Guy Junior Animals - Juego cooperativo",
          "text": "Spy Guy Junior Animals, de Trefl, un juego cooperativo de detectives con reglas sencillas, según la ficha."
        },
        {
          "asin": "B0H36FLLK6",
          "name": "Los 3 Cerditos Juego de Mesa Educativo Regalo para Niños 3 4 5 6 Años",
          "text": "Los 3 Cerditos, un juego de mesa con un modo simple y uno cooperativo contra el lobo, indicado en la ficha para niños pequeños. Se vende por un tercero en Amazon.es."
        }
      ],
      "links": [
        {
          "href": "/blog/juegos-mesa-cooperativos-ninos-edad-como-elegir",
          "text": "Juegos de mesa cooperativos para niños: cómo elegir según la edad"
        }
      ]
    },
    {
      "heading": "Qué mirar antes de comprar",
      "list": [
        "La edad mínima y el número de jugadores que admite.",
        "La duración de la partida: con niños, cuanto más corta, mejor.",
        "Que las reglas estén en español y se expliquen en pocos minutos.",
        "Que las cartas sean resistentes si se van a usar a menudo.",
        "Si hay un modo sencillo para los más pequeños."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Qué juego de cartas es mejor para empezar con niños pequeños?",
          "a": "Uno de emparejar o una baraja infantil clásica, de reglas sencillas y partidas cortas. Después se puede pasar a juegos de rapidez o de palabras."
        },
        {
          "q": "¿Cuándo conviene un juego cooperativo?",
          "a": "Cuando se quiere jugar sin que haya perdedores o cuando hay niños de edades distintas. También ayuda a los que todavía llevan mal perder."
        },
        {
          "q": "¿Aprenden algo con los juegos de cartas?",
          "a": "Practican atención, memoria, turnos y lectura, y comparten un rato sin pantallas."
        }
      ]
    }
  ],
  "plastilina-para-ninos-que-set-elegir": [
    {
      "text": "La plastilina es un material barato, versátil y que se mancha menos de lo que se teme si se prepara bien la mesa. Lo que cambia entre unos sets y otros es el formato, la cantidad y las herramientas. Esta guía ayuda a elegir; las edades y los contenidos son los de cada ficha de Amazon."
    },
    {
      "heading": "Pastillas, botes o sets con herramientas",
      "text": "Las pastillas de plastilina vienen en pack con un solo color por pastilla y sirven para modelar sin más complicaciones. Los botes son más fáciles de cerrar y de guardar, algo útil con niños pequeños. Los sets con moldes y herramientas dan más juego, pero se acaban antes en uso libre y hay que guardar más piezas.",
      "picks": [
        {
          "asin": "B0CBSQPLXB",
          "name": "Jovi - Plastilina de Colores 24 Pastillas de 50 gr, no se Seca",
          "text": "24 pastillas de 50 g en distintos colores, de la marca Jovi, para modelar en casa o en el aula."
        },
        {
          "asin": "B0FJSDDP29",
          "name": "Jovi Plastilina, 12 Pastillas de 50g en 8 Colores Básicos + 4 Neón",
          "text": "12 pastillas de 50 g de Jovi en 8 colores básicos y 4 neón."
        },
        {
          "asin": "B07MV3FBWV",
          "name": "Play-Doh Pack de 10 Botes de Colores Surtidos de Plastilina No Tóxica, Manualidades para Niños y",
          "text": "Pack de 10 botes de Play-Doh en colores surtidos."
        }
      ]
    },
    {
      "heading": "Para los más pequeños",
      "text": "A partir del primer año hay plastilina pensada para manos pequeñas, con botes de buen tamaño y colores básicos. Lee la edad mínima que indica el fabricante y vigila siempre al niño, sobre todo si todavía se lleva cosas a la boca.",
      "picks": [
        {
          "asin": "B08QHSV9QW",
          "name": "CARIOCA Baby Do - Plastilina para Bebés y Niños +1 Año, 8 Botes de 75 g",
          "text": "Plastilina Carioca Baby Do, en una caja de 8 botes de 75 g de colores distintos, para niños desde 1 año según la ficha."
        }
      ]
    },
    {
      "heading": "Si quieres herramientas y moldes",
      "text": "Los extrusores, moldes y cuchillas de plástico animan a hacer figuras y comida de juguete. Revisa que las herramientas sean de plástico, sin bordes cortantes, y cuántas piezas lleva el set.",
      "picks": [
        {
          "asin": "B0H2LTGHDC",
          "name": "Kitojoy Juego de Plastilina 33 Piezas, Moldes Plastilina con 12 Colores",
          "text": "Set de 33 piezas con 12 plastilinas de colores, 5 extrusores y moldes, según la ficha. Se vende por un tercero en Amazon.es."
        }
      ]
    },
    {
      "heading": "Cómo reducir el desorden",
      "list": [
        "Usa un mantel o una bandeja que se pueda limpiar y un rincón fijo para jugar.",
        "Guarda cada color en su bote o en bolsas con cierre para que no se mezclen.",
        "Enseña a recoger las pastillas pequeñas antes de cambiar de actividad.",
        "Evita jugar sobre alfombras o tejidos, a los que la plastilina se pega.",
        "Si se pegan restos al suelo, déjalos secar y retíralos con una espátula."
      ]
    },
    {
      "heading": "Seguridad",
      "text": "Comprueba que el producto lleve marcado CE y que el fabricante lo indique como apto para la edad del niño. La plastilina no es comestible: si el niño es pequeño, el juego debe hacerse con un adulto cerca."
    },
    {
      "faqs": [
        {
          "q": "¿Desde qué edad se puede dar plastilina?",
          "a": "Depende del producto. Algunas marcas la indican desde el primer año y otras desde los tres. Lee la edad mínima del fabricante."
        },
        {
          "q": "¿Se seca la plastilina?",
          "a": "Con el uso y el aire, muchas plastilinas se endurecen. Cerrar bien el bote o guardar la pastilla en una bolsa alarga su duración."
        },
        {
          "q": "¿Qué conviene comprar primero?",
          "a": "Un set básico de colores sin muchas herramientas. Si al niño le gusta, se añaden moldes o extrusores después."
        }
      ]
    }
  ],
  "bloques-magneticos-para-ninos-como-elegir": [
    {
      "text": "Los bloques magnéticos se han vuelto uno de los regalos de construcción más habituales: se enganchan solos, se montan sin instrucciones y valen para jugar en solitario o en grupo. Lo que cambia entre sets es el número de piezas, las formas y los extras. Los datos de esta guía son los de cada ficha de Amazon; los modelos no se han probado."
    },
    {
      "heading": "Cuántas piezas necesita un niño",
      "text": "Un set de 40 a 60 piezas da para torres y casas sencillas; con 100 o más se pueden hacer construcciones mayores o jugar entre varios niños. No hace falta empezar por el más grande, aunque más piezas permiten más variedad.",
      "picks": [
        {
          "asin": "B0DRJPBDY3",
          "name": "Kaysaitoy 100 Piezas Bloques de Construcción Magnéticos Juguetes de Construcciones Magneticas Niños",
          "text": "Set de 100 piezas de formas y colores, indicado en la ficha para niños de 3 años en adelante."
        },
        {
          "asin": "B0DJRPG6TC",
          "name": "Desire Deluxe Set con 100 Bloques Magnéticos para Niños a Partir de 3 Años, Juguete Pedagógico para",
          "text": "Set de 100 bloques para niños a partir de 3 años, según la ficha."
        }
      ]
    },
    {
      "heading": "De viaje o con coches",
      "text": "Si lo vas a llevar en el coche o a casa de los abuelos, un set con caja es más cómodo. Y si al niño le tiran los vehículos, hay sets con plataformas con ruedas o coches pull-back.",
      "picks": [
        {
          "asin": "B0FD77V4XT",
          "name": "Bloques Magneticos de Viaje 60 Piezas con Caja de Metal Portátil, Construcciones Magneticas Niños",
          "text": "60 piezas con estuche metálico portátil, pensadas para viaje, según la ficha."
        },
        {
          "asin": "B0FKG26MWL",
          "name": "hahaland Construcciones Magneticas Niños, Caminos de Ciudad Magnetic Tiles",
          "text": "38 piezas de carreteras magnéticas con 2 coches pull-back, para crear calles y cruces, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "Que la ficha indique la edad mínima y que sea la de tu hijo.",
        "Que mencione la norma EN 71 u otra certificación de seguridad de juguetes; por ejemplo, la ficha de Magneo (120 piezas) dice que está certificado según EN71 y sin BPA.",
        "Que las piezas sean lo bastante grandes para no tragarse: los imanes pequeños son un riesgo si se ingieren, y en ese caso hay que acudir a urgencias.",
        "El número de piezas y de formas, y si incluye extras como ruedas o coches.",
        "Que la caja permita guardar el set completo."
      ]
    },
    {
      "text": "Si ya tienes otro set de bloques magnéticos, mira en la ficha si el nuevo declara compatibilidad con otros juegos magnéticos, como hace la de Desire Deluxe en su versión micro.",
      "picks": [
        {
          "asin": "B0G2SJFMZ4",
          "name": "Magneo® Bloques Magnéticos Construcción Niños 120 Piezas (2 Coches)",
          "text": "Set de 120 piezas con 2 coches, certificado según EN71 y sin BPA, según la ficha."
        }
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Desde qué edad se pueden dar bloques magnéticos?",
          "a": "Las fichas de este catálogo indican desde 3 años. Con menores, el riesgo de ingerir piezas pequeñas es mayor; sigue siempre la edad del fabricante."
        },
        {
          "q": "¿Cuántas piezas conviene comprar?",
          "a": "Con 40 a 60 piezas se juega bien en solitario; con 100 o más hay más margen para construcciones grandes o varios niños."
        },
        {
          "q": "¿Son compatibles entre marcas?",
          "a": "Algunas fichas lo indican, otras no. Si quieres combinar sets, comprueba que la ficha lo declare."
        }
      ]
    }
  ],
  "lego-classic-que-caja-elegir-primera-vez": [
    {
      "text": "Las cajas LEGO Classic no llevan instrucciones de un único modelo: dan ladrillos de colores para construir lo que se le ocurra al niño. Entre unas y otras cambian la cantidad de piezas, el tamaño y los extras. Los datos son los de cada ficha de Amazon; los sets no se han probado."
    },
    {
      "heading": "Para empezar: una caja creativa",
      "text": "Si es el primer set, una caja con ladrillos variados y alguna pieza especial da más libertad que un set temático. El maletín amarillo de LEGO Classic se describe con compartimentos de clasificación y piezas de colores, ruedas y ojos, útil para guardar y ordenar.",
      "picks": [
        {
          "asin": "B075GQ87PV",
          "name": "LEGO Classic Maletín creativo 10713",
          "text": "LEGO Classic Maletín creativo 10713, con maleta amarilla y compartimentos de clasificación, según la ficha."
        },
        {
          "asin": "B0B1LX1BXZ",
          "name": "LEGO 10698 Classic Caja Ladrillos Creativos Grande, 2 Bases Verdes, Animales & 11023 Classic Base",
          "text": "LEGO 10698 Classic Caja de Ladrillos Creativos Grande, con 2 bases verdes, indicada en la ficha para niños de 4 años en adelante."
        }
      ]
    },
    {
      "heading": "Para los más pequeños",
      "text": "LEGO DUPLO tiene piezas más grandes. La ficha de la caja de ladrillos DUPLO Classic 10913 la presenta como una caja de almacenamiento con variadas piezas; revisa la edad mínima en la ficha antes de comprar.",
      "picks": [
        {
          "asin": "B07W4KVGJM",
          "name": "LEGO Duplo Classic Caja de Ladrillos 10913",
          "text": "LEGO DUPLO Classic Caja de Ladrillos 10913, una caja de almacenamiento con piezas variadas, según la ficha."
        }
      ]
    },
    {
      "heading": "Con una idea de partida",
      "text": "Si el niño prefiere una guía, el set de Ladrillos y Casas permite construir 6 lugares distintos para vivir: una casa familiar, un faro, un iglú, un castillo, una casita y un molino de viento, según la ficha. Y una placa base ayuda a que las construcciones no se muevan: la verde de 32 x 32 pernos da, según la ficha, un paisaje abierto para las creaciones.",
      "picks": [
        {
          "asin": "B07W5PW3K8",
          "name": "LEGO 11008 Classic Ladrillos y Casas, Set de Construcción Creativo, Juguetes para Niños y Niñas de",
          "text": "LEGO 11008 Classic Ladrillos y Casas, con 6 construcciones posibles, según la ficha."
        },
        {
          "asin": "B09BNVXRCY",
          "name": "LEGO Classic Base Verde 11023",
          "text": "LEGO Classic Base Verde 11023, placa de 32 x 32 pernos."
        }
      ]
    },
    {
      "heading": "Cómo decidir",
      "list": [
        "Primer set y niño de 4 años o más: caja grande o maletín.",
        "Con ganas de modelos concretos: ladrillos y casas.",
        "Si ya tiene ladrillos: una base verde para ordenar las construcciones.",
        "Hay niños menores de 4 años: mira siempre la edad mínima de la ficha, y valora DUPLO."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Qué diferencia hay entre LEGO Classic y los sets temáticos?",
          "a": "Classic da ladrillos para construir lo que quieras; los sets temáticos traen un modelo concreto con instrucciones."
        },
        {
          "q": "¿Hace falta una base verde?",
          "a": "No, pero ayuda a que lo construido no se desarme al moverlo."
        },
        {
          "q": "¿Desde qué edad?",
          "a": "La ficha de la caja grande 10698 indica 4 años en adelante. Revisa la de cada set."
        }
      ]
    }
  ],
  "pompas-de-jabon-para-ninos-que-comprar": [
    {
      "text": "Las pompas de jabón gustan a casi todas las edades y se gastan enseguida. Por eso conviene mirar qué formato compras: un pompero listo para usar, un pack para fiestas o una recarga grande. Los datos son los de cada ficha de Amazon; los productos no se han probado."
    },
    {
      "heading": "Pomperos listos para usar",
      "text": "Un frasco con varita es la opción más simple para un regalo o una bolsa de fiesta. Los de personajes, como los de Paw Patrol o Bluey de Dulcop, traen un frasco de 60 ml, según la ficha. Si necesitas varios, hay packs de 36 pomperos.",
      "picks": [
        {
          "asin": "B07284JDPV",
          "name": "DULCOP - Burbujas Paw Patrol/Patrulla Canina - Burbujas de Jabón - 60 Ml - 047709 - Blanco -",
          "text": "Burbujas de Paw Patrol de Dulcop, con 1 frasco de 60 ml según la ficha."
        },
        {
          "asin": "B07QY1HWJ9",
          "name": "BUBBLE WORLD Pompero Unicornio 60ml, Pack de 36 pomperos, Burbujas de jabón niños, Regalos para",
          "text": "Pack de 36 pomperos de unicornio de Bubble World, de 60 ml cada uno, según la ficha."
        }
      ]
    },
    {
      "heading": "Recargas para no quedarse sin líquido",
      "text": "Un pompero pequeño dura poco. Una recarga grande permite rellenarlo varias veces. La ficha de Gazillion habla de una solución segura y no tóxica que no mancha la ropa, y la de alldoro presenta una garrafa de 1200 ml lista para usar con tapón de rosca que mantiene la solución fresca.",
      "picks": [
        {
          "asin": "B01HC3OOBI",
          "name": "Gazillion Solución Premium de Pompas 1L en Botella| Burbujas, Vibrantes y Seguras",
          "text": "Solución Premium de pompas de 1 litro, según la ficha segura y no tóxica."
        },
        {
          "asin": "B092NJ5GSS",
          "name": "alldoro Líquido para pompas de jabón, 1200 ml Listo para Usar, garrafa",
          "text": "Líquido para pompas de 1200 ml listo para usar, con tapón de rosca."
        }
      ]
    },
    {
      "heading": "Pompas gigantes",
      "text": "Para pompas grandes hace falta un líquido pensado para ello. Pustefix ofrece una recarga XXL-Bubbles de 2,5 litros, según la ficha, para reponer el líquido de los juegos de pompas gigantes.",
      "picks": [
        {
          "asin": "B077TXC3BD",
          "name": "PUSTEFIX Recarga XXL-Bubbles 2,5 l",
          "text": "Recarga Pustefix XXL-Bubbles de 2,5 litros, para juegos de pompas gigantes, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué mirar antes de comprar",
      "list": [
        "Si el producto es un pompero o solo líquido de recarga.",
        "La cantidad: 60 ml dura poco; 1 litro o más compensa si se juega a menudo.",
        "Que la ficha indique que el líquido no es tóxico y la edad mínima del fabricante.",
        "Si quieres pompas gigantes, que el líquido esté pensado para ello.",
        "Para fiestas, packs con muchos pomperos."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Qué cantidad de líquido conviene comprar?",
          "a": "Los frascos de 60 ml son para un rato de juego. Si se usa a menudo, una recarga de 1 litro o más sale más práctica."
        },
        {
          "q": "¿Sirve cualquier líquido para pompas gigantes?",
          "a": "Mejor uno pensado para ello; las fichas de Pustefix lo indican para juegos de pompas gigantes."
        },
        {
          "q": "¿Son seguras para niños pequeños?",
          "a": "Revisa la edad mínima de cada ficha y juega siempre con un adulto cerca, para evitar que se beba el líquido."
        }
      ]
    }
  ],
  "xilofono-infantil-cual-elegir-madera-o-metal": [
    {
      "text": "El xilófono es de los primeros instrumentos que se regalan a un niño porque no requiere técnica: se golpea una tecla y suena. Entre unos modelos y otros cambian el material, los tonos y los extras. Los datos son los de cada ficha de Amazon; los modelos no se han probado."
    },
    {
      "heading": "De varillas metálicas",
      "text": "Un xilófono de varillas metálicas suele ser el más usado como primer instrumento. La ficha de Eichhorn lo describe con 8 tonos, mazo y libro, y con varillas metálicas de colores que permiten tocar melodías sencillas.",
      "picks": [
        {
          "asin": "B0G751JBM9",
          "name": "Eichhorn Música Xilófono para niños con 8 Tonos, mazo y Libro de Canciones con 5 Canciones",
          "text": "Xilófono Eichhorn de 8 tonos con mazo y libro, según la ficha."
        }
      ]
    },
    {
      "heading": "De madera",
      "text": "Los de madera ofrecen un aspecto más clásico. El arcoíris de Vilac trae 2 baquetas, y el de GICO es de madera con 8 tonos afinados en Do mayor (C-DUR), presentado como ideal para la educación musical temprana. Este último lo vende un tercero.",
      "picks": [
        {
          "asin": "B07JZ6XRRS",
          "name": "Vilac Xilófono arcoíris de Madera con 2 Baquetas",
          "text": "Xilófono arcoíris de madera de Vilac con 2 baquetas, según la ficha."
        },
        {
          "asin": "B01N5YEQ0V",
          "name": "GICO Xilófono de madera con 8 tonos (C-DUR) para niños con 2 mazos y libro de canciones alemán",
          "text": "Xilófono de madera de 8 tonos en Do mayor, con 2 mazos, según la ficha. Se vende por un tercero en Amazon.es."
        }
      ]
    },
    {
      "heading": "Para los más pequeños y para jugar en conjunto",
      "text": "Para un bebé, la ficha de Baby Einstein Hape Piano Magic Touch lo presenta como el primer piano del bebé. Si se quieren varios sonidos, hay sets con varios instrumentos, como el de Buyger con 6 piezas: xilófono, maracas, castañuelas, triángulo, campanilla, pandereta y clarinete, según la ficha.",
      "picks": [
        {
          "asin": "B07CP2FCCV",
          "name": "Baby Einstein, Hape, Piano Magic Touch, Juguete Musical de Madera, Incluye 3 partituras y 6",
          "text": "Piano Magic Touch de Baby Einstein y Hape, de madera, para el primer piano del bebé."
        },
        {
          "asin": "B0F7X6ML9X",
          "name": "BUYGER Juguetes Instrumentos Musicales Infantiles Bebés Niños 1 Año",
          "text": "Set de instrumentos musicales Montessori de Buyger con xilófono, maracas, triángulo y otros. Se vende por un tercero en Amazon.es."
        }
      ]
    },
    {
      "heading": "Qué mirar antes de comprar",
      "list": [
        "La edad mínima indicada en la ficha.",
        "El número de tonos: 8 permite melodías sencillas.",
        "Si incluye mazos o baquetas y de qué material son.",
        "Si es de madera o metal, según el sonido y el estilo que prefieras.",
        "Si se trata de un juguete suelto o de un set con varios instrumentos."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Cuántos tonos debe tener un xilófono infantil?",
          "a": "Con 8 tonos se pueden tocar melodías sencillas, según las fichas del catálogo."
        },
        {
          "q": "¿Madera o metal?",
          "a": "Es una cuestión de sonido y estilo; la madera tiene un aspecto más clásico y el metal es el más habitual como primer xilófono."
        },
        {
          "q": "¿A partir de qué edad?",
          "a": "Depende de cada modelo; revisa la edad mínima de la ficha."
        }
      ]
    }
  ],
  "maletin-de-pintura-infantil-que-elegir": [
    {
      "text": "Un set de pintura es un regalo que se usa de muchas maneras, pero la edad del niño decide qué conviene. Para los más pequeños, la pintura de dedos; para los mayores, un maletín con caballete o un set de dibujo con pinceles. Los datos son los de cada ficha de Amazon; los sets no se han probado."
    },
    {
      "heading": "Pintura de dedos",
      "text": "Un kit de pintura de dedos es el punto de entrada: pocas herramientas y mucho color. La ficha del Shuttle Art de 53 piezas lo presenta con más de 30 herramientas y accesorios de pintura, como un tampón de pintura infantil y pinceles. Antes de comprar, mira la edad mínima en la ficha y protege la mesa.",
      "picks": [
        {
          "asin": "B08JQ77BZR",
          "name": "Shuttle Art 53 PCS Kit Pintura de Dedos para Niños 14 Colores Pintura Dedos",
          "text": "Kit de pintura de dedos de Shuttle Art con 53 piezas, 14 colores y más de 30 herramientas y accesorios, según la ficha. Se vende por un tercero en Amazon.es."
        }
      ]
    },
    {
      "heading": "Set de dibujo con muchas piezas",
      "text": "Un set de dibujo reúne colores, rotuladores y lápices en una caja. La ficha del Colorbaby de 130 piezas lo recomienda a partir de 3 años; es una opción cómoda como regalo porque trae material para varias sesiones.",
      "picks": [
        {
          "asin": "B0GJZ9KVWJ",
          "name": "COLORBABY Set de dibujo infantil, Set de arte 130 piezas, Rotuladores, Ceras y lápices de grafito",
          "text": "Set de dibujo infantil de Colorbaby de 130 piezas, recomendado a partir de 3 años según la ficha. Se vende por un tercero en Amazon.es."
        }
      ]
    },
    {
      "heading": "Maletín con caballete",
      "text": "Para niños mayores que quieren pintar con acrílicos, un maletín con caballete ofrece una mesa de trabajo. El kit Zenacolor se presenta como un maletín de pinturas con caballete para pintar con acrílicos; el Artina, como una caja caballete de madera con compartimentos integrados; y el Buki Professional Studio, como un maletín de madera que se convierte en caballete con 2 muescas de inclinación. Revisa las medidas si el espacio es pequeño.",
      "picks": [
        {
          "asin": "B07YSNXZ36",
          "name": "Zenacolor Caballete Pintura de Mesa - Kit Completo para Pintar 34 Piezas",
          "text": "Kit de pintura con caballete de mesa de Zenacolor, con acrílicos. Se vende por un tercero en Amazon.es."
        },
        {
          "asin": "B016Y3UFXS",
          "name": "Artina Kit de pintura con maletín caballete de madera para niños piezas",
          "text": "Kit de pintura con maletín caballete de madera de Artina, con compartimentos integrados. Se vende por un tercero en Amazon.es."
        },
        {
          "asin": "B0FJMP7VNQ",
          "name": "BUKI 5440 - Professional Studio Artista - Maletín de madera con caballete, pinturas acrílicas",
          "text": "Buki Professional Studio Artista: maletín de madera que se convierte en caballete con 2 muescas de inclinación. Se vende por un tercero en Amazon.es."
        }
      ]
    },
    {
      "heading": "Qué mirar antes de comprar",
      "list": [
        "La edad mínima del fabricante.",
        "Si las pinturas son lavables y no tóxicas, según la ficha.",
        "Qué piezas trae: pinceles, paleta, papel o lienzo.",
        "El espacio para guardarlo: un maletín cierra mejor que una caja suelta.",
        "Si el niño ya dibuja con regularidad; si no, un set pequeño basta."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Desde qué edad se puede dar pintura de dedos?",
          "a": "Depende del producto; la edad mínima figura en cada ficha. Para los más pequeños, siempre con un adulto cerca."
        },
        {
          "q": "¿Sirve un maletín con caballete para niños pequeños?",
          "a": "Las fichas con caballete suelen estar pensadas para niños mayores. Para los pequeños, un set de dibujo o pintura de dedos es más sencillo."
        },
        {
          "q": "¿Qué conviene comprar primero?",
          "a": "Un set pequeño para ver si al niño le gusta; después, uno más completo."
        }
      ]
    }
  ],
  "robot-programable-para-ninos-por-edad": [
    {
      "text": "Un robot programable introduce al niño en la lógica de la programación sin necesidad de un ordenador. Cambian la edad, la forma de programar y si hay que montarlo. Los datos son los de cada ficha de Amazon; los robots no se han probado."
    },
    {
      "heading": "Para empezar a los 3–5 años",
      "text": "A esta edad conviene un robot sencillo que se programe con tarjetas o botones. La ficha del coche robot MatataStudio lo presenta para niños de 3 a 5 años y como la versión más sencilla de la serie de robots codificables. El Botley 2.0 de Learning Resources se describe como un robot codificador de nueva generación para programar desde la primera vez.",
      "picks": [
        {
          "asin": "B0CZ6R182M",
          "name": "Robot Programable para Niños de 3-5 años, MatataStudio Tale-Bot Pro Robot Juguete de Codificación",
          "text": "Robot programable para niños de 3 a 5 años de MatataStudio, la versión más sencilla de su serie, según la ficha. Se vende por un tercero en Amazon.es."
        },
        {
          "asin": "B083T5G5ZK",
          "name": "Learning Resources Botley 2.0 Robot Programable, Retos sin Pantallas, 5+",
          "text": "Robot programable Botley 2.0 de Learning Resources, que permite codificar desde la primera vez, según la ficha."
        }
      ]
    },
    {
      "heading": "Para montar y programar",
      "text": "Con niños mayores, un kit que se monta añade el trabajo manual. El mBot de Makeblock se presenta como un kit para introducir a los niños a la programación; el Omegabot de Science4you, para construir y programar, y el R2-D2 de Clementoni, con más de 50 piezas para montar paso a paso.",
      "picks": [
        {
          "asin": "B07XR98YYQ",
          "name": "Makeblock mBot Juguete Stem Robots programables para niño Juguetes Controlados a Distancia",
          "text": "Kit de robot Makeblock mBot para introducir a los niños en la programación, según la ficha. Se vende por un tercero en Amazon.es."
        },
        {
          "asin": "B0CBDC7F2Y",
          "name": "Science4you Robotics Omegabot - Kit de Robótica Educativo para Niños 8-11 Años, Set de Construcción",
          "text": "Science4you Robotics Omegabot, kit de robótica educativa para construir y programar, según la ficha."
        },
        {
          "asin": "B0FHW8D5R2",
          "name": "Clementoni",
          "text": "Clementoni R2-D2 con más de 50 piezas para montar paso a paso, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué mirar antes de comprar",
      "list": [
        "La edad que indica la ficha: de 3-5 años a 8-12 años según el modelo.",
        "Si se programa con botones, tarjetas o una app, y si necesita móvil o tablet.",
        "Si viene montado o hay que montarlo.",
        "Si necesita pilas o carga por USB, y si van incluidas.",
        "Si el niño tolera la frustración: montar un robot exige paciencia."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Cuál es la edad mínima para un robot programable?",
          "a": "Las fichas del catálogo van de unos 3 años para los modelos más sencillos hasta 8-12 años para kits más avanzados."
        },
        {
          "q": "¿Hace falta un móvil o una tablet?",
          "a": "En algunos modelos sí, para la app; en otros se programa con botones o tarjetas. Lo indica cada ficha."
        },
        {
          "q": "¿Es mejor montarlo o comprarlo ya montado?",
          "a": "Montarlo añade trabajo manual y paciencia; uno montado permite empezar a programar al instante."
        }
      ]
    }
  ],
  "juguetes-de-madera-para-bebes-de-un-ano-que-elegir": [
    {
      "text": "Hacia el primer año, los bebés agarran, apilan, golpean y escuchan. Los juguetes de madera encajan bien con esa etapa porque son resistentes y tienen formas sencillas. Esta guía repasa tres grupos de juguetes, con datos de las fichas de Amazon; no los hemos probado. Revisa siempre la edad mínima de cada ficha."
    },
    {
      "heading": "Apilables: torres y nidos",
      "text": "Las torres de anillos se apilan, se tiran y se vuelven a montar. La torre Jollein tiene forma de guepardo y 5 anillos, según su ficha; la torre Small Foot Tigre Safari se forma al apilar anillos de madera; y el Janod Pure, un nido apilable de madera FSC, indicado desde los 12 meses.",
      "picks": [
        {
          "asin": "B0D98BCZP2",
          "name": "Jollein 120-001-68103 Torre apilable de Madera con Anillos",
          "text": "Torre apilable de Jollein con forma de guepardo y 5 anillos, según la ficha."
        },
        {
          "asin": "B08HK8C9TW",
          "name": "11706 Torre de apilamiento Tigre Safari, Small Foot, de Madera, Juego de ensartar, a Partir de 12",
          "text": "Torre de apilamiento Tigre Safari de Small Foot, con anillos de madera, según la ficha."
        },
        {
          "asin": "B0DTQD8738",
          "name": "Janod, Pure, Juguete Apilable Nido de Madera, Desde 12 Meses",
          "text": "Janod Pure, juguete apilable nido de madera FSC, desde 12 meses según la ficha."
        }
      ]
    },
    {
      "heading": "Sensoriales y de sonido",
      "text": "El sonido atrae a los bebés. La ficha de la lluvia de madera de Jollein explica que al darle la vuelta las bolas de colores fluyen por el interior transparente y producen un sonido de lluvia.",
      "picks": [
        {
          "asin": "B0FJ6FHL7T",
          "name": "Jollein Lluvia de madera para bebé, Lovely Birds, juguete para bebés a partir de 0 meses, con",
          "text": "Lluvia de madera Lovely Birds de Jollein, que produce sonido de lluvia al girarla, según la ficha."
        }
      ]
    },
    {
      "heading": "Libros y primeros puzles",
      "text": "Un libro de madera ilustrado es un primer contacto con los animales. La ficha del Librito Montessori de Eichhorn lo indica para niños a partir de 12 meses, con animales.",
      "picks": [
        {
          "asin": "B0DPJ8L955",
          "name": "Eichhorn Librito Montessori de Madera, con Animales, 6 páginas, certificación FSC, con Anilla para",
          "text": "Librito Montessori de madera de Eichhorn con animales, a partir de 12 meses según la ficha."
        }
      ]
    },
    {
      "heading": "Qué mirar antes de comprar",
      "list": [
        "La edad mínima de la ficha y las advertencias de piezas pequeñas.",
        "Que el producto lleve marcado CE.",
        "El material y el acabado: madera FSC o pinturas no tóxicas si se indica.",
        "Que las piezas no se puedan soltar fácilmente.",
        "Si el juguete encaja con lo que hace el bebé: apilar, agitar o mirar."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Desde qué edad se pueden dar juguetes apilables?",
          "a": "Depende del modelo: algunas fichas indican desde 12 meses. Sigue la edad del fabricante."
        },
        {
          "q": "¿Madera o plástico para bebés?",
          "a": "La madera es más resistente y tiene formas simples; el plástico suele ser más ligero. Lo importante es la edad indicada y la seguridad."
        },
        {
          "q": "¿Cuántos juguetes necesita un bebé?",
          "a": "Pocos y variados; con tres o cuatro de distinto tipo se juega bien."
        }
      ]
    }
  ],
  "figuras-de-dinosaurios-para-ninos-que-comprar": [
    {
      "text": "Los dinosaurios son uno de los temas más constantes del juguete infantil, y hay figuras de muy distintos tipos: sets de muchas piezas, figuras grandes y modelos interactivos. Esta guía las ordena con datos de las fichas de Amazon; no se han probado. Revisa la edad mínima de cada ficha."
    },
    {
      "heading": "Un T-Rex para jugar y coleccionar",
      "text": "Para quien prefiere pocas figuras y bien hechas, la ficha de la Schleich Dinosaurs describe un cuerpo macizo y una pintura detallada, para escenas prehistóricas.",
      "picks": [
        {
          "asin": "B0744C2X26",
          "name": "Schleich Dinosaurs",
          "text": "Figura de T-Rex de Schleich, de cuerpo macizo y pintura detallada, según la ficha."
        }
      ]
    },
    {
      "heading": "Sets con muchas figuras",
      "text": "Un set de varias figuras da para organizar un mundo jurásico entero. La ficha de Fantesi indica que las figuras son de plástico duro y no se rompen con facilidad; hay sets de 24 y de 48 piezas.",
      "picks": [
        {
          "asin": "B0BL6X51DT",
          "name": "FANTESI 24 figuras de dinosaurio, juguete pequeño de 24 estilos",
          "text": "Set de 24 figuras de dinosaurio pequeñas de Fantesi, de plástico duro, según la ficha."
        },
        {
          "asin": "B0H38LZ5V8",
          "name": "FANTESI 48 piezas de figuras de dinosaurio, juguetes de dinosaurios",
          "text": "Set de 48 piezas de figuras de dinosaurio de Fantesi, según la ficha."
        }
      ]
    },
    {
      "heading": "Con licencia e interactivos",
      "text": "Si al niño le gusta Jurassic World, hay figuras con la licencia: la ficha del Mattel Jurassic World Rebirth Spinosaurus Tail Thrasher presenta una figura distintiva de la película, y la Primal Hatch es un dinosaurio interactivo en el que se golpea el huevo y la cría rompe la membrana para salir, según la ficha.",
      "picks": [
        {
          "asin": "B0D9K5HB9Z",
          "name": "Mattel Jurassic World Rebirth Tail Thrasher Spinosaurus Juguete Dinosaurio",
          "text": "Mattel Jurassic World Rebirth Tail Thrasher Spinosaurus, según la ficha."
        },
        {
          "asin": "B0DSL9L1ZS",
          "name": "Primal Hatch - Dinosaurio Interactivo Jurassic World",
          "text": "Primal Hatch, dinosaurio interactivo de Jurassic World con huevo que se rompe, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué mirar antes de comprar",
      "list": [
        "La edad mínima de la ficha: las piezas pequeñas no son para menores de 3 años.",
        "El tamaño de las figuras y el número de piezas.",
        "El material: plástico duro o macizo.",
        "Si te interesa una licencia concreta o figuras genéricas.",
        "Si el niño juega a escenas: añade un tapete o una granja."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Desde qué edad se pueden dar figuras de dinosaurios?",
          "a": "Depende del modelo; muchas fichas indican a partir de 3 años por las piezas pequeñas. Sigue la del fabricante."
        },
        {
          "q": "¿Un set grande o una figura buena?",
          "a": "Un set da variedad para jugar; una figura detallada gusta más al coleccionista. Depende del niño."
        },
        {
          "q": "¿Hay figuras para pintar?",
          "a": "Sí, hay kits para pintar figuras de dinosaurio; el catálogo incluye alguno con material de pintura."
        }
      ]
    }
  ],
  "casa-de-munecas-de-madera-que-elegir": [
    {
      "text": "Una casa de muñecas es un juguete que dura años y que crece con el niño: primero se mueven los muebles y luego se inventan historias. Hay modelos de muy distinto tamaño. Esta guía repasa los que aparecen en el catálogo con datos de sus fichas de Amazon; no los hemos probado. Revisa en cada ficha la edad mínima y si los muebles van incluidos."
    },
    {
      "heading": "Por número de plantas y tamaño",
      "text": "La ficha de la casa de AIYAPLAY indica 69,5 cm de altura con tres niveles, balcón y escaleras. La de HOMCOM tiene 4 niveles y unas medidas de 60,5 x 30 x 80,5 cm, según la ficha. Mide el hueco antes de comprar: una casa de cuatro plantas ocupa más de lo que parece.",
      "picks": [
        {
          "asin": "B0HKVJ31W7",
          "name": "AIYAPLAY Casa de Muñecas de Madera 3 Pisos Balcón Escaleras 10 Muebles Rosa",
          "text": "Casa de madera de 3 pisos, 69,5 cm de altura, con balcón, escaleras y 10 muebles, según la ficha."
        },
        {
          "asin": "B01M4LNTM4",
          "name": "HOMCOM Casa de Muñecas de Madera Muebles 4 Niveles 60,5x30x80,5 cm Rosa",
          "text": "Casa de madera de 4 niveles de 60,5 x 30 x 80,5 cm, con muebles, según la ficha."
        }
      ]
    },
    {
      "heading": "Techos extraíbles y puertas que se abren",
      "text": "Para jugar cómodo importa poder meter la mano. La ficha de COSTWAY destaca los techos extraíbles por ambos lados y las puertas que se abren. La de ROBUD indica 5 habitaciones y 24 muebles.",
      "picks": [
        {
          "asin": "B0DNW8FSVF",
          "name": "COSTWAY Casa de muñecas de Madera, 3 Pisos con techos de Doble Cara y Puertas Que se abren, casa de",
          "text": "Casa de madera de 3 pisos con techos extraíbles por ambos lados y puertas que se abren, según la ficha."
        },
        {
          "asin": "B09324QJ58",
          "name": "ROBUD Juego de casa de muñecas de Madera, 3 Cuentos, 5 Habitaciones, 24 Uds. Muebles, Pretender",
          "text": "Casa de madera de 3 cuentos y 5 habitaciones con 24 muebles, según la ficha."
        }
      ]
    },
    {
      "heading": "Plegable y con figuras",
      "text": "La Little Dutch es una casa de madera plegable que, según su ficha, incluye accesorios, figuras y muebles; es la opción más fácil de guardar.",
      "picks": [
        {
          "asin": "B0CHMGSNPG",
          "name": "Little Dutch - Gran casa de muñecas de madera plegable con muchos accesorios, figuras y muebles de",
          "text": "Casa de muñecas plegable de Little Dutch, con accesorios, figuras y muebles, según la ficha."
        }
      ]
    },
    {
      "heading": "Ampliar con muebles",
      "text": "Si la casa se queda corta de muebles, hay sets sueltos: el de ROBUD trae 28 piezas con sofá, cama, cocina y baño, según la ficha.",
      "picks": [
        {
          "asin": "B0FNR2PWM9",
          "name": "ROBUD Juego de Muebles de Madera para casa de muñecas, 28 Piezas, Accesorios para casa de muñecas",
          "text": "Set de 28 piezas de muebles de madera para casa de muñecas, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima de la ficha y las piezas pequeñas, sobre todo si hay hermanos menores.",
        "Las medidas de la casa y del hueco donde irá.",
        "Si los muebles van incluidos y cuántos.",
        "Si hay que montarla y qué herramientas pide.",
        "Que los muebles y figuras sean de una escala parecida."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿A partir de qué edad se usa una casa de muñecas?",
          "a": "Depende del modelo y de sus piezas; sigue la edad que indique el fabricante en la ficha."
        },
        {
          "q": "¿Hay que montarla?",
          "a": "Muchas llegan desmontadas. La ficha de cada modelo indica si lleva montaje."
        },
        {
          "q": "¿Sirven los muebles de otras marcas?",
          "a": "A veces, si la escala es parecida. Comprueba las medidas antes de comprar."
        }
      ]
    }
  ],
  "coches-y-vehiculos-de-juguete-que-regalar-a-ninos": [
    {
      "text": "Los coches son un regalo casi seguro, pero hay mucha diferencia entre un camión de obra para jugar en el suelo, un pack de coches pequeños y una pista para montar. Esta guía los separa con datos de las fichas de Amazon; no se han probado. Revisa la edad mínima de cada ficha."
    },
    {
      "heading": "Vehículos de obra",
      "text": "Para jugar en el arenero o en el suelo, la ficha del Dickie Volvo FMX es un camión volquete de 26 cm con rueda libre y chasis articulado. El set Volvo de Dickie reúne tres vehículos de construcción.",
      "picks": [
        {
          "asin": "B0DX6X7PTX",
          "name": "Dickie, Volvo FMX camión volquete 26 cm con Rueda Libre, chasis articulado Flexible, Zona de Carga",
          "text": "Camión volquete Volvo FMX de 26 cm con rueda libre y chasis articulado, con licencia Volvo, según la ficha."
        },
        {
          "asin": "B0CMHCQMCT",
          "name": "Dickie Toys- Vehículos de Obras Volvo Set Construcción, 3 Vehículos Juguete (Excavadora, Pala",
          "text": "Set de tres vehículos de obra Volvo de Dickie Toys, según la ficha."
        }
      ]
    },
    {
      "heading": "Coches pequeños para coleccionar",
      "text": "Los coches a escala 1:64 se compran en packs. La ficha de Hot Wheels indica un pack de 5 coches Ferrari y otro de 10 con modelos que pueden variar. Majorette ofrece un Mercedes AMG metálico de 7,5 cm con ruedas libres y piezas móviles, según su ficha.",
      "picks": [
        {
          "asin": "B0FHKLTSS6",
          "name": "Hot Wheels Pack de 5 Coches Ferrari a Escala 1:64",
          "text": "Pack de 5 coches Ferrari Hot Wheels a escala 1:64, según la ficha."
        },
        {
          "asin": "B000B6MKMO",
          "name": "Hot Wheels Pack de 10 (Modelos Pueden Variar)",
          "text": "Pack de 10 coches Hot Wheels; el modelo puede variar, según la ficha."
        },
        {
          "asin": "B0FP5BXMXR",
          "name": "Majorette, Mercedes AMG Premium, Coche metálico, 7,5 cm, Licencia Oficial, con Partes móviles",
          "text": "Mercedes AMG de Majorette, metálico de 7,5 cm, con partes móviles, según la ficha."
        }
      ]
    },
    {
      "heading": "Pistas y garajes",
      "text": "Si el niño ya tiene coches, una pista alarga el juego. La Roll&Race, según su ficha, es un circuito flexible y enrollable de 400 cm. El VTech Parking VIP TutTut Bólidos es un aparcamiento y pista de juguete.",
      "picks": [
        {
          "asin": "B0FDBKJVSF",
          "name": "Roll&Race Pista de Coches para Niños, Circuito Flexible y Enrollable 400 cm",
          "text": "Pista de coches flexible y enrollable de 400 cm, según la ficha."
        },
        {
          "asin": "B0CWVL2R3Y",
          "name": "VTech - Parking VIP TutTut Bólidos, Circuitos, Pistas y playsets de Juguete, Aparcamiento",
          "text": "Parking VIP TutTut Bólidos de VTech, pista y aparcamiento de juguete, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima: los coches pequeños llevan piezas que no son para menores de 3 años.",
        "Si el modelo del pack es aleatorio.",
        "El material: metal para coleccionar, plástico grueso para jugar fuerte.",
        "Si ya tiene pista: elige coches que quepan en ella.",
        "El espacio para guardar una pista de 4 metros."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Hot Wheels o Majorette?",
          "a": "Las fichas describen ambos como coches pequeños de metal. La diferencia está en el modelo y la licencia que le guste al niño."
        },
        {
          "q": "¿Cuántos coches hacen falta?",
          "a": "Con un pack pequeño y una pista se juega bien; añade más según el interés."
        },
        {
          "q": "¿Son aptos para menores de 3 años?",
          "a": "Mira la edad de cada ficha; los coches pequeños suelen llevar advertencia por piezas pequeñas."
        }
      ]
    }
  ],
  "set-de-veterinario-o-medico-de-juguete-que-elegir": [
    {
      "text": "El juego de veterinario o de médico es de los más repetidos entre los 3 y los 6 años: el niño cuida, examina y 'cura'. Esta guía separa los sets del catálogo según lo que incluyen sus fichas de Amazon; no los hemos probado. Revisa la edad mínima en cada ficha."
    },
    {
      "heading": "Sets de veterinario con peluches",
      "text": "El set de Melissa & Doug, según su ficha, permite cuidar un perro de peluche y un gato de peluche como verdaderos veterinarios. El de Battat trae un cachorro dálmata de peluche y un transportín, y su ficha lo presenta como un juego portátil para consultas y cuidados. El Centro veterinario de Ecoiffier incluye un perro de peluche con accesorios y está pensado para que tus peluches favoritos también reciban cuidados.",
      "picks": [
        {
          "asin": "B074L8RV1F",
          "name": "Melissa & Doug - Juego de Veterinario Cuidado de Mascotas: Peluche Perro, Peluche Gato + 25",
          "text": "Set de veterinario de Melissa & Doug con perro y gato de peluche, según la ficha."
        },
        {
          "asin": "B01MUDW7PS",
          "name": "Battat Set Veterinario con Cachorro dálmata de Peluche y transportín",
          "text": "Set de veterinario de Battat con cachorro dálmata de peluche y transportín, según la ficha."
        },
        {
          "asin": "B089Q9PLLK",
          "name": "Ecoiffier - Centro veterinario incluye perro de peluche con muchos accesorios (7600001908)",
          "text": "Centro veterinario de Ecoiffier con perro de peluche y accesorios, según la ficha."
        }
      ]
    },
    {
      "heading": "Con perrito que reacciona",
      "text": "La ficha del Set Veterinario de Hape incluye un perrito electrónico que reacciona con varios sonidos a las interacciones de los niños.",
      "picks": [
        {
          "asin": "B0F2FGDGF7",
          "name": "Set Veterinario de Hape",
          "text": "Set veterinario de Hape con perrito electrónico que reacciona con sonidos, según la ficha."
        }
      ]
    },
    {
      "heading": "Botiquín para muñecos",
      "text": "Si el niño ya tiene muñecos, el botiquín de Nenuco, según su ficha, contiene estetoscopio, termómetro, palito para la garganta, jeringuilla, tirita y mascarilla.",
      "picks": [
        {
          "asin": "B08RRYMNN8",
          "name": "Nenuco Botiquín de Emergencias para Muñecos",
          "text": "Botiquín de emergencias de Nenuco para muñecos con estetoscopio, termómetro y tirita, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima y las piezas pequeñas de los accesorios.",
        "Si el set incluye peluche o hay que tenerlo en casa.",
        "Si el producto lleva pilas.",
        "Si lo vende un tercero: revisa envío y devolución.",
        "Si encaja con los muñecos o peluches que el niño ya tiene."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Veterinario o médico?",
          "a": "Depende de lo que le guste: cuidar mascotas o peluches, o examinar a muñecos. Los dos sirven para el mismo juego de rol."
        },
        {
          "q": "¿Desde qué edad?",
          "a": "La edad indicada en cada ficha; los accesorios pequeños no son para menores de 3 años."
        },
        {
          "q": "¿Hace falta un peluche aparte?",
          "a": "Algunos sets lo traen y otros no; la ficha lo indica."
        }
      ]
    }
  ],
  "figuras-de-animales-de-granja-para-ninos-que-elegir": [
    {
      "text": "Las figuras de animales de granja sirven para jugar a la granja, para aprender nombres de animales y para montar escenas con bloques o con un tapete. Esta guía las ordena según sus fichas de Amazon; no las hemos probado. Revisa la edad mínima de cada ficha."
    },
    {
      "heading": "Sets con muchas figuras",
      "text": "El set de Learning Resources reúne, según su ficha, 60 figuras con 10 animales distintos, de vacas a gallinas, y se recomienda desde los 3 años. El de Terra by Battat incluye 12 animales de granja en miniatura en un tubo y, según su ficha, 60 animales en total.",
      "picks": [
        {
          "asin": "B01LZS1DNO",
          "name": "Learning Resources Figuras de Animales de la Granja, 60 Piezas, 3+ Años",
          "text": "Set de 60 figuras con 10 animales de granja distintos, para 3+ años, según la ficha."
        },
        {
          "asin": "B00TYO5W8I",
          "name": "Terra by Battat - Animales de Granja en Tubo, diseños realistas",
          "text": "Animales de granja de Terra by Battat en tubo, de diseño realista, según la ficha."
        }
      ]
    },
    {
      "heading": "Figuras grandes y realistas",
      "text": "Si prefieres menos animales pero más grandes, la ficha de BUYGER describe un set de 12 figuras realistas y de gran tamaño (vacas, cerdos, ovejas).",
      "picks": [
        {
          "asin": "B0C2HKBFWK",
          "name": "BUYGER Animales de Juguete, Animales de Granja Grandes y Realistas",
          "text": "Set de 12 animales de granja grandes y realistas de BUYGER, según la ficha."
        }
      ]
    },
    {
      "heading": "Figuras de colección",
      "text": "Schleich Farm World ofrece figuras más detalladas. La ficha del set incluye ternero, potro mustang, gato, border collie y oca.",
      "picks": [
        {
          "asin": "B0BSP2WZSS",
          "name": "schleich FARM WORLD",
          "text": "Set Schleich Farm World con ternero, potro mustang, gato, border collie y oca, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima de la ficha: son piezas pequeñas.",
        "El número de figuras y la variedad de animales.",
        "El tamaño: las grandes son más fáciles de manejar.",
        "Si lo vende un tercero: revisa envío y devolución.",
        "Si ya tiene una granja o vallas: elige figuras de escala parecida."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Cuántas figuras hacen falta?",
          "a": "Con diez animales distintos ya se monta una granja; más figuras amplían el juego."
        },
        {
          "q": "¿Desde qué edad?",
          "a": "Mira la edad de cada ficha; muchas indican desde 3 años."
        },
        {
          "q": "¿Schleich o un set genérico?",
          "a": "Schleich se describe con más detalle y los sets genéricos dan más cantidad. Depende de si quieres juego o colección."
        }
      ]
    }
  ],
  "kit-de-detective-para-ninos-que-elegir": [
    {
      "text": "Los kits de detective combinan juego de rol con pequeños experimentos: tomar huellas, catalogar pruebas, descifrar mensajes. Esta guía los separa según lo que dicen sus fichas de Amazon; no los hemos probado. Algunos llevan piezas pequeñas o polvos, así que revisa la edad mínima y las advertencias de cada ficha."
    },
    {
      "heading": "Maletín de detective con ciencia",
      "text": "El maletín de Clementoni se presenta, según su ficha, como un juego que combina ciencia y misterio: toma de huellas dactilares, moldes de yeso, catalogar pruebas, aislar la escena del crimen y mensajes cifrados.",
      "picks": [
        {
          "asin": "B0D6ZBXFH4",
          "name": "Clementoni - Maletín Detective - Juego de Ciencia y Misterio para Niños - Investiga Escenas del",
          "text": "Maletín Detective de Clementoni con huellas, moldes de yeso y mensajes cifrados, según la ficha."
        }
      ]
    },
    {
      "heading": "Kits centrados en las huellas dactilares",
      "text": "El kit de Kosmos incluye, según su ficha, polvo para huellas, lupa, almohadilla de tinta y pegatinas transparentes, con instrucciones a color que explican cómo asegurar las huellas. El Kit Detective de 4M, según su ficha, requiere supervisión de un adulto, lleva piezas pequeñas y está indicado desde los 8 años; advierte de no llevar el polvo a la boca ni a los ojos.",
      "picks": [
        {
          "asin": "B083YLQ2SP",
          "name": "Kosmos Huellas Dactilares, experimentos de Detectives",
          "text": "Kit de huellas dactilares de Kosmos con polvo, lupa, almohadilla de tinta y pegatinas, según la ficha."
        },
        {
          "asin": "B00E8D9BFU",
          "name": "4M - Kit Detective (004M3248)",
          "text": "Kit Detective de 4M, para niños de 8 años en adelante y con supervisión de un adulto, según la ficha."
        }
      ]
    },
    {
      "heading": "Detective de la naturaleza",
      "text": "Para los más pequeños, el set de Hape se describe como un set de detective de la naturaleza con una lupa de 4 aumentos y un silbato con dos tonos, para mirar hojas, insectos y árboles.",
      "picks": [
        {
          "asin": "B07B4ZKDGG",
          "name": "Magnifying Glass, Sustainable Bamboo And Plant-Plastic Detective Playset, Hape Nature Detective",
          "text": "Set de detective de la naturaleza de Hape con lupa de 4 aumentos y silbato de dos tonos, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima y las advertencias de piezas pequeñas.",
        "Si lleva polvos o yeso y si hace falta supervisión de un adulto.",
        "Si el producto va en español.",
        "Si lo vende un tercero: revisa envío y devolución.",
        "Si el niño prefiere experimentar o jugar a un rol."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Desde qué edad se puede usar un kit de detective?",
          "a": "Depende del modelo; el de 4M indica desde 8 años. Sigue la edad de cada ficha."
        },
        {
          "q": "¿Hace falta un adulto?",
          "a": "En kits con polvos o yeso, las fichas recomiendan supervisión."
        },
        {
          "q": "¿Hay uno para los más pequeños?",
          "a": "El set de detective de la naturaleza de Hape es más sencillo, con lupa y silbato; comprueba su edad en la ficha."
        }
      ]
    }
  ],
  "kit-de-experimentos-cientificos-para-ninos-que-elegir": [
    {
      "text": "Un kit de experimentos funciona cuando el niño puede hacerlo casi solo y el resultado se ve enseguida. Esta guía compara tres opciones del catálogo según sus fichas de Amazon; no las hemos probado. Antes de comprar, revisa la edad mínima y las advertencias de cada ficha."
    },
    {
      "heading": "Kits con muchos experimentos",
      "text": "Los kits de PATIFEED se presentan por número de experimentos. El de 230 permite, según su ficha, hacer burbujas de jabón, pociones mágicas, nieve artificial y un volcán en erupción. El de 310 incluye un manual detallado a todo color con instrucciones paso a paso. En ambos, según las fichas, la mayoría de materiales vienen incluidos y lo que falte suele ser un objeto del hogar.",
      "picks": [
        {
          "asin": "B0F4WWL29C",
          "name": "PATIFEED 230 Kits de Experimentos Científicos para Niños",
          "text": "Kit de 230 experimentos de PATIFEED: burbujas, pociones, nieve artificial y volcán, según la ficha."
        },
        {
          "asin": "B0F5H723VK",
          "name": "PATIFEED 310 Experimentos Kit Científico para Niños Juego Química",
          "text": "Kit de 310 experimentos de PATIFEED con manual a todo color, según la ficha."
        }
      ]
    },
    {
      "heading": "Ciencia con misterio",
      "text": "Si al niño le atrae más una historia que una lista de experimentos, el maletín de detective de Clementoni propone huellas dactilares, moldes de yeso y mensajes cifrados, según su ficha.",
      "picks": [
        {
          "asin": "B0D6ZBXFH4",
          "name": "Clementoni - Maletín Detective - Juego de Ciencia y Misterio para Niños - Investiga Escenas del",
          "text": "Maletín Detective de Clementoni, juego de ciencia y misterio, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima de la ficha y las advertencias de seguridad.",
        "Qué materiales faltan y hay que tener en casa.",
        "Si el manual está en español.",
        "Si lo vende un tercero: revisa envío y devolución.",
        "El tiempo que lleva cada experimento: mejor un kit con experimentos cortos."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Más experimentos es mejor?",
          "a": "No necesariamente: un kit con muchos puede quedarse a medias. Mira cuáles incluye y si encajan con los intereses del niño."
        },
        {
          "q": "¿Necesitan supervisión de un adulto?",
          "a": "Las fichas suelen recomendarla; sigue las indicaciones del fabricante."
        },
        {
          "q": "¿Hace falta comprar algo más?",
          "a": "Algunos experimentos piden objetos de casa, según las fichas."
        }
      ]
    }
  ],
  "cometa-para-ninos-que-comprar": [
    {
      "text": "Una cometa es un juguete de exterior sencillo: se monta, se sale al parque o a la playa y se echa a volar. Las diferencias están en el tamaño, la dificultad de montaje y si el niño la puede decorar. Esta guía las ordena con datos de las fichas de Amazon; no las hemos probado. Revisa la edad indicada y las instrucciones de montaje."
    },
    {
      "heading": "Cometas grandes de una línea",
      "text": "La cometa delta de HONBO mide 137 x 79 cm con dos colas arcoíris de unos 4 metros, e incluye mango con línea de vuelo antienredos y bolsa de almacenamiento, según su ficha. La de Mirriverse tiene forma de dragón, 140 cm de envergadura, hilo de 100 m con mango y varillas encajables, según su ficha.",
      "picks": [
        {
          "asin": "B07SQXJC7J",
          "name": "HONBO Cometa infantil grande delta Kites para niños y adultos para juegos de playa, perfecto para",
          "text": "Cometa delta de HONBO de 137 x 79 cm con colas y línea de vuelo antienredos, según la ficha."
        },
        {
          "asin": "B0H7RHHPFW",
          "name": "Mirriverse Cometa monohilo con Forma de dragón, 140 cm de envergadura, Azul",
          "text": "Cometa de dragón de Mirriverse de 140 cm de envergadura, con hilo de 100 m y varillas encajables, según la ficha."
        }
      ]
    },
    {
      "heading": "Para pintar y volar",
      "text": "El kit de Twiddlers incluye tres cometas de 65 x 65 cm y rotuladores de acuarela para que cada niño las decore antes de salir a volarlas, según su ficha.",
      "picks": [
        {
          "asin": "B08DNYJC6G",
          "name": "THE TWIDDLERS Kit de 3 Cometas para Pintar y Volar (Extra Grandes 65x65 cm) - Manualidades y Juegos",
          "text": "Kit de 3 cometas de 65 x 65 cm para pintar, con rotuladores de acuarela, según la ficha."
        }
      ]
    },
    {
      "heading": "Una opción sencilla",
      "text": "La cometa de una línea azul y multicolor de TK Gruppe incluye cuerda de 80 m y carrete, y se presenta para niños y adultos en la playa, el parque o las vacaciones, según su ficha.",
      "picks": [
        {
          "asin": "B0H4P5RH9N",
          "name": "Cometa de una línea Azul y Multicolor con Cuerda de 80 m",
          "text": "Cometa de una línea azul y multicolor con cuerda de 80 m y carrete, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad y si necesita supervisión de un adulto para montarla.",
        "El largo de la cuerda y si el mango o carrete va incluido.",
        "Si hay que encajar varillas: mira el tiempo de montaje.",
        "Vuela siempre en un espacio abierto, lejos de cables eléctricos y de personas.",
        "Si lo vende un tercero: revisa envío y devolución."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Qué cometa es más fácil de volar?",
          "a": "Las fichas hablan de cometas de una línea con mango; la facilidad depende del viento y de la edad del niño."
        },
        {
          "q": "¿Se puede regalar a un niño pequeño?",
          "a": "Comprueba la edad de la ficha; la cuerda y el montaje requieren a un adulto."
        },
        {
          "q": "¿Sirve para la playa?",
          "a": "Varias fichas la presentan para playa, parque y vacaciones."
        }
      ]
    }
  ],
  "arena-cinetica-para-ninos-que-set-elegir": [
    {
      "text": "La arena cinética se moldea sin mancharse como la arena de playa y no se seca. Es un juego sensorial pensado para casa. Esta guía separa los formatos del catálogo según sus fichas de Amazon; no los hemos probado. Revisa la edad mínima de cada ficha."
    },
    {
      "heading": "Packs de arena sola",
      "text": "La arena marrón de 907 g es, según su ficha, una arena que se pega a sí misma pero no a las manos, y ayuda a la motricidad fina. Es la opción para quien ya tiene moldes o prefiere usar herramientas de casa.",
      "picks": [
        {
          "asin": "B07VLBWKWQ",
          "name": "Kinetic Sand Arena Magica Marrón 907g Arena Kínetica Moldea y CREA +3 años",
          "text": "Kinetic Sand marrón de 907 g, para 3+ años, según la ficha."
        }
      ]
    },
    {
      "heading": "Sets con tema",
      "text": "El Set Helados incluye, según su ficha, 454 g de arena con tres aromas (fresa, chocolate y vainilla), bandeja, copa, molde de cono, cuchara, pala y prensa. La Máquina de Helados trae 400 g en tres colores con moldes y dos conos. El Reino Unicornios incluye 907 g en morado, rosa, turquesa y blanco, con escenario y figura de unicornio.",
      "picks": [
        {
          "asin": "B08FCRF2Q3",
          "name": "Kinetic Sand Set Helados Arena Magica 454g con 3 Aromas y 6 Herramientas",
          "text": "Set Helados de Kinetic Sand de 454 g con tres aromas y 6 herramientas, según la ficha."
        },
        {
          "asin": "B0CCW5QJWJ",
          "name": "Kinetic Sand Máquina de Helados Arena Magica 400g con Moldes y 2 Conos",
          "text": "Máquina de Helados de Kinetic Sand de 400 g con moldes y 2 conos, según la ficha."
        },
        {
          "asin": "B09MWHN8K9",
          "name": "Kinetic Sand - Reino Unicornios Arena Magica",
          "text": "Reino Unicornios de Kinetic Sand con 907 g de arena y figura de unicornio, según la ficha."
        }
      ]
    },
    {
      "heading": "Formato grande",
      "text": "La bolsa de NiToy son 5 kg en 5 colores. Su ficha indica que ha sido probada por laboratorios de pruebas independientes y que sirve para juego en interior.",
      "picks": [
        {
          "asin": "B09NKMGN1D",
          "name": "NiToy 5 kg de arena de juego moldeable en 5 colores, nunca se pega ni se seca, juguete ideal para",
          "text": "Arena moldeable de NiToy, 5 kg en 5 colores, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima de la ficha y la supervisión de un adulto.",
        "La cantidad: 400 g llega para un set; 907 g o 5 kg dan para juego libre.",
        "Si incluye moldes o hay que comprarlos aparte.",
        "Una bandeja o mesa con borde para recoger la arena.",
        "Si lo vende un tercero: revisa envío y devolución."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿La arena cinética se seca?",
          "a": "Según las fichas de Kinetic Sand, no se seca, aunque conviene guardarla cerrada."
        },
        {
          "q": "¿Mancha?",
          "a": "Las fichas dicen que se pega a sí misma y no a las manos; en superficies porosas conviene usar una bandeja."
        },
        {
          "q": "¿Mejor arena sola o set?",
          "a": "Si hay moldes en casa, la arena sola; si quieres un juego con tema, un set."
        }
      ]
    }
  ],
  "juegos-de-punteria-para-ninos-bolos-y-petanca": [
    {
      "text": "Los juegos de puntería funcionan en jardín, parque o playa y se pueden jugar en familia. Esta guía separa los bolos y la petanca del catálogo según lo que dicen sus fichas de Amazon; no los hemos probado. Revisa la edad mínima de cada ficha."
    },
    {
      "heading": "Bolos de madera",
      "text": "El juego de Eichhorn son 6 bolos de colores y una bola de madera para niños desde 3 años, para interior y exterior, según su ficha. El de Jacootoys incluye 10 pasadores con forma de animales y dos pelotas, y su ficha lo presenta como una forma de reconocer animales y contar. El de small foot Active lleva 9 bolos y 2 bolas, madera con certificado FSC y bolsa de transporte. El Cayro, de tamaño grande, se puede jugar entre 2 y 8 personas, según su ficha.",
      "picks": [
        {
          "asin": "B0DPJ87DHS",
          "name": "Eichhorn",
          "text": "Juego de 6 bolos de colores y una bola de madera de abedul, para 3+ años, según la ficha."
        },
        {
          "asin": "B079GSVLHS",
          "name": "Jacootoys Juego de Bolos de Madera con 10 Pasadores de Animales 2 Pelotas de Juguete Educativo para",
          "text": "Bolos de madera con 10 pasadores de animales y dos pelotas, según la ficha."
        },
        {
          "asin": "B08SJ1CNQY",
          "name": "11912 Juego de Bolos Active, small foot, Madera cert. FSC® 100%, Juego Interior y Exterior, a",
          "text": "Juego de bolos small foot Active con 9 bolos, 2 bolas y bolsa, madera FSC, según la ficha."
        },
        {
          "asin": "B0BSL5W8ML",
          "name": "Cayro - Bolos - + 3 Años - Modelo de Tamaño Grande de Madera - Juego Divertido de Mesa - Niños y",
          "text": "Bolos grandes de madera de Cayro, para entre 2 y 8 jugadores, según la ficha."
        }
      ]
    },
    {
      "heading": "Petanca de madera",
      "text": "El juego GICO es de madera maciza con 8 bolas de 7 cm y una bola objetivo de unos 3 cm, para jardín o playa, según su ficha. El juego Compet' de madera se presenta para niños desde 4 años, con bolas y boliche incluidos.",
      "picks": [
        {
          "asin": "B0B8DN1RC5",
          "name": "GICO Juego de petanca de madera maciza, a rayas con 8 bolas, diámetro 7 cm. Fabricado en la UE",
          "text": "Juego de petanca de madera maciza con 8 bolas de 7 cm, según la ficha."
        },
        {
          "asin": "B0C5JVXBFL",
          "name": "Juego de Petanca Compet' Juego al Aire Libre Niños 4+ de Madera",
          "text": "Juego de petanca de madera para niños de 4+ años, con bolas y boliche, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima: algunas bolas y piezas son pequeñas.",
        "Si es para interior, exterior o ambos.",
        "El número de jugadores que admite.",
        "El material: madera con certificado o acabado no tóxico, si te importa.",
        "Si lo vende un tercero: revisa envío y devolución."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Bolos de madera o de plástico?",
          "a": "Las fichas de madera destacan la resistencia; los de plástico suelen ser más ligeros. Depende del uso y del suelo."
        },
        {
          "q": "¿Desde qué edad?",
          "a": "Los bolos de Eichhorn indican 3+ años y el juego Compet' 4+. Sigue la edad de cada ficha."
        },
        {
          "q": "¿Sirven en la playa?",
          "a": "La petanca GICO se presenta para jardín o playa, según su ficha."
        }
      ]
    }
  ],
  "zancos-y-combas-para-ninos-equilibrio-y-coordinacion": [
    {
      "text": "Los zancos y las combas son juegos clásicos que trabajan el equilibrio y la coordinación sin pantallas. Esta guía los separa según lo que dicen sus fichas de Amazon; no los hemos probado. Revisa la edad mínima y hazlos usar sobre suelo plano."
    },
    {
      "heading": "Zancos de cubo, para empezar",
      "text": "Los zancos de cubo de Lena son de plástico robusto y se indican para niños desde 3 años, según su ficha. Se juega en el jardín, en el parque o en casa.",
      "picks": [
        {
          "asin": "B00091V9R8",
          "name": "LENA - 61410 Tiesto Práctica Balance Balde Zancos por 3+ Años Niños, Multicolor",
          "text": "Zancos de cubo de Lena, para 3+ años, de plástico robusto, según la ficha."
        }
      ]
    },
    {
      "heading": "Zancos de madera",
      "text": "Los zancos de Vilac son de madera maciza y miden 130 cm de altura, con reposapiés regulables en 3 posiciones, según su ficha; el fabricante indica 4 años o más. Los de small foot Active son de madera maciza, con dos lados que cambian el nivel de dificultad (plano o redondeado).",
      "picks": [
        {
          "asin": "B00EQ7NR5I",
          "name": "Vilac Zancos de Madera Maciza con reposapiés Verdes Regulables, 4 años+",
          "text": "Zancos de madera de Vilac, 130 cm, con reposapiés regulables en 3 posiciones, según la ficha."
        },
        {
          "asin": "B0CQK32CG6",
          "name": "small foot Zancos de Madera Active, para niños de Altura Ajustable, Juguete para niños a Partir de",
          "text": "Zancos de madera small foot Active, con lado plano y redondeado, según la ficha."
        }
      ]
    },
    {
      "heading": "Combas",
      "text": "La comba de Kleintober mide 220 cm, es ajustable, con mangos de madera de abedul y refuerzo central extraíble para principiantes, según su ficha. La de moses. lleva luces LED en tres modos y un contador de saltos.",
      "picks": [
        {
          "asin": "B08SMFK4X2",
          "name": "Kleintober Comba para niños, cuerda de saltar ajustable de 220 cm",
          "text": "Comba de 220 cm ajustable con mangos de madera y refuerzo central extraíble, según la ficha."
        },
        {
          "asin": "B09LBZVP5Z",
          "name": "moses. 38137 - Cuerda de saltar ajustable con luces LED, 3 modos de iluminación diferentes y",
          "text": "Comba con luces LED en 3 modos y contador de saltos, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima y la altura o el peso máximo que indica la ficha.",
        "Si los zancos son regulables en altura.",
        "Un suelo plano y sin obstáculos; supervisión de un adulto al empezar.",
        "Si la comba es ajustable a la altura del niño.",
        "Si lo vende un tercero: revisa envío y devolución."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Zancos de cubo o de madera?",
          "a": "Los de cubo son más fáciles de empezar; los de madera ofrecen más altura y dificultad, según las fichas."
        },
        {
          "q": "¿Hace falta casco?",
          "a": "Las fichas no lo indican; para zancos altos conviene supervisión de un adulto y suelo plano."
        },
        {
          "q": "¿Qué comba es mejor para empezar?",
          "a": "La de refuerzo central extraíble está pensada para principiantes, según su ficha."
        }
      ]
    }
  ],
  "tizas-de-colores-para-ninos-patio-y-calle": [
    {
      "text": "Las tizas son un juguete barato que sirve para dibujar un rayuela, un circuito para triciclos o un mural en el patio. Esta guía separa cuatro sets del catálogo según lo que dicen sus fichas de Amazon; no los hemos probado. Antes de comprar, revisa la edad mínima y el contenido exacto en la ficha."
    },
    {
      "heading": "Tizas gruesas para manos pequeñas",
      "text": "La caja de Jovi trae 6 tizas jumbo súper gruesas para suelo. Una tiza gruesa es más fácil de sujetar para un niño pequeño, según la ficha son para exterior y se limpian con agua.",
      "picks": [
        {
          "asin": "B06X9RXRDT",
          "name": "Jovi - Tizas para Suelo, Caja de 6 Tizas Jumbo Súper Gruesas",
          "text": "Caja de 6 tizas jumbo súper gruesas de Jovi para suelo, según la ficha."
        }
      ]
    },
    {
      "heading": "Sets grandes para dibujar entre varios",
      "text": "El bote Jovi Maxi Classcolor Street está pensado para murales en suelo, asfalto o aceras, según su ficha, y se quita con agua. El set de Malefix incluye veinte tizas en diez tonos para patio, jardín y asfalto; según la ficha, el agua elimina los dibujos y con la siguiente lluvia suelen desaparecer.",
      "picks": [
        {
          "asin": "B06X9VLP54",
          "name": "Jovi - Bote, 20 tizas Maxi Classcolor Street, colores surtidos (1130)",
          "text": "Bote de tizas Maxi Classcolor Street de Jovi en colores surtidos, según la ficha."
        },
        {
          "asin": "B09RSTN3PR",
          "name": "MALEFIX Tizas para patio, jardín y asfalto",
          "text": "Veinte tizas en diez colores para patio, jardín y asfalto, según la ficha."
        }
      ]
    },
    {
      "heading": "Tizas finas para pizarra y detalle",
      "text": "Las tizas Milan son redondas, de sulfato de calcio, sin caseína, y traen 2 de cada color (amarillo, azul, naranja, rojo y verde), según su ficha. Sirven para pizarra y para trazos más finos que los de una tiza gruesa.",
      "picks": [
        {
          "asin": "B01N08A4A7",
          "name": "MILAN Tizas 10x Colores Anti Polvo 8,5cm (1047)",
          "text": "Tizas Milan redondas de sulfato de calcio, 2 de cada color, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "Grosor: gruesas para empezar, finas para detalle.",
        "Para qué superficie están pensadas: suelo exterior o pizarra.",
        "Cómo se limpian: las fichas hablan de agua o de lluvia.",
        "Edad mínima y piezas pequeñas, que figuran en la ficha.",
        "Un adulto debe vigilar que no se las lleven a la boca."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Las tizas de exterior se pueden usar en pizarra?",
          "a": "Algunas fichas las citan para pizarra y otras solo para suelo. Mira para qué superficie las presenta cada una."
        },
        {
          "q": "¿Se quitan del suelo?",
          "a": "Las fichas de Jovi y Malefix indican que se limpian con agua. Prueba en un rincón antes de dibujar en una superficie delicada."
        },
        {
          "q": "¿Qué tiza es mejor para un niño pequeño?",
          "a": "Una gruesa es más fácil de sujetar. Aun así, supervisa el juego."
        }
      ]
    }
  ],
  "kit-para-hacer-pulseras-ninos-que-elegir": [
    {
      "text": "Los kits de pulseras llevan cientos o miles de piezas pequeñas. Eso los hace entretenidos, pero obliga a mirar con cuidado la edad indicada y a guardar las cuentas fuera del alcance de los más pequeños. Esta guía describe cuatro kits del catálogo según sus fichas de Amazon; no los hemos probado."
    },
    {
      "heading": "Un kit con cordones y cierres",
      "text": "El kit Stack'd Heishi de Cool Maker incluye cuentas Heishi de colores, cuentas metálicas, cierres y cordones, según su ficha. La ficha habla de más de 1.300 abalorios y de hasta 15 pulseras.",
      "picks": [
        {
          "asin": "B0DT8PW155",
          "name": "Cool Maker - Kit Pulseras Stack'd Heishi",
          "text": "Kit Cool Maker Stack'd Heishi con cuentas, cierres y cordones, según la ficha."
        }
      ]
    },
    {
      "heading": "Cajas grandes con muchos colores",
      "text": "El kit de UUEMB se presenta con 24 colores en una caja con compartimentos y su título indica a partir de 5 años. El kit de 72 colores con más de 9.000 cuentas permite hacer también pendientes y otras joyas, según su ficha. El de Volance suma 3.000 piezas, con 600 cuentas de letras y 12 colores de cuentas de vidrio. Estos tres los venden terceros en Amazon.es: conviene revisar envío y devoluciones.",
      "picks": [
        {
          "asin": "B0BK9DCY45",
          "name": "UUEMB Kit para Hacer Pulseras 24 Colores desde 5 años, Abalorios Bisutería",
          "text": "Kit de 24 colores con cuentas acrílicas en caja de compartimentos, desde 5 años según el título."
        },
        {
          "asin": "B0CXY19734",
          "name": "Kit COMPLETO Abalorios para Hacer Pulseras 72 Colores Más de 9000 Cuentas",
          "text": "Kit de 72 colores con más de 9.000 cuentas para pulseras y otras joyas, según la ficha."
        },
        {
          "asin": "B09BF1W8F9",
          "name": "Volance 3000PCS kit para hacer pulseras，Pulsera de abalorios y alfabeto de 12 colores，Para pulseras",
          "text": "Kit de 3.000 piezas con cuentas de letras y vidrio de 12 colores, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima que indica la ficha: son piezas pequeñas.",
        "El material de las cuentas (acrílico, vidrio o arcilla) y si son fáciles de enhebrar.",
        "Si el kit trae cierres y cordón, o hay que comprarlos aparte.",
        "Si hay caja o compartimentos para guardar.",
        "Que un adulto supervise a los más pequeños y guarde las cuentas tras jugar."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Desde qué edad se puede usar un kit de pulseras?",
          "a": "Depende de cada ficha. El kit de UUEMB cita a partir de 5 años en su título; en los demás, revisa la edad en la ficha."
        },
        {
          "q": "¿Qué kit incluye cordones y cierres?",
          "a": "El Cool Maker Stack'd Heishi los cita en su ficha. Mira también el contenido de los demás antes de comprar."
        },
        {
          "q": "¿Cuántas pulseras salen de un kit?",
          "a": "La ficha del Cool Maker habla de hasta 15. En los demás depende del tamaño de las cuentas y del diseño."
        }
      ]
    }
  ],
  "pegatinas-para-ninos-reutilizables-3d-y-de-ventana": [
    {
      "text": "Las pegatinas sirven para jugar en el coche, en un viaje o un día de lluvia. Cambia mucho entre un libro reutilizable, un set para fabricarlas y unas pegatinas de papel. Esta guía describe seis sets del catálogo según sus fichas de Amazon; no los hemos probado. Antes de comprar, revisa la edad mínima y las piezas pequeñas."
    },
    {
      "heading": "Pegatinas reutilizables",
      "text": "El libro de JoyCat con animales trae más de 50 pegatinas reutilizables para montar escenas, según su ficha; las describe como resistentes al agua y limpiables con agua. Lo vende un tercero en Amazon.es: revisa envío y devoluciones.",
      "picks": [
        {
          "asin": "B0HCV5H7PB",
          "name": "JoyCat Libro de Pegatinas Reutilizables Animales, 50+ Reutilizables Pegatinas para Niños, Sticker",
          "text": "Libro de pegatinas reutilizables de animales, más de 50 pegatinas, según la ficha."
        }
      ]
    },
    {
      "heading": "Sets para crear tus propias pegatinas",
      "text": "La Fábrica de Pegatinas de Buki permite diseñar 20 pegatinas 3D con microperlas, lentejuelas, piedras brillantes y ojos autoadhesivos, y viene con molde transparente, según su ficha, que la presenta desde 6 años. El set FK026 de Buki hace hasta 10 pegatinas personalizadas, también desde los 6 años según su ficha. Tienen piezas pequeñas: conviene un adulto cerca.",
      "picks": [
        {
          "asin": "B0FYG6L5LD",
          "name": "BUKI FK011 - Fábrica de Pegatinas - Set de Pegatinas 3D para niños Desde 6 años - Manualidades",
          "text": "Fábrica de Pegatinas de Buki: 20 pegatinas 3D con molde, desde 6 años según la ficha."
        },
        {
          "asin": "B0H62MWZ1F",
          "name": "BUKI FK026 - Pegatinas en 3D",
          "text": "Buki FK026: hasta 10 pegatinas 3D personalizadas, desde 6 años según la ficha."
        }
      ]
    },
    {
      "heading": "Pegatinas de ventana",
      "text": "El set de Maped de pegatinas para ventanas se presenta a partir de 5 años, según su título.",
      "picks": [
        {
          "asin": "B08NXT6G62",
          "name": "Maped - Set de Manualidades para Niños - Pegatinas para Ventanas - A Partir de 5 Años - Incluye 4",
          "text": "Set de Maped de pegatinas para ventanas, desde 5 años según el título."
        }
      ]
    },
    {
      "heading": "Packs de pegatinas de vinilo y de Navidad",
      "text": "El set de Ticeyubime incluye 100 pegatinas de vinilo con 50 diseños de animales salvajes, según su ficha, para cuadernos, botellas u objetos lisos. El pack navideño de DTXYBC se anuncia como 284 pegatinas de papel autoadhesivas, aunque la ficha habla de 8 estilos y 16 hojas, así que conviene leerla despacio. Ambos los venden terceros.",
      "picks": [
        {
          "asin": "B0HGR7PHMQ",
          "name": "Ticeyubime, Set de 100 Pegatinas realistas de Animales Salvajes",
          "text": "100 pegatinas de vinilo con 50 diseños de animales salvajes, según la ficha."
        },
        {
          "asin": "B0FM44BVZC",
          "name": "16 Hojas Pegatinas Navideñas Infantiles, 284 Navidad Pegatinas para Niños, Navidad Pegatinas para",
          "text": "Pack navideño de pegatinas de papel autoadhesivas, según la ficha; revisa el contenido exacto."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima y las piezas pequeñas de los sets de manualidades.",
        "Si son reutilizables o de un solo uso.",
        "Dónde se pueden pegar: objetos lisos, ventanas o solo papel.",
        "El contenido real, porque algunas fichas mezclan cifras.",
        "Si lo vende un tercero: revisa envío y devolución."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Qué pegatinas se pueden reutilizar?",
          "a": "El libro de JoyCat, según su ficha. Las demás son de un solo uso."
        },
        {
          "q": "¿Los sets 3D son para niños pequeños?",
          "a": "Las fichas de Buki los presentan desde 6 años y llevan piezas pequeñas."
        },
        {
          "q": "¿Se pueden pegar en cualquier sitio?",
          "a": "Las fichas hablan de superficies lisas o de papel. Prueba antes en un rincón si es un objeto de valor."
        }
      ]
    }
  ],
  "kit-explorador-de-insectos-para-ninos-que-elegir": [
    {
      "text": "Un kit de explorador sirve para salir al jardín o al parque con red, lupa y frasco. Hay sets de madera, de plástico y alguno con microscopio. Esta guía describe seis kits del catálogo según sus fichas de Amazon; no los hemos probado. Los vende un tercero en Amazon.es: conviene revisar envío y devoluciones, y la edad mínima de cada ficha."
    },
    {
      "heading": "Sets de madera",
      "text": "El set de aventura de madera maciza de 10 piezas incluye red, una bolsa de lona y una jaula de observación, donde se pueden guardar las piezas pequeñas, según su ficha. El kit de Dreamon, para 3-5 años según su título, trae jaula de madera, aspirador, red y bolsa, con guía de ciencia y brújula.",
      "picks": [
        {
          "asin": "B0H4TVRLS7",
          "name": "Juego de aventura y exploración de insectos de madera para niños, set de 10 piezas con red",
          "text": "Set de aventura de madera de 10 piezas con red, jaula y bolsa de lona, según la ficha."
        },
        {
          "asin": "B0FWJ5Z7FW",
          "name": "Dreamon Kit de Caza de Insectos para Niños de 3-5 Años: Jaula de Madera, Aspirador, Red y Bolsa -",
          "text": "Kit Dreamon de caza de insectos: jaula de madera, aspirador, red y bolsa, para 3-5 años según el título."
        }
      ]
    },
    {
      "heading": "Kits de plástico con lupa y frascos",
      "text": "El kit de Funsland trae caja de recolección, clip de cápsula, pinzas, red de mariposas, lupa y 12 insectos de plástico, según su ficha. La caja de insectos de Terraride incluye 2 frascos de observación con lupa y 3 herramientas, y una lupa independiente de 3x y 6x aumentos, según su ficha.",
      "picks": [
        {
          "asin": "B0DB1M2GHJ",
          "name": "Funsland Kit Explorador Niños, 5 Piezas Juego de Caza de Insectos, Lupa, con 12 Insectos Falsos",
          "text": "Kit Funsland de 5 piezas con red, lupa, pinzas y 12 insectos de plástico, según la ficha."
        },
        {
          "asin": "B0FB9B472X",
          "name": "TERRARIDE 2 Piezas Caja de Insectos de Aumento, Kit Explorador Niños, Observatorio Insectos con",
          "text": "Kit Terraride con 2 frascos de observación, lupa de 3x y 6x y 3 herramientas, según la ficha."
        }
      ]
    },
    {
      "heading": "Prismáticos y microscopio",
      "text": "El conjunto de Kizplays se anuncia como pack de 22 kits de exploración, con prismáticos de aumento 4x30, según su ficha. El microscopio de SEEKID se presenta con pantalla IPS de 2 pulgadas, hasta 1000X de aumento, 8 luces LED y función de foto y vídeo, según su ficha; es un producto más caro de usar en casa y no para el campo.",
      "picks": [
        {
          "asin": "B09C31LZ57",
          "name": "Kizplays Conjunto Explorador al aire libre Juguetes, Prismáticos para niños Conjunto Explorador",
          "text": "Conjunto explorador con prismáticos 4x30, según la ficha."
        },
        {
          "asin": "B0HDYVBQJQ",
          "name": "SEEKID Microscopio para Niños con Set de Accesorios para Insectos",
          "text": "Microscopio con pantalla de 2 pulgadas, hasta 1000X y accesorios para insectos, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima de la ficha: hay piezas pequeñas, como los insectos de plástico.",
        "Si trae red, lupa y jaula, o solo parte del equipo.",
        "El material: madera maciza o plástico.",
        "Si es para el campo (prismáticos, red) o para observar en casa (microscopio).",
        "Un adulto cerca al salir, sobre todo cerca de agua o matorrales."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Hay que soltar los insectos?",
          "a": "Conviene observarlos un rato y devolverlos al lugar donde se cogieron."
        },
        {
          "q": "¿Qué kit es de madera?",
          "a": "El set de aventura de 10 piezas y el kit de Dreamon con jaula de madera, según sus fichas."
        },
        {
          "q": "¿Sirve un microscopio para niños pequeños?",
          "a": "Revisa la edad de la ficha; es un producto más delicado que una lupa."
        }
      ]
    }
  ],
  "munecas-bebe-y-accesorios-que-elegir": [
    {
      "text": "Cuidar a una muñeca bebé es una forma de juego simbólico: dar el biberón, acostarla, sacarla de paseo. Esta guía describe ocho productos del catálogo, entre muñecas y accesorios, según sus fichas de Amazon; no los hemos probado. Algunos los vende un tercero en Amazon.es y se indica en cada caso. Revisa siempre la edad mínima y las piezas pequeñas de la ficha."
    },
    {
      "heading": "Muñecas de vinilo y de cuerpo blando",
      "text": "La Newborn de JC Toys mide 38 cm, es de vinilo suave y viene en un set con pelele de punto, gorro, peucos, manta, biberón, chupete, brazalete del hospital y certificado de nacimiento, según su ficha. La muñeca de Tachan mide 30 cm, es de vinilo, con brazos, piernas y cabeza articulados, y lleva un conjunto de punto con calcetines y gorrito. La de Berenguer Boutique mide 38 cm, tiene cuerpo blando y extremidades de vinilo suave, y su ficha la describe como fabricada sin perfume y libre de BPA; incluye chupete y biberón.",
      "picks": [
        {
          "asin": "B00TVNN2G6",
          "name": "JC Toys- Muñeca La Newborn recién nacida de 38 cm es de vinilo suave, con ropa de punto y",
          "text": "Muñeca recién nacida de 38 cm, de vinilo suave, con ropa de punto, biberón, chupete y certificado de nacimiento, según la ficha."
        },
        {
          "asin": "B09MWMPVFT",
          "name": "Tachan - Muñeca bebé 30cm, con ropita de Punto Blanco y Rosa, con Manta de Borreguito, Fisico",
          "text": "Muñeca bebé de 30 cm de vinilo, con articulaciones y conjunto de punto con calcetines y gorrito, según la ficha."
        },
        {
          "asin": "B01MS9SY16",
          "name": "JC Toys- Muñeco Berenguer Boutique de Cuerpo Blando de 38 cm, Abre y Cierra los Ojos, Incluye Ropa",
          "text": "Muñeca de 38 cm de cuerpo blando, sin perfume y libre de BPA, con chupete y biberón, según la ficha."
        }
      ]
    },
    {
      "heading": "Carritos y sillitas",
      "text": "El carrito de deAO es un 2 en 1 con capazo extraíble y capota ajustable, según su ficha; lo vende un tercero (FOSDA). La sillita de ColorBaby, de la colección Safari, se pliega como un paraguas, lleva asas ergonómicas y cinturón ajustable, y su ficha la recomienda a partir de 3 años; la vende un tercero (Distria). Antes de comprar, comprueba el tamaño de tu muñeca con las medidas de la ficha.",
      "picks": [
        {
          "asin": "B0GMGDXK3V",
          "name": "deAO Carrito de Muñecas 2 en 1 con Capazo Extraíble y Capota Ajustable",
          "text": "Carrito de muñecas 2 en 1 con capazo extraíble y capota ajustable, según la ficha."
        },
        {
          "asin": "B0CM3L5915",
          "name": "COLORBABY Sillita de paseo para muñecas, Carro juguete, Diseño silla plegable paraguas, 27x53x56",
          "text": "Sillita plegable tipo paraguas de la colección Safari, a partir de 3 años según la ficha."
        }
      ]
    },
    {
      "heading": "Pañales, bolso y comida",
      "text": "Los pañales de BABY born se venden en un pack de 5 para muñecas de 43 cm, según su ficha. El set de 13 accesorios incluye un bolso de paseo con 4 bolsillos, según su ficha, y lo vende un tercero (YeoNational&Toys). El set de alimentación de Simba New Born trae plato con papilla, cuchara mágica y vaso, según el título de la ficha.",
      "picks": [
        {
          "asin": "B0DKQW7RCZ",
          "name": "BABY born Pañales, Pack de 5 para muñecas de 43 cm",
          "text": "Pack de 5 pañales para muñecas BABY born de 43 cm, según la ficha."
        },
        {
          "asin": "B09YMPH1TS",
          "name": "uego de 13 Accesorios para muñecas bebé",
          "text": "Set de 13 accesorios para muñeca bebé con bolso de paseo de 4 bolsillos, según la ficha."
        },
        {
          "asin": "B0DG8K3384",
          "name": "Simba 105560515 New Born - Juego de alimentación para bebé, Plato con Papilla, Cuchara mágica, Vaso",
          "text": "Set de alimentación para muñeca con plato, cuchara mágica y vaso, según el título de la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima de la ficha: los accesorios tienen piezas pequeñas.",
        "El tamaño de la muñeca y que los accesorios sirvan para esa medida, por ejemplo 43 cm en los pañales BABY born.",
        "El material: vinilo para el baño y limpieza fácil o cuerpo blando para abrazar.",
        "Qué viene incluido en el set: ropa, biberón, chupete o solo la muñeca.",
        "Quién vende el producto y las condiciones de envío y devolución."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Qué tamaño de muñeca conviene?",
          "a": "Depende de la edad y de los accesorios que quieras usar; las fichas indican 30 cm, 38 cm y 43 cm según el modelo."
        },
        {
          "q": "¿Sirven los accesorios de una marca para otra muñeca?",
          "a": "Comprueba la medida de la ficha: los pañales de BABY born, por ejemplo, se anuncian para muñecas de 43 cm."
        },
        {
          "q": "¿Qué diferencia hay entre vinilo y cuerpo blando?",
          "a": "Según las fichas, la muñeca de Berenguer tiene cuerpo blando y extremidades de vinilo suave, mientras que la de Tachan es de vinilo articulado."
        }
      ]
    }
  ],
  "kit-de-costura-para-ninos-que-elegir": [
    {
      "text": "Coser a mano con fieltro es una manualidad que trabaja la coordinación fina y la paciencia. Los kits para niños suelen traer las piezas precortadas, hilos, agujas de plástico y unas instrucciones ilustradas. Esta guía describe ocho kits del catálogo según sus fichas de Amazon; no los hemos probado. Los vende un tercero en Amazon.es: conviene revisar envío y devoluciones, y la edad mínima de cada ficha. Con una aguja de por medio, un adulto cerca ayuda."
    },
    {
      "heading": "Kits de objetos útiles: bolsas, llaveros y organizadores",
      "text": "El kit de KRAFUN de 7 proyectos incluye bolsa, adorno, almohada, tarjetero, organizador y llavero, con fieltro precortado y agujas de plástico, según su ficha, que lo recomienda desde 5 años. El de Klever Kits propone mini almohada, organizador, llavero, tarjeteros, fundas para tazas y bolsas de hilo, y su ficha lo indica para mayores de 6 años. El de hahaland suma 8 proyectos, entre ellos bolsa, almohada, marco de fotos, llavero, caja de lápices, tarjetero y marcapáginas, con telas de agujeros preperforados, según su ficha.",
      "picks": [
        {
          "asin": "B091GXM2Y6",
          "name": "KRAFUN Kit de Costura para Niños 5+ Años, 7 Proyectos",
          "text": "Kit KRAFUN con 7 proyectos de fieltro precortado y agujas de plástico, desde 5 años según la ficha."
        },
        {
          "asin": "B0CTTMWXYP",
          "name": "Klever Kits 7 proyectos de costura: Mi primer kit de costura de fieltro: manualidades sencillas con",
          "text": "Kit de Klever Kits con proyectos sencillos como organizador, llavero y fundas, para mayores de 6 años según la ficha."
        },
        {
          "asin": "B0D5D2T7X3",
          "name": "hahaland Kit Costura de Niña y Niños para 6 7 8 años, Manualidades Niños",
          "text": "Kit hahaland con 8 proyectos y telas con agujeros preperforados, según la ficha."
        }
      ]
    },
    {
      "heading": "Con niveles de dificultad y caja",
      "text": "El kit para niños de 7 a 8 años que se anuncia con 3 niveles de dificultad trae manual de instrucciones y los agujeros preperforados, además de una caja de almacenamiento que facilita llevarlo de viaje, según su ficha.",
      "picks": [
        {
          "asin": "B0D83DVZ84",
          "name": "Kit de Costura para Niños de 7 a 8 Años - Manualidades con Aguja e Hilo",
          "text": "Kit con 3 niveles de dificultad, agujeros preperforados y caja de almacenamiento, según la ficha."
        }
      ]
    },
    {
      "heading": "Kits para coser animales y personajes",
      "text": "El kit de yuegool, para 6 años o más según su título, propone cinco personajes de fieltro, un castillo y un arcoíris para jugar a contar historias. Los kits de KRAFUN de animales incluyen cinco proyectos con búho, gato, zorro, león y oso y llaveros; ocho muñecos de perros y gatos; o tres muñecos (osito, mapache y búho) con etiquetas de tela, a partir de 7 años este último, según sus fichas.",
      "picks": [
        {
          "asin": "B0HLD3LKL6",
          "name": "yuegool Kit Costura Fieltro Niños 6+ Años, 7 Proyectos Cuentos y Castillo",
          "text": "Kit de cuentos con cinco personajes, un castillo y un arcoíris de fieltro, según la ficha."
        },
        {
          "asin": "B09GK6WQQ1",
          "name": "KRAFUN Kit Costura Animales Niños 5+ Años, 5 Proyectos",
          "text": "Kit KRAFUN de 5 animales de fieltro (búho, gato, zorro, león y oso) con llaveros, según la ficha."
        },
        {
          "asin": "B0C2XYP6L3",
          "name": "KRAFUN Kit Costura Cachorros & Gatitos 5+ Años, 8 Muñecos",
          "text": "Kit KRAFUN con 8 muñecos de cachorros y gatitos, según la ficha."
        },
        {
          "asin": "B08C7SWHY7",
          "name": "KRAFUN Kit Costura Osito & Amigos 7+ Años, 3 Muñecos",
          "text": "Kit KRAFUN con 3 muñecos (osito, mapache y búho), desde 7 años según el título."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad mínima de la ficha: varía entre 5 y 8 años según el kit.",
        "Si las piezas vienen precortadas y con agujeros preperforados, que simplifica el primer proyecto.",
        "Que las agujas sean de plástico, como indican varias fichas.",
        "Qué se puede hacer con el resultado: objetos de uso diario o muñecos para jugar.",
        "Quién vende el producto y las condiciones de envío y devolución."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿A partir de qué edad se puede coser con un kit?",
          "a": "Las fichas del catálogo indican desde 5 años en unos kits y desde 6, 7 u 8 años en otros; conviene seguir la edad de cada ficha y acompañar al niño."
        },
        {
          "q": "¿Hace falta comprar hilo o tijeras aparte?",
          "a": "Las fichas hablan de fieltro precortado, hilos y herramientas incluidos; revisa el contenido exacto de cada kit antes de comprar."
        },
        {
          "q": "¿Qué kit es más sencillo para empezar?",
          "a": "El que indica la edad más baja en su ficha y trae piezas precortadas y agujeros preperforados; los kits con niveles de dificultad permiten ir subiendo poco a poco."
        }
      ]
    }
  ],
  "puzzles-de-madera-para-bebes-y-ninos-pequenos-que-elegir": [
    {
      "text": "Los primeros puzzles son de encaje: cada pieza tiene su hueco y suelen llevar un pomo, un mango o una clavija para agarrarla con la mano entera. Esta guía describe ocho puzzles de madera del catálogo según sus fichas de Amazon; no los hemos probado. Algunos los vende un tercero en Amazon.es y conviene revisar envío y devoluciones. Antes de comprar, comprueba la edad de la ficha y que las piezas sean grandes."
    },
    {
      "heading": "Puzzles de 4 piezas para empezar",
      "text": "Los puzzles de Goula, a partir de 1 año según su ficha, tienen 4 piezas con pivotes grandes: el del mar con ballena, pulpo, estrella de mar y pez, y el de la selva con león, cocodrilo, elefante y jirafa. Se encajan guiándose por la silueta o por el color interior, que coincide con el del animal. El de Airlab también es de 4 piezas (oso, zorro, elefante y león) y mide 14,5 x 14,5 x 1,2 cm; su ficha dice que las piezas son lo bastante grandes como para que no preocupe que se las trague el bebé, aunque conviene vigilar siempre el juego.",
      "picks": [
        {
          "asin": "B00CBEM4I4",
          "name": "Goula, Puzzle mar, Encajable de Madera a Partir de 1 año, Multicolor",
          "text": "Puzzle de 4 piezas de animales marinos, con pivotes grandes, a partir de 1 año según la ficha."
        },
        {
          "asin": "B01BMOX7TI",
          "name": "Goula Puzzle Animales Selva, Encajable de Madera para niños - 1 Año +",
          "text": "Puzzle de 4 piezas de animales de la selva, con pivotes grandes, a partir de 1 año según la ficha."
        },
        {
          "asin": "B09MVPRNNG",
          "name": "Airlab Puzzles de Madera, Juguete para Niños Bebe 18 Meses 1 2 3 Año",
          "text": "Puzzle de 4 piezas de animales de 14,5 x 14,5 cm, según la ficha."
        }
      ]
    },
    {
      "heading": "Con clavijas y con más piezas",
      "text": "El puzzle de Melissa & Doug, indicado para 2 años en su título, tiene 8 piezas gruesas con clavijas con forma de vehículos como un coche de policía o una ambulancia. El de Fancy tiene 8 piezas de animales de granja y mide 25 x 19 cm, según su ficha.",
      "picks": [
        {
          "asin": "B00HWHNMUO",
          "name": "MELISSA & DOUG - Puzzle 2 Años de Vehículos, Puzzle de Madera con Clavijas para Fácil Agarre",
          "text": "Puzzle de 8 piezas con clavijas de vehículos, para 2 años según el título."
        },
        {
          "asin": "B0C859RVXW",
          "name": "FANCY Baby Puzzle para Bebés 1 Año con 8 Piezas, Puzzle de Madera 25x19 cm, Puzles Encajables para",
          "text": "Puzzle de 8 piezas de animales de granja de 25 x 19 cm, según la ficha."
        }
      ]
    },
    {
      "heading": "Sets con mango",
      "text": "El set de 6 puzzles Montessori se anuncia con seis temas (frutas, transporte, granja, océano, animales e insectos), cada uno con un mango redondeado para agarrar. El de Funsland trae 9 patrones de animales con mango, y su ficha dice que cumple la norma EN71 de seguridad de juguetes. Un set da más variedad, aunque también más piezas que guardar.",
      "picks": [
        {
          "asin": "B0DRG1L1XW",
          "name": "Rompecabezas Montessori Bebe Set 6 PCS Infantil Puzzle de Madera con Mango",
          "text": "Set de 6 puzzles de madera con mango y seis temas distintos, según la ficha."
        },
        {
          "asin": "B0DG5PZKRV",
          "name": "Funsland Puzzle Madera 1 2 Año, Puzzles Infantiles de Madera con Mango, Juguetes Montessori Bebe",
          "text": "Puzzle de madera con 9 patrones de animales y mango, con norma EN71 según la ficha."
        }
      ]
    },
    {
      "heading": "Un puzzle de formas",
      "text": "El rompecabezas de encaje de Small Foot, de madera FSC 100% según su ficha, combina piezas de colores con forma de cuadrado, triángulo, pentágono y círculo; detrás de cada una aparece la cara de un animal y un espejo.",
      "picks": [
        {
          "asin": "B0FKN61Z41",
          "name": "Small Foot Rompecabezas de Encaje Montessori de Formas, Puzzle de Madera FSC® 100%, a Partir de 12",
          "text": "Puzzle de formas de madera FSC con caras de animales y un espejo, según la ficha."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad de la ficha y el tamaño de las piezas.",
        "Si trae pomos, mango o clavijas para agarrar con la mano entera.",
        "El número de piezas: 4 para empezar, 8 o 9 cuando ya encaja bien.",
        "Que cumpla la norma de seguridad de juguetes (EN71 o marcado CE) según la ficha.",
        "Quién vende el producto y las condiciones de envío y devolución."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Desde qué edad se puede dar un puzzle de madera?",
          "a": "Las fichas de Goula indican a partir de 1 año; revisa la edad de cada ficha y juega siempre con un adulto cerca."
        },
        {
          "q": "¿Cuántas piezas debe tener el primero?",
          "a": "Los puzzles del catálogo para empezar tienen 4 piezas; los de 8 o 9 piezas son un paso más."
        },
        {
          "q": "¿Para qué sirven el mango o la clavija?",
          "a": "Facilitan el agarre de las piezas con la mano entera, según las fichas."
        }
      ]
    }
  ],
  "puzzles-de-suelo-y-puzzles-3d-para-ninos-que-elegir": [
    {
      "text": "Un puzzle de suelo se monta tumbado sobre la alfombra y tiene piezas grandes; uno en 3D se construye con piezas que encajan hasta formar un objeto. Esta guía describe ocho puzzles del catálogo según sus fichas de Amazon; no los hemos probado. Los dos de suelo los venden terceros en Amazon.es, así que conviene revisar envío y devoluciones. Comprueba siempre la edad y el tamaño de las piezas en la ficha antes de comprar."
    },
    {
      "heading": "Puzzles de suelo con piezas grandes",
      "text": "El puzzle de Quokka tiene casi 50 piezas con un mapa del mundo y, según su ficha, se amplía hasta 60 x 90 cm. El de Hzitcigm tiene 48 piezas de cartón grueso con una escena submarina de animales y plantas marinas, y su título lo indica desde 3 años. Los dos los venden terceros.",
      "picks": [
        {
          "asin": "B0DPKTCRLY",
          "name": "Puzzle Gigante de Suelo para Niños 3 a 5 Años - Puzzle XXL 5 a 6 Años",
          "text": "Puzzle de suelo con mapa del mundo, casi 50 piezas, de hasta 60 x 90 cm según la ficha; lo vende un tercero."
        },
        {
          "asin": "B0HFM3YZQJ",
          "name": "Puzzle de Suelo Infantil Desde 3 años, 48 Piezas Animales Marinos",
          "text": "Puzzle de suelo de 48 piezas de cartón grueso con animales marinos, desde 3 años según el título; lo vende un tercero."
        }
      ]
    },
    {
      "heading": "Un puzzle 3D para empezar",
      "text": "El balón 3D de LALIGA de Educa tiene 32 piezas de plástico, mide 14 cm una vez terminado y trae hoja de adhesivos e instrucciones, según su ficha. La ficha añade que se puede montar con otras formas además del balón.",
      "picks": [
        {
          "asin": "B0F5WZF9XP",
          "name": "Educa - Puzzle Balón 3D LALIGA 32 Piezas",
          "text": "Balón 3D de 32 piezas de plástico, de 14 cm una vez montado, con adhesivos e instrucciones según la ficha."
        }
      ]
    },
    {
      "heading": "Puzzles 3D de Ravensburger por número de piezas",
      "text": "Las fichas de Ravensburger describen la tecnología Easy Click: las piezas encajan sin pegamento y llevan un número en el reverso para guiar el montaje. El de Pokémon tiene 72 piezas y se indica para 6 años o más en el título; el del globo con luz tiene 180 piezas y también 6 años o más; el de la caja de Minecraft tiene 216 piezas y se indica para 8 años o más. El del Ferrari SF90 Stradale tiene 161 piezas y su ficha lo presenta como regalo para 8 años o más, y el del Sistema Solar es el de más piezas del grupo, 522, con 6 años o más en el título.",
      "picks": [
        {
          "asin": "B0DDKV3D5Q",
          "name": "Ravensburger - Puzzle 3D Pokémon 72 Piezas, +6 años",
          "text": "Puzzle 3D de Pokémon de 72 piezas con Easy Click, desde 6 años según el título."
        },
        {
          "asin": "B0B3JM2WKN",
          "name": "Ravensburger - Puzzle 3D Globo con Luz 180 piezas, +6 años",
          "text": "Puzzle 3D de globo terráqueo con luz de 180 piezas, desde 6 años según el título."
        },
        {
          "asin": "B09SG22Z7R",
          "name": "Ravensburger - Puzzle 3D Caja Minecraft 216 Piezas, +8 años",
          "text": "Puzzle 3D de la caja de Minecraft de 216 piezas, desde 8 años según el título."
        },
        {
          "asin": "B0DT4FQY3Y",
          "name": "Ravensburger - Puzzle 3D Ferrari SF90 Stradale, Maqueta Coche 161 Piezas",
          "text": "Puzzle 3D del Ferrari SF90 Stradale de 161 piezas, regalo para 8 años o más según la ficha."
        },
        {
          "asin": "B079NPW2DZ",
          "name": "Ravensburger - Puzzle 3D Sistema Solar 522 Piezas, Puzzle 6+ años",
          "text": "Puzzle 3D del Sistema Solar de 522 piezas, desde 6 años según el título."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "La edad indicada en la ficha y el tamaño de las piezas.",
        "El número de piezas: 32 a 72 para empezar en 3D, más de 150 cuando ya tiene práctica.",
        "Si el montaje es sin pegamento y las piezas van numeradas.",
        "Dónde se va a montar y dónde se va a guardar o a exponer.",
        "Quién vende el producto y las condiciones de envío y devolución."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Qué diferencia hay entre un puzzle de suelo y uno normal?",
          "a": "Los de suelo del catálogo tienen unas 48 piezas grandes de cartón grueso y se montan en el suelo, según sus fichas."
        },
        {
          "q": "¿Los puzzles 3D llevan pegamento?",
          "a": "Las fichas de Ravensburger indican que las piezas encajan sin pegamento con el sistema Easy Click."
        },
        {
          "q": "¿Cuántas piezas elijo para empezar en 3D?",
          "a": "En el catálogo, el balón de LALIGA tiene 32 piezas y los de 72 piezas son los siguientes en número."
        }
      ]
    }
  ],
  "coches-teledirigidos-para-ninos-que-elegir-bateria-carga-mando": [
    {
      "text": "En un coche teledirigido, lo que más pesa en la compra no es la velocidad sino lo que viene en la caja: cuántas baterías trae, cómo se cargan y si el mando necesita pilas aparte. Esta guía repasa seis coches del catálogo según sus fichas de Amazon; no los hemos probado. Los seis los venden terceros en Amazon.es, así que conviene revisar las condiciones de envío y de devolución, y la edad mínima y las piezas pequeñas en cada ficha."
    },
    {
      "heading": "Con dos baterías para jugar más rato",
      "text": "El KINSAM es un coche a escala 1/18 pensado para principiantes. Su ficha habla de dos baterías, de 60 minutos de juego en el título y de un mando de 2,4 GHz con un alcance máximo de 50 metros; trae pegatinas para decorarlo. El de Rodzon hace giros de 360 grados y, según su ficha, incluye dos baterías recargables, un destornillador y un cable de carga. La ventaja de tener dos baterías es poder cambiar de una a otra sin esperar a que se cargue.",
      "picks": [
        {
          "asin": "B0B58KH5XM",
          "name": "KINSAM Coche Teledirigido RC con 2 Baterías,Coches Teledirigidos para Niños 60Min Play,20km/H",
          "text": "Coche a escala 1/18 con dos baterías y mando de 2,4 GHz de hasta 50 metros, según la ficha; trae pegatinas; lo vende un tercero."
        },
        {
          "asin": "B0C65FPP79",
          "name": "Rodzon Coche Teledirigido,Coche AcrobáTico Camiones 360 Grados De RotacióN,Juguete Niño Regalo 6 7",
          "text": "Coche acrobático con giro de 360 grados, dos baterías recargables, destornillador y cable de carga según la ficha; lo vende un tercero."
        }
      ]
    },
    {
      "heading": "Con carga por USB-C, sin pilas ni destornillador",
      "text": "El QUNREDA lleva dos módulos de batería de litio de 500 mAh que se desmontan con facilidad y se cargan con un cable USB-C, según su ficha. El MaxTronic anfibio funciona con una batería interna de 600 mAh que se carga directamente por USB-C; su ficha le atribuye un diseño sellado IP68 para moverse por el agua, además de luces LED que se pueden apagar. El MaxTronic 989-81 también carga por USB-C, sin tornillos ni pilas, y ofrece velocidad alta y baja con un botón de acrobacias: la ficha dice que los principiantes empiezan en baja y que hasta diez coches pueden circular a la vez sin interferencias gracias a los 2,4 GHz.",
      "picks": [
        {
          "asin": "B0CTWHSSM8",
          "name": "QUNREDA Coche Teledirigido, Coche RC de Juguete para Niños 6-12 Años, 4WD de Acrobacias con Luces",
          "text": "Coche de acrobacias 4WD con dos módulos de batería de 500 mAh que se cargan por USB-C, según la ficha; lo vende un tercero."
        },
        {
          "asin": "B0CGD84G8W",
          "name": "MaxTronic Coche Teledirigido de Carga Directa para Niños - Coche RC Anfibio 2.4G 360° - 15KM/H -",
          "text": "Coche anfibio con batería interna de 600 mAh con carga por USB-C, luces LED y diseño sellado IP68 según la ficha; lo vende un tercero."
        },
        {
          "asin": "B0GZSSCC1D",
          "name": "MaxTronic Coche Teledirigido Carga USB-C Dual Directa, Alta/Baja 15km/h, 360° Volteretas, LED, 4x4",
          "text": "Coche 4x4 con carga dual por USB-C, modo de velocidad alta y baja y botón de acrobacias según la ficha; lo vende un tercero."
        }
      ]
    },
    {
      "heading": "Un todoterreno con las pilas del mando aparte",
      "text": "El monster truck de la marca FUIOCOCP usa tecnología de 2,4 GHz y baterías recargables incluidas que se cargan por cable USB. Su ficha avisa de que el mando necesita tres pilas AAA que no vienen en la caja, un detalle que conviene tener en cuenta si se regala en una fecha en la que es difícil encontrar pilas.",
      "picks": [
        {
          "asin": "B0DKN47SXG",
          "name": "Coche Teledirigido Todoterreno, Monster Truck Carro RC Radiocontrol Offroad",
          "text": "Monster truck todoterreno de 2,4 GHz con baterías recargables incluidas; el mando necesita tres pilas AAA que no se incluyen, según la ficha; lo vende un tercero."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "Cuántas baterías trae el coche y cómo se cargan: cable USB, USB-C o con destornillador.",
        "Si el mando lleva pilas incluidas o hay que comprarlas aparte.",
        "La edad indicada en la ficha y las piezas pequeñas o desmontables.",
        "El alcance del mando y si se puede jugar con varios coches a la vez sin interferencias.",
        "Dónde se va a usar: suelo liso de casa, jardín o agua, porque no todos lo indican en su ficha.",
        "Quién vende el producto y las condiciones de envío y devolución."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Qué significa que un coche sea de 2,4 GHz?",
          "a": "Las fichas de este grupo usan esa frecuencia para que el mando no interfiera con otros; la del MaxTronic 989-81 dice que hasta diez coches pueden circular a la vez."
        },
        {
          "q": "¿Los mandos llevan las pilas incluidas?",
          "a": "No siempre. La ficha del monster truck avisa de que el mando necesita tres pilas AAA que no se incluyen, así que hay que revisarlo en cada ficha."
        },
        {
          "q": "¿Cuántas baterías conviene que traiga?",
          "a": "Tres de los seis coches del grupo traen dos baterías o dos módulos de batería según sus fichas, lo que permite seguir jugando mientras se carga la otra."
        }
      ]
    }
  ],
  "cajas-de-herramientas-de-juguete-para-ninos-que-elegir": [
    {
      "text": "Una caja de herramientas de juguete se elige por tres cosas que casi nunca están en la foto: si el taladro necesita pilas y cuántas, cuántas piezas hay de verdad para montar y de qué material son. Esta guía repasa siete del catálogo según sus fichas de Amazon; no los hemos probado. Cinco los venden terceros en Amazon.es, así que conviene revisar envío y devoluciones, y comprobar siempre la edad y las piezas pequeñas (tornillos, tuercas, clavos) en cada ficha antes de comprar."
    },
    {
      "heading": "De madera, con maletín y para montar",
      "text": "El set de Jerryvon trae un maletín de madera de 29 x 21 x 6,5 cm con dos cierres metálicos y asa de cuerda. Según su ficha, las herramientas y las piezas de montaje son de madera con acabado liso, el taladro atornilla y desatornilla con un botón de dos sentidos y viene con dos brocas, una de estrella y otra plana, y el manual propone montar coches, aviones y robots. Lo vende un tercero.",
      "picks": [
        {
          "asin": "B0GJD3MH57",
          "name": "Jerryvon Caja Herramientas Juguetes Niños 3 Años con Taladro, Regalo Niño",
          "text": "Set de madera con maletín de 29 x 21 x 6,5 cm, taladro de dos sentidos con dos brocas y manual para montar coches, aviones y robots según la ficha; lo vende un tercero."
        }
      ]
    },
    {
      "heading": "Las dos cajas de Bosch de Theo Klein",
      "text": "Las dos las vende Amazon y comparten idea: una caja con asa y herramientas pensadas para manos pequeñas, y un destornillador eléctrico de Bosch con luz, sonido y rotación a derecha e izquierda. La ficha del maletín transparente enumera martillo, destornillador, llave inglesa y dos clavos de juguete, además de listones, tornillos y tuercas, y menciona elementos intercambiables. La de la caja con asa cita martillo, sierra y llave inglesa, y un taladro con broca giratoria e intercambiable.",
      "picks": [
        {
          "asin": "B01CML4QAE",
          "name": "Theo Klein 8394 - Bosch Maletín De Herramientas Con Atornillador De Acumuladores Ixolino II",
          "text": "Maletín transparente con martillo, destornillador, llave inglesa y destornillador eléctrico Bosch con luz y sonido según la ficha; lo vende Amazon."
        },
        {
          "asin": "B0002HWPB8",
          "name": "Theo Klein Bosch Caja herramientas luz/sonido, a partir de 3 años",
          "text": "Caja con asa con martillo, sierra, llave inglesa y destornillador eléctrico con luz y sonido según la ficha; lo vende Amazon."
        }
      ]
    },
    {
      "heading": "Sets grandes de plástico, con más piezas",
      "text": "El de Vanplay de 52 piezas incluye caja, taladro electrónico, destornillador, martillo y 12 pernos con 12 tuercas; su ficha avisa de que el taladro necesita 2 pilas AA que no vienen incluidas. El otro de Vanplay incluye motosierra, taladro eléctrico y sierra circular de juguete y necesita 7 pilas AA que no se incluyen, según la ficha. El banco de JONRRYIN tiene 46 piezas y, según su ficha, se transforma en banco, caja portátil o maleta con ruedas; su taladro gira hacia delante y hacia atrás con luces y sonidos. El banco de Lehoo Castle permite desmontar y montar vehículos de construcción con un taladro eléctrico o un destornillador manual.",
      "picks": [
        {
          "asin": "B0H6HSZP2J",
          "name": "Vanplay Juguetes Niños 3 4 Años Herramientas Juguete Juego Herramientas Regalo para Niños Niñas 3 4",
          "text": "Set de 52 piezas con caja, taladro, destornillador, martillo, pernos y tuercas; el taladro necesita 2 pilas AA no incluidas según la ficha; lo vende un tercero."
        },
        {
          "asin": "B0D4DSRTGD",
          "name": "Vanplay Caja Herramientas Juguete Niños 3 Años con Motosierra Juguete, Taladro Eléctrico, Sierra",
          "text": "Caja con motosierra, taladro y sierra circular de juguete; necesita 7 pilas AA no incluidas según la ficha; lo vende un tercero."
        },
        {
          "asin": "B0FDKYZD9H",
          "name": "JONRRYIN Banco de Herramientas para Niños, Caja de Herramientas, 46 Piezas",
          "text": "Banco de 46 piezas que se convierte en caja portátil o maleta con ruedas, con taladro con luces y sonidos según la ficha; lo vende un tercero."
        },
        {
          "asin": "B0DQ3NPZML",
          "name": "Lehoo Castle Banco de Trabajo Jugete, Juego de Herramientas Infantil con Taladro y Vehículo, Caja",
          "text": "Banco de trabajo con vehículos de construcción que se desmontan con taladro eléctrico o destornillador manual según la ficha; lo vende un tercero."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "Si el taladro lleva pilas incluidas y cuántas necesita: puede ir de 2 a 7 pilas AA.",
        "El número real de piezas y cuántas son tornillos, tuercas o clavos pequeños.",
        "El material de las herramientas y de la caja: madera o plástico, y si la ficha habla de bordes lisos.",
        "La edad indicada en la ficha y las piezas pequeñas.",
        "Si se puede guardar todo en la propia caja o maleta.",
        "Quién vende el producto y las condiciones de envío y devolución."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Llevan pilas los taladros de juguete?",
          "a": "Según las fichas, los de Vanplay necesitan pilas AA que no se incluyen: 2 el de 52 piezas y 7 el de motosierra, taladro y sierra circular."
        },
        {
          "q": "¿Qué diferencia hay entre el set de madera y los de plástico?",
          "a": "El de Jerryvon trae herramientas y piezas de madera con acabado liso y un maletín de madera; los de Vanplay, JONRRYIN y Lehoo Castle son de plástico, con más piezas y luces o sonidos en algunos."
        },
        {
          "q": "¿Qué se puede montar con ellas?",
          "a": "El manual del set de madera propone coches, aviones y robots; el banco de Lehoo Castle permite desmontar y montar vehículos de construcción."
        }
      ]
    }
  ],
  "cajas-registradoras-de-juguete-para-ninos-que-elegir": [
    {
      "text": "Una caja registradora de juguete se parece mucho a otra en la foto, pero las fichas difieren en lo que importa: si tiene escáner, si el teclado es una calculadora, cómo se alimenta y qué accesorios trae. Esta guía repasa siete del catálogo según sus fichas de Amazon; no los hemos probado. Seis los venden terceros en Amazon.es, así que conviene revisar envío y devoluciones, y comprobar la edad y las piezas pequeñas en cada ficha. Los billetes y monedas de juguete, las tarjetas y la comida pequeña son piezas que se pierden con facilidad."
    },
    {
      "heading": "Compactas, con calculadora",
      "text": "Las dos de BUYGER miden 25 x 12 x 16 cm según sus fichas. La de la ficha más sencilla habla de sonidos y luces interactivos; la otra se presenta como una calculadora real con teclas de suma, resta, multiplicación y división, e incluye billetes, monedas, una cesta con asas y comida de juguete. La de Teorema Giocattoli, vendida por Amazon, tiene un teclado que funciona como calculadora para hacer las primeras sumas y restas, un cajón que se abre con el botón OPEN y un escáner que emite un BIP con luz roja.",
      "picks": [
        {
          "asin": "B07MV536LW",
          "name": "BUYGER Caja Registradora Juguetes 3 Años, Máquina Registradora Juguete",
          "text": "Caja registradora de 25 x 12 x 16 cm con sonidos y luces según la ficha; la vende un tercero."
        },
        {
          "asin": "B09ZLC1JMV",
          "name": "BUYGER Caja Registradora Juguetes para Niños con Electrónica Escáner",
          "text": "Caja registradora de 25 x 12 x 16 cm con calculadora, billetes, monedas, cesta y comida de juguete según la ficha; la vende un tercero."
        },
        {
          "asin": "B0F3JXWTJH",
          "name": "Teorema Giocattoli, Caja de Juguete para niños, Caja registradora de Juguete con escáner de Luces y",
          "text": "Caja con teclado calculadora, cajón con botón OPEN y escáner con luz y sonido según la ficha; la vende Amazon."
        }
      ]
    },
    {
      "heading": "Con escáner, micrófono y accesorios de supermercado",
      "text": "La de HERSITY lleva un escáner que se ilumina en rojo y pita, un micrófono que se activa manteniendo pulsado el botón y un cajón con cierre de llave; su ficha añade alimentos, cesta, tarjetas de crédito y dinero de juguete. La de HYAKIDS tiene micrófono y escáner con luz y sonido, y trae cesta de la compra, tarjeta bancaria y alimentos como maíz, leche y galletas. La de LINFUN KIDS añade una balanza mecánica con pantalla de precio y un lector de tarjetas con dispensador de recibos, y necesita 3 pilas AA que no se incluyen, según su ficha.",
      "picks": [
        {
          "asin": "B0BF42VCX5",
          "name": "HERSITY Caja Registradora Juguetes con Escáner, Supermercado Juego Niños",
          "text": "Caja con escáner con luz y pitido, micrófono, cajón con llave, alimentos, cesta y tarjetas según la ficha; la vende un tercero."
        },
        {
          "asin": "B0BXKZJ4FC",
          "name": "HYAKIDS Caja Registradora Juguetes 3 Años",
          "text": "Caja con micrófono, escáner, cesta, tarjeta bancaria y alimentos de juguete según la ficha; la vende un tercero."
        },
        {
          "asin": "B0F21LG8VB",
          "name": "LINFUN KIDS Máquina Registradora Infantil Juguete,Juego Tienda Supermercado",
          "text": "Caja con balanza mecánica, lector de tarjetas con recibos y micrófono; necesita 3 pilas AA no incluidas según la ficha; la vende un tercero."
        }
      ]
    },
    {
      "heading": "De madera y con batería recargable",
      "text": "La de Maysida combina madera con una estética de PVC y, según su ficha, funciona con una batería de litio recargable con 10 horas de autonomía, en lugar de pilas AAA. Se indica para niños de 3 a 8 años y trae escáner y sonido. Es la opción del grupo para quien no quiere comprar pilas.",
      "picks": [
        {
          "asin": "B0F1D2XZ4H",
          "name": "maysida Caja registradora de Madera para niños 3-5 años con escáner y Sonido, Incluye Monedas",
          "text": "Caja registradora de madera con escáner y sonido y batería de litio recargable de 10 horas según la ficha; la vende un tercero."
        }
      ]
    },
    {
      "heading": "Qué comprobar antes de comprar",
      "list": [
        "Cómo se alimenta: pilas incluidas o no, cuántas, o batería recargable.",
        "Si el teclado es una calculadora y si tiene escáner, micrófono o balanza.",
        "Qué accesorios trae: billetes, monedas, tarjetas, cesta o comida de juguete.",
        "Las piezas pequeñas y la edad indicada en la ficha.",
        "El tamaño de la caja, porque las compactas miden unos 25 cm de ancho.",
        "Quién vende el producto y las condiciones de envío y devolución."
      ]
    },
    {
      "faqs": [
        {
          "q": "¿Las cajas registradoras de juguete traen pilas?",
          "a": "Según las fichas, no siempre: la de LINFUN KIDS necesita 3 pilas AA que no se incluyen y la de Maysida lleva una batería de litio recargable."
        },
        {
          "q": "¿Qué diferencia hay entre una con calculadora y otra solo con sonidos?",
          "a": "La de Teorema Giocattoli y una de BUYGER tienen un teclado que funciona como calculadora para sumas y restas; la otra de BUYGER habla solo de sonidos y luces."
        },
        {
          "q": "¿Qué accesorios conviene que incluya?",
          "a": "Las fichas de HERSITY, HYAKIDS y BUYGER mencionan cesta, tarjetas o dinero de juguete y alimentos, que son lo que permite jugar a la tienda desde el primer día."
        }
      ]
    }
  ],
};

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const content = articleContent[slug] ?? [];
  const relatedProducts = post.relatedProducts.map((s) => getProductBySlug(s)).filter((p) => p && !p.unavailable);
  const relatedPosts = (post.relatedPosts ?? []).map((s) => getPostBySlug(s)).filter(Boolean);
  const hasFaqs = content.some((sec) => sec.faqs && sec.faqs.length > 0);
  const toc = [
    ...content.filter((sec) => sec.heading).map((sec) => ({ id: anchorId(sec.heading!), label: sec.heading! })),
    ...(relatedProducts.length > 0 ? [{ id: "productos", label: "Productos recomendados" }] : []),
    ...(hasFaqs ? [{ id: "faqs", label: "Preguntas frecuentes" }] : []),
  ];
  const promo = pickPromo(slug);
  const promoHref = promoUrl(promo, "juguetestem.es", slug);
  const sidebarProducts = relatedProducts.map((p) => p && ({ slug: p.slug, name: p.name, href: `/tienda/${p.categorySlug}/${p.slug}`, image: p.image })).filter(Boolean) as { slug: string; name: string; href: string; image?: string }[];
  const relatedSlugs = new Set([post.slug, ...relatedPosts.map((p) => p!.slug)]);
  // Ventana circular desde la posición del artículo: así todos los artículos de la categoría reciben enlaces entrantes (antes todos enlazaban a los mismos 6).
  const postIdx = posts.findIndex((p) => p.slug === post.slug);
  const circular = [...posts.slice(postIdx + 1), ...posts.slice(0, Math.max(postIdx, 0))].filter((p) => !relatedSlugs.has(p.slug));
  const sameCategoryPosts = [
    ...circular.filter((p) => p.category === post.category),
    ...circular.filter((p) => p.category !== post.category),
  ].slice(0, 6);

const AUTHOR = {
  "@type": "Person",
  name: "José Marcos Galindo Sánchez",
  jobTitle: "Editor responsable",
  worksFor: { "@type": "Organization", name: "Mkt Web 360 SLU", url: "https://www.mktweb360.com" },
  url: "https://www.juguetestem.es/sobre-nosotros",
  description: "Editor responsable de JugueteSTEM.es (Mkt Web 360 SLU). No es docente titulado: compara edad recomendada, certificaciones de seguridad y fichas del fabricante, con apoyo de IA bajo revisión editorial.",
  knowsAbout: ["juguetes educativos", "metodología Montessori", "educación STEM", "robótica infantil", "juguetes de construcción", "desarrollo cognitivo infantil"],
};

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: AUTHOR,
    speakable: { "@type": "SpeakableSpecification", cssSelector: ["#respuesta-directa", "h1"] },
    keywords: post.category,
    about: { "@type": "Thing", name: post.category },
    publisher: { "@type": "Organization", name: "JugueteSTEM.es", url: "https://www.juguetestem.es" },
    image: { "@type": "ImageObject", url: `https://www.juguetestem.es/blog/${post.slug}/opengraph-image`, width: 1200, height: 630 },
  };

  const faqItems = content.flatMap((s) => s.faqs ?? []);
  const faqSchema = faqItems.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  } : null;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: "https://www.juguetestem.es" },
      { "@type": "ListItem", position: 2, name: "Blog", item: "https://www.juguetestem.es/blog" },
      { "@type": "ListItem", position: 3, name: post.title, item: `https://www.juguetestem.es/blog/${post.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="lg:grid lg:grid-cols-[1fr_300px] lg:gap-10 lg:items-start">
      <article className="min-w-0">
        <nav className="text-gray-400 text-sm mb-6">
          <Link href="/" className="hover:text-purple-700">Inicio</Link>
          <span className="mx-2">›</span>
          <Link href="/blog" className="hover:text-purple-700">Blog</Link>
          <span className="mx-2">›</span>
          <span className="text-gray-700 line-clamp-1">{post.title}</span>
        </nav>

        <span className="text-xs font-bold text-purple-600 uppercase tracking-wide">{post.category}</span>
        <h1 className="text-3xl font-extrabold text-gray-900 mt-2 mb-3 leading-tight">{post.title}</h1>
        <div id="respuesta-directa" className="bg-purple-50 border-l-4 border-purple-500 rounded-r-xl px-5 py-4 mb-6">
          <p className="text-xs font-bold text-purple-700 uppercase tracking-wide mb-1.5">Respuesta directa</p>
          <p className="text-gray-800 font-medium leading-relaxed">{post.excerpt}</p>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-400 mb-8 pb-6 border-b border-gray-100">
          <span>📅 {post.updated ? "Actualizado el " : ""}{new Date(post.updated ?? post.date).toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" })}</span>
          <span>⏱ {post.readTime} min de lectura</span>
          <span>·</span>
          <span className="flex items-center gap-1 text-gray-500">
            <span>✍️</span>
            <Link href="/sobre-nosotros" className="font-medium text-purple-700 hover:underline">José Marcos Galindo Sánchez · Editor responsable</Link>
          </span>
        </div>

        {post.image && (
          <div className="mb-8 -mx-4 sm:-mx-6 overflow-hidden rounded-xl">
            <img src={post.image} alt={post.title} className="w-full h-56 sm:h-72 object-cover" loading="eager" />
          </div>
        )}

        <AffiliateDisclosure />
        <ArticleToc items={toc} variant="mobile" />

        <div className="prose prose-gray max-w-none">
          {content.map((section, i) => (
            <div key={i} className="mb-6">
              {section.heading && (
                <h2 id={anchorId(section.heading)} className="scroll-mt-24 text-xl font-extrabold text-gray-900 mt-8 mb-3">{section.heading}</h2>
              )}
              {section.text && <p className="text-gray-700 leading-relaxed">{section.text}</p>}
              {section.list && (
                <ul className="space-y-2 mt-3">
                  {section.list.map((item, j) => (
                    <li key={j} className="flex gap-2 text-gray-700">
                      <span className="text-purple-500 font-bold shrink-0">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              {section.links && (
                <ul className="space-y-2 mt-3">
                  {section.links.map((l) => (
                    <li key={l.href} className="flex gap-2">
                      <span className="text-purple-500 font-bold shrink-0">→</span>
                      <Link href={l.href} className="text-purple-700 font-medium hover:text-purple-900 hover:underline">{l.text}</Link>
                    </li>
                  ))}
                </ul>
              )}
              {section.pros && (
                <div className="mt-3">
                  <p className="font-bold text-green-700 text-sm mb-1">Ventajas</p>
                  <ul className="space-y-1">
                    {section.pros.map((item, j) => (
                      <li key={j} className="flex gap-2 text-gray-700 text-sm">
                        <span className="text-green-500 font-bold shrink-0">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {section.cons && (
                <div className="mt-3">
                  <p className="font-bold text-red-600 text-sm mb-1">Desventajas</p>
                  <ul className="space-y-1">
                    {section.cons.map((item, j) => (
                      <li key={j} className="flex gap-2 text-gray-700 text-sm">
                        <span className="text-red-500 font-bold shrink-0">✗</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {section.cta && !isUnavailableAsin(section.cta.asin) && (
                <a
                  href={amazonLink(section.cta.asin)}
                  target="_blank"
                  rel="nofollow noopener noreferrer sponsored"
                  className="inline-block mt-4 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm py-2.5 px-5 rounded-xl transition-colors"
                >
                  {section.cta.label ?? "Ver →"}
                </a>
              )}
              {section.picks && (
                <div className="grid gap-4 sm:grid-cols-3 mt-4">
                  {section.picks
                    .filter((p) => !isUnavailableAsin(p.asin))
                    .map((p) => (
                      <div key={p.asin} className="flex flex-col rounded-xl border border-purple-100 bg-purple-50/40 p-4">
                        <p className="font-bold text-gray-900 text-sm">{p.name}</p>
                        <p className="text-gray-700 text-sm mt-1 flex-1">{p.text}</p>
                        <a
                          href={amazonLink(p.asin)}
                          target="_blank"
                          rel="nofollow noopener noreferrer sponsored"
                          className="inline-block mt-3 self-start bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm py-2 px-4 rounded-xl transition-colors"
                        >
                          Ver en Amazon →
                        </a>
                      </div>
                    ))}
                </div>
              )}
              {section.table && (
                <div className="overflow-x-auto mt-4 mb-4">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-purple-50">
                        {section.table.headers.map((h) => (
                          <th key={h} className="text-left px-3 py-2 border border-purple-100 font-bold text-gray-800">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row, ri) => (
                        <tr key={ri} className={ri % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                          {row.map((cell, ci) => (
                            <td key={ci} className="px-3 py-2 border border-gray-100 text-gray-700">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {section.faqs && (
                <div className="mt-8 space-y-4">
                  <h2 id="faqs" className="scroll-mt-24 text-xl font-extrabold text-gray-900 mb-4">Preguntas frecuentes</h2>
                  {section.faqs.map((faq, fi) => (
                    <div key={fi} className="bg-gray-50 rounded-xl p-5">
                      <h3 className="font-bold text-gray-900 mb-2">{faq.q}</h3>
                      <p className="text-gray-700 text-sm leading-relaxed">{faq.a}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <AdSenseAd placement="contenido" />
        {relatedProducts.length > 0 && (
          <div id="productos" className="scroll-mt-24 mt-12 pt-8 border-t border-gray-100">
            <h2 className="text-xl font-extrabold text-gray-900 mb-5">Productos recomendados en este artículo</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {relatedProducts.map((p) => p && <ProductCard key={p.slug} product={p} />)}
            </div>
          </div>
        )}

        {post.categoryCta && (
          <div className="mt-12 rounded-2xl bg-purple-50 border border-purple-100 px-6 py-5 flex items-center justify-between gap-4">
            <p className="text-purple-800 font-semibold text-sm">¿Buscas el juguete adecuado?</p>
            <Link
              href={post.categoryCta.href}
              className="shrink-0 inline-flex items-center gap-1 bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-colors"
            >
              {post.categoryCta.text}
            </Link>
          </div>
        )}

        {relatedPosts.length > 0 && (
          <div className="mt-12 pt-8 border-t border-gray-100">
            <h2 className="text-xl font-extrabold text-gray-900 mb-5">Artículos relacionados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedPosts.map((p) => p && (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="block bg-gray-50 rounded-xl overflow-hidden hover:bg-purple-50 transition-colors"
                >
                  {p.image && (
                    <img src={p.image} alt={p.title} className="w-full h-32 object-cover" loading="lazy" />
                  )}
                  <div className="p-5">
                    <span className="text-xs font-bold text-purple-600 uppercase tracking-wide">{p.category}</span>
                    <h3 className="font-bold text-gray-900 mt-1 mb-1 leading-snug">{p.title}</h3>
                    <p className="text-gray-500 text-sm line-clamp-2">{p.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {sameCategoryPosts.length > 0 && (
          <div className="mt-10 pt-6 border-t border-gray-100">
            <h2 className="text-lg font-extrabold text-gray-900 mb-4">Más guías de {post.category}</h2>
            <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
              {sameCategoryPosts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="text-sm text-purple-700 hover:text-purple-900 hover:underline">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

      {articleSources[slug] && (
        <div className="mt-2 mb-6 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-400 font-medium mb-1">Referencias</p>
          <ul className="space-y-0.5">
            {articleSources[slug].map((src, i) => (
              <li key={i}><a href={src.url} target="_blank" rel="noopener" className="text-xs text-gray-400 hover:text-gray-500 underline transition-colors">{src.label}</a></li>
            ))}
          </ul>
        </div>
      )}
        <aside aria-label="Mkt Web 360" className="lg:hidden mt-10 rounded-xl border border-violet-100 bg-violet-50/60 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-violet-700 mb-1">Mkt Web 360 · Nuestra agencia</p>
          <p className="text-sm font-bold text-gray-900 mb-1">{promo.title}</p>
          <p className="text-xs text-gray-600 leading-relaxed mb-3">{promo.text}</p>
          <a href={promoHref} target="_blank" rel="noopener" className="text-sm font-semibold text-violet-700">{promo.cta} →</a>
        </aside>
      </article>
        <BlogSidebar toc={toc} products={sidebarProducts} promo={promo} promoHref={promoHref} ctaHref="/tienda" ctaText="Ver el catálogo de juguetes" />
      </div>
      </div>
    </>
  );
}
