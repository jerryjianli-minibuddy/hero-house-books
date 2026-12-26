/* Coach, You Should See Them at Home: the finished example book. The coach, the team and every word here are made up.
   The idea: the coach sees the kids a few hours a week. Every family tells one thing that happens at home because of it, and the last page is what the families saw the coach do.
   kind:"home" picks the page layouts, the spots and the message to the families in assets/team.js. */
(window.HHBooks=window.HHBooks||{})["coach-at-home"]=(()=>{const T="../thank-you-coach/";
 const b={title:"{Coach}, You Should See Them at Home",team:true,kind:"home",coach:"m1",coachFace:"dan",pics:"",styles:[["team","Team colors"]],forLine:"For {Coach}",madeBy:"the families of the {Season} {Team}",
 /* name, what happens at home, who is telling it */
 players:[
  ["Mateo","He introduces himself to the mail carrier. Every day. It’s the same mail carrier.","his grandmother"],
  ["Ruby","She catches the soap. Nobody in this house has picked up soap since April.","her dad"],
  ["Owen","He brought me a bunch of dandelions and told me what inning each one was from.","his mom"],
  ["Priya","She cheered for her brother while he brushed his teeth. He brushed for four minutes.","her dad"],
  ["Theo","He slides into dinner. We took up the rug.","his mom"],
  ["Zoe","When you fall asleep on the couch after a game, she puts her cap on you. You think you left it there.","her mom"],
  ["Sam","He packs two snacks now. One is his. One is for whoever forgot.","his aunt"],
  ["Lily","She taught her grandmother a cartwheel. It was mostly a sit. They both counted it.","her mom"],
  ["Jamal","I went out to help with the groceries. He said, “I’ve got it. Get the door.”","his dad"],
  ["Nora","She missed one in the yard and told herself, “Shake it off, the next one’s yours.” She didn’t know I was at the window.","her mom"],
  ["Eli","He talked the whole way home. The whole way. I drove around the block again so he could finish.","his mom"],
  ["Ava","Her little cousin’s shoe came undone. She stopped everything and tied it, the way you do.","her dad"]],
 before:[
  [{t:"back",line:"They talk about you at dinner."},
   {t:"cover",art:"cover",by:"From the families of the {Season} {Team}",name:"The cover photo",note:"A kid at home, still in uniform. Asleep is very good.",alt:"A boy asleep on the couch in his cap, his baseball glove still on"}],
  [{t:"title",sub:"From the families of the {Season} {Team}"},
   {t:"note",lines:["You had them a few hours a week.","This is the rest of it."]}],
  [{t:"photo",src:T+"ride",cap:"The ride home",alt:"A girl singing in her booster seat with the van door open while her dad laughs beside her"},
   {t:"qa",k:"first",big:true,q:"In the car, after the first practice",a:"“He knows my name already.”"}],
  [{t:"stats",title:"At our houses now",rows:[["Shirts washed at midnight","Nineteen"],["Balls found in the dryer","Two"],["Lamps","One fewer"],["“Shake it off”","Daily. Once at the dentist"],["Bag packed for practice","The night before"],["What day is it?","Only asked to see if it’s Tuesday"]]},
   {t:"section",title:"Here they are at home",sub:"Told by the people who live with them."}]],
 after:[
  [{t:"photo",src:T+"goose",up:true,cap:"No comment",alt:"A goose standing on home plate while players and their coach stare at it"},
   {t:"qa",k:"laugh",q:"What they still won’t tell us",a:"What happened with the goose. We’ve asked every one of them separately. The stories match, and that’s what worries us."}],
  [{t:"qa",k:"lost",q:"The night after the big loss",a:"We were ready for tears. We got a blue tongue, a slushie cup to keep forever, and one question: when do we play them again?"},
   {t:"grid",id:"g",src:[T+"slushies",T+"rain",T+"hit",T+"first-practice"],alt:"Four snapshots from the season"}],
  [{t:"ride",q:"From the one who lives with you",a:"Everybody else only gets you on Tuesdays.",by:"Zoe"},
   {t:"letter",title:"What we never told you",a:"One of ours used to need ten minutes before getting out of the car. You never saw it. You were setting up.\n\nBy May we were the ones being told to hurry.\n\nWe don’t know exactly what you did. We think it was mostly that you were glad to see them.\n\nThey could tell. So could we.",by:"The parents"}],
  [{t:"sign",title:"Draw {Coach}",sub:"As big or as small as you like.",tail:true},
   {t:"last",lines:["You didn’t see us watching.","We saw you, too."]}],
  [{t:"award",a:"You always waited with the last kid.",why:"We saw it from the car. Every time."},
   {t:"photo",src:T+"coach-bucket",cap:"",alt:"The coach sitting on a ball bucket by the empty field at dusk, holding a small glove somebody left behind"}],
  [{t:"teampic"},
   {t:"teamphoto",src:T+"team",alt:"The whole team in two rows on the grass with their coach at the end"}],
  [{t:"sign",title:"From our house to yours",sub:"Everybody gets a corner."},
   {t:"end",bye:"Come by sometime. They’ll want to show you.",lines:["Love, the families of the {Season} {Team}"]}]]};
 b.spreads=[...b.before,...b.after];return b;})();
