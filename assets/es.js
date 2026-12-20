/* Hero House Books in Spanish (Jian, Dec 7): every book also written fully in Spanish, same $49.
   NOT YET CHECKED by a native speaker. Every line here waits on that check before launch.
   Loaded only on Spanish pages (es.html, and start.html?lang=es). Token rules match gifts.js: {Tokens} are filled from the names typed. */
(function(){
const ES={};
const W=["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho"];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const OPT={Bunny:"Conejito",Teddy:"Osito",Puppy:"Perrito",Dragon:"Dragoncito",Space:"El espacio","The ocean":"El mar",Dinosaurs:"Los dinosaurios","Mom and Dad":"Mamá y Papá",Dad:"Papá",Mom:"Mamá",Grandpa:"Abuelo",Grandma:"Abuela",Sister:"Hermana",Brother:"Hermano",Dog:"Perro",Cat:"Gato",Boy:"Macho",Girl:"Hembra","All About":"Todo sobre","Forever (in memory)":"Para siempre (en su memoria)",Preschool:"Preescolar",Kindergarten:"Kínder","8th grade":"8.º grado","High school":"Preparatoria","Coming soon":"Viene en camino","Already here":"Ya llegó"};
ES.opt=v=>OPT[v]||v;
ES.W=W;

/* Spanish tokens, added on top of the English ones from vars(). English keys that art uses (Kind, Sib) stay English. */
ES.vars=function(g,o){
  const x=Object.assign({},o);
  const fem=/^(Mom|Grandma)$/.test(o.Rel||"")||o.Role==="Grandma";
  if(o.Rel!==undefined){x.Rel=OPT[o.Rel]||o.Rel;x.rel=x.Rel.toLowerCase();}
  Object.assign(x,{He:fem?"Ella":"Él",he:fem?"ella":"él",oa:fem?"a":"o",Este:fem?"Esta":"Este",elMejor:fem?"la mejor":"el mejor",
    spouse:o.Role==="Grandma"?"abuelo":"abuela",Spouse:o.Role==="Grandma"?"Abuelo":"Abuela",peq:o.Role==="Grandma"?"pequeña":"pequeño",
    Other:{Mom:"Abuela",Dad:"Abuelo",Grandma:"Mamá",Grandpa:"Papá"}[o.Rel]||"Abuela",
    Copy:/^grand/i.test(o.Rel||"")?"Mamá y Papá":"los abuelos",CopyShort:/^grand/i.test(o.Rel||"")?"Mamá y Papá":"los abuelos"});
  if(o.Age!==undefined){const a=+o.Age||0;x.AgeWord=W[a];x.AgeWordCap=cap(W[a]);
    x.YearTitle=a===0?"El año en que naciste":`El año en que cumpliste ${W[a]}`;
    x.Candles=a===0?"Todavía sin velitas. Un gorrito muy chiquito":(a===1?"Una velita":cap(W[a])+" velitas")+", unos dientes flojos, una bici nueva";
    x.Grade=a<5?"Pre-kínder":a===5?"Kínder":`${Math.min(12,a-5)}.º grado`;}
  if(o.Buddy!==undefined&&o.Loves!==undefined){const K=o.Kid,B=OPT[o.Buddy]||o.Buddy,T=OPT[o.Tuck]||o.Tuck,aw=W[+o.Age||4]||"cuatro",S={
    "Space":["La luna que no se podía dormir",
      `Una noche, la luna no se podía dormir. Rodaba para un lado. Rodaba para el otro. "No tengo sueño", dijo la luna. Así que ${K} se puso las pantuflas, subió por una escalera de luz de estrellas y se sentó junto a ella.`,
      `${K} le contó a la luna todo su día: el charco que casi era un lago, la galleta que se cayó al piso, la canción del oso dormilón. La luna escuchaba. La luna se puso pesadita. La luna se puso lenta.`,
      `"Gracias", bostezó la luna, "por contarme cosas de ${aw} años." Luego cerró los ojos, todo el cielo se volvió suave y oscuro, y ${K} flotó de regreso a casa, justo a tiempo para dormir.`],
    "The ocean":["La ballena que tarareaba buenas noches",
      `Lejos, donde el agua es honda y azul, una ballena gris no podía dejar de tararear. Mmm, mmm, mmm. Los peces estaban cansados. Los cangrejos estaban cansados. Así que ${K} salió en un barquito de papel a ver qué pasaba.`,
      `"Tarareo cuando me siento sola", dijo la ballena. Entonces ${K} también tarareó, lento y bajito, la canción de cuna que le enseñaron ${T}. Los peces dejaron de nadar. Las olas dejaron de moverse. Todo el mar escuchó.`,
      `El tarareo de la ballena se hizo más bajito, y más bajito, hasta que solo quedó el mar, respirando despacio. "Buenas noches, ${K}", susurró la ballena. Y el barquito volvió a casa en una última ola suave.`],
    "Dinosaurs":["La hora de dormir del dinosaurio más chiquito",
      `Al final de un largo día de dinosaurios, el dinosaurio más chiquito no se quería dormir. "No tengo sueño", dijo, con un bostezo grande como una cueva. Así que ${K} llegó con una cobija del tamaño de una colina.`,
      `Contaron a los dinosaurios grandes, que ya estaban dormidos. Un cuello largo, enroscado como resbaladilla. Dos colas con picos. Tres rugidos que se volvieron ronquidos. El dinosaurio chiquito parpadeó. Luego parpadeó otra vez, más lento.`,
      `"A lo mejor sí tengo un poquito de sueño", dijo el dinosaurio más chiquito, y se enroscó la cola alrededor de las patas. ${K} le acarició la nariz, le dio las buenas noches y se fue de puntitas a casa, muy calladito, para no despertar a nadie.`]}[o.Loves]||["","","",""];
    Object.assign(x,{Buddy:B,Tuck:T,S1T:S[0],S1a:S[1],S1b:S[2],S1c:S[3],Copy:"los abuelos",CopyShort:"los abuelos"});}
  if(o.Sib!==undefined){const f=o.Sib==="Sister";Object.assign(x,{sibEs:f?"hermana":"hermano",unaSib:f?"una hermana":"un hermano",unico:f?"la única niña":"el único niño"});}
  if(o.Pet!==undefined){const f=o.Sex==="Girl",dog=o.Kind!=="Cat",mem=/^Forever/.test(o.Ed||""),P=o.Pet,n=+o.Years||1;
    const kind=dog?(f?"perrita":"perro"):(f?"gatita":"gato"),our=f?"nuestra":"nuestro",yt=n===1?"1 año":n+" años";
    Object.assign(x,{oa:f?"a":"o",KindEs:kind,YearsTxt:yt,Copy:"otro familiar",CopyShort:"otro familiar",
      Title:mem?`Por siempre ${our} ${f?"niña buena":"niño bueno"}`:`Todo sobre ${P}`,
      Sub:mem?`${P}, ${our} ${kind}. ${n<=18?cap(W[n]):n} ${n===1?"año bueno":"años buenos"}.`:`${cap(our)} ${kind}, ${yt} y contando`,
      Intro:mem?`Este es un libro sobre toda la vida de ${P}, y casi toda fue chistosa.`:`En nuestra casa todos conocen a ${P}. Este libro es para quienes todavía no.`,
      Loves:dog?"El pato que rechina, el asiento de atrás con la ventana abierta y quien tenga el queso en la mano.":"El rincón con sol de la escalera, la caja de los zapatos nuevos y tirar una cosa de la mesa cada mañana.",
      Worst:dog?"Un pastel de cumpleaños entero, directo de la barra, mientras todos cantaban en el otro cuarto.":"Sentarse en el teclado durante una videollamada muy importante. Dos veces.",
      LastQ:mem?"Lo que siempre vamos a recordar":`Cómo saluda ${P}`,
      LastA:mem?(dog?"Nos esperabas en la ventana todas las tardes, y nunca llegaste tarde ni una vez.":"Siempre te dormías encima de quien estuviera más triste ese día, y siempre sabías quién era."):(dog?"Primero mueve la mitad de atrás. Luego se cae la mitad de adelante.":"Un parpadeo lento desde arriba del refri, luego un golpe, y luego mucha plática."),
      LastNote:mem?`Gracias por cada año, ${P}. Con amor, tu familia.`:`Escrito por la familia. Revisado por ${f?"la":"el"} ${kind}.`});}
  if(o.Due!==undefined){const soon=o.Due!=="Already here",B=o.Baby;
    Object.assign(x,{Sub:soon?`Un libro para ${B}, antes del primer hola`:`Un libro para ${B}, sobre los primeros días`,
      Letter:soon?`Todavía no sabemos cómo te vas a ver, qué te va a hacer reír ni cuál será tu primera palabra. Ya sabemos que te amamos. Te damos la bienvenida, ${B}.`:`Ya estás aquí. Cabes en un brazo, lloras más fuerte de lo que pensábamos, y te amamos más de lo que creíamos posible. Te damos la bienvenida, ${B}.`});}
  if(o.Loved!==undefined){const f=o.Role==="Grandma"||o.Role==="Mom";
    Object.assign(x,{oa:f?"a":"o",Copy:"otra familia",CopyShort:"otras familias",
      Saying:{Grandma:"Primero come. Luego me cuentas todo.",Grandpa:"Mide dos veces, y llama a tu mamá.",Mom:"Tú puedes con cosas difíciles. Pero primero ponte un suéter.",Dad:"¿Ya revisaste el aceite?"}[o.Role]||"Primero come. Luego me cuentas todo."});}
  if(o.Stage!==undefined){const K=o.Kid,st=o.Stage,little=st==="Preschool"||st==="Kindergarten";
    const S={"Preschool":["Cinco","El kínder","preescolar"],"Kindergarten":["Seis","Primer grado","kínder"],"8th grade":["Nueve","La prepa","8.º grado"],"High school":["Trece","Adonde vayas después","la preparatoria"]}[st]||["Trece","Adonde vayas después","la preparatoria"];
    Object.assign(x,{N:S[0],Next:S[1],StageIn:S[2],
      FirstLabel:little?"Tu primer cumpleaños":"El primer día de kínder",
      FirstLine:little?`Una velita, dos dientes y pastel en las dos orejas. ${K} todavía no caminaba, pero le aplaudía a todo.`:`Una mochila más grande que ${K}, y un lonche que regresó sin tocar porque había demasiado de qué platicar.`,
      MidLabel:little?"Los tres años":st==="8th grade"?"Cuarto grado":"Séptimo grado",
      MidLine:little?`El año de las botas de lluvia, todos los días, aunque hiciera sol. La primera palabra de ${K} en preescolar fue un "no" muy fuerte.`:st==="8th grade"?"El volcán de la feria de ciencias que funcionó demasiado bien, y el primer libro de capítulos leído debajo de las cobijas.":"El año de los frenos, el año de la banda, el año de las opiniones muy firmes. Guardamos cada una de esas opiniones, y casi todas tenían razón.",
      Letter:little?`El primer día entraste agarrándote del marco de la puerta. Hoy sales de la mano de tus mejores amigos. ${S[1]} tiene suerte de tenerte.`:st==="8th grade"?"En esa primera foto apenas se te veía detrás de la mochila. Mírate ahora. La prepa tiene suerte de tenerte.":"Trece primeros días, y tomamos una foto cada vez, aunque pusieras los ojos en blanco. Volveríamos a vivir cada uno. Adonde vayas después, tendrán suerte de tenerte."});}
  return x;
};

/* Each book in Spanish: name, who it's for, the short pitch, field labels and defaults, the two half-off choices and the sample book. */
const g={};
g["in-my-words"]={name:"En sus propias palabras",forLine:"Para mamá, papá o un abuelo, de parte de los niños",
 tagline:"Tu hijo describe a mamá, a papá o a un abuelo con sus propias palabras. Cada respuesta va en el libro tal como la dijo, junto a sus propios dibujos.",
 f:{Rel:["El libro es sobre"],Kid:["Nombre del niño o la niña"],Age:["Edad"]},
 pair:[["Una copia para {Copy}","El mismo libro, para que {Copy} también tengan uno."],["Un segundo libro sobre {Other}","{Kid} contesta otras preguntas sobre {Other}. Otros 15 minutos, un libro nuevo."]],
 sample:{title:"{Rel}, según {Kid}",caption:"Libro de muestra. {Kid}, {Rel} y los dibujos son inventados.",spreads:[]}};
g["fridge-gallery"]={name:"Mi primer libro de arte",forLine:"Para el artista, y para los abuelos que quieren copia",
 tagline:"Toma fotos de sus dibujos de la escuela todo el año. Los convertimos en una galería privada en línea y, en junio, en un libro de pasta dura con todo su año.",
 f:{Kid:["Nombre del artista"],Age:["Edad del artista"]},
 pair:[["Una copia para los abuelos","El mismo libro del año de {Kid}, para el librero de los abuelos."],["Un libro para un hermano o una hermana","Cada niño tiene su propio año en dibujos."]],
 sample:{title:"El gran año de {Kid}",caption:"Libro de muestra. {Kid} y los dibujos son inventados.",spreads:[
  [{art:"kidRocket"},{html:"<h4>El gran año de {Kid}</h4><p class=\"small\">{Grade}, salón 12</p><p>31 dibujos, 4 pinturas y 1 collar de macarrones (fotografiado).</p>"}],
  [{art:"kidCat"},{html:"<p class=\"who\">Gata arcoíris, septiembre</p><p class=\"said\">\"Es arcoíris porque se comió un arcoíris.\"</p><p class=\"small\">{Kid}, {Age} años</p>"}],
  [{art:"kidDino"},{art:"kidHouse"}],
  [{html:"<p class=\"who\">{Kid} al terminar {Grade}</p><p><b>Color favorito:</b> morado, \"pero con brillitos.\"</p><p><b>Lo mejor que hice:</b> \"El dinosaurio. Le gustan los tacos.\"</p>"},{art:"kidFamily"}]]}};
g["two-sides"]={name:"Dos versiones de nosotros",forLine:"Para tu esposo, tu esposa o tu pareja, o para el aniversario de tus papás",
 tagline:"Los dos contestan las mismas preguntas, cada quien por su lado. El libro pone sus respuestas lado a lado, y ninguno ve las del otro hasta que lo abren.",
 f:{A:["Primera persona"],B:["Segunda persona"],Years:["Años juntos"]},
 pair:[["Una copia para cada quien","El mismo libro, uno para cada buró."],["Dos versiones para tus papás","Su propio libro de cómo se conocieron, para su aniversario."]],
 sample:{title:"Dos versiones de nosotros",caption:"Libro de muestra. {A} y {B} son inventados.",spreads:[]}};
g["grandpas-stories"]={name:"Cuéntame de cuando eras pequeño",forLine:"Para un abuelo o una abuela, y para los nietos después",
 tagline:"Un abuelo nos cuenta seis historias, una por semana, por teléfono. Las convertimos en un libro ilustrado de pasta dura, con un código en cada capítulo para oír su voz.",
 f:{Elder:["Cómo le dicen los nietos","Abuelo Walt"],Role:["Es"],Grandkid:["Nombre del nieto o la nieta"]},
 pair:[["Una copia para otra familia","Las mismas historias, para que la casa de cada hijo tenga una."],["Las historias de {Spouse} también","Un segundo libro de historias, con la propia voz de {Spouse}."]],
 sample:{title:"Cuéntame de cuando eras {peq}",caption:"Libro de muestra. {Elder}, {Grandkid} y la foto son inventados.",spreads:[
  [{art:"porch"},{html:"<h4>Cuéntame de cuando eras {peq}</h4><p class=\"small\">Las historias de {Elder}, contadas para {Grandkid}</p><p>Seis domingos, seis llamadas, un libro.</p>"}],
  [{art:"oldPhoto"},{html:"<p class=\"who\">Capítulo 2. El verano de 1974</p><p>\"Tu {spouse} y yo teníamos once dólares y un carro sin reversa. Así que solo íbamos a lugares donde se pudiera seguir derecho. Así fue como acabamos en Galveston.\"</p><p class=\"small\">Escanea para oír a {Elder} contarlo.</p>"}],
  [{html:"<p class=\"who\">Capítulo 5. Lo que te diría a los dieciséis, {Grandkid}</p><p>\"Aprende a cambiar una llanta. Escribe tus notas de agradecimiento a mano. Y cuando te equivoques, dilo rápido. Equivocarse despacio es lo que sale caro.\"</p>"},{art:"kitchen"}]]}};
g["the-year-you-were"]={name:"El año en que cumpliste cinco",forLine:"Para el cumpleaños de un niño, de parte de sus papás o sus abuelos",
 tagline:"Un librito en cada cumpleaños: lo que dijo, lo que le encantó y lo que le dio miedo ese año, y una carta tuya. A los dieciocho es un librero entero de quién fue.",
 f:{Kid:["Nombre del niño o la niña"],Age:["Edad que cumple"]},
 pair:[["Una copia para los abuelos","El mismo libro de {Kid} a los {AgeWord}, para los abuelos."],["Uno para un hermano o una hermana","Cada niño tiene su propio año."]],
 sample:{title:"{YearTitle}",caption:"Libro de muestra. {Kid} y la familia son inventados.",spreads:[
  [{art:"cake{Age}"},{html:"<h4>{YearTitle}</h4><p class=\"small\">{Kid}, libro {Age} del librero</p><p>{Candles}.</p>"}],
  [{html:"<p class=\"who\">A los {AgeWord}, {Kid} dice</p><p><b>Comida favorita:</b> \"Fideos sin nada.\"</p><p><b>Lo que más miedo da:</b> \"El secador de manos de la tienda.\"</p><p><b>Cuando sea grande:</b> \"Cuidar animales y ser sirena, en días diferentes.\"</p>"},{art:"kidCat"}],
  [{art:"beach"},{html:"<p class=\"who\">Lo que {Kid} aprendió este año</p><p>A nadar sin el flotador. A chiflar, casi. Que la luna sigue al carro.</p>"}],
  [{html:"<p class=\"who\">Para {Kid}</p><p>\"Este fue el año en que empezaste a leer los letreros en voz alta, todos los letreros, en todas partes. Por favor nunca dejes de hacerlo. Con amor, Mamá y Papá.\"</p>"},{art:"kidSun"}]]}};
g["big-sibling"]={name:"Hermana mayor, hermano mayor",forLine:"Para un niño o una niña que está por tener un hermanito",
 tagline:"Un libro protagonizado por tu hijo, no por una familia de caricatura: sus fotos, su cuarto, el nombre real del bebé y los trabajos que solo un hermano mayor puede hacer. Léanlo juntos antes de que llegue el bebé.",
 f:{Kid:["Nombre del hijo mayor"],Sib:["Va a ser"],Baby:["Nombre o apodo del bebé"],Age:["Edad del hijo mayor"]},
 pair:[["Una copia para {Copy}","El mismo libro, para que {Kid} también lo lea en casa de los abuelos."],["Un libro para otro hermano mayor","Cada hermano mayor tiene su propio libro, con sus fotos y sus trabajos."]],
 sample:{title:"{Kid} va a ser {sibEs} mayor",caption:"Libro de muestra. {Kid}, {Baby} y la familia son inventados.",spreads:[
  [{art:"bigSib",arg:"{Sib}"},{html:"<h4>{Kid} va a ser {sibEs} mayor</h4><p class=\"small\">Con {Kid}, {Age} años. Muy pronto: {Baby}.</p><p>Esta es una historia real de nuestra familia, y casi toda es sobre {Kid}.</p>"}],
  [{art:"kidHouse"},{html:"<p class=\"who\">Por ahora</p><p>En nuestra casa, {Kid} es {unico}. A {Kid} le gustan la resbaladilla grande, los dinosaurios y los hot cakes en forma de la letra {Initial}.</p><p>Muy pronto se muda a la casa una personita muy pequeña.</p>"}],
  [{html:"<p class=\"who\">Cómo son los bebés</p><p>{Baby} no va a caminar, ni hablar, ni comer hot cakes. A veces va a llorar, porque así hablan los bebés.</p><p>Y desde el primer día le va a encantar la voz de {Kid}.</p>"},{art:"kidBaby"}],
  [{art:"kidSun"},{html:"<p class=\"who\">Trabajos que solo {unaSib} mayor puede hacer</p><p>Cantar la canción que hace que {Baby} deje de llorar. Encontrar el calcetín perdido. Enseñarle a {Baby} a reírse. Cargar a {Baby} con un adulto, con mucho cuidado.</p>"}],
  [{html:"<p class=\"who\">Una cosa más, {Kid}</p><p class=\"said\">\"Los corazones no se parten cuando llega un bebé. Se hacen más grandes. Tú llegaste primero, y eso nunca va a cambiar.\"</p><p class=\"small\">Con amor, Mamá y Papá</p>"},{art:"kidHeart"}]]}};
g["our-pet"]={name:"Todo sobre nuestra mascota",forLine:"Para el perro o el gato que la familia quiere, o uno que extrañan",
 tagline:"Mándanos fotos de tu perro o tu gato y unas cuantas respuestas. Hacemos un libro chistoso y real sobre él: su lugar favorito, su peor travesura, cómo saluda. La edición «Para siempre» recuerda con cariño a una mascota que ya no está.",
 f:{Pet:["Nombre de la mascota"],Kind:["Perro o gato"],Sex:["Macho o hembra"],Ed:["Edición"],Years:["Años con ustedes"]},
 pair:[["Una copia para otro familiar","El mismo libro, para un hijo grande, un abuelo o quien cuidaba a {Pet} y también lo quería."],["Un libro para tu otra mascota","El compañero de casa de {Pet} tiene su propio libro."]],
 sample:{title:"{Title}",caption:"Libro de muestra. {Pet} y la familia son inventados.",spreads:[
  [{art:"pet",arg:"{Kind}"},{html:"<h4>{Title}</h4><p class=\"small\">{Sub}</p><p>{Intro}</p>"}],
  [{art:"kidHouse"},{html:"<p class=\"who\">El día que llegó a casa</p><p>{Pet} era más chiquit{oa} que una caja de zapatos y lloró todo el camino. Para la hora de dormir ya había escogido su lugar en el sillón, y ese lugar fue suyo durante {YearsTxt}.</p>"}],
  [{html:"<p class=\"who\">Lo que más le gusta a {Pet}</p><p>{Loves}</p><p class=\"who\">Su peor travesura</p><p>{Worst}</p>"},{art:"kidHeart"}],
  [{art:"pet",arg:"{Kind}"},{html:"<p class=\"who\">{LastQ}</p><p class=\"said\">\"{LastA}\"</p><p class=\"small\">{LastNote}</p>"}]]}};
g["far-youve-come"]={name:"Mira hasta dónde has llegado",forLine:"Para quien se gradúa, de preescolar a la prepa",
 tagline:"Una foto de cada año, del primero al último, con una línea sobre quién era ese año. Termina con una carta tuya. Para graduaciones de preescolar, kínder, 8.º grado y preparatoria.",
 f:{Kid:["Nombre de quien se gradúa"],Stage:["Se gradúa de"],School:["Escuela"],From:["Carta de","Mamá y Papá"]},
 pair:[["Una copia para {Copy}","El mismo libro, para que {Copy} también vean cada año."],["Un libro para un compañero","Su mejor amigo se gradúa el mismo día. El mismo libro, con sus fotos."]],
 sample:{title:"Mira hasta dónde has llegado",caption:"Libro de muestra. {Kid} y {School} son inventados.",spreads:[
  [{art:"grad",arg:"{Kid}"},{html:"<h4>Mira hasta dónde has llegado</h4><p class=\"small\">{Kid} se gradúa de {StageIn}, {School}</p><p>{N} años, una foto por cada uno. Este es todo el camino hasta aquí.</p>"}],
  [{art:"kidSun"},{html:"<p class=\"who\">{FirstLabel}</p><p>{FirstLine}</p>"}],
  [{html:"<p class=\"who\">{MidLabel}</p><p>{MidLine}</p>"},{art:"kidRocket"}],
  [{art:"kidHeart"},{html:"<p class=\"who\">Una carta de {From}</p><p>{Letter}</p><p class=\"small\">Con amor, {From}</p>"}]]}};
g["in-loving-memory"]={name:"En su memoria",forLine:"Para una familia que extraña a un abuelo, una abuela, papá o mamá",
 tagline:"Fotos de familia y los recuerdos que todos escriben, en un libro para guardar sobre un abuelo, una abuela, papá o mamá que ya no está. Una copia para la casa de cada hermano.",
 f:{Loved:["Su nombre, como le dice la familia","Abuela Rosa"],Role:["Era"],Family:["Apellido de la familia","Álvarez"]},
 pair:[["Copias para otras familias","El mismo libro para la casa de cada hermano. Cada copia extra va a mitad de precio."],["Una copia para el librero de los nietos","Su propia copia, para que los más chiquitos crezcan conociendo a {Loved}."]],
 sample:{title:"En su memoria",caption:"Libro de muestra. {Loved}, la familia {Family} y cada recuerdo son inventados.",spreads:[
  [{art:"oldPhoto"},{html:"<h4>En su memoria</h4><p class=\"small\">{Loved}, recordad{oa} por la familia {Family}</p><p>Veintitrés personas escribieron algo. Esto es lo que {Loved} fue para todos nosotros.</p>"}],
  [{html:"<p class=\"who\">Lo que siempre decía</p><p class=\"said\">\"{Saying}\"</p><p class=\"small\">Lo escribieron cuatro de los nietos, cada uno por su lado.</p>"},{art:"kitchen"}],
  [{art:"grandmaGarden"},{html:"<p class=\"who\">Lo que más vamos a extrañar</p><p>Su risa apareció en nueve de las notas. La llamada de los domingos, en siete. Nadie se puso de acuerdo en cuál era su mejor receta, así que aquí están las cuatro.</p>"}],
  [{art:"kidHeart"},{html:"<p class=\"who\">Para los nietos que estaban muy chiquitos</p><p>Así era {Loved}. Pregúntale a cualquiera en este libro, y te va a contar más.</p>"}]]}};
g["goodnight"]={name:"Buenas noches, pequeño héroe",forLine:"Para la hora de dormir, de 2 a 8 años",
 tagline:"Cinco cuentos cortos y tranquilos para dormir, y tu hijo es el héroe de todos. Unos toques para su nombre, su compañero de peluche y lo que le encanta, y ves el libro completo gratis.",
 f:{Kid:["Nombre del niño o la niña"],Age:["Edad"],Buddy:["Su peluche para dormir"],Loves:["Le encanta"],Tuck:["Quién lo arropa"]},
 pair:[["Una copia para {Copy}","Los mismos cuentos, para que dormir en casa de los abuelos suene a casa."],["Un libro para un hermano o una hermana","Los mismos cinco cuentos, con su nombre y su propio peluche."]],
 sample:{title:"Buenas noches, {Kid}",caption:"Libro de muestra. {Kid} y la familia son inventados. Toca otro peluche o lo que le encanta y los cuentos cambian.",night:true,spreads:[
  [{img:"cover"},{html:"<h4>Buenas noches, {Kid}</h4><p class=\"small\">Cinco cuentos para dormir con {Kid} de héroe</p><ol class=\"toc\"><li>{S1T}</li><li>{Buddy} no se puede dormir</li><li>El último tren a Dormilandia</li><li>El jardín que cierra los ojos</li><li>Buenas noches, casa</li></ol>"}],
  [{img:"{S1img}"},{html:"<p class=\"who\">1. {S1T}</p><p>{S1a}</p>"}],
  [{html:"<p>{S1b}</p>"},{html:"<p>{S1c}</p><p class=\"end\">Fin</p>"}],
  [{img:"buddy-{BuddyImg}"},{html:"<p class=\"who\">2. {Buddy} no se puede dormir</p><p>{Buddy} estaba bien despierto. \"Vamos a contar algo lento\", dijo {Kid}. \"Borregos saltando no. Algo más lento.\" Así que se asomaron por la ventana y contaron nubes. Una, flotando. Dos, flotando. Tres, sin moverse nada.</p>"}],
  [{html:"<p class=\"who\">3. El último tren a Dormilandia</p><p>El último tren de la noche lleva un solo pasajero, y es {Kid}. En cada parada todo está un poquito más callado. Estación Bostezo. Colina Almohada. La estación donde las luces siempre están bajitas. Próxima parada: Dormilandia. ¡Todos a bordo!</p>"},{img:"train"}],
  [{img:"garden"},{html:"<p class=\"who\">4. El jardín que cierra los ojos</p><p>Cuando se mete el sol, el jardín se prepara para dormir. Las margaritas cierran sus pétalos. El caracol guarda sus cuernitos. El búho dice un uh suavecito, y las luciérnagas prenden sus lucecitas para que {Kid} encuentre el camino a casa.</p>"}],
  [{html:"<p class=\"who\">5. Buenas noches, casa</p><p class=\"gn\">Buenas noches, puerta.<br>Buenas noches, escalera.<br>Buenas noches, cocina, y la última galleta.<br>Buenas noches, {Buddy}.<br>Buenas noches, {Tuck}.</p><p class=\"gn-last\">Y buenas noches, {Kid}.</p><p class=\"small\">Que duermas bien. Mañana lo volvemos a leer.</p>"},{img:"house"}]]}};
g["welcome-baby"]={name:"Te damos la bienvenida al mundo",forLine:"Para un bebé, de parte de sus papás o de los invitados al baby shower",
 tagline:"El primer ultrasonido, el cuarto del bebé, las primeras fotos y una carta de mamá y papá, en el primer libro del bebé. En el baby shower, cada invitado puede escribir un deseo y cooperar.",
 f:{Baby:["Nombre o apodo del bebé"],Due:["El bebé"],From:["Carta de","Mamá y Papá"]},
 pair:[["Una copia para {Copy}","El mismo libro, para que los abuelos también tengan las primeras fotos."],["Un libro de hermana mayor o hermano mayor","Para el hijo mayor, para que el bebé no sea el único con libro."]],
 sample:{title:"Te damos la bienvenida al mundo, {Baby}",caption:"Libro de muestra. {Baby} y la familia son inventados.",spreads:[
  [{art:"kidBaby"},{html:"<h4>Te damos la bienvenida al mundo, {Baby}</h4><p class=\"small\">{Sub}</p><p>Antes de verte por primera vez, ya nos estábamos preparando para ti.</p>"}],
  [{html:"<p class=\"who\">Tu primera foto</p><p>Borrosa, en blanco y negro, y del tamaño de un limón. Igual la pegamos en el refri y se la enseñamos a todo el mundo.</p>"},{art:"kidSun"}],
  [{art:"kidHouse"},{html:"<p class=\"who\">Tu cuarto</p><p>Paredes amarillas, un conejo muy suavecito y una silla junto a la ventana donde alguien te va a arrullar a las tres de la mañana. Ya practicamos.</p>"}],
  [{art:"kidHeart"},{html:"<p class=\"who\">Una carta de {From}</p><p>{Letter}</p>"}]]}};
g["from-all-of-us"]={name:"De parte de todos",forLine:"Para un compañero de trabajo, entrenador, maestro o graduado, de parte de todo el grupo",
 tagline:"Cada quien agrega un recuerdo con un solo enlace. Convertimos las notas en un libro de pasta dura de verdad, para una jubilación, una despedida, una graduación o el fin de la temporada.",
 f:{Honoree:["Para quién es"],Years:["Años (en el trabajo, en la escuela, como entrenador)"],Org:["Equipo, escuela o empresa"]},
 pair:[["Una copia para la familia de {Honoree}","El mismo libro, para que en casa vean lo que escribió el equipo."],["Un libro para la próxima despedida","Otro compañero, maestro o entrenador. El mismo enlace fácil para el grupo."]],
 sample:{title:"Gracias, {Honoree}",caption:"Libro de muestra. {Honoree}, las notas y {Org} son inventados.",spreads:[
  [{art:"office",arg:"{Honoree}"},{html:"<h4>De parte de todos</h4><p class=\"small\">{Honoree}, {Years} años en {Org}</p><p>31 personas quisieron decirte algo.</p>"}],
  [{html:"<p class=\"said\">\"Me entrenaste mi primer día, y todavía contestas mis preguntas como si fuera mi primer día.\"</p><p class=\"who\">Ray, despacho</p><p class=\"said\">\"Los pasteles de cumpleaños. Cada uno. Durante {Years} años.\"</p><p class=\"who\">Linh, contabilidad</p>"},{art:"desk"}],
  [{art:"cake{Years}"},{html:"<p class=\"who\">Lo que más vamos a extrañar de {Honoree}</p><p>La risa apareció en 14 de 31 notas. Los pasteles, en 11. \"Contestar el teléfono como si te diera gusto oírnos\", en 9.</p>"}]]}};
g["family-epic"]={name:"La gran aventura familiar",forLine:"Para toda la familia, sobre un viaje que hicieron",
 tagline:"Mándanos fotos y la historia de un viaje de verdad. Lo convertimos en un cómic donde tu familia son los héroes, y las partes dramáticas se vuelven más dramáticas.",
 f:{Family:["Apellido de la familia","Pérez"],Place:["Adónde fueron","Lago Caddo"],Kid:["Nombre de un niño o una niña"],Age:["Su edad"]},
 pair:[["Una copia para los abuelos","La misma aventura, para la casa que más visitan los niños."],["Una aventura para los primos","Su familia tiene su propia aventura."]],
 sample:{title:"Los {Family} contra el caimán de {Place}",caption:"Libro de muestra. Los {Family} son inventados.",spreads:[
  [{art:"lake"},{html:"<h4>Los {Family} contra el caimán de {Place}</h4><p class=\"small\">Episodio 1</p><p>Con Papá (capitán), Mamá (navegante) y {Kid}, {Age} años (especialista en caimanes).</p>"}],
  [{art:"comic"},{html:"<p class=\"who\">Basado en una historia real. Más o menos.</p><p>El caimán era un tronco. {Kid} todavía dice que parpadeó.</p>"}],
  [{html:"<p class=\"who\">Las notas de campo de {Kid}</p><p class=\"said\">\"Los caimanes miden 100 pies. Este medía 99.\"</p>"},{art:"kidDino"}]]}};
ES.gifts=g;
/* Words drawn inside the art */
ES.art=s=>s.replace(/>BIG SISTER</g,">HERMANA MAYOR<").replace(/>BIG BROTHER</g,">HERMANO MAYOR<").replace(/>GATOR!!!</g,">¡CAIMÁN!<").replace(/>SPLASH!</g,">¡CHAPUZÓN!<");

/* Name page in Spanish: meanings for the sample names and common names in Spanish-speaking families. Any other name is looked up by a person. */
ES.names={leo:["latín","león"],maya:["griego y sánscrito","en griego, Maia quiere decir 'buena madre'; en sánscrito, maya quiere decir 'magia'"],marcus:["latín","de Marte, el dios romano"],marcos:["latín","de Marte, el dios romano"],dana:["hebreo","juez"],walt:["alemán antiguo","el que gobierna el ejército"],ava:["latín y hebreo","se suele relacionar con Eva, 'vida'"],mia:["italiano y español","mía"],theo:["griego","regalo de Dios"],nia:["suajili","propósito"],rosa:["latín","la rosa"],rose:["latín","la rosa"],luna:["latín","la luna"],junie:["latín","de junio, el mes de la diosa Juno"],
 mateo:["hebreo","regalo de Dios"],santiago:["hebreo, por Santo Jacobo","el que sigue"],sebastian:["griego","venerable"],diego:["español","se suele relacionar con Santiago, 'el que sigue'"],emiliano:["latín","de la familia Emilia, 'el que se esfuerza'"],daniel:["hebreo","Dios es mi juez"],david:["hebreo","amado"],lucas:["griego y latín","luz"],gabriel:["hebreo","Dios es mi fuerza"],samuel:["hebreo","Dios ha escuchado"],nicolas:["griego","victoria del pueblo"],alejandro:["griego","el que defiende al pueblo"],adrian:["latín","del mar Adriático"],jose:["hebreo","Dios añadirá"],juan:["hebreo","Dios es misericordioso"],carlos:["alemán antiguo","hombre libre"],miguel:["hebreo","¿quién es como Dios?"],angel:["griego","mensajero"],isaac:["hebreo","él reirá"],noah:["hebreo","descanso"],liam:["irlandés","protector decidido"],
 sofia:["griego","sabiduría"],valentina:["latín","fuerte, llena de salud"],camila:["latín","la que ayuda en el altar"],isabella:["hebreo","Dios es mi promesa"],isabel:["hebreo","Dios es mi promesa"],lucia:["latín","luz"],valeria:["latín","fuerte, valiente"],ximena:["español antiguo","la que escucha"],jimena:["español antiguo","la que escucha"],regina:["latín","reina"],mariana:["latín","de María"],maria:["hebreo","amada, o la elegida"],victoria:["latín","victoria"],natalia:["latín","nacida en Navidad"],emma:["alemán antiguo","entera, universal"],olivia:["latín","olivo"],ana:["hebreo","gracia"],elena:["griego","antorcha, luz"],gabriela:["hebreo","Dios es mi fuerza"],renata:["latín","nacida de nuevo"],paula:["latín","pequeña"],abigail:["hebreo","la alegría del padre"],emily:["latín","la que se esfuerza"],
 jayden:["hebreo","Dios ha escuchado"],jacob:["hebreo","el que sigue"],levi:["hebreo","unido"]};

/* The two finished example books, word for word in Spanish. Same pictures, same pages. */
ES.books={};
ES.books["in-my-words"]={
 title:"{Rel}, según {Kid}",forLine:"Para {Rel}, de {Kid}",
 spreads:[
  [{t:"back",quote:"“Hasta la luna y de regreso. Y otra vez a la luna. Y luego a casa de la abuela.”",who:"{Kid}, {Age} años"},
   {t:"cover",art:"draw-cover",by:"Palabras y dibujos de {Kid}, {Age} años",alt:"Dibujo en crayón de {Rel} con {Kid} en los hombros"}],
  [{t:"title",sub:"Palabras y dibujos de {Kid}, {Age} años"},
   {t:"note",lines:["Cada palabra de este libro es de {Kid}.","Le hicimos veinte preguntas en la mesa de la cocina, una semana de abril. Aquí están sus respuestas favoritas, tal como las dijo.","Los dibujos también son de {Kid}."]}],
  [{t:"photo",src:"photo-steps",slot:0,cap:"{Este} es mi {rel}.",alt:"Un papá y su hijo en los escalones de atrás, con dibujos en crayón de una corona, una capa, un sol y un dinosaurio"},
   {t:"qa",q:"¿Quién es tu {rel}?",a:"“Es mi {rel}. Es muy alt{oa} y sus abrazos son de los apachurrados.”"}],
  [{t:"qa",q:"¿Qué hace {Rel} todo el día?",a:"“Se va a trabajar, escribe en la computadora y toma café. Luego vuelve a casa y otra vez es mi {rel}.”"},
   {t:"art",src:"draw-work",tilt:"r",alt:"Dibujo en crayón de papá en la computadora con una taza de café"}],
  [{t:"photo",src:"photo-kitchen",slot:1,alt:"Papá e hijo volteando hot cakes, con un gorro de chef en crayón dibujado en la foto"},
   {t:"qa",q:"¿En qué es muy buen{oa} {Rel}?",a:"“En los hot cakes. Y en encontrar cosas. Y en estornudar súper fuerte.”"}],
  [{t:"qa",q:"¿En qué es mal{oa} {Rel}?",a:"“En las escondidas. Se le ven los pies.”"},
   {t:"art",src:"draw-hideseek",tilt:"l",alt:"Dibujo en crayón de unos pies asomándose debajo de una cortina"}],
  [{t:"art",src:"draw-chicken",tilt:"r",alt:"Dibujo en crayón de un papá y un niño bailando el baile del pollito"},
   {t:"qa",q:"¿Qué hace reír a {Rel}?",a:"“Cuando bailo el baile del pollito. Siempre. Hasta la vez número cien.”"}],
  [{t:"qa",big:true,q:"¿Cuántos años tiene {Rel}?",a:"“Treinta y algo. O a lo mejor cien.”"},
   {t:"qa",big:true,q:"¿Qué es lo que más dice {Rel}?",a:"“Cinco minutitos más.” Y “¿Dónde están mis llaves?”"}],
  [{t:"photo",src:"photo-lake",slot:2,alt:"Papá e hijo haciendo rebotar piedras en un lago, con dibujos en crayón de un pez y un pato"},
   {t:"qa",q:"¿Qué es lo que más te gusta hacer con {Rel}?",a:"“Ir al lago a aventar piedras. Sus piedras rebotan cuatro veces. Las mías se hunden.”"}],
  [{t:"qa",q:"¿Qué hace {Rel} cuando tienes miedo?",a:"“Se sienta en el piso junto a mi cama hasta que me duermo. Cree que no sé que está ahí, pero sí sé.”"},
   {t:"photo",src:"photo-bedtime",slot:3,alt:"Papá sentado en el piso junto a la cama de su hijo dormido, con una luna en crayón dibujada en la foto"}],
  [{t:"art",src:"draw-bear",tilt:"l",alt:"Dibujo en crayón de un oso grande y amigable abrazando a un niño"},
   {t:"qa",q:"Si {Rel} fuera un animal, ¿qué sería?",a:"“Un oso. Uno bueno. Gruñe en las mañanas, pero da los mejores abrazos.”"}],
  [{t:"qa",q:"¿Cuánto quieres a {Rel}?",a:"“Hasta la luna y de regreso. Y otra vez a la luna. Y luego a casa de la abuela.”"},
   {t:"art",src:"draw-moon",tilt:"r",alt:"Dibujo en crayón de papá e hijo volando a la luna"}],
  [{t:"hand",src:"handprint",cap:"La mano de {Kid}, a los {Age} años"},
   {t:"qa",big:true,q:"¿Qué le quieres decir a {Rel}?",a:"“Gracias por los hot cakes. Eres {elMejor} {rel} de todo el mundo y también de América.”"}],
  [{t:"reply",title:"Ahora te toca a ti, {Rel}",sub:"Escríbele a {Kid} aquí. Algún día tendrá edad para leerlo."},
   {t:"end",lines:["Este libro lo hizo {Kid}, a los {Age} años,","con un poquito de ayuda de los grandes.","Grabado en la mesa de la cocina, abril de 2027."]}]
 ]};
ES.books["two-sides"]={
 title:"Dos versiones de nosotros",styles:[["sketch","Acuarela"],["classic","Clásico"]],doodles:"ink",forLine:"Para nosotros dos",madeBy:"{A} y {B}",
 spreads:[
  [{t:"back",quote:"“Todavía guardo la multa de estacionamiento en mi cartera.”",who:"{A}, año {Years}"},
   {t:"cover",art:"draw-cover",by:"{A} y {B}, {Years} años",alt:"Dibujo en acuarela de dos tazas de café en una ventana, con el vapor formando un corazón"}],
  [{t:"title",sub:"{A} y {B}, con sus propias palabras"},
   {t:"note",lines:["Les hicimos a {A} y a {B} las mismas quince preguntas, a cada quien por su lado, con una semana de diferencia.","Ninguno ha visto las respuestas del otro.","Hasta hoy."]}],
  [{t:"side",who:"{A}",q:"¿Cómo se conocieron?",a:"“En una carnita asada de un amigo. {B} le estaba explicando a toda la mesa por qué la cátsup va en el refri. No estuve de acuerdo a propósito, para seguir platicando.”"},
   {t:"side",who:"{B}",q:"¿Cómo se conocieron?",a:"“En la carnita asada de Jo. {A} perdió una discusión sobre la cátsup conmigo y luego me pidió mi número, como buen perdedor.”"}],
  [{t:"photo",src:"photo-early",slot:0,cap:"Los primeros días",alt:"Una pareja joven riéndose en una banca del parque al atardecer"},
   {t:"art",src:"draw-ketchup",tilt:"r",alt:"Dibujo de dos personas discutiendo por una botella de cátsup, los dos sonriendo"}],
  [{t:"side",who:"{A}",q:"¿Qué pensaste de {B} al principio?",a:"“Que hablaba fuerte y tenía una opinión sobre todo. Me gustó más de lo que quería.”"},
   {t:"side",who:"{B}",q:"¿Qué pensaste de {A} al principio?",a:"“Que hablaba poco, hasta que agarraba confianza. Luego ya no me dejaba hablar.”"}],
  [{t:"side",who:"{A}",q:"¿Cuándo supiste?",a:"“En nuestra segunda cita. A {B} le pusieron una multa de estacionamiento y se rio tanto que lloró. Pensé: quiero estar cerca de eso.”"},
   {t:"side",who:"{B}",q:"¿Cuándo supiste?",a:"“Al cuarto mes. {A} manejó tres horas con caldo cuando yo tenía gripa. El caldo estaba feo. Me quedé de todos modos.”"}],
  [{t:"pair",q:"¿Quién dijo “te amo” primero?",ans:[["{A}","“Yo. En el carro. {B} dijo ‘ok’ y luego me lo dijo en un semáforo en rojo.”"],["{B}","“{A}. Yo dije ‘ok’ porque me dio pánico. Luego lo dije bien.”"]]},
   {t:"art",src:"draw-redlight",tilt:"l",alt:"Dibujo de un carrito esperando en un semáforo en rojo, con un corazón flotando arriba"}],
  [{t:"art",src:"draw-pancakes",tilt:"r",alt:"Dibujo de una pila de hot cakes con dos tenedores, uno de cada lado"},
   {t:"pair",q:"Lo más “nosotros” que hacemos",ans:[["{A}","“Hot cakes los domingos. Nadie se cambia la pijama antes del mediodía.”"],["{B}","“Pelear por el termostato y luego compartir la cobija.”"]]}],
  [{t:"side",who:"{A}",q:"¿Qué hace {B} que te saca de quicio, y que extrañarías?",a:"“Canta en el carro. Con la letra equivocada, todas las canciones, a todo volumen.”"},
   {t:"side",who:"{B}",q:"¿Qué hace {A} que te saca de quicio, y que extrañarías?",a:"“Me lee las noticias en voz alta cuando me estoy durmiendo. Todas.”"}],
  [{t:"photo",src:"photo-kitchen",slot:1,cap:"Domingo, mediodía",alt:"Una pareja en pijama haciendo hot cakes en una cocina llena de sol"},
   {t:"pair",q:"¿Por qué discuten?",ans:[["{A}","“Por el termostato. Y por a quién le toca llamar al plomero.”"],["{B}","“Por cómo se acomoda el lavaplatos. Yo tengo la razón.”"]]}],
  [{t:"side",who:"{A}",q:"¿Cuál fue nuestro mejor día?",a:"“El día que se descompuso el carro en medio de la nada y comimos sándwiches de la gasolinera sobre el cofre viendo el atardecer. El mejor sándwich de mi vida.”"},
   {t:"side",who:"{B}",q:"¿Cuál fue nuestro mejor día?",a:"“El día que se murió el carro camino a la costa. Nunca llegamos. Creo que no hacía falta.”"}],
  [{t:"photo",src:"photo-road",slot:2,cap:"Nunca llegamos a la costa",alt:"Dos personas comiendo sándwiches sobre el cofre de un carro viejo en un camino de tierra al atardecer"},
   {t:"art",src:"draw-sunset",tilt:"l",alt:"Dibujo de un carro viejo en un camino con un sol enorme y dos figuritas sobre el cofre"}],
  [{t:"side",who:"{A}",q:"¿Qué nos ayudó en el año difícil?",a:"“{B} nunca me hizo sentir como una carga. Seguimos cenando juntos todas las noches, hasta las malas.”"},
   {t:"side",who:"{B}",q:"¿Qué nos ayudó en el año difícil?",a:"“La cena. Todas las noches a las siete, sin celulares. Hubo noches en que fue lo único que salió bien.”"}],
  [{t:"side",who:"{A}",q:"¿Qué nunca le has dicho a {B}?",a:"“Todavía guardo la multa de estacionamiento en mi cartera. La de nuestra segunda cita.”"},
   {t:"side",who:"{B}",q:"¿Qué nunca le has dicho a {A}?",a:"“Cuando te duermes en el sillón, reviso que estés respirando. Siempre.”"}],
  [{t:"photo",src:"photo-now",slot:3,cap:"{Years} años después",alt:"Una pareja en un columpio del porche bajo una cobija, vista de espaldas"},
   {t:"pair",q:"¿Adónde vamos después?",ans:[["{A}","“A la costa. Todavía le debemos una visita.”"],["{B}","“A donde sea. Mientras {A} maneje y yo escoja las canciones.”"]]}],
  [{t:"side",who:"{A}",q:"¿Cómo esperas que sean los próximos {Years} años?",a:"“Iguales, pero con un carro que sí arranque.”"},
   {t:"side",who:"{B}",q:"¿Cómo esperas que sean los próximos {Years} años?",a:"“Más domingos. Menos peleas por el termostato. Bueno, las mismas peleas por el termostato.”"}],
  [{t:"reply",title:"El siguiente capítulo",sub:"Escríbanlo juntos, el día que abran este libro."},
   {t:"end",lines:["{A} y {B} contestaron quince preguntas, cada quien por su lado.","Abrieron este libro juntos.","{Years} años, y contando."]}]
 ]};

/* Bedtime edition (Jian, Dec 7): the same story in calm rhyme, then goodnight to the real family and pet. Spanish rhymes. */
ES.bed={
 "the-year-you-were":[
  [{art:"cake{Age}"},{html:"<h4>{YearTitle}</h4><p class=\"small\">Edición para dormir</p><p class=\"rhyme\">Se apagaron las velitas,<br>ya se fueron las visitas.<br>Pasa las hojas despacito:<br>este año fue bonito.</p>"}],
  [{html:"<p class=\"who\">A los {AgeWord}, {Kid} dice</p><p class=\"rhyme\">Fideos solos, sin nada más,<br>el secador te asusta, ¡zas!<br>Cuidar animales, ser sirena,<br>un día y otro, la semana llena.</p>"},{art:"kidCat"}],
  [{art:"beach"},{html:"<p class=\"rhyme\">Nadaste sin el flotador,<br>chiflaste casi, ¡qué primor!<br>Y la luna, desde arriba,<br>siguió al carro, muy tranquila.</p>"}]],
 "big-sibling":[
  [{art:"bigSib",arg:"{Sib}"},{html:"<h4>{Kid} va a ser {sibEs} mayor</h4><p class=\"small\">Edición para dormir</p><p class=\"rhyme\">Alguien chiquito viene ya,<br>cada día más cerca está.<br>Pero esta noche, antes de dormir,<br>algo muy cierto te quiero decir.</p>"}],
  [{art:"kidBaby"},{html:"<p class=\"rhyme\">{Baby} no podrá caminar,<br>ni hablar, ni comer, ni jugar.<br>Pero desde el primer día va a saber<br>tu voz, tu canción y tu querer.</p>"}],
  [{art:"kidHeart"},{html:"<p class=\"rhyme\">Cuando llega un bebé, el corazón<br>no se parte: crece en cada rincón.<br>Te quisimos primero y te queremos más,<br>así ha sido siempre y así será.</p>"}]],
 "welcome-baby":[
  [{art:"kidBaby"},{html:"<h4>Te damos la bienvenida al mundo, {Baby}</h4><p class=\"small\">Edición para dormir</p><p class=\"rhyme\">Ya salió la luna, la luz se apagó,<br>y algo bonito te cuento yo:<br>antes de verte, con mucho cariño,<br>te hicimos un nido calientito.</p>"}],
  [{art:"kidHouse"},{html:"<p class=\"rhyme\">Paredes amarillas y un conejito,<br>una silla que mece despacito,<br>y alguien despierto a las tres en punto<br>para arrullarte, los dos juntos.</p>"}],
  [{art:"kidSun"},{html:"<p class=\"rhyme\">Tu primera foto, borrosa y chiquita,<br>sigue en el refri, toda bonita.<br>Se la enseñamos a todo el que pasa:<br>la primera foto de alguien de casa.</p>"}]],
 "family-epic":[
  [{art:"lake"},{html:"<h4>Los {Family} contra el caimán de {Place}</h4><p class=\"small\">Edición para dormir</p><p class=\"rhyme\">La lancha amarrada, el lago en calma,<br>las ranas cantan con toda el alma.<br>La gran aventura ya terminó,<br>vamos a recordar cómo pasó.</p>"}],
  [{art:"comic"},{html:"<p class=\"rhyme\">Papá manejaba, Mamá leía el mapa,<br>y {Kid} vigilaba con su gorra y su capa.<br>¡Un caimán parpadeó! O eso dicen por ahí.<br>(Era un tronco. Y sigue allí.)</p>"}],
  [{art:"kidDino"},{html:"<p class=\"rhyme\">El caimán duerme junto al carrizo,<br>el tronco descansa, quieto y liso,<br>y cada héroe, grande o chiquito,<br>ya está en su cama, calientito.</p>"}]]
};
ES.goodnight={word:"Buenas noches",pet:p=>`Buenas noches, ${p}, que ya se durmió en su camita.`,last:h=>`Y buenas noches, ${h}.`,sleep:"Que duermas bien. Mañana lo volvemos a leer.",def:"Mamá, Papá, Abuela"};
window.HHEs=ES;
})();
