// Contenido editorial propio de cada categoría (21/10/2026): criterios de elección, errores habituales y
// preguntas frecuentes. Se muestra en la página de categoría y alimenta las fichas de producto.
// Sin precios, valoraciones ni cifras sin fuente (reglas de Amazon Associates y verify-build).

export interface CategoriaGuia {
  /** Criterios para elegir: cada uno con su título y un párrafo. */
  criterios: { titulo: string; texto: string }[];
  /** Errores de compra habituales. */
  errores: string[];
  /** Preguntas de la categoría (también en JSON-LD de la categoría). */
  faq: { q: string; a: string }[];
  /** Comprobaciones que se muestran en cada ficha, antes de comprar. */
  antesDeComprar: string[];
}

export const CATEGORIA_GUIA: Record<string, CategoriaGuia> = {
  "juguetes-montessori": {
    criterios: [
      {
        titulo: "Un juguete, una habilidad",
        texto:
          "En el material Montessori cada pieza aísla una dificultad: encajar, clasificar, apilar, abrir y cerrar. Antes de comprar, decide qué habilidad quieres trabajar (coordinación ojo-mano, pinza, orden, vocabulario) y busca el juguete que la trabaje sin añadir luces, sonidos ni pantallas que distraigan.",
      },
      {
        titulo: "Que el niño pueda corregirse solo",
        texto:
          "Un buen material tiene control del error: el cilindro entra en su hueco o no entra, la torre se sostiene o se cae. Así el niño detecta el fallo sin que un adulto intervenga, y esa autonomía es lo que distingue este enfoque de un juguete de madera cualquiera.",
      },
      {
        titulo: "Materiales y acabados",
        texto:
          "La madera maciza, el bambú, la tela o el metal sin recubrimientos dudosos son lo habitual. Comprueba en la ficha del fabricante que las pinturas son al agua y que el producto lleva el marcado CE; en juguetes para menores de tres años, esa información no es opcional.",
      },
      {
        titulo: "Tamaño y seguridad según la edad",
        texto:
          "Las piezas pequeñas pueden provocar atragantamiento. Si el juguete lleva el aviso de no apto para menores de 36 meses, respétalo aunque el niño parezca preparado. En muebles como torres de aprendizaje o camas bajas, la estabilidad y la supervisión adulta pesan más que el diseño.",
      },
    ],
    errores: [
      "Comprar muchas piezas a la vez: con pocos materiales a mano el niño profundiza más en cada uno.",
      "Elegir por la estética del catálogo en lugar de por el momento de desarrollo del niño.",
      "Dar por Montessori cualquier juguete de madera: lo que cuenta es el diseño y el reto, no el material.",
    ],
    faq: [
      {
        q: "¿Desde qué edad se puede empezar con juguetes Montessori?",
        a: "Desde los primeros meses hay materiales de agarre, observación y movimiento. Cada juguete indica la edad mínima del fabricante; úsala como límite y no como objetivo, y adapta la elección a lo que el niño ya hace solo.",
      },
      {
        q: "¿Un juguete de madera es siempre Montessori?",
        a: "No. La madera es un material habitual, pero el enfoque se reconoce por el diseño: una sola dificultad por pieza, control del error y ausencia de estímulos que distraigan.",
      },
      {
        q: "¿Cuántos juguetes conviene tener a la vista?",
        a: "Pocos y ordenados, al alcance del niño. Rotarlos cada cierto tiempo mantiene el interés sin necesidad de comprar más.",
      },
    ],
    antesDeComprar: [
      "Comprueba en la ficha de Amazon el marcado CE y la edad mínima del fabricante.",
      "Si lleva piezas pequeñas, mira si el fabricante advierte que no es apto para menores de 36 meses.",
      "Valora si es un reto adecuado hoy para el niño, no dentro de un año.",
    ],
  },
  "juguetes-stem": {
    criterios: [
      {
        titulo: "El nivel debe retar sin frustrar",
        texto:
          "Un kit demasiado fácil se abandona en una tarde; uno demasiado difícil acaba en el cajón. Fíjate en la edad del fabricante y en si el manual permite empezar por experimentos sencillos y subir de dificultad.",
      },
      {
        titulo: "Manual y materiales en español",
        texto:
          "Un manual claro y en tu idioma marca la diferencia entre un kit que se usa en familia y otro que depende de buscar vídeos. Comprueba también que los consumibles (reactivos, pilas, cables) vienen incluidos o se pueden reponer.",
      },
      {
        titulo: "Qué se aprende de verdad",
        texto:
          "Distingue entre seguir pasos y entender por qué ocurre algo. Los mejores kits proponen preguntas, hipótesis y pequeños cambios para comprobar qué pasa, no solo una receta con resultado fijo.",
      },
      {
        titulo: "Seguridad y supervisión",
        texto:
          "Los kits de química, electrónica o soldadura requieren un adulto presente. Lee las advertencias del fabricante, usa los equipos de protección que indique y no sustituyas reactivos por otros que no vengan en el kit.",
      },
    ],
    errores: [
      "Comprar el kit más completo para un niño que aún no tiene la destreza para usarlo.",
      "Dejar el kit sin supervisión adulta en los primeros experimentos.",
      "Confundir muchos experimentos con buen aprendizaje: pocos bien entendidos valen más que muchos a medias.",
    ],
    faq: [
      {
        q: "¿A partir de qué edad son útiles los kits de robótica y programación?",
        a: "Depende del kit. Los juegos de programación secuencial con tarjetas o cartas se usan desde edades tempranas, y los que requieren montar y conectar piezas suelen indicar edades superiores. La referencia es siempre la edad que marca el fabricante.",
      },
      {
        q: "¿Los kits de química son seguros?",
        a: "Lo son si se usan como indica el manual, con supervisión adulta y con el equipo de protección que recomiende el fabricante. Evita mezclar sustancias que no estén en las instrucciones.",
      },
      {
        q: "¿Qué hago si el niño pierde el interés a mitad de kit?",
        a: "Cambia de experimento o vuelve a uno que ya domine. Retomarlo semanas después suele funcionar mejor que insistir.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima del fabricante y el marcado CE en la ficha de Amazon.",
      "Mira si el manual está en español y si los consumibles vienen incluidos.",
      "Reserva un adulto para la primera sesión: el kit se disfruta más en compañía.",
    ],
  },
  "juegos-mesa-educativos": {
    criterios: [
      {
        titulo: "Número de jugadores y duración",
        texto:
          "Un juego pensado para cuatro funciona mal con dos, y una partida larga cansa a los más pequeños. Mira el rango de jugadores y el tiempo de partida que indica el fabricante y compáralo con tu casa real: cuántos sois y cuánto rato podéis dedicarle.",
      },
      {
        titulo: "Competitivo o cooperativo",
        texto:
          "En los cooperativos todos ganan o pierden a la vez, lo que reduce las rabietas por perder y trabaja la comunicación. Los competitivos enseñan a gestionar la frustración y a esperar turno. Elegir uno u otro según el carácter del niño evita conflictos.",
      },
      {
        titulo: "Qué habilidad trabaja",
        texto:
          "Memoria, lectoescritura, cálculo, lógica o expresión: la mayoría de los juegos educativos se centran en una. Escoge según lo que quieras reforzar y que el aprendizaje quede dentro del juego, sin parecer deberes.",
      },
      {
        titulo: "Reglas que se aprenden rápido",
        texto:
          "Si explicar las reglas lleva más de unos minutos, los niños pequeños pierden el interés. Los juegos con reglas simples y progresión permiten empezar pronto y añadir complejidad después.",
      },
    ],
    errores: [
      "Comprar un juego por encima de la edad esperando que el niño crezca hacia él.",
      "Ignorar el número de jugadores y acabar con un juego que casi no se usa.",
      "Obligar a terminar la partida: mejor parar a tiempo y volver otro día.",
    ],
    faq: [
      {
        q: "¿Los juegos cooperativos son mejores para niños pequeños?",
        a: "Suelen funcionar bien porque evitan la presión de ganar o perder, pero no sustituyen a los competitivos. Combinar ambos tipos ayuda a practicar cooperación y gestión de la frustración.",
      },
      {
        q: "¿Cómo sé si un juego es adecuado para la edad de mi hijo?",
        a: "Empieza por la edad que marca el fabricante y comprueba si el niño entiende las reglas tras una explicación corta. Si no, guárdalo unos meses.",
      },
      {
        q: "¿Un juego de mesa puede ayudar con la lectoescritura?",
        a: "Sí, si el juego está diseñado para ello: formar palabras, asociar imágenes y letras o crear frases son mecánicas habituales. Sirve de apoyo, no de sustituto de la lectura diaria.",
      },
    ],
    antesDeComprar: [
      "Comprueba el rango de jugadores y la duración de la partida.",
      "Revisa la edad mínima del fabricante y el marcado CE.",
      "Valora si prefieres un juego cooperativo o competitivo según el carácter del niño.",
    ],
  },
  "construccion-lego": {
    criterios: [
      {
        titulo: "Juego libre o instrucciones",
        texto:
          "Las cajas de piezas variadas (tipo LEGO Classic) invitan a inventar; los sets temáticos con instrucciones enseñan a seguir una secuencia y dejan una maqueta terminada. Ninguna opción es mejor: depende de si el niño disfruta creando desde cero o completando un modelo.",
      },
      {
        titulo: "Tamaño de las piezas y edad",
        texto:
          "Las piezas pequeñas son un riesgo de atragantamiento en menores de tres años. Para los más pequeños existen líneas con piezas grandes; para el resto, respeta la edad que marque el fabricante.",
      },
      {
        titulo: "Compatibilidad con lo que ya tienes",
        texto:
          "Antes de comprar un set nuevo, comprueba si es compatible con las piezas de casa. Mezclar ladrillos de distintas marcas funciona en muchos casos, pero no siempre encajan igual de bien.",
      },
      {
        titulo: "Piezas magnéticas",
        texto:
          "Los juegos magnéticos trabajan la geometría y la estructura en 3D con muy poca frustración. Comprueba que los imanes van bien sellados y no uses sets con piezas dañadas, porque un imán suelto es peligroso si se ingiere.",
      },
    ],
    errores: [
      "Elegir un set por la caja y no por la edad ni por la dificultad del montaje.",
      "Mezclar todas las piezas de varios sets sin guardar las instrucciones, y perder la opción de reconstruir el modelo.",
      "No revisar periódicamente las piezas magnéticas: si una se rompe, hay que retirarla.",
    ],
    faq: [
      {
        q: "¿Qué es mejor, LEGO Classic o un set temático?",
        a: "Classic es para juego libre y creatividad; los sets temáticos son para quien disfruta construyendo un modelo concreto. Mucha gente empieza con una caja de piezas y añade temáticos después.",
      },
      {
        q: "¿A qué edad puede un niño construir con instrucciones?",
        a: "Depende de la complejidad del set. El fabricante indica una edad mínima; fíjate también en el número de pasos y en si el niño tolera esperar al resultado final.",
      },
      {
        q: "¿Son seguras las piezas magnéticas?",
        a: "Lo son si cumplen la normativa de juguetes y están en buen estado. Retira cualquier pieza rota y mantén los sets fuera del alcance de niños pequeños que se lleven objetos a la boca.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima y el aviso de piezas pequeñas en la ficha de Amazon.",
      "Decide si buscas juego libre o un modelo con instrucciones.",
      "Si lleva imanes, mira que el fabricante indique que están bien sellados.",
    ],
  },
  "libros-educativos": {
    criterios: [
      {
        titulo: "Adaptado al nivel lector",
        texto:
          "Un libro demasiado fácil no engancha y uno demasiado difícil se abandona. Fíjate en la edad recomendada, en el tamaño de la letra y en cuánto texto hay por página, y compáralo con lo que el niño lee hoy.",
      },
      {
        titulo: "Formato según el uso",
        texto:
          "Las enciclopedias visuales se consultan a ratos; los libros de actividades se hacen con lápiz en la mano; los cuentos se leen en voz alta. Elige el formato que encaje con el momento en que lo vais a usar.",
      },
      {
        titulo: "Contenido riguroso",
        texto:
          "En divulgación científica, comprueba quién firma el libro y la editorial. Los libros publicados por editoriales especializadas en infantil suelen indicar autoría, ilustradores y colección, lo que ayuda a valorar la fiabilidad.",
      },
      {
        titulo: "Que invite a hacer algo",
        texto:
          "Los libros que proponen experimentos, preguntas o retos conectan con el juego y refuerzan lo aprendido. Sirven de puente entre la lectura y los juguetes de ciencia o construcción.",
      },
    ],
    errores: [
      "Comprar el libro más grueso creyendo que enseña más.",
      "Ignorar la edad lectora y esperar que el niño crezca hasta él.",
      "Usar los libros de actividades sin tiempo compartido: funcionan mejor acompañados.",
    ],
    faq: [
      {
        q: "¿Cómo elijo un libro de divulgación científica para niños?",
        a: "Fíjate en la edad indicada, en el nivel de texto y en la editorial. Las ilustraciones claras y las explicaciones cortas por tema funcionan mejor que los bloques densos.",
      },
      {
        q: "¿Los libros de actividades sustituyen a los juguetes de ciencia?",
        a: "No: los complementan. Un libro propone el reto y el juguete o los materiales del hogar permiten llevarlo a la práctica.",
      },
      {
        q: "¿Conviene leer los libros educativos en voz alta?",
        a: "Si el niño aún no lee con soltura, sí. Leer juntos y comentar lo que se ve es una de las mejores formas de ampliar vocabulario.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad recomendada y el idioma de la edición.",
      "Mira la editorial y el autor en la ficha de Amazon.",
      "Valora si el formato (consulta, actividad o lectura) encaja con cómo lo vais a usar.",
    ],
  },
  "telescopios-microscopios": {
    criterios: [
      {
        titulo: "Los aumentos no lo son todo",
        texto:
          "En un telescopio manda el diámetro de la lente o del espejo: cuanta más luz recoge, más se ve. Un aumento alto con poca apertura da imágenes oscuras y borrosas. En un microscopio, lo importante es la calidad óptica y que los objetivos y oculares se combinen con sentido, no la cifra de aumentos del embalaje.",
      },
      {
        titulo: "Estabilidad del trípode o la base",
        texto:
          "Un soporte endeble convierte cada roce en una imagen que tiembla. Con niños, la estabilidad y la facilidad de enfoque pesan más que la potencia máxima.",
      },
      {
        titulo: "Qué quieres observar",
        texto:
          "Para la Luna y los planetas sirve un refractor sencillo. Para células, hojas o minerales, un microscopio con iluminación. Y para insectos, piedras o monedas, una lupa binocular (estereoscópica) suele ser más cómoda que un microscopio.",
      },
      {
        titulo: "Accesorios incluidos",
        texto:
          "Portaobjetos, preparaciones, buscadores o filtros hacen que el kit sea utilizable desde el primer día. Comprueba qué incluye y qué hay que comprar aparte antes de decidir.",
      },
    ],
    errores: [
      "Dejarse llevar por los «1000 aumentos» del embalaje: sin buena óptica y apertura, solo se amplía la borrosidad.",
      "Mirar al Sol con un telescopio sin filtro solar certificado: puede causar daños graves en la vista.",
      "Comprar un telescopio para ver planetas sin un trípode estable.",
    ],
    faq: [
      {
        q: "¿Qué es más importante en un telescopio, los aumentos o el diámetro?",
        a: "El diámetro (apertura), porque determina cuánta luz recoge el instrumento. Los aumentos se consiguen cambiando de ocular, pero la luz no se puede añadir.",
      },
      {
        q: "¿Se puede mirar al Sol con un telescopio infantil?",
        a: "No, nunca sin un filtro solar adecuado colocado delante del instrumento. Mirar al Sol sin protección puede causar lesiones irreversibles en la vista.",
      },
      {
        q: "¿Microscopio o lupa binocular para un niño?",
        a: "Si quiere ver células o preparaciones muy finas, un microscopio. Si prefiere observar objetos enteros (insectos, hojas, minerales) con comodidad, una lupa binocular suele ser más práctica.",
      },
    ],
    antesDeComprar: [
      "Mira el diámetro de la lente y la estabilidad del trípode, no solo los aumentos.",
      "Comprueba qué accesorios incluye y cuáles hay que comprar aparte.",
      "Un telescopio nunca debe apuntarse al Sol sin un filtro solar adecuado.",
    ],
  },
  "puzzles-infantiles": {
    criterios: [
      {
        titulo: "Número de piezas según la edad",
        texto:
          "Un puzzle demasiado difícil frustra y uno demasiado fácil se abandona pronto. Empieza por la edad que indica el fabricante y sube de dificultad cuando el niño lo termine sin ayuda y con ganas de repetir.",
      },
      {
        titulo: "Tamaño y grosor de la pieza",
        texto:
          "En edades tempranas conviene una pieza grande, gruesa y fácil de agarrar, de madera o cartón rígido. En los de muchas piezas, un buen troquelado evita que las piezas se separen o se deformen al encajarlas.",
      },
      {
        titulo: "Tema y ayudas visuales",
        texto:
          "Un tema que le guste al niño mantiene la atención. Algunos puzzles traen una lámina guía o piezas con marco que ayudan a empezar por los bordes y a ordenar por colores.",
      },
    ],
    errores: [
      "Saltar demasiado pronto a muchas piezas y que el niño pierda el interés.",
      "No tener una superficie plana y un lugar donde dejar el puzzle a medias.",
      "Mezclar las piezas de varios puzzles sin guardarlas en su caja o bolsa.",
    ],
    faq: [
      {
        q: "¿A qué edad se puede empezar con puzzles?",
        a: "Desde que el niño agarra objetos hay encajables de pocas piezas grandes. Cada puzzle indica la edad mínima del fabricante; úsala como límite y avanza en función de lo que el niño ya consigue.",
      },
      {
        q: "¿Los puzzles ayudan a aprender?",
        a: "Trabajan la observación, la coordinación de la mano y la paciencia. Son una actividad útil dentro del juego, no un sustituto de otras formas de aprender.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Si lleva piezas pequeñas, mira si el fabricante advierte que no es apto para menores de 36 meses.",
      "Mira el tamaño del puzzle terminado para saber dónde lo vas a montar.",
    ],
  },
  "cocinitas-juego-simbolico": {
    criterios: [
      {
        titulo: "Tamaño y estabilidad",
        texto:
          "Una cocinita, una tienda o un maletín deben ajustarse a la altura del niño y a tu espacio. Si es un mueble, comprueba que sea estable y que el montaje sea sólido, sobre todo si va a apoyarse en él.",
      },
      {
        titulo: "Accesorios incluidos",
        texto:
          "Lo que más se usa son los accesorios: alimentos, cacharros, billetes o herramientas. Fíjate en cuántos trae, de qué material son y si es fácil guardarlos para recoger al terminar.",
      },
      {
        titulo: "Materiales y juego abierto",
        texto:
          "La madera y los plásticos resistentes aguantan mejor el uso intenso. Un buen juguete de rol deja que el niño invente situaciones, sin depender de luces o sonidos que marquen cada paso.",
      },
    ],
    errores: [
      "Comprar una cocina enorme sin medir el hueco disponible.",
      "Elegir por la cantidad de piezas y no por la calidad de las que se usarán de verdad.",
      "No dejar al niño participar en la cocina o la compra real para trasladar ese juego.",
    ],
    faq: [
      {
        q: "¿Desde qué edad se juega a las cocinitas?",
        a: "Hacia el año y medio o los dos años ya imitan gestos cotidianos. La edad exacta la fija cada fabricante en su ficha.",
      },
      {
        q: "¿Merece la pena una cocinita de madera?",
        a: "La madera suele durar más y se ve mejor en casa, aunque pesa más y a veces cuesta más montarla. Depende del uso y del espacio.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Si lleva piezas pequeñas, mira si el fabricante advierte que no es apto para menores de 36 meses.",
      "Revisa las medidas montado y si exige herramientas o varias personas para el montaje.",
    ],
  },
  "munecas-casas-munecas": {
    criterios: [
      {
        titulo: "Tipo de muñeca y de juego",
        texto:
          "Hay muñecos bebé para cuidar, muñecas articuladas para vestir y casas para escenificar historias. Elige según lo que el niño ya hace: cuidar y alimentar, vestir y peinar o crear escenas.",
      },
      {
        titulo: "Tamaño de casa y de figuras",
        texto:
          "Una casa de muñecas solo funciona si las figuras y los muebles son de una misma escala. Comprueba las medidas y si se pueden ampliar después con más habitaciones o muebles.",
      },
      {
        titulo: "Materiales y acabado",
        texto:
          "La madera y el plástico resistente aguantan el juego diario. Los muebles y accesorios pequeños son lo más fácil de perder, así que conviene ver si hay una caja o espacio para guardarlos.",
      },
    ],
    errores: [
      "Comprar muebles de una escala distinta a la de las figuras.",
      "Dar por hecho que los accesorios pequeños son aptos para cualquier edad.",
      "No valorar el espacio de guardado antes de comprar una casa grande.",
    ],
    faq: [
      {
        q: "¿A qué edad se puede dar una casa de muñecas?",
        a: "Depende del tamaño de las piezas y de lo que haya que montar. El fabricante indica la edad mínima; tenla en cuenta sobre todo por los accesorios pequeños.",
      },
      {
        q: "¿Un muñeco bebé es solo para niñas?",
        a: "No. El juego de cuidar, alimentar y acunar lo disfrutan niños y niñas por igual.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Si lleva piezas pequeñas, mira si el fabricante advierte que no es apto para menores de 36 meses.",
      "Mira si los accesorios de la foto están incluidos o se venden aparte.",
    ],
  },
  "coches-circuitos-vehiculos": {
    criterios: [
      {
        titulo: "Edad y control",
        texto:
          "Para los más pequeños, vehículos grandes y resistentes que se empujan. A partir de cierta edad, circuitos montables o coches con mando a distancia. Comprueba la edad del fabricante y la dificultad del mando.",
      },
      {
        titulo: "Circuitos: ampliar o no",
        texto:
          "Un circuito que admite más piezas crece con el niño; uno cerrado es más sencillo pero tiene un límite. Revisa si el sistema es compatible con otras piezas de la misma marca.",
      },
      {
        titulo: "Resistencia y pilas",
        texto:
          "Los coches de metal o de plástico duro aguantan golpes. Si lleva pilas o batería, mira si están incluidas y cuánto dura el juego, porque es un coste y un motivo de queja habitual.",
      },
    ],
    errores: [
      "Comprar un coche teledirigido de adulto para un niño pequeño.",
      "No contar las pilas ni el cargador en la compra.",
      "Elegir un circuito sin medir el espacio en el suelo.",
    ],
    faq: [
      {
        q: "¿Qué circuito es mejor para empezar?",
        a: "Uno con pocas piezas y un montaje claro. Si al niño le gusta, se puede ampliar después con más piezas del mismo sistema.",
      },
      {
        q: "¿Los coches teledirigidos valen para interior?",
        a: "Muchos sí, pero conviene que sean de tamaño y velocidad moderados. Lee la ficha del fabricante para saber el uso previsto.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Comprueba si las pilas o la batería van incluidas y si hay que comprar un cargador.",
      "Mira el espacio que ocupa montado y las piezas que se pueden ampliar.",
    ],
  },
  "instrumentos-musicales-infantiles": {
    criterios: [
      {
        titulo: "Instrumento y edad",
        texto:
          "Maracas, panderetas y xilófonos son un buen comienzo. Los teclados y guitarras infantiles encajan cuando el niño ya sabe lo que quiere tocar. Comprueba la edad del fabricante.",
      },
      {
        titulo: "Calidad de sonido",
        texto:
          "Un instrumento mal afinado desanima. En un xilófono o metalófono, las notas deben sonar afinadas; en uno electrónico, comprueba que el volumen se pueda regular.",
      },
      {
        titulo: "Volumen y convivencia",
        texto:
          "Los instrumentos son ruidosos. Una pandereta o un tambor tienen un sonido más fuerte que un xilófono; valora el sitio y la paciencia de la casa.",
      },
    ],
    errores: [
      "Elegir un instrumento electrónico con muchos botones y pocas notas reales.",
      "No comprobar si el volumen se puede bajar.",
      "Comprar un juguete que no se puede afinar y que sonará mal desde el primer día.",
    ],
    faq: [
      {
        q: "¿Cuál es el mejor primer instrumento?",
        a: "Uno de percusión sencilla, como unas maracas o un xilófono. Permite descubrir ritmo y sonido sin necesidad de técnica.",
      },
      {
        q: "¿Sirven los instrumentos de juguete para aprender música?",
        a: "Son una puerta de entrada: despiertan el oído y el ritmo. Para aprender un instrumento real hará falta uno de verdad y un buen profesor.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Si lleva piezas pequeñas, mira si el fabricante advierte que no es apto para menores de 36 meses.",
      "Si es electrónico, comprueba si tiene control de volumen y qué pilas necesita.",
    ],
  },
  "manualidades-creatividad": {
    criterios: [
      {
        titulo: "Materiales seguros",
        texto:
          "Pintura, plastilina o arena mágica entran en contacto con las manos y a veces con la boca. Busca en la ficha el marcado CE y que sean materiales no tóxicos para niños; es lo mínimo.",
      },
      {
        titulo: "Qué se necesita aparte",
        texto:
          "Muchos kits piden pegamento, tijeras, agua o papel. Mira qué incluye la caja y qué tendrás que comprar, y prepara una superficie que se pueda ensuciar.",
      },
      {
        titulo: "Grado de libertad",
        texto:
          "Un kit cerrado da un resultado seguro; uno abierto, con colores, papel y formas libres, deja más creatividad. Elige según si al niño le gusta seguir instrucciones o inventar.",
      },
    ],
    errores: [
      "Dejar a niños pequeños con pintura o arena sin vigilancia.",
      "No proteger la mesa ni la ropa.",
      "Comprar un kit sin comprobar si incluye todo lo necesario.",
    ],
    faq: [
      {
        q: "¿Qué manualidad es buena para empezar?",
        a: "La plastilina y los rotuladores son muy versátiles y se limpian bien. A partir de ahí, se puede pasar a kits de abalorios, arena o pintura.",
      },
      {
        q: "¿Es normal que se manche?",
        a: "Sí. Prepara un mantel, ropa vieja y un sitio para dejar secar el trabajo.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Comprueba el marcado CE y que el fabricante indique que los materiales no son tóxicos.",
      "Mira qué herramientas faltan: pegamento, tijeras o agua.",
    ],
  },
  "robots-programacion-ninos": {
    criterios: [
      {
        titulo: "Edad y nivel",
        texto:
          "Hay robots que se programan con flechas o tarjetas, otros con una aplicación y otros con código real. Elige el que corresponda a lo que el niño ya sabe, no al más avanzado.",
      },
      {
        titulo: "Con pantalla o sin pantalla",
        texto:
          "Algunos funcionan con tablet o móvil; otros no la necesitan. Comprueba si hay que descargar una aplicación y si es compatible con tu dispositivo.",
      },
      {
        titulo: "Qué se aprende de verdad",
        texto:
          "Lo importante es la secuencia: ordenar pasos, probar, equivocarse y corregir. Un buen robot de iniciación deja experimentar sin mucha teoría.",
      },
    ],
    errores: [
      "Comprar un kit que exige conocimientos que el niño aún no tiene.",
      "No mirar la compatibilidad de la aplicación.",
      "Esperar que el niño juegue solo sin compañía.",
    ],
    faq: [
      {
        q: "¿A qué edad se puede empezar a programar?",
        a: "Con juegos de secuencias o robots sencillos se puede empezar desde edades tempranas, sin teclado. El fabricante indica la edad mínima.",
      },
      {
        q: "¿Hace falta saber programar para ayudar?",
        a: "No. Acompañar, probar y comentar los errores basta para empezar.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Mira si necesita app, tablet o móvil y qué sistema es compatible.",
      "Comprueba si las pilas o la batería van incluidas.",
    ],
  },
  "juegos-cartas-familia": {
    criterios: [
      {
        titulo: "Edad y tiempo de partida",
        texto:
          "Un juego de cartas para familia debe entenderse en pocos minutos. Mira la edad y la duración que indica el fabricante y si hay un modo sencillo para los más pequeños.",
      },
      {
        titulo: "Cooperativo o competitivo",
        texto:
          "En un juego cooperativo todos juegan contra el juego; es útil si no queréis que haya perdedores. En uno competitivo, el reto es mayor, pero el niño necesita tolerar perder.",
      },
      {
        titulo: "Número de jugadores y reglas",
        texto:
          "Comprueba que funciona con el número de jugadores que sois en casa y que las reglas caben en una hoja. Las que se explican en un minuto se juegan más veces.",
      },
    ],
    errores: [
      "Elegir un juego complejo y abandonarlo en dos partidas.",
      "No fijarse en el número mínimo de jugadores.",
      "Comprar por el tema sin mirar la dificultad.",
    ],
    faq: [
      {
        q: "¿Qué juego sirve para toda la familia?",
        a: "Los de reglas simples, partidas cortas y un modo para varias edades. Mira siempre la edad mínima y el número de jugadores en la ficha.",
      },
      {
        q: "¿Aprenden algo los niños con juegos de cartas?",
        a: "Practican atención, memoria, turnos y lectura. Además, mejoran la convivencia al compartir un rato sin pantallas.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Comprueba el número de jugadores y la duración de la partida.",
      "Mira el idioma de las reglas y de las cartas: tiene que estar en español.",
    ],
  },
  "bloques-magneticos-imanes": {
    criterios: [
      {
        titulo: "Imanes bien sellados",
        texto:
          "En un juguete magnético, los imanes deben ir bien encerrados en las piezas. Un imán suelto que se traga es un riesgo grave: elige una marca conocida y comprueba el marcado CE.",
      },
      {
        titulo: "Compatibilidad y tamaño de pieza",
        texto:
          "Las piezas de una marca suelen encajar solo con las de la misma. Comprueba si el set se puede ampliar y qué tamaño tienen las piezas según la edad.",
      },
      {
        titulo: "Qué se puede construir",
        texto:
          "Un set con pocas formas limita el juego. Las piezas con distintas figuras, translúcidas o con ruedas dan más posibilidades de juego libre.",
      },
    ],
    errores: [
      "Comprar imanes sueltos o de dudosa procedencia.",
      "Dejarlos al alcance de niños pequeños.",
      "Mezclar sets de marcas distintas sin comprobar la compatibilidad.",
    ],
    faq: [
      {
        q: "¿Son seguros los bloques magnéticos?",
        a: "Lo son si están bien fabricados, llevan marcado CE y se usan con la edad indicada. Los imanes sueltos o dañados son un riesgo y deben retirarse.",
      },
      {
        q: "¿Desde qué edad se pueden dar?",
        a: "Depende del tamaño de las piezas y del tipo de imán. La edad la indica el fabricante en la ficha.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Comprueba el marcado CE y que los imanes vayan sellados dentro de las piezas.",
      "Revisa las piezas con regularidad y retira las que se hayan roto.",
    ],
  },
  "juguetes-madera-bebes": {
    criterios: [
      {
        titulo: "Acabados y pintura",
        texto:
          "Los bebés se llevan todo a la boca. La madera debe estar bien lijada y las pinturas tienen que ser aptas para juguetes; busca el marcado CE y la información del fabricante.",
      },
      {
        titulo: "Tamaño de la pieza",
        texto:
          "Las piezas deben ser lo bastante grandes como para que no puedan tragarse. Fíjate en el aviso del fabricante para menores de 36 meses.",
      },
      {
        titulo: "Qué desarrolla",
        texto:
          "Apilar, empujar, encajar y agitar trabajan la mano y la coordinación. Un cubo de actividades o un apilable ofrece varias cosas por hacer en un solo juguete.",
      },
    ],
    errores: [
      "Dar a un bebé juguetes con piezas pequeñas.",
      "Elegir uno por su aspecto y no por la edad.",
      "Dejar de revisar los desperfectos con el uso.",
    ],
    faq: [
      {
        q: "¿La madera es mejor que el plástico para un bebé?",
        a: "La madera suele ser más duradera y agradable, aunque lo importante es que el juguete sea seguro y adecuado a la edad. Comprueba el marcado CE.",
      },
      {
        q: "¿Cuántos juguetes necesita un bebé?",
        a: "Pocos y variados. Dejar al alcance unos cuantos y rotarlos mantiene el interés.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Si lleva piezas pequeñas, mira si el fabricante advierte que no es apto para menores de 36 meses.",
      "Comprueba el marcado CE y que la pintura sea apta para juguetes.",
    ],
  },
  "figuras-animales-dinosaurios": {
    criterios: [
      {
        titulo: "Realismo y escala",
        texto:
          "Hay figuras de aspecto muy realista y otras más sencillas para jugar. Si las vais a combinar, conviene comprarlas de una misma colección o escala.",
      },
      {
        titulo: "Material y acabado",
        texto:
          "El plástico blando y resistente aguanta el juego y las caídas. Las piezas pintadas a mano o muy pequeñas son más delicadas.",
      },
      {
        titulo: "Uso en el juego",
        texto:
          "Con figuras se montan granjas, selvas o museos. Un set con varias piezas y un escenario, o un libro, hace más fácil que el niño cuente historias.",
      },
    ],
    errores: [
      "Comprar figuras de escalas distintas que no encajan entre sí.",
      "Dar piezas muy pequeñas a niños que se las llevan a la boca.",
      "Asumir que cualquier figura sirve para todas las edades.",
    ],
    faq: [
      {
        q: "¿Qué aprenden los niños con las figuras de animales?",
        a: "Aprenden vocabulario, nombres y rasgos de cada animal, y ensayan historias. Combinadas con libros, ayudan a despertar la curiosidad.",
      },
      {
        q: "¿Son figuras de colección o de juego?",
        a: "Depende del modelo. Las de juego se diseñan para durar; las de colección son más detalladas y frágiles. Mira la descripción de la ficha.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Si lleva piezas pequeñas, mira si el fabricante advierte que no es apto para menores de 36 meses.",
      "Mira el tamaño real de la figura, que en las fotos puede parecer mayor.",
    ],
  },
  "juegos-exterior-aire-libre": {
    criterios: [
      {
        titulo: "Edad y espacio",
        texto:
          "Las pompas, las cometas o la petanca infantil funcionan en un parque o un jardín. Comprueba la edad del fabricante y el espacio que necesita cada juego.",
      },
      {
        titulo: "Resistencia",
        texto:
          "Al aire libre, el material sufre más: sol, agua, golpes. Los plásticos gruesos y las telas resistentes duran más que los finos.",
      },
      {
        titulo: "Supervisión",
        texto:
          "Cuerdas, zancos o dardos de velcro requieren que un adulto esté cerca. Comprueba que el juego sea adecuado para la edad del niño.",
      },
    ],
    errores: [
      "Comprar una cometa sin viento ni espacio abierto cerca.",
      "Dejar a niños pequeños con juguetes de lanzamiento sin vigilar.",
      "No guardar bien los juegos y que se estropeen con la humedad.",
    ],
    faq: [
      {
        q: "¿Qué juego de exterior es bueno para empezar?",
        a: "Las pompas de jabón y las tizas son una buena opción para los más pequeños; la cometa o la cuerda, para los mayores.",
      },
      {
        q: "¿Hace falta supervisión?",
        a: "En general sí, y más en juegos que implican lanzar objetos o saltar. Lee las instrucciones del fabricante.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Mira si necesita espacio abierto o condiciones concretas, como viento o suelo liso.",
      "Comprueba que el material aguante la intemperie.",
    ],
  },
  "lego-clasicos-creativos": {
    criterios: [
      {
        titulo: "Edad y número de piezas",
        texto:
          "La edad y el número de piezas indican la dificultad. Un set grande y complejo puede frustrar a un niño pequeño; uno pequeño suele ser una buena opción para empezar.",
      },
      {
        titulo: "Juego libre o set temático",
        texto:
          "Una caja de ladrillos básica deja construir lo que se quiera. Un set temático da un resultado concreto, pero se acaba antes. Piensa si al niño le gusta seguir un plano o inventar.",
      },
      {
        titulo: "Colección y compatibilidad",
        texto:
          "Los ladrillos de la misma marca son compatibles entre sí. Si ya hay piezas en casa, un set nuevo las amplía y renueva el juego.",
      },
    ],
    errores: [
      "Comprar un set de muchas piezas para un niño que aún no sigue instrucciones largas.",
      "No guardar las piezas de forma ordenada y perder las pequeñas.",
      "Mezclar marcas esperando que encajen igual.",
    ],
    faq: [
      {
        q: "¿Qué set es mejor para empezar?",
        a: "Una caja de ladrillos básica o un set pequeño con un tema que guste al niño. Después se puede pasar a otros más grandes.",
      },
      {
        q: "¿Merece la pena pagar más por la marca original?",
        a: "Las piezas originales mantienen las tolerancias y el ajuste entre ellas, lo que se nota al montar y desmontar. La decisión depende del uso y del presupuesto.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Mira el número de piezas y la dificultad del montaje en la ficha.",
      "Comprueba que el set esté en español si lleva instrucciones o accesorios.",
    ],
  },
  "disfraces-juego-imaginativo": {
    criterios: [
      {
        titulo: "Rol y edad",
        texto:
          "Un kit de médico, de veterinario o de detective funciona cuando el niño ya imita oficios. Comprueba la edad del fabricante y qué piezas lleva.",
      },
      {
        titulo: "Calidad de los accesorios",
        texto:
          "Los accesorios de plástico fino se rompen pronto. Busca piezas gruesas, con aristas redondeadas y bien acabadas.",
      },
      {
        titulo: "Juego compartido",
        texto:
          "Estos kits invitan a jugar con otros, ya sea un hermano o un adulto. Un maletín con varios accesorios da más situaciones de juego.",
      },
    ],
    errores: [
      "Comprar un kit con piezas diminutas para menores de tres años.",
      "No comprobar qué incluye y qué se vende aparte.",
      "Esperar que sustituya al juego libre.",
    ],
    faq: [
      {
        q: "¿A qué edad se juega a ser médico o detective?",
        a: "Desde los dos o tres años imitan gestos simples. Los kits más elaborados son para edades mayores; el fabricante indica la edad.",
      },
      {
        q: "¿Merecen la pena estos kits?",
        a: "Si al niño le gusta el rol, se usan mucho. Si no, quedan en un cajón. Mejor observar primero a qué juega.",
      },
    ],
    antesDeComprar: [
      "Comprueba la edad mínima que indica el fabricante en la ficha de Amazon.",
      "Si lleva piezas pequeñas, mira si el fabricante advierte que no es apto para menores de 36 meses.",
      "Mira qué accesorios trae y cuáles faltan en la foto.",
    ],
  },
};
