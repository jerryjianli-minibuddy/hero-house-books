/* Again, Miss Kate: the finished example book. The teacher, the class and every word here are made up.
   The idea: a dance, music or theater teacher says "again" all year. Each student picks one thing they did again, and says how many tries it took. The class says thank you the same way.
   kind:"again" picks the page layouts, the spots and the message to the families in assets/team.js. All type, no pictures. */
(window.HHBooks=window.HHBooks||{})["again"]=(()=>{
 const b={title:"Again, {Coach}",team:true,kind:"again",styles:[["team","Class color"]],forLine:"For {Coach}",madeBy:"{Team}, {Season}",
 /* name, what they worked on, how many tries, how it went */
 players:[
  ["Isla","The cartwheel","41","Forty-one was the one. You were looking."],
  ["Theo","Pointing my toes","300","They point now. One of them does."],
  ["Maya","Standing on one leg","17","I looked at you and not at my foot."],
  ["Jonah","Left and right","88","You put a sticker on my left shoe. I still know where it was."],
  ["Ada","Walking out on stage","3","The first two times I went back. You didn’t mind either time."],
  ["Pia","The spin at the end","56","I used to fall over at the end. Now I fall over after the end."],
  ["Remy","Not talking","Still counting","You laughed first."],
  ["Luz","The splits","112","Not yet. See you Tuesday."],
  ["Owen","Counting to eight","8","I kept going to ten."],
  ["Nell","Landing like a cat","29","I have a cat. He isn’t that good."],
  ["Cora","Being in the front","1","You asked if I wanted to. I’d been waiting for somebody to ask."],
  ["Sunny","Saying goodbye","0","I don’t want to practice this one."]],
 before:[
  [{t:"back",line:"One more time."},
   {t:"cover",by:"From {Team}, {Season}"}],
  [{t:"title",sub:"Everything we did more than once"},
   {t:"note",lines:["You said it every class.","We used to think it meant we’d done it wrong."]}],
  [{t:"qa",k:"wrong",big:true,q:"What {Coach} says when it goes wrong",a:"“Again.”"},
   {t:"qa",k:"right",big:true,q:"What {Coach} says when it goes right",a:"“Again!”"}],
  [{t:"qa",k:"first",q:"The first class",a:"Nobody knew where to stand. One of us was under the piano. You said, good, everybody’s here, and you put the music on."},
   {t:"section",title:"From the top",sub:"Everybody pick one thing."}]],
 after:[
  [{t:"stats",title:"Other things you said",rows:[["“Shoulders down.”","Every eight counts"],["“Whose water bottle is this?”","Weekly"],["“Eyes up.”","Until they were"],["“One more and then we’re done.”","Never once true"],["“Did you hear that? That was it.”","We heard it"]]},
   {t:"qa",k:"game",q:"The night of the show",a:"Somebody’s costume was on backward. The music started early. You stood in the dark at the side, where only we could see you, and did the whole thing with us."}],
  [{t:"teampic",mine:true},{t:"photo",mine:true,name:"A photo from the season",note:"{Coach} with the class, if you have one. It fills the whole page.",alt:""}],
  [{t:"photo",mine:true,name:"Another photo from the season",alt:""},{t:"photo",mine:true,name:"One more photo",alt:""}],
  [{t:"letter",title:"From the hallway",a:"We’ve mostly seen it through the window in the door.\n\nWe saw one of ours fall down, look at you, and get up again without looking for us.\n\nThey practice in the kitchen. They practice in line at the store. When it goes wrong, we’ve started saying what you say, the way you say it.\n\nIt works on us, too.",by:"The parents"},
   {t:"last",lines:["You always count us in.","Our turn."]}],
  [{t:"award",ours:true,a:"Thank you. Again.",why:"As many times as it takes."},
   {t:"chorus",line:"Thank you."}],
  [{t:"sign",title:"Everybody, one more time",sub:"Sign it big."},
   {t:"end",bye:"From the top?",lines:["Love, {Team}"]}]]};
 b.spreads=[...b.before,...b.after];return b;})();
