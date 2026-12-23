/* Everybody's Here: the finished example book. The teacher, the class and every word here are made up.
   The idea: the class takes attendance one last time. Each child answers and says what they were here for. One name on the list never got called: the teacher's.
   kind:"here" picks the page layouts, the spots and the message to the families in assets/team.js. All type, no pictures. */
(window.HHBooks=window.HHBooks||{})["everybodys-here"]=(()=>{
 const b={title:"Everybody’s Here, {Coach}",team:true,kind:"here",styles:[["team","Class color"]],forLine:"For {Coach}",madeBy:"{Team}, {Season}",
 /* name, what they were here for, how they answer the roll ("" = Here.) */
 players:[
  ["Leo","the caterpillar got out. It wasn’t my fault. It was a little my fault.","Here!"],
  ["Amara","you laughed so hard you had to sit on the floor.","Present."],
  ["Finn","the lights went out and you kept reading. You knew that part by heart.","Here here here!"],
  ["Noor","I read the whole page out loud. You closed your eyes to listen.",""],
  ["Wyatt","we had the funeral for the fish. You wore your good shoes.","Yo."],
  ["Mei","my grandma visited and you said her name right the first time.",""],
  ["Diego","you tried it in Spanish. We clapped.","Aquí."],
  ["Hazel","you said, great question, let’s find out. We never did get to math.","Here, but I have a question."],
  ["Kofi","it snowed and you opened the window so we could all stick our hands out.","HERE!"],
  ["June","I cried at drop-off. You gave me the plant to water. I did it every day until I forgot to be sad.","(whispering) Here."],
  ["Arjun","the volcano worked. It worked too much.","Beep."],
  ["Stella","my tooth came out. You drew a map on the envelope so it would get home.","Here! My tooth isn’t."],
  ["Malik","I was under the table and you got under the table, too.","Down here."],
  ["Rosie","I was absent when everybody got bubbles. You saved me some.","Here today!"],
  ["Ben","you forgot what day it was and we didn’t tell you until lunch.","Here. Unfortunately."],
  ["Yuna","I didn’t have any English yet. You learned hello in Korean first.",""],
  ["Gus","we had the substitute. We were very bad. We missed you.","Here. Sorry."],
  ["Tessa","you called the roll backward, so one time I got to be first.","Last again!"]],
 before:[
  [{t:"back",line:"{Team}. All present."},
   {t:"cover",by:"{Team}, {Season}"}],
  [{t:"title",sub:"The roll for {Team}, one more time"},
   {t:"note",lines:["You called our names every morning.","Do it once more. We’ll answer."]}],
  [{t:"qa",k:"first",q:"The first morning",a:"There were {Count} of us and you got three names wrong. By Friday you had every name, and who was whose best friend, and whose dog was sick."},
   {t:"section",title:"The roll",sub:"Say it out loud. That’s how it works."}]],
 after:[
  [{t:"stats",title:"Late, with a note",rows:[["Saw a really good truck","Excused"],["Dad couldn’t find the keys","Excused, twice"],["The keys were in the car","Noted"],["Wanted to wear the cape","Worth it"],["It was Monday","We understand"],["No reason","Thank you for being honest"]]},
   {t:"qa",k:"game",q:"The day we’d all be here for again",a:"The last Friday before the break. You put the chairs in a circle and asked everybody for one good thing. The bell rang and nobody got up."}],
  [{t:"teampic",mine:true},{t:"photo",mine:true,name:"A photo from the year",note:"{Coach} with the kids, if you have one. It fills the whole page.",alt:""}],
  [{t:"photo",mine:true,name:"Another photo from the year",alt:""},{t:"photo",mine:true,name:"One more photo",alt:""}],
  [{t:"letter",title:"A note from home",a:"We ask what happened at school. The answer is nothing.\n\nThen, in the bath, or in the car, or ten minutes after lights out, it all comes out, and it’s about you.\n\nSo we know about the bubbles. We know about the window and the snow.\n\nYou had {Count} of them all day. We have one or two, and we’re tired by seven.\n\nThank you for noticing who was here.",by:"The parents"},
   {t:"last",lines:["There’s one name on the list","that never got called."]}],
  [{t:"award",ours:true,call:true,a:"Here.",why:"Every single day."},
   {t:"list"}],
  [{t:"sign",title:"Sign in",sub:"Everybody, in your own handwriting."},
   {t:"end",bye:"Class dismissed.",lines:["Love, {Team}"]}]]};
 b.spreads=[...b.before,...b.after];return b;})();
