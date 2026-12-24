/* Hero House Books: museum placards for My First Art Book. Each piece gets a title, a line like "Maya, age 5 · Crayon on paper"
   and a short curator's note in one of three tones: funny, sweet or museum-serious. The note is built from what the art shows
   (its main colors and medium, read from the cleaned photo) and one optional tap from the parent (what it is).
   Rule for every line here: the joke is on grown-ups, critics, clocks and the art world, never on the child or the drawing. */
(function (root) {
  "use strict";
  /* what it is: one tap. thing = how a note names it */
  const SUBJ = {
    any:     { en: "Not sure", es: "No sé", thing: ["this masterpiece", "esta obra maestra"], titles: [["Untitled ({C1})", "Sin título ({C1})"], ["Composition in {C1} and {C2}", "Composición en {c1} y {c2}"], ["Study No. {n}", "Estudio n.º {n}"]] },
    family:  { en: "Family", es: "Familia", thing: ["the family", "la familia"], titles: [["Portrait of the Family", "Retrato de familia"], ["Everyone I Love", "Todos los que quiero"], ["The Whole Gang", "Toda la pandilla"]] },
    me:      { en: "Me", es: "Yo", thing: ["a self-portrait", "un autorretrato"], titles: [["Self-Portrait", "Autorretrato"], ["Me, Mostly", "Yo, más o menos"], ["Portrait of the Artist at {age}", "Retrato de {Kid} a los {age}"]] },
    animal:  { en: "Animal or pet", es: "Animal o mascota", thing: ["this animal", "este animal"], titles: [["Portrait of a Very Good Animal", "Retrato de un animal muy bueno"], ["Creature, Study No. {n}", "Criatura, estudio n.º {n}"], ["Best Friend, in {C1}", "Mejor amigo, en {c1}"]] },
    monster: { en: "Monster", es: "Monstruo", thing: ["this monster", "este monstruo"], titles: [["Friendly Monster", "Monstruo amistoso"], ["Monster (the Nice Kind)", "Monstruo (del tipo amable)"], ["Under the Bed, Portrait", "Debajo de la cama, retrato"]] },
    house:   { en: "House", es: "Casa", thing: ["this house", "esta casa"], titles: [["Home", "Hogar"], ["The House Where We Live", "La casa donde vivimos"], ["House with Sun", "Casa con sol"]] },
    space:   { en: "Space", es: "Espacio", thing: ["outer space", "el espacio"], titles: [["To the Stars", "Hasta las estrellas"], ["Space, Probably", "El espacio, seguramente"], ["Mission to the Moon", "Misión a la luna"]] },
    go:      { en: "Car, truck or rocket", es: "Carro, camión o cohete", thing: ["this very fast machine", "esta máquina rapidísima"], titles: [["Very Fast", "Muy rápido"], ["Vroom, No. {n}", "Brum, n.º {n}"], ["Ready to Go", "Listo para salir"]] },
    nature:  { en: "Tree, flower or sun", es: "Árbol, flor o sol", thing: ["this landscape", "este paisaje"], titles: [["Nature Study", "Estudio de la naturaleza"], ["Flowers That Never Wilt", "Flores que nunca se marchitan"], ["Sunny Day", "Día de sol"]] },
    food:    { en: "Food", es: "Comida", thing: ["this snack", "este antojo"], titles: [["Still Life with Snack", "Bodegón con merienda"], ["Lunch, Imagined", "Almuerzo imaginado"], ["Delicious, No. {n}", "Delicioso, n.º {n}"]] },
    rainbow: { en: "Rainbow", es: "Arcoíris", thing: ["the rainbow", "el arcoíris"], titles: [["Rainbow", "Arcoíris"], ["Every Color I Have", "Todos mis colores"], ["After the Rain", "Después de la lluvia"]] }
  };
  const ORDER = ["any", "family", "me", "animal", "monster", "house", "space", "go", "nature", "food", "rainbow"];
  const TONES = { funny: ["Funny", "Divertido"], sweet: ["Sweet", "Tierno"], museum: ["Museum", "De museo"], none: ["No note", "Sin nota"] };

  /* notes for any subject: {Kid} {age} {thing} {c1} {c2} {medium} */
  const ANY = {
    funny: [
      ["Experts studied {thing} for hours and agree: more {c1} is always the right call.", "Los expertos estudiaron {thing} durante horas y coinciden: más {c1} siempre es buena idea."],
      ["{Kid} finished this in about four minutes, then asked for a snack. Genius works fast.", "{Kid} lo terminó en unos cuatro minutos y luego pidió una merienda. El genio trabaja rápido."],
      ["Our panel of judges (two grandparents and a very picky cat) gave it a perfect score.", "Nuestro jurado (dos abuelos y un gato muy exigente) le dio la nota máxima."],
      ["Made at age {age}. Signed in invisible ink. Price: one hug, paid in advance.", "Hecho a los {age} años. Firmado con tinta invisible. Precio: un abrazo, por adelantado."],
      ["Collectors from as far away as Grandma's house have asked about this piece.", "Coleccionistas de lugares tan lejanos como la casa de la abuela han preguntado por esta obra."],
      ["Museum guards report that everyone smiles at {thing}. They have no explanation.", "Los guardias del museo dicen que todos sonríen frente a {thing}. No tienen explicación."],
      ["{Kid} says it took \u201ca long time.\u201d The clock says nine minutes. Art is not about clocks.", "{Kid} dice que tardó \u201cmuchísimo.\u201d El reloj dice nueve minutos. El arte no entiende de relojes."],
      ["This hung on the fridge for three weeks and only fell off once, from excitement.", "Estuvo en el refri tres semanas y solo se cayó una vez, de la emoción."]
    ],
    sweet: [
      ["Made at age {age}, when every color was a favorite and every drawing was a gift.", "Hecho a los {age} años, cuando cada color era el favorito y cada dibujo era un regalo."],
      ["{Kid} brought this home and couldn't wait to show us. We're still looking at it.", "{Kid} lo trajo a casa con prisa por enseñárnoslo. Todavía lo seguimos mirando."],
      ["Some things go on the fridge. Some things we keep forever. This one is both.", "Algunas cosas van al refri. Otras las guardamos para siempre. Esta es ambas cosas."],
      ["All that {c1}? That's what {age} looks like.", "¿Todo ese {c1}? Así se ven los {age} años."],
      ["Small hands, big ideas, and a whole lot of {c1} and {c2}.", "Manos pequeñas, ideas grandes y mucho {c1} y {c2}."],
      ["One of a kind, just like the artist.", "Único, igual que quien lo hizo."]
    ],
    museum: [
      ["In this bold work, {Kid} explores the tension between {c1} and {c2}, and settles it firmly in favor of both.", "En esta obra audaz, {Kid} explora la tensión entre el {c1} y el {c2}, y la resuelve a favor de los dos."],
      ["Rendered in {medium} with total confidence, this piece rewards the patient viewer and the impatient one alike.", "Realizada en {medium} con total seguridad, esta obra premia al espectador paciente y también al impaciente."],
      ["A key work from the artist's early period (age {age}).", "Una obra clave del período temprano de {Kid} ({age} años)."],
      ["{Kid} sets aside the old rules of perspective. The new rules are better.", "{Kid} deja de lado las viejas reglas de la perspectiva. Las nuevas son mejores."],
      ["The eye travels first to the {c1}, then to the {c2}, and finally back to the {c1}, where it is happiest.", "La mirada va primero al {c1}, luego al {c2} y al final vuelve al {c1}, donde está más feliz."],
      ["On loan from the family refrigerator. Please do not touch, except to hug the artist.", "Préstamo del refrigerador familiar. Por favor no tocar, salvo para abrazar a {Kid}."]
    ]
  };
  /* one or two more per subject and tone, so a tap on "what it is" changes the note */
  const MORE = {
    family:  { funny: [["Everyone is holding hands and smiling at the same time, which has never once happened in a real photo.", "Todos se toman de la mano y sonríen a la vez, algo que nunca ha pasado en una foto de verdad."]], sweet: [["Everyone {Kid} loves, all on one page.", "Todos los que {Kid} quiere, en una sola página."]], museum: [["A group portrait in the grand tradition: everyone is the same height and nobody is blinking.", "Un retrato de grupo de la gran tradición: todos miden lo mismo y nadie parpadea."]] },
    me:      { funny: [["The artist captured their best angle: all of them.", "{Kid} captó su mejor ángulo: todos."]], sweet: [["{Kid} at {age}, the way {Kid} sees it: bright, bold and right in the middle.", "{Kid} a los {age}, como se ve: brillante, valiente y justo en el centro."]], museum: [["A self-portrait of rare honesty. The hair has never looked better.", "Un autorretrato de rara honestidad. El pelo nunca se ha visto mejor."]] },
    animal:  { funny: [["The animal has been told it is now famous. It took the news calmly and asked for a treat.", "Al animal le avisaron que ahora es famoso. Lo tomó con calma y pidió una golosina."]], sweet: [["Drawn with the kind of love only a true animal fan has.", "Dibujado con el cariño que solo tiene un verdadero fan de los animales."]], museum: [["The subject gazes at the viewer with quiet confidence and, possibly, a tail.", "El modelo mira al espectador con calma, seguridad y, posiblemente, una cola."]] },
    monster: { funny: [["Officially classified as friendly. Extremely friendly. Would like a hug, please.", "Clasificado oficialmente como amistoso. Muy amistoso. Quiere un abrazo, por favor."]], sweet: [["Even the monsters are kind in {Kid}'s world.", "En el mundo de {Kid}, hasta los monstruos son amables."]], museum: [["A study of the friendly monster, a subject the artist has researched extensively at bedtime.", "Un estudio del monstruo amistoso, tema que {Kid} ha investigado a fondo a la hora de dormir."]] },
    house:   { funny: [["Real estate agents describe it as cozy, sunny and drawn with love. No offers accepted.", "Los agentes inmobiliarios la describen como acogedora, soleada y dibujada con amor. No se aceptan ofertas."]], sweet: [["Home, the way {Kid} sees it: full of {c1} and the people inside.", "El hogar, como lo ve {Kid}: lleno de {c1} y de la gente que vive ahí."]], museum: [["Architecture at its purest: four walls, a roof, a door and a sun keeping an eye on things.", "Arquitectura en estado puro: cuatro paredes, un techo, una puerta y un sol vigilando todo."]] },
    space:   { funny: [["NASA has not called yet, but we're keeping the phone nearby.", "La NASA todavía no ha llamado, pero tenemos el teléfono cerca."]], sweet: [["Big dreams need big skies.", "Los sueños grandes necesitan cielos grandes."]], museum: [["A cosmic landscape. Scientists can neither confirm nor deny any of it.", "Un paisaje cósmico. Los científicos no pueden confirmar ni negar nada."]] },
    go:      { funny: [["Top speed: unknown. Witnesses say \u201creally, really fast.\u201d", "Velocidad máxima: desconocida. Los testigos dicen \u201crapidísimo.\u201d"]], sweet: [["Ready to go anywhere, as long as everyone fits.", "Listo para ir a donde sea, mientras quepamos todos."]], museum: [["Motion, captured. The wheels suggest speed; the smile suggests the driver is having a great day.", "El movimiento, capturado. Las ruedas sugieren velocidad; la sonrisa, que el conductor la está pasando de maravilla."]] },
    nature:  { funny: [["Botanists can't identify this one. It's a brand-new kind, discovered by {Kid}.", "Los botánicos no logran identificarla. Es una especie nueva, descubierta por {Kid}."]], sweet: [["Picked with {medium}, so it never wilts.", "Cortada con {medium}, para que nunca se marchite."]], museum: [["A landscape in the tradition of the great outdoor painters, who also could not stop drawing the sun.", "Un paisaje en la tradición de los grandes pintores al aire libre, que tampoco podían dejar de dibujar el sol."]] },
    food:    { funny: [["Please do not lick the page. We checked. It is not real food.", "Por favor no lamer la página. Lo comprobamos: no es comida de verdad."]], sweet: [["Made with love, like the best recipes.", "Hecho con amor, como las mejores recetas."]], museum: [["A still life with food. Unlike most still lifes, this one looks delicious.", "Un bodegón. A diferencia de casi todos, este se ve delicioso."]] },
    rainbow: { funny: [["Contains every color {Kid} owns, which is the correct number of colors for a rainbow.", "Tiene todos los colores que {Kid} tiene, que es justo el número correcto para un arcoíris."]], sweet: [["Proof that every day has a little {c1} in it.", "La prueba de que cada día tiene un poco de {c1}."]], museum: [["The artist's command of the rainbow is complete and, frankly, a little showy.", "El dominio del arcoíris es total y, la verdad, un poco presumido."]] },
    any:     { funny: [["Critics can't agree on what it is. {Kid} can. Ask.", "Los críticos no se ponen de acuerdo sobre qué es. {Kid} sí. Pregúntale."]], sweet: [["No title needed. It's how it felt.", "No necesita título. Es lo que se sentía."]], museum: [["Untitled. The artist declined to explain, as great artists do.", "Sin título. {Kid} prefirió no explicarlo, como hacen los grandes artistas."]] }
  };

  /* ---------- reading the art: main colors and the likely medium ---------- */
  const CN = { red: ["red", "rojo"], orange: ["orange", "naranja"], yellow: ["yellow", "amarillo"], green: ["green", "verde"], blue: ["blue", "azul"], purple: ["purple", "morado"], pink: ["pink", "rosa"], brown: ["brown", "café"], black: ["black", "negro"] };
  function read(img) {
    const { data: d, w, h } = img, count = {}, step = Math.max(1, Math.floor(Math.sqrt(w * h / 60000)));
    let colored = 0, seen = 0, tex = 0, texN = 0;
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0, L = .299 * r + .587 * g + .114 * b;
      seen++;
      if (L > 238 && s < .12) continue; /* paper */
      let name = null;
      if (s < .18) { if (L < 70) name = "black"; }
      else {
        let hue; const c = mx - mn;
        if (mx === r) hue = ((g - b) / c) % 6; else if (mx === g) hue = (b - r) / c + 2; else hue = (r - g) / c + 4;
        hue = (hue * 60 + 360) % 360;
        if (hue < 15 || hue >= 345) name = L > 170 ? "pink" : "red";
        else if (hue < 40) name = L < 120 ? "brown" : "orange";
        else if (hue < 68) name = L < 110 ? "brown" : "yellow";
        else if (hue < 165) name = "green";
        else if (hue < 255) name = "blue";
        else if (hue < 300) name = "purple";
        else name = "pink";
        colored++;
        if (x + step < w) { const j = i + step * 4; tex += Math.abs(r - d[j]) + Math.abs(g - d[j + 1]) + Math.abs(b - d[j + 2]); texN++; }
      }
      if (name) count[name] = (count[name] || 0) + 1;
    }
    const top = Object.keys(count).filter(k => k !== "black" || Object.keys(count).length < 3).sort((a, b) => count[b] - count[a]);
    const share = colored / Math.max(1, seen), rough = texN ? tex / texN : 0;
    /* a guess, tap to change: little color is pencil; rough color is crayon; smooth wide color is paint; the rest is marker */
    const medium = share < .03 ? "pencil" : rough > 55 ? "crayon" : share > .35 && rough < 30 ? "paint" : "marker";
    return { c1: top[0] || "blue", c2: top[1] || top[0] || "yellow", medium };
  }
  const MED = { crayon: ["Crayon", "Crayón"], marker: ["Marker", "Plumón"], paint: ["Paint", "Pintura"], pencil: ["Pencil", "Lápiz"], mixed: ["Mixed media", "Técnica mixta"] };

  /* ---------- writing a placard ---------- */
  const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  function fill(t, v, es) {
    return t.replace(/\{(\w+)\}/g, (m, k) => {
      if (k === "C1" || k === "C2") return cap1(CN[v[k.toLowerCase()]] ? CN[v[k.toLowerCase()]][es ? 1 : 0] : v[k.toLowerCase()]);
      if (k === "c1" || k === "c2") return CN[v[k]] ? CN[v[k]][es ? 1 : 0] : v[k];
      if (k === "medium") return (MED[v.medium] || MED.mixed)[es ? 1 : 0].toLowerCase();
      return v[k] != null ? v[k] : m;
    });
  }
  /* p: {subj, tone, seed, c1, c2, medium}; ctx: {Kid, age, n, es} */
  function placard(p, ctx) {
    const es = !!ctx.es, S = SUBJ[p.subj] || SUBJ.any, tone = p.tone || "funny";
    const v = { Kid: ctx.Kid || (es ? "el artista" : "the artist"), age: ctx.age || "5", n: ctx.n || 1, c1: p.c1, c2: p.c2, medium: p.medium, thing: S.thing[es ? 1 : 0] };
    /* pieces in a row get different lines: the seed walks the lists in order */
    const seed = Math.max(1, p.seed || 1), okC = l => (p.c1 || !/\{c1\}/i.test(l[0])) && (p.c2 || !/\{c2\}/i.test(l[0])),
      tl = S.titles.filter(okC).length ? S.titles.filter(okC) : SUBJ.any.titles.filter(okC), t = tl[(seed - 1) % tl.length];
    const title = fill(t[es ? 1 : 0], v, es);
    let note = "";
    if (tone !== "none") {
      const pool = (MORE[p.subj] && MORE[p.subj][tone] || []).concat(MORE[p.subj] && MORE[p.subj][tone] || []).concat(ANY[tone]) /* subject lines twice as likely */
        .filter(okC); /* no colour lines when the colours are unknown */
      note = fill(pool[(seed * 3 + (tone === "sweet" ? 1 : tone === "museum" ? 2 : 0)) % pool.length][es ? 1 : 0], v, es);
    }
    const line = `${v.Kid}, ${es ? v.age + " años" : "age " + v.age} \u00b7 ${(MED[p.medium] || MED.mixed)[es ? 1 : 0]} ${es ? "sobre papel" : "on paper"}`;
    return { title, line, note };
  }

  /* ---------- the parent's few words, made funnier ----------
     A parent types a few words about a piece ("a dog on a skateboard", "she says it's Grandma") and picks one of several versions, or keeps their own.
     These lines are written by us and built around the parent's words, which always stay word for word: nothing here is made by an AI.
     The joke stays on museums, critics and grown-ups. Sad or tender words get no jokes at all. Each line: [title or "" for their words as the title, note], English and Spanish. */
  const WMAX = 90;
  const SOFT = /\b(died|dead|death|dying|passed away|funeral|heaven|hospital|sick|ill|cancer|surgery|sad|cry|cried|cries|crying|miss|misses|missed|missing|divorce|scared|afraid|lonely|hurt|hurts|murió|muerte|cielo|enferm[oa]|triste|llor\w*|extraña\w*|miedo|falleci\w*)\b/i;
  const VERB = /\b(i|we|he|she|it|they|you|is|isn't|are|was|were|it's|he's|she's|they're|i'm|said|says|made|makes|drew|draws|painted|paints|wanted|wants|loves|loved|likes|has|had|did|does|can|can't|won't|will|looks|thinks|told|asked|gave|gives|because|yo|él|ella|es|está|son|era|dice|dijo|hizo|pintó|dibujó|quería|quiere|ama|tiene|porque)\b/i;
  const ART = /^(a|an|the|my|our|his|her|their|some|two|three|four|five|un|una|unos|unas|el|la|los|las|mi|mis|nuestr[oa]s?|su|sus|dos|tres)\s/i;
  const FUN = {
    /* their words are the title, and the note answers it */
    title: [
      [["", "Some artists paint fruit. {Kid} did not."], ["", "Hay artistas que pintan fruta. {Kid} no."]],
      [["", "Nobody asked for this. Everybody needed it."], ["", "Nadie lo pidió. A todos nos hacía falta."]],
      [["", "Worth more than the car. Please don't tell the car."], ["", "Vale más que el carro. Por favor, no se lo digan al carro."]],
      [["", "Critics asked what it means. It means exactly what it says."], ["", "Los críticos preguntaron qué significa. Significa justo lo que dice."]],
      [["", "The museum called. We told them it's staying on our fridge."], ["", "Llamó el museo. Les dijimos que se queda en nuestro refri."]],
      [["", "Artists put this off for 40,000 years. {Kid} just went ahead."], ["", "Los artistas lo aplazaron 40,000 años. {Kid} simplemente lo hizo."]],
      [["", "Two experts have studied it closely. Both live in our house."], ["", "Dos expertos lo estudiaron de cerca. Los dos viven en nuestra casa."]],
      [["", "Not for sale. Stop asking, Mr. President."], ["", "No está a la venta. Deje de preguntar, señor presidente."]]
    ],
    /* their words sit inside the note: only when they start with a, the, my, two... */
    inside: [
      [["Not a Bowl of Fruit", "Other museums have a bowl of fruit. We have {w}."], ["Esto no es un frutero", "Otros museos tienen un frutero. Nosotros tenemos {w}."]],
      [["Finally", "The world had everything except {w}. Fixed."], ["Por fin", "En el mundo había de todo, menos {w}. Arreglado."]],
      [["Somebody Had To", "Somebody had to draw {w}. {Kid} stepped up."], ["Alguien tenía que hacerlo", "Alguien tenía que dibujar {w}. {Kid} dio un paso al frente."]],
      [["The Missing Masterpiece", "Every great museum is missing one thing: {w}."], ["La obra que faltaba", "A todo gran museo le falta una cosa: {w}."]],
      [["Yes, Really", "Yes, this is {w}. No, you can't have it."], ["Sí, de verdad", "Sí, esto es {w}. No, no se lo pueden llevar."]],
      [["A Bold Choice", "The Mona Lisa was taken, so {Kid} went with {w}."], ["Una decisión valiente", "La Mona Lisa ya estaba pintada, así que {Kid} eligió {w}."]]
    ],
    /* a whole sentence is quoted as it is, and the note reacts to it */
    quote: [
      [["For the Record", "{q} The museum has no further questions."], ["Que conste", "{q} El museo no tiene más preguntas."]],
      [["Official Statement", "{q} The artist's office has nothing to add."], ["Comunicado oficial", "{q} La oficina de {Kid} no tiene nada que agregar."]],
      [["The Whole Story", "{q} Critics wrote four pages and said less."], ["La historia completa", "{q} Los críticos escribieron cuatro páginas y dijeron menos."]],
      [["Case Closed", "{q} The detectives thanked {Kid} and went home."], ["Caso cerrado", "{q} Los detectives le dieron las gracias a {Kid} y se fueron a casa."]],
      [["Please Read Before Looking", "{q} Grown-ups may need a minute."], ["Leer antes de mirar", "{q} Los adultos quizá necesiten un minuto."]],
      [["Now It All Makes Sense", "{q} And suddenly the whole museum understood."], ["Ahora todo tiene sentido", "{q} Y de pronto todo el museo entendió."]],
      [["Breaking News", "{q} More on this story after snack time."], ["Última hora", "{q} Más detalles después de la merienda."]],
      [["Please Hold Your Applause", "{q} Fine. Go ahead and clap."], ["Aplausos al final", "{q} Está bien. Ya pueden aplaudir."]],
      [["The Expert Opinion", "{q} Finally, somebody who knows what they're talking about."], ["La opinión experta", "{q} Por fin alguien que sabe de lo que habla."]]
    ],
    soft: [
      [["Just As It Is", "{q} We kept this one exactly as it is."], ["Tal como es", "{q} Este lo dejamos tal como es."]],
      [["A Quiet One", "{q} Some drawings say it better than we can."], ["Uno tranquilo", "{q} Hay dibujos que lo dicen mejor que nosotros."]],
      [["Kept Close", "{q} This one stays close to us."], ["Muy cerca", "{q} Este se queda cerca de nosotros."]]
    ]
  };
  const tidy = w => String(w || "").replace(/\s+/g, " ").trim().slice(0, WMAX);
  const small = w => /^(I|I'm|I've|I'll)\b/.test(w) || !/^(a|an|the|my|our|his|her|their|some|it|it's|she|he|they|we|this|that|two|three|four|five|un|una|unos|unas|el|la|los|las|mi|mis|nuestr[oa]s?|su|sus|dos|tres|es|ella|él)\b/i.test(w) ? w : w.charAt(0).toLowerCase() + w.slice(1);
  const shut = w => /[.!?\u2026]$/.test(w) ? w : w + ".";
  const LOWER = /^(a|an|and|the|of|in|on|at|to|for|with|by|or|de|del|la|el|los|las|y|en|con|a|un|una)$/i;
  function asTitle(w, es) {
    w = tidy(w).replace(/[.!]+$/, "");
    if (!es) w = w.replace(/^(a|an|some)\s+/i, "");
    return es ? cap1(w) : w.split(" ").map((x, i) => i && LOWER.test(x) ? x.toLowerCase() : cap1(x)).join(" ");
  }
  const isLine = w => VERB.test(ART.test(w) ? w.replace(/\s(that|who|que)\s.*$/i, "") : w) || w.split(" ").length > 7 || /[.!?,;:]./.test(w);
  /* every version that fits these words, the ones this book hasn't used yet first; start moves a piece along the list so neighbors differ */
  function funnier(words, ctx, used, start) {
    const w = tidy(words); if (!w) return { soft: false, list: [] };
    const es = !!ctx.es, soft = SOFT.test(w.replace(/\bMiss(?= \S)/g, "")), sentence = isLine(w);
    const kinds = soft ? ["soft"] : sentence ? ["quote"] : ART.test(w) ? ["title", "inside"] : ["title"];
    const q = "\u201c" + shut(cap1(w.replace(/[\u201c\u201d"]/g, "'"))) + "\u201d", v = { Kid: ctx.Kid || (es ? "el artista" : "the artist"), q, w: small(w).replace(/[.!]+$/, "") };
    const by = kinds.map(k => FUN[k].map((l, i) => ({ id: k + i, l: l[es ? 1 : 0] }))), all = [];
    for (let i = 0; i < Math.max(...by.map(b => b.length)); i++) by.forEach(b => { if (b[i]) all.push(b[i]); }); /* take turns between the two kinds */
    const s = soft ? 0 : (start || 0) % all.length, turn = all.slice(s).concat(all.slice(0, s)), has = used || new Set();
    const put = t => t.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? v[k] : m);
    return { soft, list: turn.filter(x => !has.has(x.id)).concat(turn.filter(x => has.has(x.id))).map(x => ({ id: x.id, title: x.l[0] ? put(x.l[0]) : asTitle(w, es), note: put(x.l[1]) })) };
  }
  /* their words with nothing added: a thing becomes the title, a sentence the note under our own title */
  function asTyped(words, es) {
    const w = tidy(words); if (!w) return { title: "", note: "" };
    return isLine(w) ? { title: "", note: shut(cap1(w)) } : { title: asTitle(w, es), note: "" };
  }
  const api = { SUBJ, ORDER, TONES, MED, read, placard, CN, funnier, asTyped, WMAX };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.HHCaps = api;
})(typeof window !== "undefined" ? window : globalThis);
