/* Can I Tell You Something?: the finished example book. The teacher, the class and every word here are made up.
   The idea: one last raised hand from every child. First the thing they'd say out loud, which is hardly ever about the lesson. Then the thing under it.
   kind:"tell" picks the page layouts, the spots and the message to the families in assets/team.js. All type, no pictures. */
(window.HHBooks=window.HHBooks||{})["tell-you-something"]=(()=>{
 const b={title:"{Coach}, Can I Tell You Something?",team:true,kind:"tell",styles:[["team","Class color"]],forLine:"For {Coach}",madeBy:"{Team}, {Season}",
 /* name, what they'd raise a hand to say, "Also," */
 players:[
  ["Leo","My dog can open the fridge.","I told him about you."],
  ["Amara","I’m going to be a vet and also a singer.","you’re the first person who asked how I’d do both."],
  ["Finn","An octopus has three hearts.","I saved that one for you for a week."],
  ["Noor","It’s not a question.","I just like it when you come over to my desk."],
  ["Wyatt","I can burp the alphabet up to G.","I can read the whole dragon book now. I wanted to surprise you."],
  ["Mei","My mom cut my hair and I don’t want to talk about it.","thank you for not talking about it."],
  ["Diego","We have the same shoes.","I asked for them because they’re yours."],
  ["Hazel","I’m not tattling, but.","you always listened to both sides."],
  ["Kofi","There’s a spider behind you.","you carried him outside. I’d been scared until I saw you do that."],
  ["June","My fish had babies. We thought he was a boy.","I named one after you. The calm one."],
  ["Arjun","You said um nine times today.","I wasn’t being mean. I was listening."],
  ["Stella","My tooth is loose. Do you want to see it?","you always wanted to see it."],
  ["Malik","I forgot what I was going to say.","you waited anyway."],
  ["Rosie","I’m moving in the summer.","I told you before I told my friends."],
  ["Ben","My dad says you have the hardest job.","he’s a firefighter."],
  ["Yuna","I know a word you don’t know.","you let me teach it to everybody."],
  ["Gus","I have to go to the bathroom.","I didn’t. I wanted to see the hallway. I came back fast."],
  ["Tessa","Is it almost over?","I used to ask because I wanted it to be."]],
 before:[
  [{t:"back",line:"{Team} had a few more things to say."},
   {t:"cover",by:"From {Team}, {Season}"}],
  [{t:"title",sub:"One last raised hand from everybody in {Team}"},
   {t:"note",lines:["We raised our hands a lot this year.","Hardly any of them were questions."]}],
  [{t:"qa",k:"first",big:true,said:true,q:"What {Coach} always asked first",a:"“Is this a question or a story?”"},
   {t:"section",title:"It’s a story.",sub:"One at a time, please."}]],
 after:[
  [{t:"stats",title:"What the hands were about",rows:[["A pet","Daily"],["A tooth","Nineteen times"],["A cousin who can drive","We never got proof"],["The bathroom","Some of them were real"],["Lunch","Starting at 9:15"],["The lesson","Twice"]]},
   {t:"qa",k:"game",q:"The time nobody had a hand up",a:"You finished the last chapter and closed the book. You said, does anybody want to say anything? Nobody did. Nobody moved, either. That was the best one."}],
  [{t:"teampic",mine:true},{t:"photo",mine:true,name:"A photo from the year",note:"{Coach} with the kids, if you have one. It fills the whole page.",alt:""}],
  [{t:"photo",mine:true,name:"Another photo from the year",alt:""},{t:"photo",mine:true,name:"One more photo",alt:""}],
  [{t:"letter",title:"The parents have a hand up, too",a:"One of us cried in the car on the first morning, and it wasn’t the kid.\n\nIn October you sent home a sticky note. It said, “She helped somebody today.” It’s still on the refrigerator.\n\nYou never get to see how most of these turn out. We do.\n\nWe’ll write and tell you.",by:"The parents"},
   {t:"last",lines:["You can put your hands down now.","We all have the same one."]}],
  [{t:"award",ours:true,a:"We talk about you at dinner.",why:"All of us. At every house."},
   {t:"reply",title:"What {Coach} said back"}],
  [{t:"sign",title:"One more thing",sub:"There’s always one more thing."},
   {t:"end",bye:"Hands down, the best.",lines:["Love, {Team}"]}]]};
 b.spreads=[...b.before,...b.after];return b;})();
