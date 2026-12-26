/* Coach's Rules: the finished example book. The coach, the team and every word here are made up. Same made-up team, and the same photos, as Thank You, Coach.
   The idea: every kid writes down one rule they learned from the coach, and hardly any are about the sport. The last rule is one the team made up.
   kind:"rules" picks the page layouts, the spots and the message to the families in assets/team.js. */
(window.HHBooks=window.HHBooks||{})["coach-rules"]=(()=>{const T="../thank-you-coach/";
 const b={title:"{Coach}’s Rules",team:true,kind:"rules",coach:"m1",coachFace:"dan",pics:T,styles:[["team","Team colors"]],forLine:"For {Coach}",madeBy:"the {Season} {Team}",
 /* name, the rule, how they learned it, two empty places, the made-up child whose head we show (faces in assets/players.js) */
 players:[
  ["Mateo","Say hi to the other team.","You said it first. Every game.","","","mateo"],
  ["Ruby","Get in front of it.","I thought you meant the ball. My mom says it works on homework."],
  ["Owen","You can look at the dandelions between pitches.","I asked.","","","owen"],
  ["Priya","Cheer louder when it’s going badly.","We got a lot of practice.","","","priya"],
  ["Theo","Sliding is for bases.","I needed this one explained.","","","theo"],
  ["Zoe","If you’re scared, stand next to somebody.","You let me pick who. I picked you.","","","zoe"],
  ["Sam","Nobody plays hungry.","There was always one extra granola bar.","","","sam"],
  ["Lily","Cartwheels count as warming up.","It took me three weeks to win this one.","","","lily"],
  ["Jamal","Carry something back to the car.","Even if it isn’t yours.","","","jamal"],
  ["Nora","A strikeout is only as long as the walk back.","You walked it with me.","","","nora"],
  ["Eli","You can be quiet and still be on the team.","You never made me yell it."],
  ["Ava","Stop and tie it.","The whole game waited. I didn’t know a game could do that.","","","ava"]],
 before:[
  [{t:"back",line:"Learned by heart by the {Season} {Team}."},
   {t:"cover",by:"As remembered by the {Season} {Team}"}],
  [{t:"title",sub:"As remembered by the {Season} {Team}"},
   {t:"note",lines:["You said most of these once.","We remembered all of them."]}],
  [{t:"photo",src:T+"huddle",cap:"How a rule gets made",alt:"A ring of players’ faces and their coach looking down, all hands stacked in the middle"},
   {t:"qa",k:"said",big:true,said:true,q:"The one {Coach} said the most",a:"“Shake it off. The next one’s yours.”"}],
  [{t:"qa",k:"first",q:"How we found out there were rules",a:"Theo wanted to see how high the backstop went. There is now a rule about the backstop."},
   {t:"section",title:"The rules",sub:"In the order we broke them."}]],
 after:[
  [{t:"photo",src:T+"hit",cap:"The last rule, working",alt:"A small player starts to run after a hit while the dugout jumps behind her"},
   {t:"qa",k:"game",q:"The day the rules worked",a:"Two outs in the last inning, and Ava stopped to tie her shoe. You know the rest. You were there, holding her bat."}],
  [{t:"stats",title:"Rules we’re still working on",rows:[["Don’t feed the goose","Broken twice"],["Inside voices","There is no inside"],["One slushie each","Under review"],["Hats stay on heads","Unless you find a frog"],["Sit in your own seat","Nobody knows which one that is"],["Listen the first time","Sorry, what?"]]},
   {t:"photo",src:T+"goose",up:true,cap:"See the rule about the goose",alt:"A goose standing on home plate while players and their coach stare at it"}],
  [{t:"ride",q:"From the one who lives with the rules",a:"They’re the same rules at home. I checked. But at home I can ask Mom.",by:"Zoe"},
   {t:"letter",title:"The rules the parents learned",a:"Bring a chair. Bring two, somebody forgot theirs.\n\nClap for the other team’s kids. Somebody drove them here too.\n\nLearn every name, not just your own kid’s.\n\nLet the coach do the coaching.\n\nAnd when somebody gives your kid every Tuesday, say thank you out loud.",by:"The parents"}],
  [{t:"sign",title:"Draw {Coach}",sub:"As big or as small as you like.",tail:true},
   {t:"last",lines:["There’s one more rule.","We made this one up."]}],
  [{t:"award",a:"You have to come see us play when we’re big.",why:"No arguing with the coach. You said."},
   {t:"photo",src:T+"coach-bucket",cap:"",alt:"The coach sitting on a ball bucket by the empty field at dusk, holding a small glove somebody left behind"}],
  [{t:"teampic"},
   {t:"teamphoto",src:T+"team",alt:"The whole team in two rows on the grass with their coach at the end"}],
  [{t:"sign",title:"Agreed",sub:"Everybody signs for the last rule."},
   {t:"end",bye:"We’ll save you a seat.",lines:["Love, the {Season} {Team}"]}]]};
 b.spreads=[...b.before,...b.after];return b;})();
