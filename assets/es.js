/* Hero House Books in Spanish (Jian, Dec 7): every book also written fully in Spanish, same $49.
   NOT YET CHECKED by a native speaker. Every line here waits on that check before launch.
   Loaded only on Spanish pages (es.html, and start.html?lang=es). Token rules match gifts.js: {Tokens} are filled from the names typed. */
(function(){
const ES={};
const W=["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho"];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const OPT={Yellow:"Amarillo",Orange:"Naranja",Cream:"Crema",Golden:"Dorado",Gray:"Gris","A roar":"Un rugido","A wiggle":"Un meneíto","A big stomp":"Un pisotón","A high five":"Un choca esos cinco","A dog":"Un perro","A cat":"Un gato","A teddy bear":"Un osito de peluche",Light:"Clara",Tan:"Trigueña",Brown:"Morena","Deep brown":"Morena oscura",Black:"Negro","Dark brown":"Castaño",Blond:"Rubio",Red:"Pelirrojo","My sock feels funny.":"Siento raro el calcetín.","I need some water.":"Necesito agua.","One more story?":"¿Otro cuento?","I forgot to tell you something.":"Se me olvidó decirte algo.","A kiss on the nose":"Un beso en la nariz","One quiet song":"Una canción bajita","Three hand squeezes":"Tres apretones de mano","A very long hug":"Un abrazo larguísimo",Bunny:"Conejito",Teddy:"Osito",Puppy:"Perrito",Dinosaur:"Dinosaurio",Elephant:"Elefante",Green:"Verde",Blue:"Azul",Pink:"Rosa",Purple:"Morada",Short:"Corto",Long:"Largo",Curly:"Rizado","Two puffs":"Dos chonguitos",Dragon:"Dragoncito",Space:"El espacio","The ocean":"El mar",Dinosaurs:"Los dinosaurios","Mom and Dad":"Mamá y Papá",Dad:"Papá",Mom:"Mamá",Grandpa:"Abuelo",Grandma:"Abuela",Sister:"Hermana",Brother:"Hermano",Dog:"Perro",Cat:"Gato",Boy:"Macho",Girl:"Hembra","All About":"Todo sobre","Forever (in memory)":"Para siempre (en su memoria)",Preschool:"Preescolar",Kindergarten:"Kínder","8th grade":"8.º grado","High school":"Preparatoria","Coming soon":"Viene en camino","Already here":"Ya llegó"};
ES.opt=v=>OPT[v]||v;
ES.W=W;

/* Spanish tokens, added on top of the English ones from vars(). English keys that art uses (Kind, Sib) stay English. */
ES.vars=function(g,o){
  const x=Object.assign({},o);
  const kin=o.RelIs||o.Rel||"",fem=/^(Mom|Grandma)$/.test(kin)||o.Role==="Grandma";
  if(o.Rel!==undefined){x.Rel=OPT[o.Rel]||o.Rel;x.rel=x.Rel.toLowerCase();}
  Object.assign(x,{He:fem?"Ella":"Él",he:fem?"ella":"él",oa:fem?"a":"o",Este:fem?"Esta":"Este",elMejor:fem?"la mejor":"el mejor",
    spouse:o.Role==="Grandma"?"abuelo":"abuela",Spouse:o.Role==="Grandma"?"Abuelo":"Abuela",peq:o.Role==="Grandma"?"pequeña":"pequeño",
    Other:{Mom:"Abuela",Dad:"Abuelo",Grandma:"Mamá",Grandpa:"Papá"}[kin]||"Abuela",
    Copy:/^grand/i.test(kin)?"Mamá y Papá":"los abuelos",CopyShort:/^grand/i.test(kin)?"Mamá y Papá":"los abuelos"});
  if(o.Ttl!==undefined)x.BookTitle=o.Ttl==="All About"?`Todo sobre ${x.Rel}`:`${x.Rel}, según ${o.Kid}`;
  if(o.Age!==undefined){const a=+o.Age||0;x.AgeWord=W[a];x.AgeWordCap=cap(W[a]);
    x.YearTitle=a===0?"El año en que naciste":`El año en que cumpliste ${W[a]}`;
    x.Candles=a===0?"Todavía sin velitas. Un gorrito muy chiquito":(a===1?"Una velita":cap(W[a])+" velitas")+", unos dientes flojos, una bici nueva";
    x.Grade=a<5?"Pre-kínder":a===5?"Kínder":`${Math.min(12,a-5)}.º grado`;}
  if(o.Buddy!==undefined&&o.Stall!==undefined){const st=OPT[o.Stall]||o.Stall,la=OPT[o.Last]||o.Last;
    Object.assign(x,{Buddy:OPT[o.Buddy]||o.Buddy,Tuck:OPT[o.Tuck]||o.Tuck,Stall:st,StallSay:st.replace(/\.$/,""),last:la.charAt(0).toLowerCase()+la.slice(1),
      DeLoves:{"Space":"del espacio","The ocean":"del mar","Dinosaurs":"de los dinosaurios"}[o.Loves]||"",Copy:"los abuelos",CopyShort:"los abuelos"});}
  if(o.Street!==undefined&&o.Light!==undefined)Object.assign(x,{light:(OPT[o.Light]||o.Light).toLowerCase(),buddy:(OPT[o.Buddy]||o.Buddy).toLowerCase(),Copy:"los abuelos",CopyShort:"los abuelos"});
  if(g.bed){const bear=o.Fourth==="A teddy bear",[h,m]=String(o.BedOne||"8:01").split(":");
    Object.assign(x,{PetNose:bear?"Peludita.":"Mojada.",PetWalk:bear?`Y ${o.D} vino de una pata.`:`Y ${o.D}, que sí podía caminar, caminó.`,bedSay:{7:"siete",8:"ocho",9:"nueve"}[h]+(m==="31"?" y media":""),Copy:"los abuelos",CopyShort:"los abuelos"});}
  if(o.Old!==undefined)x.old=+o.Old===1?"un año":`${W[+o.Old]||o.Old} años`;
  if(o.Fav!==undefined)x.fav={Green:"verde",Blue:"azul",Red:"rojo",Pink:"rosa",Purple:"morado",Yellow:"amarillo"}[o.Fav]||"verde";
  if(o.Extra!==undefined){const e=OPT[o.Extra]||o.Extra;x.extra=e.charAt(0).toLowerCase()+e.slice(1);x.Copy=x.CopyShort=o.Far;}
  if(o.Word!==undefined){x.Word=/!$/.test(o.Word)&&!/^¡/.test(o.Word)?"¡"+o.Word:o.Word;x.Copy=x.CopyShort="los abuelos";}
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
 f:{Rel:["El libro es sobre"],Call:["Cómo le dice, si es otro nombre, como Mami o Tata (opcional)"],Ttl:["El título"],Kid:["Nombre del niño o la niña"],Age:["Edad"]},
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
 f:{Pet:["Nombre de la mascota"],Kind:["Perro o gato"],Sex:["Macho o hembra"],Ed:["Edición"],Years:["Años con ustedes"],Crew:["A quién cuida (nombres, con comas)"]},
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
 tagline:"En todas las casas le dicen 'Ay, no' a la Hora de Dormir. Esta noche tu hijo le dice 'pásale' y la acuesta. Unos toques para su nombre, su peluche y su mejor pretexto, y ves el libro completo gratis.",
 f:{Kid:["Nombre del niño o la niña"],Skin:["Su piel"],Hair:["Su pelo"],Stall:["Lo que dice para no irse a dormir"],Buddy:["Su peluche para dormir"],Loves:["Le encanta"],Tuck:["Quién lo arropa"],Last:["Lo último antes de apagar la luz"],Far:["Alguien a quien quiere y que vive en otro lado","Abuelo Beto"],Place:["Dónde vive esa persona"]},
 pair:[["Una copia para {Copy}","El mismo cuento, para que dormir en casa de los abuelos suene a casa."],["Un libro para un hermano o una hermana","El mismo cuento, con su nombre, su propio peluche y su propio pretexto."]],
 sample:{title:"Buenas noches, {Kid}",caption:"Libro de muestra. {Kid} y la familia son inventados. Toca otro peluche u otro pretexto y el cuento cambia.",night:true,spreads:[
  [{img:"cover",lay:"sh"},{html:`<h4>Buenas noches, {Kid}</h4><p class="small">Un cuento para dormir con {Kid} de héroe</p>`}],
  [{img:"p1"},{html:`<p>Todas las noches, a la misma hora, la Hora de Dormir llega a casa de {Kid}.</p><p>Y todas las noches, {Kid} le dice lo mismo.</p><p>"{Stall}"</p>`}],
  [{img:"p2",lay:"sh"},{html:`<p>La Hora de Dormir nunca discute. Se queda esperando en el pasillo.</p><p>A nadie se le ocurre asomarse.</p><p>Esta noche, {Kid} se asomó.</p>`}],
  [{img:"p3"},{html:`<p>La Hora de Dormir estaba sentada en el piso, sin zapatos.</p><p>Era más chiquita de lo que uno piensa. Tenía un abrigo azul muy largo, los pies cansados y una bolsa llenísima.</p><p>"Tómate tu tiempo", dijo la Hora de Dormir. "Todos lo hacen."</p>`}],
  [{img:"p4"},{html:`<p>"¿Quiénes son todos?", preguntó {Kid}.</p><p>"Todas las casas que hay", dijo la Hora de Dormir. "Toco. Abren la puerta. ¿Y sabes qué me dicen?"</p><p>{Kid} sí sabía.</p><p>"Me dicen: 'Ay, no.'"</p>`}],
  [{img:"p5"},{html:`<p>"En una casa se esconden detrás del sillón. Les veo los pies. En otra, todos se ponen a cepillar al perro. Y en {Place} está {Far}, que me dice: 'Nomás estoy descansando los ojos.'"</p><p>"¡Yo conozco a {Far}!", dijo {Kid}.</p><p>"Entonces ya sabes", dijo la Hora de Dormir.</p>`}],
  [{img:"p6",lay:"sh"},{html:`<p>{Kid} pensó en todas esas puertas. El lunes, {Kid} había dicho "Ay, no". Y el martes, dos veces.</p><p>"¿Y a ti quién te acuesta?", preguntó {Kid}.</p><p>La Hora de Dormir buscó en un bolsillo del abrigo. Luego buscó en el otro.</p><p>"Creo que de eso no tengo", dijo.</p>`}],
  [{img:"p7",lay:"sh"},{html:`<p>"Bueno", dijo {Kid}, "pásale."</p><p>Nadie le había dicho eso nunca a la Hora de Dormir.</p><p>Se limpió los pies. Luego se los limpió otra vez, para que durara más.</p>`}],
  [{img:"p8-{BuddyImg}",lay:"sh"},{html:`<p>{Kid} levantó la cobija.</p><p>{Buddy} tenía pensado quedarse despierto hablando {DeLoves}. Pero {Buddy} miró a la Hora de Dormir y le hizo un lugar.</p>`}],
  [{img:"p9",lay:"sh"},{html:`<p>"Ahora cierra los ojos", dijo {Kid}.</p><p>La Hora de Dormir cerró un ojo.</p><p>"{StallSay}", dijo la Hora de Dormir.</p><p>{Kid} ya se sabía esa. {Kid} la había inventado.</p>`}],
  [{img:"p10",lay:"sh"},{html:`<p>"Ni sueño tengo", dijo la Hora de Dormir.</p><p>"No hace falta tener sueño", dijo {Kid}. "Nada más hay que acostarse."</p><p>Esa frase era de {Tuck}. Hasta esa noche no había tenido sentido.</p>`}],
  [{img:"p11",lay:"sh"},{html:`<p>"¿Qué traes en la bolsa?", preguntó {Kid}.</p><p>"El día de mañana", dijo la Hora de Dormir. "No lo puedo dejar hasta que todos se duerman."</p><p>{Kid} se acercó y olió la bolsa.</p><p>Olía a pan tostado.</p>`}],
  [{img:"p12",lay:"s"},{html:`<p>"Falta una cosa", dijo {Kid}. "Es la última. Viene de {Tuck}, y funciona."</p><p>Y {Kid} le dio a la Hora de Dormir {last}.</p><p>"Ay", dijo la Hora de Dormir.</p><p>No "Ay, no". Solo "Ay".</p>`}],
  [{img:"p13",lay:"sh"},{html:`<p>La Hora de Dormir se durmió agarrada de la manga de {Kid}. Había pasado en vela todas las noches del mundo.</p><p>{Kid} se quedó sin moverse nada, nada, para no despertarla.</p>`}],
  [{img:"p14",lay:"sh"},{html:`<p>Y si alguna vez te quedaste sin moverte nada, nada, para no despertar a alguien, ya sabes lo que pasa después.</p><p>{Kid} cerró un ojo.</p><p>Luego el otro.</p>`}],
  [{img:"p15",lay:"sh"},{html:`<p>Ya muy noche, la Hora de Dormir se despertó y se puso los zapatos. Le subió la cobija a {Kid} hasta la barbilla.</p><p>Luego abrió la bolsa y dejó un día de mañana al pie de la cama.</p><p>Escogió uno bueno.</p>`}],
  [{html:`<p class="gn-last">Buenas noches, {Kid}.</p><p>La Hora de Dormir vuelve mañana.</p><p>Ya sabes qué decirle.</p>`},{img:"p16"}]]}};
g["other-sock"]={name:"El otro calcetín",forLine:"Para la hora de dormir, de 0 a 2 años",
 tagline:"Toda la familia busca un calcetín perdido y, uno por uno, se van quedando dormidos. El bebé sabe perfectamente dónde está, y lleva todo el cuento diciéndolo.",
 f:{Kid:["Nombre del bebé"],Skin:["Su piel"],Paj:["Su color favorito, para la pijama"],Word:["La palabra o el sonido que dice todo el día","¡Ba!"],A:["Quién lo acuesta","Mamá"],C:["Quién se sienta en el sillón grande","Abuela"],Fourth:["Quién más vive en tu casa"],Fur:["De qué color es"],D:["Cómo se llama","Canelo"]},
 pair:[["Una copia para {Copy}","El mismo cuento, para el sillón grande de casa de los abuelos."],["Un libro para un hermano o una hermana","El mismo calcetín perdido, con su nombre y su propia palabra."]],
 sample:{title:"El otro calcetín de {Kid}",caption:"Libro de muestra. {Kid} y la familia son inventados. Cambia la palabra o los nombres y el cuento cambia.",night:true,big:true,day:true,bleed:true,spreads:[
  [{img:"cover",lay:"sj"},{cls:"os-title",html:`<h4>El otro calcetín de {Kid}</h4><p class="small">Para quien lee: cuando el libro diga dos ojos, ábrelos mucho. Un ojo, cierra uno. Ningún ojo, cierra los dos y espera.</p><p class="small">Cuando {Kid} dice "{Word}", nadie hace caso. Eso es importante.</p>`}],
  [{img:"s1",lay:"sj",tags:[{t:"{Kid}",x:77.8,y:69.8,w:12.5,h:7.5,ink:"#1d4f7c",f:"print"}]},{cls:"os-big",html:`<p>Un calcetín sí.<br>Un calcetín no.</p><p>¿Dónde está el otro calcetín de {Kid}?</p><p>"{Word}", dijo {Kid}.</p>`}],
  [{img:"s2",lay:"sj"},{cls:"os-big",html:`<p>{A} buscó debajo del sofá.</p><p class="os-eyes"><i class="e2"></i>Dos ojos.</p><p class="os-eyes"><i class="e1"></i>Un ojo.</p><p class="os-eyes"><i class="e0"></i>Ningún ojo.</p><p class="snd">Shhh.</p>`}],
  [{img:"s3{PetImg}",lay:"sju"},{cls:"os-big",html:`<p>{D} buscó en la alfombra.</p><p class="os-eyes"><i class="e2"></i>Dos ojos.</p><p class="os-eyes"><i class="e1"></i>Un ojo.</p><p class="os-eyes"><i class="e0"></i>Ningún ojo.</p><p class="snd">Shhh.</p>`}],
  [{img:"s4",lay:"sj"},{cls:"os-big",html:`<p>{C} buscó en el sillón grande.</p><p class="os-eyes"><i class="e2"></i>Dos ojos.</p><p class="os-eyes"><i class="e1"></i>Un ojo.</p><p class="os-eyes"><i class="e0"></i>Ningún ojo.</p><p class="snd">Shhh.</p>`}],
  [{img:"s5{PetImg}",lay:"sju",wide:"l",ph:[{k:"wall",x:56.5,y:5,w:38.6,h:30}]},{img:"s5{PetImg}",lay:"sju",wide:"r",html:`<p class="os-who">¿Quién sigue<br>sin dormirse?</p>`,at:"tl",ink:"dark"}],
  [{img:"s6",lay:"sj"},{cls:"os-big",html:`<p><b class="os-shout">"{WORD}"</b></p><p>dijo {Kid}.</p>`}],
  [{cls:"os-plop",html:`<p>Plop.</p>`},{img:"s7",lay:"sj"}],
  [{img:"s8",lay:"sj"},{cls:"os-big",html:`<p>¡El otro calcetín!</p><p>En una mano.<br>También cuenta.</p>`}],
  [{img:"s9",lay:"sj"},{cls:"os-big",html:`<p>Ahora {Kid}.</p><p class="os-eyes"><i class="e2"></i>Dos ojos.</p><p class="os-eyes"><i class="e1"></i>Un ojo.</p><p class="os-eyes"><i class="e0"></i>Ningún ojo.</p><p class="snd">Shhh.</p>`}],
  [{cls:"os-big os-night",html:`<p>Un calcetín sí.<br>Un calcetín no.</p><p>Buenas noches, {Kid}.</p>`},{img:"s10",lay:"sj",tags:[{t:"{Kid}",x:50.3,y:70.3,w:48,h:22,ink:"#1d4f7c",f:"print"}]}]]}};
g["goes-first"]={name:"Alguien tiene que ir primero",forLine:"Para la hora de dormir, de 2 a 5 años",
 tagline:"Toda la calle está despierta porque toda la calle está despierta. Nadie apaga su luz hasta que la apague alguien más. Tu hijo la apaga primero, y descubre lo que había detrás de las luces.",
 f:{Kid:["Nombre del niño o la niña"],Light:["El color de su luz"],Skin:["Su piel"],HairCut:["Su peinado"],Hair:["Color del pelo"],Buddy:["Su peluche para dormir"],Street:["Su calle","la calle Maple"],Neighbor:["Un vecino que conozca","Don Beto"],Far:["Alguien que se desvelaría por él o ella","Abuela"],Tuck:["Quién se duerme al último en su casa","Mamá"]},
 pair:[["Una copia para {Copy}","El mismo cuento, para las noches que duerme allá."],["Un libro para un hermano o una hermana","La misma calle, con su nombre y su propio color de luz en la ventana."]],
 sample:{title:"Primero {Kid}",caption:"Libro de muestra. {Kid} y la calle son inventados. Toca otro color, otro peinado u otro peluche y los dibujos cambian.",night:true,big:true,bleed:true,spreads:[
  [{img:"front",lay:"wstb"},{html:`<h4>Primero {Kid}</h4><p class="small">En este libro hay una luz {light}. Es la de {Kid}.</p><p class="small">Fíjate en lo que le pasa.</p>`}],
  [{img:"b1",lay:"w"},{html:`<p>Ya era tarde en {Street}.</p><p>Era tardísimo.</p><p>Y todas las luces estaban prendidas, hasta la de {Kid}.</p>`}],
  [{img:"b2",lay:"wstb"},{html:`<p>A esa hora, {Kid} ya tenía que estar durmiendo. El {buddy} también.</p><p>"Pero mira", dijo {Kid}. "Todos siguen despiertos."</p><p>Así que {Kid} no se durmió.</p>`}],
  [{img:"b3",lay:"w"},{html:`<p>Enfrente, {Neighbor} seguía sin dormir.</p><p>"Ya me iba a acostar", dijo {Neighbor}. "Pero mira. La lucecita {light} de {Kid} sigue prendida."</p><p>Así que {Neighbor} no se durmió.</p>`}],
  [{img:"b4"},{html:`<p>El panadero seguía despierto.</p><p>"Ya me iba a acostar", dijo el panadero. "Pero mira. {Neighbor} todavía no se duerme. Y esa es la luz de {Kid}."</p><p>Así que el panadero no se durmió, e hizo pan tostado.</p>`}],
  [{img:"b5"},{html:`<p>El gato seguía despierto.</p><p>El gato nunca había oído hablar de {Kid}.</p><p>El gato estaba despierto por el pan tostado.</p>`}],
  [{img:"b6"},{html:`<p>Pasó el tren de la noche.</p><p>"Miren nada más", dijeron todos en el tren. "El pueblo entero sigue despierto."</p><p>Así que en el tren nadie se durmió.</p>`}],
  [{img:"b7",lay:"w"},{html:`<p>Y allá arriba, en la loma, {Far} tampoco dormía.</p><p>"Ya me iba a acostar", dijo {Far}. "Pero {Kid} sigue sin dormir. Algo ha de estar pasando allá abajo."</p><p>Así que {Far} se quedó mirando, a ver qué era.</p>`}],
  [{img:"b8",lay:"w"},{html:`<p>No estaba pasando nada.</p><p>Todos estaban esperando a que alguien más se fuera a dormir.</p><p>Hasta {Kid}.</p>`}],
  [{img:"b9",lay:"wstb"},{html:`<p>{Kid} miró todas las luces, una por una.</p><p>"Ah", dijo {Kid}. "Alguien tiene que ir primero."</p><p>El {buddy} miró al piso. El {buddy} no quería ir primero.</p>`}],
  [{img:"b10",lay:"w"},{html:`<p>Así que {Kid} fue primero.</p><p>Tú puedes ayudar. Pon un dedo en la luz {light}.</p><p>¿Listos?</p><p class="gn-last">Clic.</p>`}],
  [{img:"b11",lay:"stb"},{cls:"goat-dark",html:`<p>Todo quedó oscuro.</p><p>Por un ratito, no había nadie más que {Kid}.</p><p>Así se siente ir primero.</p>`}],
  [{img:"b12"},{cls:"goat-dark",html:`<p>Entonces, enfrente:</p><p>"Ah, qué bueno", dijo {Neighbor}. "Ya se durmió {Kid}."</p><p>Clic.</p>`}],
  [{img:"b13"},{cls:"goat-dark",html:`<p>"Si {Kid} puede, yo puedo", dijo el panadero. Clic.</p><p>Los gatos no hacen clic.</p><p>El gato cerró un ojo. Luego el gato cerró el otro.</p>`}],
  [{img:"b14"},{cls:"goat-dark",html:`<p>El tren hizo clic,</p><p>clic,</p><p>clic,</p><p>clic,</p><p>hasta el último vagón.</p>`}],
  [{img:"b14b"},{cls:"goat-dark",html:`<p>Y allá arriba, en la loma, {Far} dijo: "Ahí van. {Kid} empezó todo esto."</p><p>Clic.</p>`}],
  [{img:"b15"},{cls:"goat-dark",html:`<p>Ya no quedaba ni una luz prendida, en ningún lado.</p><p>{Kid} se asomó a ver cómo era eso.</p><p>Y entonces...</p>`}],
  [{img:"b16a"},{img:"b16b"}],
  [{img:"b17",lay:"stb"},{cls:"goat-dark",html:`<p>Las estrellas estaban prendidas.</p><p>Habían estado prendidas todo el tiempo.</p><p>{Kid} las vio primero.</p>`}],
  [{img:"b18"},{cls:"goat-dark",html:`<p>Queda una luz. Mira debajo de la puerta, {Kid}.</p><p>Esa es la de {Tuck}.</p><p>Alguien tiene que ir al final.</p>`}],
  [{cls:"goat-dark",html:`<p>Tú fuiste primero.</p><p class="gn-last">Buenas noches, {Kid}.</p>`},{img:"b19",lay:"stb"}]]}};
g["goodnight-goes"]={name:"A dónde van las buenas noches",forLine:"Para la hora de dormir, de 4 a 6 años",
 tagline:"Tu hijo dice buenas noches, y las buenas noches siguen su camino: al vecino, a un autobús, a una panadería, a un barco. Todos las oyen un poco mal, menos esa persona que vive lejos y que las reconocería donde fuera.",
 f:{Kid:["Nombre del niño o la niña"],Tuck:["A quién le da las buenas noches","Papá"],Extra:["Lo que viene con sus buenas noches"],Far:["Alguien a quien quiere y que vive lejos","Abuela Lu"],Place:["Dónde vive esa persona","Lisboa"]},
 pair:[["Una copia para {Far}","El mismo libro, para quien en el cuento sí oye bien las buenas noches."],["Un libro para un hermano o una hermana","Su nombre, sus propias buenas noches, su propia vuelta al mundo."]],
 sample:{title:"A dónde fueron las buenas noches de {Kid}",caption:"Libro de muestra. {Kid} y {Far} son inventados. Escoge otra clase de buenas noches y todos en el cuento la tienen que hacer.",night:true,bleed:true,spreads:[
  [{img:"cover"},{html:`<h4>A dónde fueron las buenas noches de {Kid}</h4><p class="small">Un cuento para dormir que empieza con {Kid}</p>`}],
  [{img:"w1"},{html:`<p>{Kid} le dio las buenas noches a {Tuck}.</p><p>Fueron de las buenas. Venían con {extra}.</p><p>"¿A dónde van?", preguntó {Kid}.</p><p>"¿A dónde van qué?"</p><p>"Mis buenas noches. Después de que las digo."</p><p>"Creo que a ningún lado", dijo {Tuck}.</p>`}],
  [{img:"w2"},{html:`<p>Pero {Tuck} todavía las traía.</p><p>Seguían calientitas. Así que cuando {Tuck} sacó la basura, y ahí estaba alguien de la casa de al lado, {Tuck} dijo: "¡Buenas noches!"</p><p>Y como así venían, {extra}.</p>`}],
  [{img:"w3"},{html:`<p>De la casa de al lado pasaron al chofer del autobús.</p><p>"¡Buenas noches!" Y {extra}.</p><p>Pero un autobús hace mucho ruido.</p><p>"¿Buenos <i>coches?</i>", dijo el chofer.</p>`}],
  [{img:"w4"},{html:`<p>La última parada era la panadería.</p><p>"¡Buenos coches!", dijo el chofer. Y {extra}.</p><p>El panadero se asomó a ver el suyo.</p><p>"Gracias", dijo el panadero. "Lo acabo de lavar."</p>`}],
  [{img:"w5"},{html:`<p>Llegó un camión por el pan, y el panadero quiso pasarlas. Pero tenía la boca llena.</p><p>"¡Buenos <i>bizcoches!</i>", dijo el panadero. Y {extra}, con migajas.</p><p>El del camión probó uno.</p><p>Sí estaban buenos.</p>`}],
  [{img:"w6"},{html:`<p>El camión siguió hasta que se acabó la tierra.</p><p>"¡Buenos bizcoches!", le gritó el del camión a un barco. Y {extra}.</p><p>Ahí abajo hacía mucho viento.</p><p>"¿Buenos <i>broches?</i>", dijo el cocinero del barco, y se miró los botones, por educación.</p>`}],
  [{img:"w7"},{html:`<p>El cocinero le dijo a la capitana. La capitana le dijo a la radio.</p><p>"Buenos broches", dijo la radio toda la noche, a quien estuviera oyendo. "Buenos broches. Buenos broches."</p><p>Y luego {extra}, lo mejor que puede una radio.</p>`}],
  [{img:"w8"},{html:`<p>Y en {Place}, {Far} estaba oyendo.</p><p>{Far} dejó la taza.</p><p>Habían ido en autobús. Habían pasado por una panadería, un camión y un mar entero, y ya casi no les quedaba nada de buenas noches.</p><p>"Esos no son broches", dijo {Far}.</p>`}],
  [{img:"w9"},{html:`<p>"Son las buenas noches de {Kid}. Las reconocería donde fuera."</p><p>{Far} no las pasó enseguida.</p><p>{Far} se quedó con ellas un minuto.</p><p>Eso se vale.</p>`}],
  [{img:"w10"},{html:`<p>Luego {Far} abrió la ventana. Iba pasando la piloto del correo, camino al trabajo.</p><p>"¡Buenas noches!", gritó {Far}, bien dichas, como las dice {Kid}. Y {extra}.</p><p>"Yo me las llevo", dijo la piloto.</p>`}],
  [{img:"w11"},{html:`<p>La piloto las llevó por encima de las montañas. Por encima de gente que dormía, y de gente que ya debía estar durmiendo.</p><p>Las llevó hasta la orilla de la noche, donde se acaba, y aterrizó en un campo.</p>`}],
  [{img:"w12"},{html:`<p>"Buenas noches", le dijo la piloto a un granjero. Y {extra}, con sueño.</p><p>"¿Buenas <i>qué?</i>", dijo el granjero.</p><p>La piloto volteó.</p><p>"Ah", dijo la piloto. "Buenos <i>días.</i>"</p>`}],
  [{img:"w13"},{html:`<p>De ahí en adelante fue rápido. Todos estaban despiertos y nadie se equivocó.</p><p>El granjero se los dio al camión de la leche. El camión, a una escuela. Cruzaron el otro mar en un ferry.</p><p>Subieron por la calle de {Kid}, pasaron la panadería, el autobús y el bote de basura, y entraron por la puerta.</p>`}],
  [{html:`<p>"Buenos días", dijo {Tuck}.</p><p>Y {extra}.</p><p>{Kid} abrió un ojo.</p><p>Eso le sonaba.</p>`},{img:"w14"}]]}};
g["goat-reason"]={name:"La cabra que sí tenía un motivo",forLine:"Para la hora de dormir, de 6 a 8 años",
 tagline:"Los sueños tienen todo el sentido del mundo. Lo que pasa es que llegas tarde y te pierdes el principio. Esta noche, una cabra con una escalera viene por tu hijo para que lo vea, por una vez, a tiempo.",
 f:{Kid:["Nombre del niño o la niña"],Old:["Cuántos años tiene"],Fav:["Su color favorito, para el chaleco de la cabra y un guante perdido",null,{Purple:"Morado",Red:"Rojo"}],Cat:["Cómo se llama el gato","Pepino"],Coat:["De qué color es el gato",null,{Brown:"Café"}],Tuck:["Quién se asoma a verlo en la noche","Mamá"],Say:["Qué le dice esa persona desde la puerta","Que sueñes bonito"],Friend:["Una amistad"],Teacher:["Alguien que le da clases","La maestra Pell"],Skin:["Su piel"]},
 pair:[["Una copia para {Copy}","La misma cabra, para cuando se queda a dormir con los abuelos."],["Un libro para un hermano o una hermana","La misma cabra, con su nombre y su amistad."]],
 sample:{title:"{Kid} y la cabra que sí tenía un motivo",caption:"Libro de muestra. {Kid}, {Friend} y {Teacher} son inventados. La cabra sostiene todo lo que dijo.",night:true,bleed:true,spreads:[
  [{img:"cover",lay:"sju"},{html:`<h4>{Kid} y la cabra que sí tenía un motivo</h4><p class="small">Un cuento para dormir con {Kid} de protagonista</p>`}],
  [{img:"g1",lay:"su"},{html:`<p>A {Kid} no le gustaba perderse nada.</p><p>Por eso todas las noches {Kid} se quedaba bajo la cobija con una linterna, oyendo cómo se divertían los demás.</p><p>Y todas las mañanas había un sueño del que quejarse.</p><p>"¡Yo estaba en la escuela en piyama! ¡{Teacher} manejaba un camión de helados! ¡{Friend} tenía un pez! ¡Y había una cabra en una escalera, sin <i>ningún motivo!</i>"</p>`}],
  [{img:"g2",lay:"sju",tags:[{t:"{Kid}",x:85.8,y:34,w:12.5,h:7.5,r:-5,ink:"#3a2c1c",f:"hand"}]},{html:`<p>Esa noche, a las ocho y diez, tocaron la puerta del clóset.</p><p>Desde adentro.</p><p>Era una cabra. Traía una escalera bajo el brazo.</p><p>"{Kid}", dijo la cabra. "Sí tenía un motivo."</p>`}],
  [{img:"g3",lay:"sju"},{html:`<p>"¡Tú eres la cabra de mi sueño!"</p><p>"Soy la cabra de todos. Y los sueños tienen todo el sentido del mundo. Empiezan a las ocho y media. ¿Y <i>tú</i> a qué hora llegas?"</p><p>La linterna se metió debajo de la almohada.</p><p>"Tarde", dijo {Kid}.</p><p>"Te pierdes el principio", dijo la cabra. "Todas las noches. Entras a la mitad y luego dices que estuvo raro."</p>`}],
  [{cls:"goat-log",html:`<h4>Retrasos de {Kid}</h4><p class="yr">{Old} años. Ya tiene edad para saberlo.</p><ul><li><b>Domingo</b>35 minutos tarde. Escuchando detrás de la puerta.</li><li><b>Lunes</b>22 minutos tarde. {w:habit}</li><li><b>Martes</b>28 minutos tarde. Fue a ver si {Cat} dormía. Sí dormía.</li><li><b>Miércoles</b>1 hora tarde. Linterna. Lo de la linterna no engaña a nadie.</li></ul><p class="sig">Firma, la Cabra</p>{ph:id}`},{html:`<p>"¿Y qué pasa en el principio?"</p><p>"Lo mejor", dijo la cabra.</p><p>Abajo, alguien se rio. Una cuchara hizo <i>clin.</i> Luego otra cuchara.</p><p>Estaban comiendo helado. Sin {Kid}.</p>`}],
  [{img:"g4",lay:"su"},{html:`<p>"Pero me lo voy a perder", dijo {Kid}.</p><p>"No se puede estar en los dos lados", dijo la cabra. "Ya lo intenté. Es malísimo para el cuello."</p><p><i>Clin,</i> hizo una cuchara.</p><p>{Kid} apagó la linterna y cerró los dos ojos. A propósito.</p>`}],
  [{img:"g5",lay:"sj",wide:"l",html:`<p>"Límpiate los pies, {Kid}", dijo la cabra.</p><p>El sueño estaba muy ordenado. Nadie lo había usado todavía.</p><p>El camión de helados estaba estacionado. El pez esperaba en su cubeta. Un camino subía una loma y ahí se acababa.</p>`,at:"t",ink:"light"},{img:"g5",lay:"sj",wide:"r"}],
  [{img:"g6",lay:"sj"},{cls:"goat-qa",html:`<p class="q">¿Por qué estaba en la escuela en piyama?</p><p>"Venías directo de la cama. Los demás sí se vistieron."</p><p class="q">¿{Teacher} sabe manejar un camión de helados?</p><p>"Pregunté quién tenía licencia."</p><p class="q">¿Por qué {Friend} tenía un pez?</p><p>"Es el pez de {Friend}."</p><p class="q">¿Por qué corro y corro y nunca llego?</p><p>"Ya no hay camino. Lo avisamos al principio."</p>`}],
  [{img:"g7",lay:"sj",ph:[{k:"tree",x:40,y:7,w:20,h:20}]},{html:`<p>"¿Y la escalera?", dijo {Kid}.</p><p>"Ya voy a llegar a la escalera", dijo la cabra.</p><p>Pasaron junto a un árbol lleno de cosas. Botones. Un libro de la biblioteca. {if:tree|Una foto. }Un guante {fav}.</p><p>"¡Oye! ¡Eso se me perdió!"</p><p>"No está perdido", dijo la cabra. "Viene aquí todas las noches. Le gusta estar donde estás tú."</p><p>{Kid} lo saludó con la mano.</p>`}],
  [{img:"g8",lay:"sj",wide:"l"},{img:"g8",lay:"sj",wide:"r",html:`<p>"Shh", dijo la cabra. "Es aquí."</p><p>{Kid} se sentó en el pasto.</p><p>Y el principio<br>era una puerta.</p>`,at:"tl",ink:"light"}],
  [{img:"g9",lay:"su"},{html:`<p>Se abrió apenas, como se abre una puerta cuando alguien no te quiere despertar.</p><p>Y ahí estaba {Tuck}.</p><p>{Tuck} acomodó la cobija. {Tuck} encontró la linterna y la puso donde {Kid} la pudiera alcanzar.</p><p>Luego {Tuck} dijo, muy bajito, a {Kid}, que ya dormía:</p><p class="snd">{Say}.</p>`}],
  [{img:"g10",lay:"sj"},{html:`<p>"¿Cuándo fue eso?", susurró {Kid}.</p><p>"Ahorita", dijo la cabra. "Y anoche."</p><p>"¿<i>Todas</i> las noches?"</p><p>"La noche que te enojaste con {Tuck}. La noche que {Tuck} se enojó contigo. La noche que tuviste fiebre, como una vez cada hora. {w:night}"</p><p>"Me lo perdí", dijo {Kid}.</p><p>"Llegaste tarde", dijo la cabra, pero lo dijo con cariño.</p>`}],
  [{img:"dark",wide:"l",html:`<p>Luego la puerta se cerró, y todo quedó oscuro, hasta las orillas.</p>`,at:"t",ink:"light"},{img:"dark",wide:"r",html:`<p>"Con permiso, {Kid}", dijo la cabra. "Esta parte me toca a mí."</p><p>Y levantó la escalera.</p>`,at:"b",ink:"light"}],
  [{img:"g11",lay:"sj",wide:"l"},{img:"g11",lay:"sj",wide:"r"}],
  [{img:"g12",lay:"sju",tags:[{t:"{Kid}",x:49.8,y:79.5,w:21,h:10,ink:"#2f4a6b",f:"hand"}]},{html:`<p>En la mañana, {Tuck} preguntó si había habido sueños.</p><p>"Había una cabra en una escalera", dijo {Kid}.</p><p>"¿Sin ningún motivo?", dijo {Tuck}.</p><p>"No", dijo {Kid}. "Estaba oscuro."</p>`}],
  [{html:`<p>Esa noche, a las ocho y diez, {Kid} ya estaba en la cama.</p><p>Abajo, una cuchara hizo <i>clin.</i></p><p>{Kid} la oyó, y cerró los dos ojos.</p><p>Y a las ocho y media, muy despacito, se abrió la puerta. Apenas.</p><p>La cabra lo anotó.</p><p class="snd">Viernes. A tiempo: {Kid}.</p>`},{img:"g13",lay:"sju"}]]}};
g["everybodys-nose"]={name:"Les quitó la nariz a todos",forLine:"Para la hora de dormir, de 0 a 2 años",
 tagline:"Alguien le quita la nariz al bebé, de juego. El bebé se las quita a todos, y ya nadie tiene con qué roncar.",
 f:{Kid:["Nombre del bebé"],Skin:["Su piel"],A:["Quién juega a quitarle la nariz","Papá"],C:["Quién viene de visita","Abuela"],Fourth:["Quién más vive en tu casa"],D:["Cómo se llama"],Grab:["Qué dice cuando algo es suyo","Mío"]},
 pair:[["Una copia para {Copy}","El mismo cuento, para las noches en su casa."],["Un libro para un hermano o una hermana","El mismo cuento, con su nombre."]],
 sample:{title:"{Kid} les quitó la nariz a todos",caption:"Libro de muestra. {Kid} y la familia son inventados. Cambia los nombres y alguien más pierde la nariz.",night:true,day:true,big:true,bleed:true,spreads:[
  [{img:"cover",lay:"s"},{html:`<h4>{Kid} les quitó la nariz a todos</h4><p class="small">Para quien lee: cada vez que el libro dice Bop, toca una nariz. Una de verdad.</p>`}],
  [{img:"n1",lay:"s"},{html:`<p>"¡Te quité la nariz!", dijo {A}.</p><p>Ay, {Kid}.</p>`}],
  [{img:"n2",lay:"s"},{html:`<p>Entonces {Kid} le quitó la nariz a {A}.</p><p class="snd">¡Bop!</p>`}],
  [{img:"n3",lay:"s"},{html:`<p>{Kid} le quitó la nariz a {C}.</p><p class="snd">¡Bop!</p>`}],
  [{img:"n4{PetImg}",lay:"s"},{html:`<p>{Kid} le quitó la nariz a {D}.</p><p class="snd">¡Bop!</p><p>{PetNose}</p>`}],
  [{img:"n5",lay:"s",wide:"l"},{img:"n5",lay:"s",wide:"r",html:`<p>¡Todas las narices!</p><p>"{Grab}", dijo {Kid}.</p>`,at:"tr",ink:"dark"}],
  [{img:"n6",lay:"s",wide:"l",html:`<p>Pero ya era de noche.</p>`,at:"tl",ink:"light"},{img:"n6",lay:"s",wide:"r",html:`<p>¿Y quién puede roncar sin nariz?</p>`,at:"tl",ink:"light"}],
  [{html:`<p>{A}, no.</p><p>{C}, no.</p><p>{D}, tampoco.</p>`},{img:"n7",lay:"s"}],
  [{img:"n8{TedKey}",lay:"s"},{html:`<p>Ten, {A}. <i>Bop.</i></p><p>Ten, {C}. <i>Bop.</i></p><p>Ten, {D}. <i>Bop.</i></p>`}],
  [{img:"n9",lay:"s"},{html:`<p>"Ten, {Kid}", dijo {A}.</p><p class="snd bd-soft">Bop.</p>`}],
  [{img:"n10",lay:"s"},{html:`<p><i>Ronc,</i> hizo {A}.<br><i>Ronc,</i> hizo {C}.<br><i>Ronc,</i> hizo {D}.</p><p>Buenas noches, nariz de {Kid}.</p>`}]]}};
g["wave"]={name:"¡Di adiós!",forLine:"Para la hora de dormir, de 0 a 2 años",
 tagline:"Todos le piden al bebé que diga adiós con la mano, y siempre lo hace, cuando ya se fueron. Hasta que alguien espera en la puerta.",
 f:{Kid:["Nombre del bebé"],Skin:["Su piel"],C:["Quién se va a su casa después de la visita","Abuela"],A:["Quién le acuesta","Mamá"],Night:["Cómo dicen buenas noches en tu casa","A mimir"]},
 pair:[["Una copia para {Copy}","El mismo cuento, para las noches en su casa."],["Un libro para un hermano o una hermana","El mismo cuento, con su nombre."]],
 sample:{title:"¡Di adiós, {Kid}!",caption:"Libro de muestra. {Kid} y la familia son inventados. Cambia los nombres y alguien más se va a su casa.",night:true,day:true,big:true,bleed:true,spreads:[
  [{img:"cover",lay:"s"},{html:`<h4>¡Di adiós, {Kid}!</h4><p class="small">Para quien lee: pide el adiós con la mano. Luego da vuelta a la página y espera.</p>`}],
  [{img:"w1",lay:"s"},{html:`<p>{C} ya se iba a su casa.</p><p>"¡Adiós, {Kid}! ¡Di adiós!"</p><p>{Kid} miró el sombrero de {C}.</p>`}],
  [{img:"w1b",lay:"s"},{html:`<p><i>Clic,</i> hizo la puerta.</p><p>Y {Kid} dijo adiós.</p>`}],
  [{img:"w2",lay:"s"},{html:`<p>El agua del baño ya se iba a su casa.</p><p>"¡Adiós, agua! ¡Di adiós, {Kid}!"</p><p>{Kid} miró una burbuja.</p>`}],
  [{img:"w2b",lay:"s"},{html:`<p><i>Glu,</i> hizo el agua.</p><p>Y {Kid} dijo adiós.</p>`}],
  [{img:"w3",lay:"s"},{html:`<p>El sol ya se iba a su casa.</p><p>"¡Adiós, sol! ¡Di adiós, {Kid}!"</p><p>{Kid} miró una cuchara.</p>`}],
  [{img:"w3b",lay:"s"},{html:`<p><i>Pop,</i> hizo el farol de la calle.</p><p>Y {Kid} dijo adiós.</p>`}],
  [{img:"w4",lay:"s"},{html:`<p>Ya era de noche.</p><p>"{Night}, {Kid}", dijo {A}. "¿Dices adiós?"</p><p>{Kid} miró a {A}.</p>`}],
  [{cls:"bd-dark",html:`<p><i>Clic,</i> hizo la luz.</p>`},{cls:"bd-dark",html:`<p>{A} fue hasta la puerta.</p><p>Y {A} se detuvo.</p>`}],
  [{img:"w6",lay:"s",wide:"l"},{img:"w6",lay:"s",wide:"r"}],
  [{img:"w7",lay:"s"},{html:`<p>Y {A} también le dijo adiós.</p>`}],
  [{img:"w8",lay:"s"},{html:`<p>{Night}, {Kid}.</p>`}]]}};
g["good-dad"]={name:"¡Muy bien, Papá!",forLine:"Para la hora de dormir, de 0 a 2 años",
 tagline:"A tu bebé no se le cae la cuchara. Le está enseñando a alguien a traerla, y va muy bien.",
 f:{Kid:["Nombre del bebé"],Skin:["Su piel"],A:["Quién recoge todo","Papá"]},
 pair:[["Una copia para {Copy}","El mismo cuento, para las noches en su casa."],["Un libro para un hermano o una hermana","El mismo cuento, con su nombre."]],
 sample:{title:"¡Muy bien, {A}!",caption:"Libro de muestra. {Kid} y {A} son inventados. Cambia los nombres y alguien más va por la cuchara.",night:true,day:true,big:true,bleed:true,spreads:[
  [{img:"cover",lay:"s"},{html:`<h4>¡Muy bien, {A}!</h4><p class="small">Manual de entrenamiento, por {Kid}.</p>`}],
  [{img:"g1",lay:"s"},{html:`<p>{Kid} tiene una cuchara.</p><p class="snd">Plin.</p><p>¡Ve por ella, {A}!</p>`}],
  [{img:"g1b",lay:"s"},{cls:"bd-one",html:`<p>¡Muy bien, {A}!</p>`}],
  [{img:"g2",lay:"s"},{html:`<p>{Kid} tiene un pato.</p><p class="snd">¡Splash!</p><p>¡Ve por él, {A}!</p>`}],
  [{img:"g2b",lay:"s"},{cls:"bd-one",html:`<p>¡Muy bien, {A}!</p>`}],
  [{img:"g3",lay:"s",wide:"l"},{img:"g3",lay:"s",wide:"r",html:`<p>{Kid} tiene un zapato.</p><p><i>Pum, pum, pum, pum.</i></p><p>¡Ve por él, {A}!</p>`,at:"tr",ink:"dark"}],
  [{img:"g3b",lay:"s"},{cls:"bd-one",html:`<p>Muuuuy bien, {A}.</p>`}],
  [{img:"g4"},{html:`<p>¡Cuchara! ¡Pato! ¡Zapato!<br>¡Cuchara! ¡Zapato! ¡Pato!</p><p>¡Ve, ve, ve, {A}!</p>`}],
  [{img:"g5",lay:"s"},{html:`<p>Ahora {Kid} tiene una cuna.</p><p>Y nada que tirar.</p>`}],
  [{img:"g6",lay:"s"},{html:`<p>Y {A} está en la alfombra.</p><p>Como un tapete.</p><p>Abajo, {A}.<br>Ahí.</p>`}],
  [{img:"g7",lay:"s"},{html:`<p>{Kid} se mira una mano.<br>Nada.</p><p>{Kid} se mira la otra mano.<br>Nada.</p>`}],
  [{img:"g8",lay:"s"},{html:`<p class="snd bd-soft">Muá.</p><p>{Kid} lo tiró de todos modos.</p>`}],
  [{img:"g9",lay:"s",wide:"l"},{img:"g9",lay:"s",wide:"r"}],
  [{img:"g10",lay:"s"},{html:`<p>{A} lo atrapó.</p><p>Muy bien, {A}.</p><p>Buenas noches, {Kid}.</p>`}]]}};
g["disappear"]={name:"Puede desaparecer lo que sea",forLine:"Para la hora de dormir, de 2 a 4 años",
 tagline:"Dos manos en dos ojos, y ya no hay cepillo de dientes. Ni mamá, ni casa. Luego se apaga la luz, y eso no es un truco.",
 f:{Kid:["Nombre del niño o la niña"],Old:["Cuántos años tiene"],Skin:["Su piel"],A:["Quién apaga la luz","Mamá"],B:["Quién más vive ahí","Papá"],D:["Cómo se llama su perro, de verdad o de peluche"]},
 pair:[["Una copia para {Copy}","El mismo cuento, para las noches en su casa."],["Un libro para un hermano o una hermana","El mismo cuento, con su nombre."]],
 sample:{title:"{Kid} puede desaparecer lo que sea",caption:"Libro de muestra. {Kid} y la familia son inventados. Cambia los nombres y desaparece alguien más.",night:true,day:true,big:true,bleed:true,spreads:[
  [{img:"cover",lay:"s"},{html:`<h4>{Kid} puede desaparecer lo que sea</h4><p class="small">Solo por esta noche, y todas las noches.</p>`}],
  [{img:"d1",lay:"s",tags:[{t:"{Kid}",x:70,y:45,w:22,h:12,ink:"#b8321f",f:"caps"}]},{html:`<p>Buenas noches. Yo solo ayudo. Yo sostengo la toalla.</p><p>A quien vinieron a ver es a {Kid}.</p>`}],
  [{img:"d2",lay:"s"},{html:`<p>{Kid} puede desaparecer lo que sea. Sin varita. Sin sombrero. Con dos manos.</p><p>Primero, un cepillo de dientes.</p><p>Una mano, un ojo.<br>Dos manos, dos ojos.</p>`}],
  [{img:"d2b",lay:"s"},{cls:"bd-dark",html:`<p class="snd bd-soft">Nada.</p><p>"Abre grande, {Kid}", dijo nada de nada.</p>`}],
  [{img:"d4",lay:"s"},{html:`<p>Y... <b>¡de vuelta!</b></p><p>Lo he visto todas las noches, y todavía no sé cómo lo hace {Kid}.</p>`}],
  [{img:"d5",lay:"s"},{html:`<p>Ahora algo más grande.</p><p>{A}.</p><p>Una mano, un ojo.<br>Dos manos, dos ojos.</p>`}],
  [{cls:"bd-dark bd-one",html:`<p class="snd bd-soft">Nada.</p>`},{cls:"bd-dark",html:`<p>"{Kid}, te estoy viendo", dijo nadie.</p>`}],
  [{img:"d7",lay:"s"},{html:`<p>Y... <b>¡de vuelta!</b></p><p>Con la pijama. Y la cabeza de {Kid} ya estaba adentro.</p><p>Eso no lo ensayamos.</p>`}],
  [{img:"d8",lay:"s",wide:"l",html:`<p>Y ahora el truco grande. Siempre me da nervios.</p>`,at:"t",ink:"light"},{img:"d8",lay:"s",wide:"r",html:`<p>La escalera. La tina. {B}. La casa entera, por favor, {Kid}.</p>`,at:"t",ink:"light"}],
  [{cls:"bd-dark",html:`<p>Una mano, un ojo.<br>Dos manos, dos ojos.</p><p class="snd bd-soft">Nada.</p>`},{cls:"bd-dark",html:`<p>"¿Alguien ha visto a {Kid}?", dijo nadie.</p><p>"{Kid} estaba aquí", dijo nadie más.</p>`}],
  [{img:"d10",lay:"s",wide:"l",html:`<p>Y... <b>¡de vuelta!</b> ¡Todo! Hasta el cepillo.</p>`,at:"t",ink:"light"},{img:"d10",lay:"s",wide:"r",html:`<p>Una reverencia, {Kid}.</p>`,at:"t",ink:"light"}],
  [{img:"d11",lay:"s",tags:[{t:"{Kid}",x:50,y:22,w:30,h:10,ink:"#b8321f",f:"print"}]},{html:`<p>Y se acabó la función.</p><p>{A} apagó la luz.</p>`}],
  [{img:"d12",lay:"s"},{cls:"bd-dark",html:`<p class="snd bd-soft">Nada.</p><p>Eso no fue {Kid}.</p><p>Yo le estaba viendo las manos a {Kid} todo el tiempo.</p>`}],
  [{img:"d13",lay:"s"},{cls:"bd-dark",html:`<p>Una mano, un ojo.<br>Dos manos, dos ojos.</p><p>No volvió nada.</p><p>Para esto no tengo página.</p>`}],
  [{cls:"bd-dark",html:``},{cls:"bd-dark",html:`<p>"¿{A}?", dijo {Kid}.</p>`}],
  [{img:"d15",lay:"s",wide:"l",html:`<p>"Aquí, {Kid}", dijo {A}.</p><p>"¿{B}?"</p><p>"Aquí, {Kid}", dijo {B}.</p>`,at:"t",ink:"light"},{img:"d15",lay:"s",wide:"r",html:`<p>"¿{D}?"</p><p><i>Pum, pum.</i></p><p>Ese ruido fui yo.</p>`,at:"t",ink:"light"}],
  [{img:"d16",lay:"s"},{html:`<p>Y entonces {Kid} hizo el truco más difícil que hay.</p><p>Nadie lo ha hecho estando despierto.</p><p>Sin manos.</p><p>Un ojo.<br>Dos ojos.</p>`}],
  [{cls:"bd-dark bd-one",html:`<p class="snd bd-soft">Nada.</p>`},{cls:"bd-dark",html:`<p>Yo me quedé aquí mismo.</p><p>Para eso estamos.</p>`}],
  [{img:"d18",lay:"s",wide:"l"},{img:"d18",lay:"s",wide:"r",html:`<p>Y...</p><p class="snd">¡DE VUELTA!</p>`,at:"t",ink:"dark"}],
  [{cls:"bd-one",html:`<p>Buenos días, {Kid}.</p>`},{cls:"ph-page",html:`{ph:morning}<p>{w:morning}</p>`}]]}};
g["carry"]={name:"Que alguien le cargue",forLine:"Para la hora de dormir, de 2 a 4 años",
 tagline:"Con demasiado sueño para caminar a la cama. Así que alguien le carga, y va cargando un conejo, que carga un pato, que carga un vaso lleno de agua, por diez escalones.",
 f:{Kid:["Nombre del niño o la niña"],Old:["Cuántos años tiene"],Skin:["Su piel"],A:["Quién le sube a la cama","Mamá"],Toy:["Cómo se llama su conejo de peluche","Conejo"],Fourth:["Quién más vive en tu casa"],D:["Cómo se llama"]},
 pair:[["Una copia para {Copy}","El mismo cuento, para las noches en su casa."],["Un libro para un hermano o una hermana","El mismo cuento, con su nombre."]],
 sample:{title:"Que alguien cargue a {Kid}",caption:"Libro de muestra. {Kid} y la familia son inventados. Cambia los nombres y alguien más hace la fuerza.",night:true,day:true,big:true,bleed:true,spreads:[
  [{img:"cover",lay:"s"},{html:`<h4>Que alguien cargue a {Kid}</h4><p class="small">Para quien lee: cuenta los escalones en voz alta. Es parte del trabajo.</p>`}],
  [{img:"c1",lay:"s"},{html:`<p>A ver, equipo. Atención.</p><p>Un paquete, {Kid}, para la cama. Con demasiado sueño para caminar.</p><p>Dobla bien las rodillas, {A}.</p><p class="snd">¡Arriba!</p>`}],
  [{img:"c2",lay:"s"},{html:`<p>Un escalón. Dos escalones.</p><p>"Espera", dijo {Kid}. "{Toy} tiene demasiado sueño para caminar."</p><p>Para abajo, equipo.</p>`}],
  [{img:"c3",lay:"s"},{html:`<p>{A} cargó a {Kid}, y {Kid} cargó a {Toy}.</p><p><i>¡Arriba!</i> Un escalón. Dos escalones. Tres escalones.</p><p>"Espera", dijo {Kid}. "El pato de {Toy}."</p>`}],
  [{img:"c4",lay:"s"},{html:`<p>{A} cargó a {Kid}, y {Kid} cargó a {Toy}, y {Toy} cargó al pato.</p><p><i>Arriba.</i> Un escalón. Dos escalones.</p><p>"Espera", dijo {Kid}. "El pato tiene sed."</p>`}],
  [{img:"c5",lay:"s"},{html:`<p>{A} cargó a {Kid}, y {Kid} cargó a {Toy}, y {Toy} cargó al pato, y el pato cargó un vaso de agua. Lleno.</p><p>Que nadie respire.</p><p>Un. Escalón. <i>Plic.</i></p>`}],
  [{img:"c6{PetImg}",lay:"s"},{html:`<p>"Espera", dijo {Kid}.</p><p>"Qué", dijo {A}.</p><p>{D} estaba al pie de la escalera. {D} también tenía demasiado sueño para caminar.</p>`}],
  [{img:"c7",lay:"s",wide:"l",html:`<p><i>Arriba.</i></p><p>Uno.</p><p>Dos.</p><p>Tres.</p>`,at:"tl",ink:"dark"},{img:"c7",lay:"s",wide:"r",html:`<p>...</p><p>Cuatro.</p>`,at:"tl",ink:"dark"}],
  [{img:"c8",lay:"s",wide:"l",html:`<p>Alto. Paren todo.</p><p>{A} se sentó en el escalón cuatro.</p>`,at:"t",ink:"dark"},{img:"c8",lay:"s",wide:"r"}],
  [{html:`<p>"{Kid}", dijo {A}, "tengo demasiado sueño para caminar."</p>`},{img:"c9",lay:"s"}],
  [{img:"c10",lay:"s"},{html:`<p>{Kid} se bajó.</p><p>{Kid} se tomó el agua. Ya pesaba menos.</p><p>"A ver, equipo", dijo {Kid}. "Un paquete, {A}, para la cama. Doblen bien las rodillas."</p>`}],
  [{img:"c11{PetImg}",lay:"s",wide:"l"},{img:"c11{PetImg}",lay:"s",wide:"r"}],
  [{html:`<p>{Kid} jaló a {A}, y {A} cargó al pato, y el pato se puso el vaso de sombrero, y {Toy} se subió a la espalda de {A}, con cinta.</p><p>{PetWalk}</p>`},{html:`<p class="snd">¡Arriba!</p><p>¡Cinco escalones!</p><p>¡Seis escalones!</p>`}],
  [{img:"c12",lay:"s",tags:[{t:"{Kid}",x:62,y:25,w:20,h:8,ink:"#3a2a1c",f:"hand"}]},{html:`<p>Siete.</p><p>Ocho.</p><p>Nueve.</p><p class="snd">¡DIEZ!</p>`}],
  [{html:`<p>Entregado al final de la escalera:</p><p>{Toy}. Un pato. Un vaso, vacío. {D}. {A}, con la espalda un poco torcida.</p><p>{w:item}</p><p>Firme aquí, por favor.</p>`},{img:"c13",lay:"s",tags:[{t:"{Kid}",x:50,y:60,w:46,h:18,r:-3,ink:"#2b2b2b",f:"hand"}]}],
  [{img:"c14",lay:"s"},{html:`<p>Luego {A} acostó a {Kid}, con este lado hacia arriba.</p><p>"Buenas noches, {Kid}."</p><p><i>Arriba,</i> dijo {Kid}, muy bajito. Todavía tenía los dos brazos en el aire.</p>`}],
  [{img:"c15",lay:"s"},{html:`<p>Una carga más.</p><p>Esta va gratis.</p>`}],
  [{img:"c16",lay:"s",wide:"l",html:`<p>Listo, equipo. Hasta mañana.</p><p>{A} solo llegó hasta el escalón cuatro.</p>`,at:"tl",ink:"dark"},{img:"c16",lay:"s",wide:"r",html:`<p>Frágil. Manejar con cuidado.</p><p>Buenas noches, {Kid}.</p>`,at:"t",ink:"dark"}]]}};
g["eight-oh-one"]={name:"Qué pasa a las 8:01",forLine:"Para la hora de dormir, de 6 a 8 años",
 tagline:"A las ocho hay que acostarse. A las 8:01, abajo empiezan las risas. Tu hijo o hija abre una investigación, y la respuesta está en un teléfono.",
 f:{Kid:["Nombre del niño o la niña"],Old:["Cuántos años tiene"],Skin:["Su piel"],Bed:["Hora de acostarse"],A:["Quién se ríe más fuerte abajo","Papá"],B:["Quién más está en el sillón","Mamá"]},
 pair:[["Una copia para {Copy}","El mismo cuento, para las noches en su casa."],["Un libro para un hermano o una hermana","El mismo cuento, con su nombre."]],
 sample:{title:"Qué pasa a las {BedOne}",caption:"Libro de muestra. {Kid} y la familia son inventados. Cambia los nombres y la hora, y el caso es tuyo.",night:true,day:true,bleed:true,spreads:[
  [{img:"cover",lay:"s"},{html:`<h4>Qué pasa a las {BedOne}</h4><p class="small">Una investigación de {Kid}.</p>`}],
  [{img:"e1",lay:"s",tags:[{t:"{Kid}",x:50,y:62,w:36,h:12,ink:"#24408e",f:"hand"}]},{html:`<p>EXPEDIENTE. PRIVADO.</p><p>Me llamo {Kid}. Tengo {old}. Me acuesto a las {bedSay}.</p><p>A las {BedOne} empieza algo.</p>`}],
  [{img:"e2",lay:"s"},{html:`<p>Lo que sé:</p><p>Dicen que ellos también se van a acostar pronto. Yo les he visto la cara en el desayuno.</p><p>Dicen: "Son cosas aburridas de grandes, {Kid}". ¿Quién habla bajito de cosas aburridas?</p><p>Y el sábado encontré una papita debajo del sillón. Entera. En esta casa <i>no hay</i> papitas.</p>`}],
  [{img:"e3",lay:"s"},{html:`<p>PRIMERA NOCHE. Escuché por el piso.</p><p><i>Pop. Crac. ¡Ja!</i></p><p>{A} se rio cuatro veces. Yo cené con {A}. Conté cero.</p><p>Mi conclusión: una fiesta.</p>`}],
  [{img:"e4",lay:"s",wide:"l"},{img:"e4",lay:"s",wide:"r"}],
  [{img:"e5",lay:"s"},{html:`<p>SEGUNDA NOCHE. Primer escalón de arriba.</p><p>Oí una cuchara. Luego oí otra cuchara.</p><p>"¿Queda más?", dijo {B}.</p><p>"No le digas a {Kid}", dijo {A}.</p><p>Era el helado bueno. El martes me dijeron que se había acabado. Me lo dijeron mirándome a los ojos.</p>`}],
  [{img:"e6",lay:"s"},{html:`<p>TERCERA NOCHE. Escalón cinco. (Hay que saltarse el seis. Habla.)</p><p>Había una luz rara en la pared.</p><p>"Ay, mira esta", dijo {B}. "Esa <i>cara.</i>"</p><p>"Shh", dijo {A}. "Vas a despertar a {Kid}."</p><p>¿Qué cara? ¿La cara de <i>quién?</i></p>`}],
  [{img:"e7",lay:"s"},{html:`<p>En el escalón cinco se me ocurrió algo horrible.</p><p>¿Y si tienen a alguien más?</p><p>Alguien que llega a las {BedOne}. Alguien con más gracia, a quien sí le dan papitas.</p><p>¿Y si también le dicen {Kid}?</p>`}],
  [{html:``},{html:`<p>Esa noche ya no escribí nada más.</p>`}],
  [{img:"e9",lay:"s"},{html:`<p>CUARTA NOCHE. Bajé hasta el final.</p><p>En calcetines. Me salté el escalón seis. Llegué atrás del sillón grande.</p><p>Asomé un ojo.</p>`}],
  [{img:"e10",wide:"l"},{img:"e10",wide:"r"}],
  [{img:"e11"},{html:`<p>Era yo.</p><p>Yo con espagueti en la cabeza. Yo durmiendo en el coche. Yo sin dientes, y yo con demasiados.</p><p>"Mira a {Kid} en esta", dijo {B}.</p><p>"Regrésale", dijo {A}. "Regrésale, regrésale. <i>Esa.</i>"</p>`}],
  [{img:"e13",lay:"s"},{html:`<p>Desde las cinco habían estado con "A bañarse, {Kid}. Los dientes, {Kid}. A la cama, {Kid}. <i>{KID}.</i>"</p><p>Y en cuanto me fui, se sentaron a verme.</p><p>Yo traía una linterna. Traía un discurso. Empezaba con "¡AJÁ!". Lo había ensayado en la tina.</p>`}],
  [{img:"e14",lay:"s"},{html:`<p>Volví a subir.</p><p>Sin hacer ruido.</p><p>Hasta me salté el escalón seis.</p>`}],
  [{img:"e15",lay:"s"},{html:`<p>CASO CERRADO.</p><p>Lo que hacen a las {BedOne}: nada. Es aburridísimo. Ni se molesten en ir a ver.</p><p>Firma: {Kid}.</p>`}],
  [{img:"e16",lay:"s"},{html:`<p>QUINTA NOCHE. Solo fui a ver si el caso seguía cerrado.</p><p>Había algo en el escalón cinco.</p><p>Un plato. Una cuchara. El helado bueno.</p><p>Y una nota, con la letra de {A}. Tenía una sola palabra.</p>`}],
  [{cls:"ph-page",html:`{ph:asleep}`},{img:"e17",lay:"s",tags:[{t:"{Kid}",x:50,y:55,w:46,h:18,ink:"#24408e",f:"hand"}]}]]}};
g["keys-asleep"]={name:"Las llaves están dormidas",forLine:"Para la hora de dormir, de 1 a 4 años",
 tagline:"Las llaves están en un zapato. El control está entre el pan. En tu casa nadie anda perdiendo cosas. Tuvieron un día muy largo, nadie las había acostado, y alguien tenía que hacerlo.",
 f:{Kid:["Nombre del niño o la niña"],Old:["Cuántos años tiene"],Paj:["Su color favorito, para la pijama",null,{Purple:"Morado"}],Skin:["Su piel"],Night:["Cómo dice buenas noches","A mimir"],A:["Quién siempre anda buscando las llaves","Papá"],B:["Quién más vive ahí","Mamá"],Thing:["Algo que de verdad encontraron en un lugar raro","un plátano en el buzón"]},
 pair:[["Una copia para {Copy}","Para la próxima vez que no aparezcan las llaves."],["Un libro para un hermano o una hermana","Las mismas llaves cansadas, con su nombre."]],
 sample:{title:"{Kid} acostó a las llaves",caption:"Libro de muestra. {Kid} y la familia son inventados. Cambia los nombres y alguien más pierde las llaves.",night:true,big:true,day:true,bleed:true,spreads:[
  [{img:"cover",lay:"sj"},{html:`<h4>{Kid} acostó a las llaves</h4><p class="small">Este se lee bajito, por favor. Ya verás por qué.</p>`}],
  [{img:"k1",lay:"sj"},{html:`<p>{A} no encontraba las llaves.</p><p>En el gancho, no. En el abrigo, no. En el <i>otro</i> abrigo, tampoco.</p><p>"¿{Kid}? ¿Has visto las llaves?"</p>`}],
  [{img:"k2",lay:"sj"},{html:`<p>Las llaves estaban en un zapato, debajo de un calcetín.</p><p>"Shh", dijo {Kid}.</p>`}],
  [{img:"k3",lay:"sj"},{html:`<p>"¡Aquí están!", dijo {A}.</p><p class="snd">¡Tilín tilín TILÍN!</p><p>{Kid} <i>apenas</i> las había dormido.</p>`}],
  [{img:"k4",lay:"sj"},{html:`<p>{B} no encontraba el control de la tele.</p><p>Debajo del cojín, no. Debajo del <i>otro</i> cojín, tampoco.</p><p>Ya no había más cojines.</p><p>{Kid} no dijo ni una palabra.</p>`}],
  [{img:"k5",lay:"sj"},{html:`<p>El control estaba en la caja del pan, entre dos rebanadas.</p><p>"Shh", dijo {Kid}.</p><p>"¡Lo encontré!", dijo {B}.</p><p class="snd">¡Bla bla bla BLA!</p>`}],
  [{img:"k6",lay:"sj"},{html:`<p>Nadie encontraba la cuchara grande.</p><p>{A} movió la sopa con una regla.</p><p>La sopa medía doce centímetros.</p>`}],
  [{img:"k7",lay:"sj"},{html:`<p>La cuchara estaba en un guante. Le quedaba bien.</p><p>"<i>¡Shh!</i>", dijo {Kid}.</p><p class="snd">¡CLANG!</p><p>hizo la cuchara.</p>`}],
  [{img:"k8",lay:"sj",ph:[{k:"proof",x:61,y:5,w:26,h:32.5,r:4}],tags:[{t:"{Kid}",x:65.6,y:54.6,w:13,h:8,ink:"#a8402f",f:"hand"}]},{html:`<p>"{Kid}", dijo {A}. "¿Por qué hay una papa en mi gorro?"</p><p>La semana pasada fue {thing}.{if:proof| Había una foto.}</p><p>{Kid} se llevó la papa.</p>`}],
  [{cls:"ka-noise",html:`<p class="snd">¡Tilín tilín!</p><p class="snd">¡Bla bla BLA!</p><p class="snd">¡CLANG!</p>`},{html:`<p>Ya todos estaban despiertos. Y era tardísimo.</p><p>Las llaves habían ido hasta el trabajo, y luego otra vez hasta la casa.</p><p>El control llevaba hablando desde las seis.</p><p>Y {Kid} tenía {old}, y solo dos manos.</p>`}],
  [{img:"k9",lay:"sj",wide:"l"},{img:"k9",lay:"sj",wide:"r"}],
  [{img:"k10",lay:"sj"},{html:`<p>Así que {Kid} lo hizo todo otra vez.</p><p>Las llaves, al zapato. <i>Pat, pat.</i></p><p>El control, al pan. <i>Pat, pat.</i></p><p>La cuchara, al guante. <i>Pat, pat.</i></p><p>La papa. <i>Pat, pat, pat.</i></p>`}],
  [{img:"k11",lay:"sj",wide:"l"},{img:"k11",lay:"sj",wide:"r",html:`<p class="ka-oh">"Ah",</p><p>dijo {A}.</p>`,at:"tl",ink:"dark"}],
  [{img:"k12",lay:"sj"},{html:`<p>Y {A} se sentó ahí mismo, en el piso de la cocina.</p><p>{A} también había ido hasta el trabajo, y luego otra vez hasta la casa.</p><p>{w:day}</p>`}],
  [{img:"k13",lay:"sj"},{html:`<p>Algo suavecito cayó sobre las rodillas de {A}.</p><p>Era un trapo de cocina. {Kid} lo estiró bien.</p><p><i>Pat, pat.</i></p><p>"{Night}, {A}", dijo {Kid}.</p>`}],
  [{img:"k14",lay:"sj",tags:[{t:"{Kid}",x:38,y:23,w:44,h:10,r:-3,ink:"#7a4a24",f:"print"}]},{html:`<p>Luego {B} acostó a {Kid}. La cobija, bien estirada. {w:tuck}</p><p><i>Pat, pat.</i></p><p>"Shh", dijo {B}.</p>`}],
  [{img:"k15",ph:[{k:"fridge",x:150.5,y:13,w:14,h:17.5,r:-3}],wide:"l",html:`<p class="ka-z">Las llaves ya dormían. El control ya dormía. La cuchara, la papa y {A} ya dormían.</p>`,at:"tl",ink:"dark"},{img:"k15",ph:[{k:"fridge",x:150.5,y:13,w:14,h:17.5,r:-3}],wide:"r",html:`<p class="ka-z">Todos menos<br>el teléfono.</p>`,at:"tl",ink:"dark"}],
  [{img:"k16",at:"b",ink:"dark",html:`<p class="ka-z">Estaba en el refrigerador, debajo de la lechuga, y nadie lo encontraba.</p>`},{cls:"ka-last",html:`{ph:asleep}<p class="snd">{w:shh}</p>`}]]}};
g["one-question"]={name:"Una pregunta",forLine:"Para la hora de dormir, de 5 a 8 años",
 tagline:"Todos los niños tienen una pregunta más a la hora de dormir. En este libro la pregunta es tan buena que la persona grande no puede dormir, y regresa a pedir agua. La última página es una pregunta que de verdad hicieron en tu casa.",
 f:{Kid:["Nombre del niño o la niña"],Skin:["Su piel"],A:["Quién le acuesta","Papá"],B:["Quién más duerme en la casa","Mamá"],C:["Quién en la familia lo sabe todo","Abuelo"],Ask:["Una pregunta que de verdad hizo","¿Cómo sabe la luna dónde vivimos?"]},
 pair:[["Una copia para {Copy}","Para que alguien más se quede despierto."],["Un libro para un hermano o una hermana","El mismo pez, con su nombre y su propia pregunta."]],
 sample:{title:"{Kid} tiene una pregunta",caption:"Libro de muestra. {Kid} y la familia son inventados. Cambia los nombres y alguien más no puede dormir.",night:true,bleed:true,spreads:[
  [{img:"cover",lay:"s"},{html:`<h4>{Kid} tiene una pregunta</h4><p class="small">Un cuento para dormir, para quien logre dormirse.</p>`}],
  [{img:"q1",lay:"s"},{html:`<p>Era hora de dormir. Llevaba cuarenta minutos siendo hora de dormir.</p><p>{Kid} ya había tomado agua, y la otra agua, y ya tenía otros calcetines. La puerta estaba abierta, pero no tanto.</p><p>"Buenas noches", dijo {A}.</p><p>"Tengo una pregunta", dijo {Kid}.</p>`}],
  [{img:"q2",lay:"s"},{html:`<p>"¿Los peces saben que están mojados?"</p><p>{A} abrió la boca.</p><p>Luego la cerró.</p><p>"Ya duérmete, {Kid}", dijo {A}.</p><p>Y {Kid} se durmió.</p>`}],
  [{img:"q3"},{html:`<p>"Claro que saben", le dijo {A} a la puerta de {Kid}.</p><p>{A} dio cuatro pasos más.</p><p>"¿O no?", dijo {A}.</p>`}],
  [{img:"q4"},{html:`<p>{A} se quedó pensando en la oscuridad.</p><p>Para saber que estás mojado, tienes que saber qué es estar seco. Un pez nunca ha estado seco. Un pez ni siquiera ha oído hablar de eso.</p><p>Así que a lo mejor un pez cree que así se siente todo.</p><p>A {A} eso no le gustó nada.</p><p>Al fondo del pasillo, {Kid} roncaba.</p>`}],
  [{img:"q5"},{html:`<p>"¿Estás durmiendo?", dijo {A}.</p><p>"Sí", dijo {B}.</p><p>"¿Los peces saben que están mojados?"</p><p>Hubo un silencio. Luego hubo otro tipo de silencio.</p><p>"Esto te lo hizo {Kid}", dijo {B}. "Y ahora yo tampoco duermo."</p>`}],
  [{img:"q6"},{html:`<p>Llamaron a {C}, que lo sabe todo.</p><p>"Eso lo sabe todo el mundo", dijo {C}, y colgó.</p><p>Dos minutos después, sonó el teléfono.</p><p>"¿A qué le llaman <i>saber?</i>", dijo {C}.</p>`}],
  [{img:"q7"},{html:`<p>{A} metió la mano en un vaso de agua, para comprobar.</p><p>"Mojada", dijo {A}.</p><p>"Pero tú no eres un pez", dijo {B}.</p><p>"Ese es justo el problema", dijo {A}.</p><p>"{Kid} sabría qué hacer", dijo {B}.</p>`}],
  [{img:"q8",lay:"s"},{html:`<p>Alguien tocó a la puerta de {Kid}.</p><p>"¿Ya te dormiste?", dijo {A}.</p><p>"Sí", dijo {Kid}.</p><p>"Tengo una pregunta", dijo {A}.</p>`}],
  [{img:"q9",lay:"s"},{html:`<p>"¿Y si sacamos al pez?", dijo {A}. "Nada más un segundo. Lo volvemos a meter y le vemos la cara."</p><p>"No", dijo {Kid}.</p><p>"Medio segundo."</p><p>"<i>{A}</i>", dijo {Kid}.</p>`}],
  [{img:"q10",lay:"s"},{html:`<p>Luego {A} tenía sed.</p><p>Luego {A} necesitaba otros calcetines.</p><p>Luego {A} quería la puerta abierta.</p><p>"Pero no tanto, {Kid}", dijo {A}.</p>`}],
  [{img:"q11",lay:"s"},{html:`<p>"Es tardísimo", dijo {Kid}. "Mañana lo platicamos."</p><p>"Es que no puedo dormir si no sé", dijo {A}.</p><p>{Kid} lo entendía muy bien. Muchas veces había tratado de explicárselo a la gente.</p>`}],
  [{img:"q12",lay:"s"},{html:`<p>Entonces {Kid} fue a preguntarle al único que podía saber.</p><p>"Disculpa", dijo {Kid}. "¿Estás mojado?"</p><p>El pez miró a {Kid}.</p><p>El pez abrió la boca.</p><p>Luego la cerró.</p>`}],
  [{img:"q13",lay:"s"},{html:`<p>"El pez tampoco sabe", dijo {Kid}.</p><p>"¿Entonces nadie sabe?", dijo {A}.</p><p>"¡Nadie en todo el mundo!"</p><p>Se quedaron ahí, disfrutándolo.</p><p>Ya no quedan tantas de esas, y ellos tenían una en la casa.</p>`}],
  [{img:"q14",lay:"s"},{html:`<p>{Kid} llevó a {A} de regreso por el pasillo, y esperó hasta que {A} se tapó hasta la barbilla.</p><p>"Buenas noches, {A}", dijo {Kid}.</p><p>"Buenas noches", dijo {A}.</p><p>Y {Kid} apagó la luz, y quedó oscuro, y quedó en silencio, y ya casi todos dormían.</p>`}],
  [{img:"q15"},{html:`<p>"{Ask}", dijo {Kid}.</p><p class="snd">Clic.</p>`}]]}};
g["just-a-minute"]={name:"Nada más un minuto",forLine:"Para la hora de dormir, de 3 a 6 años",
 tagline:"Te acuestas con tu hijo nada más un minuto. Ya sabes lo que pasa después. En este libro le pasa a toda la familia y a un perro enorme que nadie conoce, y tu hijo es el único que sigue despierto.",
 f:{Kid:["Nombre del niño o la niña"],Skin:["Su piel"],A:["Quién se acuesta con él o ella en la noche","Papá"],B:["Quién vendría a buscar a esa persona","Mamá"],Animal:["Cómo se llama su mascota (si no tienen, les prestamos a Waffles)","Waffles"],C:["Alguien que pasa de visita","Abuela"]},
 pair:[["Una copia para {Copy}","Para que nadie diga que no estuvo ahí."],["Un libro para un hermano o una hermana","La misma cama llena, con su nombre."]],
 sample:{title:"Todos están dormidos en la cama de {Kid}",caption:"Libro de muestra. {Kid} y la familia son inventados. Cambia los nombres y se queda dormido alguien más.",night:true,bleed:true,spreads:[
  [{img:"cover",lay:"s"},{html:`<h4>Todos están dormidos en la cama de {Kid}</h4><p class="small">Un cuento para dormir. Si lo estás leyendo en la cama, suerte.</p>`}],
  [{img:"j1",lay:"s"},{html:`<p>"¿Te acuestas conmigo?", preguntó {Kid}.</p><p>{A} tenía que lavar los platos. Todavía traía puesto un guante.</p><p>"Nada más un minuto", dijo {A}.</p>`}],
  [{img:"j2",lay:"s"},{html:`<p>Un minuto después, alguien ya se había dormido.</p><p class="snd">Jjjjjrrrr.</p><p>No era {Kid}.</p>`}],
  [{img:"j3",lay:"s"},{html:`<p>"¿{A}?", susurró {Kid}.</p><p class="snd">Jjjjjrrrr.</p><p>{Kid} agarró la linterna, le levantó un párpado a {A}, con mucho cuidado, y se asomó.</p><p>No había nadie.</p>`}],
  [{img:"j4",lay:"s"},{html:`<p>{B} vino a preguntar por los platos.</p><p>"{A} se durmió", susurró {Kid}.</p><p>"Ay, no puede ser", susurró {B}.</p><p>Luego {B} miró la cama. Se veía calientita.</p><p>"Nada más un minuto", dijo {B}.</p>`}],
  [{img:"j5",lay:"s"},{html:`<p>{B} tardó doce segundos.</p><p>Ahora eran dos, y tenían las dos almohadas.</p><p>Además, {B} tenía los pies helados. {Kid} no sabía que los pies de una persona podían estar así y seguir funcionando.</p>`}],
  [{img:"j6",lay:"s"},{html:`<p>{Animal} entró a ver dónde estaban todos, se metió en medio, dio tres vueltas y se echó sobre la pierna de {Kid}.</p><p>{Animal} no dijo: "Nada más un minuto".</p><p>{Animal} nunca ha fingido que era un minuto.</p>`}],
  [{img:"j7",lay:"s"},{html:`<p>{C} solo había pasado a devolver un molde.</p><p>Nadie abrió la puerta, así que {C} entró, y subió, y se quedó ahí con el molde, mirándolos a todos.</p><p>"Ay, qué bonitos", dijo {C}. "Nada más un minuto."</p><p>{C} se acostó con todo y molde.</p>`}],
  [{img:"j8",lay:"s"},{html:`<p>Sonó el teléfono.</p><p>"Se oyen ronquidos hasta mi cocina", dijo alguien de la casa de al lado.</p><p>"Perdón", susurró {Kid}. "Son ellos."</p><p>"¿Todos?"</p><p>{Kid} acercó el teléfono a la cama.</p><p class="snd">Jjjjjrrrr.</p><p>"Ay, no", dijo la voz. "Suerte."</p>`}],
  [{img:"j9",lay:"s"},{html:`<p>Luego un perro subió la escalera.</p><p>Era un perro enorme. No era el perro de {Kid}. {Kid} no lo había visto nunca.</p><p>"No", dijo {Kid}. "Por favor. Tú no sabes cómo empieza esto."</p><p>El perro sabía perfectamente cómo empieza esto.</p>`}],
  [{cls:"doing bed-list",html:`<h4>Lo que hay en la cama de {Kid}</h4><ol><li>{A}</li><li>{B}</li><li>Los pies de {B}, que cuentan aparte</li><li>{Animal}</li><li>{C}</li><li>Un molde</li><li>El perro</li></ol><h4>Lo que no hay en la cama de {Kid}</h4><ol><li>{Kid}</li></ol>`},{img:"j10",lay:"s"}],
  [{img:"j11"},{html:`<p>{Kid} se quedó en el pasillo.</p><p>Era la mitad de la noche. En toda la casa, {Kid} era la única persona despierta, y no había dónde dormir.</p><p>Y entonces {Kid} se fijó en algo.</p><p>Al final del pasillo había una puerta. Estaba abierta.</p>`}],
  [{img:"j12"},{html:`<p>Era la cama grande.</p><p>Tenía cuatro almohadas.</p><p>Y no había nadie.</p>`}],
  [{img:"j13",lay:"s"},{html:`<p>{Kid} puso un pie hasta allá, de un lado.</p><p>{Kid} puso el otro pie hasta allá, del otro lado.</p><p>Nadie roncaba. Nada estaba helado.</p><p>{Kid} se durmió en nueve segundos. En esa casa sigue siendo el récord.</p>`}],
  [{img:"j14"},{html:`<p>En la mañana, {A} despertó con un codo en la oreja.</p><p>{B} despertó con un molde.</p><p>{C} despertó con una lengua en el cachete.</p><p>"¿Y <i>este</i> quién es?", dijo {C}.</p><p>{A} leyó la placa. "Beto", dijo {A}.</p><p>"Un momento", dijo {B}. "¿Dónde está {Kid}?"</p>`}],
  [{img:"j15",lay:"s"},{html:`<p>Encontraron a {Kid} justo en medio de la cama grande.</p><p>"{Kid}", susurró {A}. "¿Hay lugar ahí?"</p><p>{Kid} abrió un ojo, lo pensó y se hizo a un lado. No mucho.</p><p>"Bueno", dijo {Kid}.</p><p>"Nada más un minuto."</p>`}]]}};
g["old-house"]={name:"La casa de Abuela cree que soy Mamá",forLine:"Para quedarse a dormir en casa de los abuelos, de 4 a 7 años",
 tagline:"Las escaleras truenan porque creen que tu hijo eres tú, a escondidas y fuera de la cama. El refrigerador te está cubriendo. Es una casa vieja, y nadie le ha dicho que ya creciste.",
 f:{Kid:["Nombre del niño o la niña"],Old:["Cuántos años tiene"],Cap:["Su color favorito, para el gorro",null,{Purple:"Morado"}],Elder:["De quién es la casa","Abuela"],Parent:["Quién creció en esa casa","Mamá"],Small:["Cómo le decían de niña o de niño","Cati"],Snack:["Qué se llevaba de la cocina en la noche","pizza fría"],Skin:["Su piel"]},
 pair:[["Una copia para la casa de {Elder}","Una para tu casa y otra que se queda en el cuarto donde pasa todo."],["Un libro para un hermano, una hermana o un primo","La misma casa, con su nombre."]],
 sample:{title:"La casa de {Elder} cree que {Kid} es {Parent}",caption:"Libro de muestra. {Kid}, {Elder} y {Small} son inventados. Cambia los nombres y la casa se confunde con alguien más.",night:true,bleed:true,spreads:[
  [{img:"cover",lay:"sj"},{html:`<h4>La casa de {Elder} cree que {Kid} es {Parent}</h4><p class="small">Un cuento para quedarse a dormir</p>`}],
  [{img:"h1",lay:"sj",tags:[{t:"{Kid}",x:47.6,y:89.7,w:11.5,h:6.2,r:15,ink:"#3a332c",f:"hand"}]},{html:`<p>{Kid} se quedó a dormir en casa de {Elder}, en el cuarto que antes era de {Parent}.</p><p>Era la cama de {Parent}. Era la lámpara de {Parent}. En la pared había una calcomanía de un caballo que {Elder} llevaba años tratando de quitar.</p><p>La casa estaba fría, así que hasta el gorro de dormir era el viejo gorro de {Parent}.</p>`}],
  [{img:"h2",lay:"sj"},{html:`<p>{Elder} apagó la luz.</p><p>"{w:night}"</p><p>No pasó nada.</p><p>Siguió sin pasar nada.</p><p>Luego, allá en lo oscuro, algo hizo</p><p class="snd">Cric.</p><p>"¡{Elder}!", gritó {Kid}.</p>`}],
  [{img:"h3",lay:"sj"},{html:`<p>{Elder} vino a escuchar.</p><p>"Ah, eso. Es el tercer escalón. Me está avisando que {Small} se salió de la cama."</p><p>"¿Quién es {Small}?"</p><p>"{Parent}", dijo {Elder}. "Antes de que hubiera {Kid}."</p><p>"Pero {Parent} no está aquí."</p><p>"Ya sé", dijo {Elder}. "Nadie le ha dicho al escalón."</p>`}],
  [{img:"h4"},{html:`<p class="snd">Bonc. Bonc. Bonc.</p><p>"¿Y eso?", susurró {Kid}.</p><p>"La tubería. {Small} se bañaba todas las noches, más o menos a esta hora, y casi toda el agua acababa en el piso. Se está preparando para lo peor."</p><p>"¡Pero {Small} ya creció!"</p><p>"Nadie le ha dicho a la tubería", dijo {Elder}.</p>`}],
  [{img:"h5",lay:"sj",ph:[{k:"small",x:73.6,y:20.6,w:16.6,h:20.75,r:2}]},{html:`<p class="snd">Clic. Mmmmmmmm.</p><p>"El refrigerador", dijo {Elder}. "Hace ese ruido cuando {Small} baja por {Snack}, para que yo no me dé cuenta."</p><p>"¿Y <i>sí</i> te dabas cuenta?"</p><p>"Siempre."</p><p>"Nadie le ha dicho al refrigerador", dijo {Kid}.</p><p>Luego {Kid} se subió el gorro. "¿{Elder}? ¿La casa cree que <i>yo</i> soy {Parent}?"</p>`}],
  [{img:"h6",lay:"sj",wide:"l"},{img:"h6",lay:"sj",wide:"r"}],
  [{img:"h7",lay:"sj"},{html:`<p>"Bueno", dijo {Elder}. "Estás en la misma cama. Eres del mismo tamaño. Traes el gorro. {w:alike} Y es una casa vieja, {Kid}. Hace lo que puede."</p><p>"Se lo voy a decir", dijo {Kid}.</p><p>El pasillo estaba oscuro, y era mucho pasillo.</p><p>"¿Quieres que vaya contigo?"</p><p>{Kid} sí quería.</p><p>"No", dijo {Kid}, y se puso la colcha encima, y se fue.</p>`}],
  [{img:"h8",lay:"sj"},{html:`<p>"Yo no soy {Small}", le dijo {Kid} a la casa. "Soy {Kid}. Tengo {old}. {Small} ya creció. {Small} ahora es {Parent}."</p><p>El escalón se calló. La tubería se calló. El refrigerador se calló a la mitad de un <i>mmm.</i></p>`}],
  [{img:"hush",wide:"l"},{img:"hush",wide:"r"}],
  [{img:"h9",lay:"sj",tags:[{t:"{Kid}",x:33.2,y:25.2,w:23,h:11,r:1,ink:"#3a3532",f:"hand"}]},{html:`<p>"¿La hice sentir mal?", susurró {Kid}.</p><p>"No", dijo {Elder}. "Está haciendo cuentas. Yo también me tardé."</p><p>Luego {Elder} abrió la puerta del clóset. Por dentro había rayitas de lápiz, una arriba de otra, hasta lo alto.</p><p>"Esa es de {Small}. Esa es de {Small}. Y esa es de {Small} de puntitas, jurando que no era de puntitas."</p><p>{Kid} se paró bien firme. {Elder} dibujó una raya nueva, justo entre dos de las viejas.</p><p>"Listo", dijo {Elder}. "Ahora la casa lo tiene por escrito."</p>`}],
  [{img:"h10",lay:"sj"},{html:`<p class="snd">Fuuuf.</p><p>Se prendió la calefacción y se movieron las cortinas.</p><p>"Siempre empieza por este cuarto", dijo {Elder}.</p><p>"¿Por {Small}?"</p><p>{Elder} acomodó la colcha.</p><p>"Por quien esté en la cama."</p>`}],
  [{img:"h11",lay:"sj"},{html:`<p>Y entonces, justo arriba de la cama, la casa hizo</p><p class="snd">Toc.</p><p>Una sola vez. No muy fuerte.</p><p>"¿Y ese qué quiere decir?", preguntó {Kid}.</p><p>"No sé", dijo {Elder}. "Me los sé todos. Ese no lo había oído nunca."</p>`}],
  [{img:"h12",lay:"sj"},{html:`<p>{Kid} estiró la mano y tocó la pared, una vez.</p><p class="snd">Toc.</p>`}],
  [{img:"tok",lay:"sj"},{html:`<p class="snd">Toc.</p><p>"Ese es el mío", dijo {Kid}.</p>`}],
  [{img:"h13"},{html:`<p>Cuando {Kid} por fin se durmió, {Elder} bajó a cerrar la puerta con llave.</p><p class="snd">Cric.</p><p>{Elder} se detuvo.</p><p>"Ya sé", susurró {Elder}. "Yo también extraño a {Small}."</p>`}],
  [{html:`<p>En la mañana, {Parent} entró sin tocar, como entra uno en la casa que antes era suya.</p><p>"¡Ya llegué!", gritó {Parent}.</p>`},{html:`<p class="snd">¡Cric!</p><p class="snd">¡Bonc bonc bonc!</p><p class="snd">¡Mmmmmmmm!</p><p class="snd">¡Fuuuf!</p><p>En todos los cuartos. Al mismo tiempo.</p>`}],
  [{img:"h14",lay:"sj",ph:[{k:"back",x:82.35,y:22.95,w:7.9,h:9.9,r:6.5},{k:"wall",x:111.55,y:25.75,w:13.5,h:10.5,r:-8},{k:"now",x:132.35,y:34,w:7.9,h:10.6,r:5.5}],wide:"l"},{img:"h14",lay:"sj",ph:[{k:"back",x:82.35,y:22.95,w:7.9,h:9.9,r:6.5},{k:"wall",x:111.55,y:25.75,w:13.5,h:10.5,r:-8},{k:"now",x:132.35,y:34,w:7.9,h:10.6,r:5.5}],wide:"r"}],
  [{img:"h15",lay:"sj"},{html:`<p>"¿Qué le pasa a esta casa?", dijo {Parent}.</p><p>"Nada más está feliz de verte", dijo {Kid}. "{Small}."</p><p class="snd">Toc.</p><p>"¿Y ese?", dijo {Parent}.</p><p>"Ese", dijo {Elder}, "es {Kid}."</p>`}],
  [{cls:"doing",html:`<h4>Por escrito</h4><p>Cuánto medía {Kid} cada vez que la casa se fijó.</p><table><tr><th>La noche</th><th>Cuánto medía</th></tr>${"<tr><td><i></i></td><td><i></i></td></tr>".repeat(8)}</table>`},{cls:"doing",html:`<h4>Lo que dice esta casa</h4><p>Y lo que quiere decir. Llenen lo demás.</p><table><tr><th>El ruido</th><th>Qué quiere decir</th></tr><tr><td>Cric</td><td>{Small} se salió de la cama</td></tr><tr><td>Mmmmmmmm</td><td>Alguien quiere {Snack}</td></tr><tr><td>Toc</td><td>{Kid}</td></tr><tr><td>{w:noise}</td><td>{w:means}</td></tr>${"<tr><td><i></i></td><td><i></i></td></tr>".repeat(4)}</table>`}]]}};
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
 kidArt:true,
 title:"{BookTitle}",forLine:"Para {Rel}, de {Kid}",
 spreads:[
  [{t:"back",quote:"“Hasta la luna y de regreso. Y otra vez a la luna. Y luego a casa de la abuela.”",who:"{Kid}, {Age} años"},
   {t:"cover",art:"draw-cover",by:"Palabras y dibujos de {Kid}, {Age} años",alt:"Dibujo en crayón de {Rel} con {Kid} en los hombros"}],
  [{t:"title",sub:"Palabras y dibujos de {Kid}, {Age} años"},
   {t:"note",lines:["Cada palabra de este libro es de {Kid}.","Los grandes hicieron las preguntas. {Kid} contestó, y lo escribimos tal como lo dijo.","Los dibujos también son de {Kid}."]}],
  [{t:"photo",src:"photo-steps",word:"MI HÉROE",slot:0,cap:"{Este} es mi {rel}.",alt:"Un papá y su hijo en los escalones de atrás, con dibujos en crayón de una corona, una capa, un sol y un dinosaurio"},
   {t:"qa",q:"¿Quién es tu {rel}?",a:"“Es mi {rel}. Es muy alt{oa} y sus abrazos son de los apachurrados.”"}],
  [{t:"qa",q:"¿Qué hace {Rel} todo el día?",a:"“Se va a trabajar, escribe en la computadora y toma café. Luego vuelve a casa y otra vez es mi {rel}.”"},
   {t:"art",src:"draw-work",tilt:"r",alt:"Dibujo en crayón de papá en la computadora con una taza de café"}],
  [{t:"photo",src:"photo-kitchen",word:"¡ÑAM!",slot:1,alt:"Papá e hijo volteando hot cakes, con un gorro de chef en crayón dibujado en la foto"},
   {t:"qa",q:"¿En qué es muy buen{oa} {Rel}?",a:"“En los hot cakes. Y en encontrar cosas. Y en estornudar súper fuerte.”"}],
  [{t:"qa",q:"¿En qué es mal{oa} {Rel}?",a:"“En las escondidas. Se le ven los pies.”"},
   {t:"art",src:"draw-hideseek",tilt:"l",alt:"Dibujo en crayón de unos pies asomándose debajo de una cortina"}],
  [{t:"art",src:"draw-chicken",tilt:"r",alt:"Dibujo en crayón de un papá y un niño bailando el baile del pollito"},
   {t:"qa",q:"¿Qué hace reír a {Rel}?",a:"“Cuando bailo el baile del pollito. Siempre. Hasta la vez número cien.”"}],
  [{t:"qa",big:true,q:"¿Cuántos años tiene {Rel}?",a:"“Treinta y algo. O a lo mejor cien.”"},
   {t:"qa",big:true,q:"¿Qué es lo que más dice {Rel}?",a:"“‘Cinco minutitos más.’ Y ‘¿Dónde están mis llaves?’”"}],
  [{t:"photo",src:"photo-lake",word:"¡SPLASH!",slot:2,alt:"Papá e hijo haciendo rebotar piedras en un lago, con dibujos en crayón de un pez y un pato"},
   {t:"qa",q:"¿Qué es lo que más te gusta hacer con {Rel}?",a:"“Ir al lago a aventar piedras. Sus piedras rebotan cuatro veces. Las mías se hunden.”"}],
  [{t:"qa",q:"¿Qué hace {Rel} cuando tienes miedo?",a:"“Se sienta en el piso junto a mi cama hasta que me duermo. Cree que no sé que está ahí, pero sí sé.”"},
   {t:"photo",src:"photo-bedtime",word:"Zzz",slot:3,alt:"Papá sentado en el piso junto a la cama de su hijo dormido, con una luna en crayón dibujada en la foto"}],
  [{t:"art",src:"draw-bear",tilt:"l",alt:"Dibujo en crayón de un oso grande y amigable abrazando a un niño"},
   {t:"qa",q:"Si {Rel} fuera un animal, ¿qué sería?",a:"“Un oso. Uno bueno. Gruñe en las mañanas, pero da los mejores abrazos.”"}],
  [{t:"qa",q:"¿Cuánto quieres a {Rel}?",a:"“Hasta la luna y de regreso. Y otra vez a la luna. Y luego a casa de la abuela.”"},
   {t:"art",src:"draw-moon",tilt:"r",alt:"Dibujo en crayón de papá e hijo volando a la luna"}],
  [{t:"hand",src:"handprint",cap:"La mano de {Kid}, a los {Age} años"},
   {t:"qa",big:true,q:"¿Qué le quieres decir a {Rel}?",a:"“Gracias por los hot cakes. Eres {elMejor} {rel} de todo el mundo y también de América.”"}],
  [{t:"reply",title:"Ahora te toca a ti, {Rel}",sub:"Escríbele a {Kid} aquí. Algún día tendrá edad para leerlo."},
   {t:"end",lines:["Este libro lo hizo {Kid}, a los {Age} años,","con un poquito de ayuda de los grandes."],when:"Grabado en la mesa de la cocina, abril de 2027."}]
 ]};
ES.books["in-loving-memory"]={
 title:"Recordando a {Loved}",
 memory:true,styles:[["classic","Clásico"],["crayon","Alegre"]],forLine:"Para la familia {Family}",madeBy:"la familia {Family}",
 mems:[
  ["Me enseñó a manejar en el estacionamiento de la iglesia y solo gritó una vez.","Marco, hijo"],
  ["Cada tarjeta de cumpleaños traía dos dólares y un chiste. Todas, sin falta.","Lily, nieta"],
  ["Una vez fui a devolver una escalera y regresé a mi casa con sopa.","Señora Okafor, vecina"],
  ["Guardó todos los dibujos que le hice. Estaban en una caja de zapatos debajo de la cama.","Sam, nieto, 9 años"],
  ["La llamada del domingo empezaba con el clima y terminaba una hora después. Cuando llueve todavía agarro el teléfono.","Teresa, hermana"],
  ["Nadie se puso de acuerdo en cuál era su mejor receta, así que busqué la que juraba que era secreta. Venía atrás de la caja.","Ana, hija"],
  ["Rompí la ventana de la cocina con una pelota. Barrió los vidrios, miró el hueco y dijo: bueno, ahora se oyen los pájaros.","Diego, nieto"],
  ["Cuando murió mi papá, no dijo nada. Vino a la casa y lavó los platos.","Graciela, amiga"],
  ["La primera vez que fui a cenar me preguntó en qué trabajaba. Antes de que contestara me dijo: no importa, ¿comes cebolla?","Tomás, yerno"],
  ["Me dejaba mover la olla.","Nico, nieto, 5 años"],
  ["Cantaba todos los himnos medio compás antes. Todos aprendimos a seguirle el paso.","Padre Jaime"],
  ["Se sabía los nombres de mis hijos. En julio siempre había un vaso de agua fría en el barandal, con una servilleta encima por las moscas.","Ray, cartero"],
  ["Me cortó el pelo en la mesa de la cocina la noche antes de mi boda. Quedó chueco. Nunca me ha gustado más un corte.","Rosa, sobrina"],
  ["Apuntaba los cumpleaños de todos adentro de la puerta de la alacena. Cuando se vendió la casa, nos llevamos la puerta.","Carmen, ahijada"]],
 spreads:[
  [{t:"back",quote:"“{Saying}”",who:"{Loved}"},
   {t:"cover",art:"draw-cover",by:"Con los recuerdos de la familia {Family}",alt:"Acuarela de rosas en un frasco junto a unos lentes y una taza de té"}],
  [{t:"title",sub:"Con los recuerdos de la familia {Family}",years:"1938 a 2024"},
   {t:"note",many:"{Count} personas escribieron algo.",one:"Alguien escribió algo.",none:"Aquí hay lugar para las palabras de todos.",lines:["No le cambiamos las palabras a nadie.","Esto es lo que {Loved} fue para todos nosotros."]}],
  [{t:"photo",src:"photo-house",slot:0,cap:"La casa de la calle Maple",alt:"Foto a color de los años setenta de una casita blanca con puerta roja y rosales en el porche"},
   {t:"qa",q:"La casa de {Loved}",a:"La puerta nunca tenía llave, siempre había café, y siempre cabía una silla más."}],
  [{t:"qa",big:true,said:true,q:"Lo que {Loved} siempre decía",a:"“{Saying}”"},
   {t:"art",src:"draw-kitchen",tilt:"r",alt:"Acuarela de una cocina vieja con sol, una olla en la estufa y la mesa puesta para muchos"}],
  [{t:"stats",title:"Las cosas chiquitas",rows:[["En el radio","El béisbol, hasta en el autolavado"],["En los bolsillos","Mentas y una lista doblada"],["Su café","Negro, y nunca se lo acababa"],["Nos decía","Mi cielo. A todos."],["No aguantaba","Una llave que gotea"],["Nunca salía de la casa sin","Un suéter para alguien más"]]},
   {t:"photo",src:"photo-table",slot:1,cap:"La cena del domingo, como en 1985",alt:"Foto antigua de una mesa larga llena de platos y de familia riéndose"}],
  [{t:"section",title:"En palabras de todos",sub:"Recuerdos de {Loved}, tal como los escribieron"},{t:"notes"}],
  [{t:"notes"},{t:"notes"}],
  [{t:"art",src:"draw-garden",tilt:"l",alt:"Acuarela de un jardín con tomates, una regadera y una silla plegable al sol"},{t:"notes"}],
  [{t:"notes"},{t:"notes"}],
  [{t:"photo",src:"photo-hands",slot:2,cap:"Haciendo los tamales de Navidad",alt:"Foto antigua de unas manos mayores y unas manos de niño untando masa en hojas de maíz"},
   {t:"qa",q:"Lo que aprendimos de {Loved}",a:"La sopa arregla más de lo que uno cree. Lleva suéter. Llama antes de que alguien te necesite."}],
  [{t:"notes"},{t:"photo",slot:3,cap:"Todos juntos, el último verano"}],
  [{t:"qa",big:true,q:"Lo que hacía reír a {Loved}",a:"Sus propios chistes, casi siempre. Se reía antes de llegar al final."},
   {t:"art",src:"draw-chair",tilt:"r",alt:"Acuarela de un sillón junto a la ventana con una cobija tejida en el brazo"}],
  [{t:"long",title:"La que todos piden",a:"Primero la cebolla. Más de la que crees.\nLo que haya quedado del domingo.\nAgua hasta la segunda raya de la olla.\nPonle la tapa, siéntate y llama a alguien.\nYa está cuando se empaña la ventana."},
   {t:"photo",slot:5,cap:"Con su letra",tip:"Una receta, una carta o una tarjeta de cumpleaños con su letra. Llena toda la página."}],
  [{t:"photo",slot:4,cap:"Con los más chiquitos"},
   {t:"qa",q:"Para los que estaban muy chiquitos para acordarse",a:"Así era {Loved}. Pregúntale a cualquiera en este libro, y te va a contar más."}],
  [{t:"sigs",title:"Todos los que escribieron sobre {Loved}"},
   {t:"reply",title:"Tu recuerdo",sub:"Siempre hay lugar para uno más."}],
  [{t:"letter",title:"Una carta para {Loved}",a:"Le dimos los rosales a la señora Okafor. Les platica, igual que tú.\n\nLa llamada del domingo ahora es a las seis. Somos todos al mismo tiempo y nadie oye nada. No la soportarías. Te quedarías hasta el final.\n\nLily está aprendiendo a manejar. Marco la llevó al estacionamiento de la iglesia."},
   {t:"end",bye:"Te extrañamos todos los días. Vamos a seguir haciendo café.",lines:["Con amor, la familia {Family}"]}]
 ]};
ES.books["grandpas-stories"]={
 title:"Las historias de {Elder}",tales:true,styles:[["classic","Clásico"],["crayon","Alegre"]],forLine:"Para {Grandkid}",madeBy:"{Elder}",cap:"{Elder}, hace tiempo",
 spreads:[
  [{t:"back",quote:"“Cuando te equivoques, dilo rápido. Equivocarse despacio es lo que sale caro.”",who:"{Elder}"},
   {t:"cover",art:"draw-cover",by:"Contadas por {Elder}, para {Grandkid}",alt:"Dibujo a lápiz de un porche con dos mecedoras y una taza de café en el barandal"}],
  [{t:"title",sub:"Seis historias que {Elder} le contó a {Grandkid}"},
   {t:"note",lines:["{Elder} habló, y nosotros lo escribimos.","Dejamos las palabras, y la manera de decirlas.","Algunas páginas tienen renglones. Son para las historias que todavía no nos cuenta."]}],
  [{t:"art",src:"draw-house",alt:"Dibujo a lápiz de una casa angosta de madera con un porche chueco y una bicicleta recargada en la cerca"},
   {t:"chapter",n:"Capítulo 1",title:"La casa de la calle Alder",ask:"La casa donde creció {Elder}",help:"¿Quién dormía en dónde? ¿A qué olía la cocina? ¿Qué hacías cuando nadie te veía?",paras:["Éramos cinco hermanos en una casa hecha para tres. Compartí la cama con mi hermano Earl hasta los doce años, y pateaba dormido como si viniera huyendo de algo."]}],
  [{t:"story",paras:["La cocina era el único cuarto caliente en invierno, así que ahí pasaba todo. La tarea, los cortes de pelo, los pleitos. Mi mamá cantaba mientras cocinaba, siempre las mismas cuatro canciones, y si pasaba a la quinta, ya sabías que alguien estaba en problemas.", "No teníamos mucho, {Grandkid}. Yo no lo sabía. Todos los niños de la calle tenían lo mismo, o sea nada, así que parecía bastante."]},
   {t:"story",paras:["Mi papá arreglaba radios de noche en la mesa de la cocina. Me dejaba detenerle la linterna. Debo de haber detenido esa linterna mil horas, y nunca aprendí a arreglar un radio, porque todo el tiempo le estaba viendo la cara.", "De eso me acuerdo. No de los radios. De su cara cuando por fin uno sonaba."]}],
  [{t:"qa",big:true,q:"Lo que {Elder} más extraña",a:"“El ruido de esa cocina. Cinco hijos, un radio y mi mamá cantando mal la letra.”"},
   {t:"photo",src:"photo-house",slot:0,cap:"Calle Alder, como en 1958",alt:"Una foto vieja en blanco y negro de un niño en los escalones de una casita de madera"}],
  [{t:"art",src:"draw-car",alt:"Dibujo a lápiz de un carro viejo de dos puertas estacionado junto al mar, con las ventanas abajo"},
   {t:"chapter",n:"Capítulo 2",title:"El verano de 1974",ask:"Cómo se enamoró {Elder}",help:"¿Dónde se vieron por primera vez? ¿Qué salió mal? ¿Cuándo lo supiste?",paras:["Tu {spouse} y yo teníamos once dólares, {Grandkid}, y un carro sin reversa. Así que solo íbamos a lugares donde se pudiera seguir derecho. Así fue como acabamos en Galveston."]}],
  [{t:"story",paras:["Teníamos como tres semanas de conocernos. Me gustaría decir que tenía un plan. No tenía ningún plan. Tenía el tanque lleno, una bolsa de duraznos y a alguien que se reía de mis chistes, y con eso ya sabes lo jóvenes que éramos.", "Nos estacionamos de frente al mar porque de todos modos no podíamos salir en reversa. Dormimos en el carro. Comimos duraznos en el desayuno, la comida y la cena."]},
   {t:"story",paras:["La segunda noche llovió tan fuerte que el techo goteaba justo encima de mi cabeza. Tu {spouse} se rio tanto que me preocupé, y luego sostuvo mi chamarra sobre los dos hasta que paró.", "Ahí mismo lo supe, {Grandkid}. Uno no se casa porque las cosas salen bien. Se casa con quien se ríe cuando el techo gotea."]}],
  [{t:"photo",src:"photo-couple",slot:1,cap:"Galveston, 1974",alt:"Una foto a color desteñida de una pareja joven sentada en el cofre de un carro viejo junto al mar, de espaldas"},
   {t:"qa",big:true,q:"Los once dólares mejor gastados de {Elder}",a:"“Gasolina, duraznos y una chamarra que nunca se secó, {Grandkid}. Valió cada centavo.”"}],
  [{t:"art",src:"draw-cannery",alt:"Dibujo a lápiz de una fábrica larga de noche con vapor saliendo del techo"},
   {t:"chapter",n:"Capítulo 3",title:"El peor trabajo que tuve",ask:"El peor trabajo que tuvo {Elder}",help:"¿Qué tenías que hacer? ¿Quién más estaba ahí? ¿En qué te gastaste el primer sueldo?",paras:["De noche en la enlatadora de frijol, el verano de 1966. De once de la noche a siete de la mañana, de pie junto a una banda, sacando todo lo que no fuera frijol."]}],
  [{t:"story",paras:["No me creerías, {Grandkid}, la cantidad de cosas que no son frijol. Piedras. Palitos. Una rana, una vez, viva y muy sorprendida. El anillo de bodas de un señor. Se lo devolvimos y lloró ahí mismo, junto a la banda.", "El vapor te empañaba los lentes y el ruido se te metía en los dientes. Todas las mañanas llegaba a mi casa oliendo a sopa."]},
   {t:"story",paras:["Pero en la banda de al lado había un señor grande, don Ruiz, que me enseñaba trucos de cartas en el descanso. Cada noche uno nuevo. Para agosto ya me sabía once.", "Odiaba ese trabajo. Todavía hago todos esos trucos. Qué curioso, lo que uno se queda."]}],
  [{t:"qa",big:true,q:"Lo que {Elder} aprendió en la enlatadora",a:"“Cualquier trabajo se pasa más rápido junto a alguien amable. Busca primero a esa persona, {Grandkid}.”"},
   {t:"photo",src:"photo-work",slot:2,cap:"Los de la enlatadora, 1966",alt:"Una foto vieja en blanco y negro de trabajadores jóvenes afuera de una fábrica"}],
  [{t:"art",src:"draw-hospital",alt:"Dibujo a lápiz de la ventana de un hospital al amanecer con un florero pequeño"},
   {t:"chapter",n:"Capítulo 4",title:"La noche en que todo cambió",ask:"La noche en que todo cambió",help:"¿En dónde estabas? ¿Quién te avisó? ¿Qué hiciste después?",paras:["Nuestro primer bebé llegó tres semanas antes, en medio de la peor tormenta de hielo que vio ese pueblo. Manejé once millas a quince millas por hora con el corazón en la boca."]}],
  [{t:"story",paras:["La enfermera me puso al bebé en los brazos y se me olvidó cómo estar de pie. Me senté en el piso, así nada más. Me dijo, señor, hay una silla. Le dije, ya sé.", "Yo había sido hijo, hermano y esposo. Creía que sabía lo que era querer a alguien. No tenía ni idea."]},
   {t:"story",paras:["Ese bebé creció y tuvo su propio bebé, {Grandkid}, y ese bebé eres tú.", "Así que cuando me preguntan cuál fue la mejor noche de mi vida, digo que fue una noche que pasé sentado en el piso de un hospital en plena tormenta de hielo. Creen que es broma."]}],
  [{t:"qa",big:true,q:"Lo que {Elder} dijo bajito esa noche",a:"“Dije: me voy a equivocar en muchas cosas. Pero voy a estar aquí para todas.”"},
   {t:"art",src:"draw-baby",tilt:"r",alt:"Dibujo a lápiz de unas manos grandes sosteniendo a un recién nacido envuelto en una cobija de rayas"}],
  [{t:"art",src:"draw-tire",alt:"Dibujo a lápiz de una llanta de refacción, un gato y una llave en un camino de grava"},
   {t:"chapter",n:"Capítulo 5",title:"Lo que te diría a los dieciséis, {Grandkid}",ask:"Lo que {Elder} le diría a {Grandkid} a los dieciséis",help:"¿Qué te hubiera gustado saber? ¿Qué resultó que no importaba? ¿Qué hiciste bien?",paras:["Aprende a cambiar una llanta. Escribe tus notas de agradecimiento a mano. Y cuando te equivoques, dilo rápido. Equivocarse despacio es lo que sale caro."]}],
  [{t:"story",paras:["Ahorra un poquito de cada sueldo, aunque parezca una tontería. Sobre todo entonces. La costumbre vale más que el dinero.", "Llámale a tu mamá. Llámale más de lo que crees que hace falta."]},
   {t:"story",paras:["No tengas prisa por crecer. Ser grande dura mucho.", "Y busca a la gente que se ríe cuando el techo gotea, {Grandkid}. No la sueltes. Lo demás ya lo irás resolviendo."]}],
  [{t:"qa",big:true,q:"La única regla que {Elder} nunca rompió",a:"“Nunca salgas de un cuarto enojado con alguien a quien quieres. Estuve cerca unas veces. Nunca lo hice.”"},
   {t:"photo",src:"photo-now",slot:3,cap:"{Elder} hoy",alt:"Una foto reciente de un señor mayor en un porche, de lado, con una taza y riéndose"}],
  [{t:"art",src:"draw-chairs",alt:"Dibujo a lápiz de dos mecedoras vacías, una junto a la otra, en un porche al atardecer"},
   {t:"chapter",n:"Capítulo 6",title:"Lo que espero que recuerdes",ask:"Lo que {Elder} espera que recuerdes",help:"¿Qué hacen siempre juntos? ¿Qué debería contarles {Grandkid} de ti a sus propios nietos?",paras:["No tanto las historias. Esas se te van a revolver, {Grandkid}, a todos nos pasa. Espero que recuerdes cómo se sentía estar en este porche conmigo."]}],
  [{t:"story",paras:["Espero que recuerdes, {Grandkid}, que nunca conocí a nadie que me hiciera reír tanto, y que me reí de todos tus chistes, hasta del de la vaca, que me contaste nueve veces.", "Espero que recuerdes que este porche siempre estaba abierto, y que la luz siempre estaba prendida."]},
   {t:"story",paras:["Y cuando llegues a mi edad y alguien pequeño pregunte cómo era yo, dile que tuve suerte. Dile que además lo sabía.", "Eso es todo, {Grandkid}. Esa es la historia completa. Ahora ve por tu {spouse}, que ya es hora del pay."]}],
  [{t:"family",title:"Nuestra familia",sub:"Nombres, fechas y los que llegaron después"},
   {t:"end",lines:["Contado por {Elder}.","Escrito para {Grandkid}, y para quien venga después."]}]
 ]};
ES.books["two-sides"]={
 title:"Dos versiones de nosotros",styles:[["sketch","Acuarela"],["classic","Clásico"]],doodles:"ink",forLine:"Para nosotros dos",madeBy:"{A} y {B}",
 spreads:[
  [{t:"back",quote:"“Todavía guardo la multa de estacionamiento en mi cartera.”",who:"{A}, año {Years}"},
   {t:"cover",art:"draw-cover",by:"{A} y {B}, {Years} años",alt:"Dibujo en acuarela de dos tazas de café en una ventana, con el vapor formando un corazón"}],
  [{t:"title",sub:"{A} y {B}, con sus propias palabras"},
   {t:"note",lines:["Les hicimos a {A} y a {B} las mismas doce preguntas, por separado.","Ninguno ha visto las respuestas del otro.","Hasta hoy."]}],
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
   {t:"end",lines:["{A} y {B} contestaron doce preguntas, cada quien por su lado.","Abrieron este libro juntos.","{Years} años, y contando."]}]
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
