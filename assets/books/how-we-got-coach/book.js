/* How We Got Coach: a drawn story that only needs the team's names. The coach, the team and every word here are made up.
   The idea: at the parents' meeting nobody wants to coach, and one hand goes up. When the question is asked again at the end, every kid's hand goes up.
   kind:"story". {P1} to {P10} are players' names, in order, starting over on a small team. Only what the coach wears or carries is in color: each picture has a mask file (-c.webp) that takes the team's color. */
(window.HHBooks=window.HHBooks||{})["how-we-got-coach"]=(()=>{const T="../thank-you-coach/";
 const b={title:"How\u00a0We\u00a0Got {Coach}",team:true,kind:"story",coach:"m1",coachFace:"dan",styles:[["team","Team colors"]],forLine:"For {Coach}",madeBy:"the {Season} {Team}",
 /* name; what the list says about them (empty = one of ours); nothing; what they said to the coach; cartoon head and skin */
 players:[["Mateo","","","You said good players talk to each other, so I talked to everybody.","","mateo"],["Ruby","","","Now I get in front of everything.",""],["Owen","","","You never got mad about the dandelions.","","owen"],["Priya","","","I lost my voice and you said it was a good way to lose it.","","priya"],["Theo","","","Thank you for the granola bar.","","theo"],["Zoe","","","I was scared, and you just stood there with me.","","zoe"],["Sam","","","You learned my name first try.","","sam"],["Lily","","","I still have the tooth.","","lily"],["Jamal","","","Can I carry the bats next year too?","","jamal"],["Nora","","","You threw to me until the streetlights came on.","","nora"],["Eli","","","Thank you for not making me talk.",""],["Ava","","","I can tie them now. I still like it when you do it.","","ava"]],
 before:[
  [{t:"back",line:"It started with a meeting."},
   {t:"cover",scene:"cover",by:"The true story, told by the {Team}",alt:"Rows of bowed heads, and one arm straight up in the middle"}],
  [{t:"title",sub:"The true story, told by the {Season} {Team}"},
   {t:"note",lines:["We weren’t at the meeting.","We asked around."]}],
  [{t:"scene",src:"s1",wide:"l",at:"t",lines:["There was a meeting about our team. All the grown-ups went."],alt:"Grown-ups squeezed onto small cafeteria chairs"},{t:"scene",src:"s1",wide:"r",alt:""}],
  [{t:"say",lines:["“We have a name,” said the woman with the clipboard. “We’re the {Team}. We have a {Place}. We have {Count} kids. We just don’t have a coach.”","It got very quiet.","Somebody found something interesting in a purse. Somebody answered a phone that wasn’t ringing."]},
   {t:"scene",src:"s2",alt:"A row of grown-ups, all looking anywhere but up"}],
  [{t:"scene",src:"s3",alt:"One arm straight up on an empty page"},
   {t:"say",lines:["Then one hand went up.","Some people say {Coach} was only stretching.","Some people say there was a fly.","We’ve decided not to ask."]}],
  [{t:"say",lines:["They gave {Coach} a whistle, a bag of balls, a key that didn’t open anything, and a list.","We were the list."]},
   {t:"scene",src:"s4",alt:"A tower of balls, cones and a folding chair with two legs under it"}]],
 /* shown when the list of names ends on an odd page */
 rollArt:{t:"scene",src:"roll",alt:"Twelve different pairs of small shoes lined up on a bench"},
 after:[
  [{t:"scene",src:"s5",wide:"l",alt:"A field from above, twelve children doing twelve different things"},{t:"scene",src:"s5",wide:"r",at:"m",lines:["This is our first practice. {Coach} is the one standing still."],alt:""}],
  [{t:"scene",src:"s6",alt:"A hand sliding a whistle into a jacket pocket"},
   {t:"say",lines:["{Coach} looked at the whistle. {Coach} put it in a pocket.","“Let’s start over,” said {Coach}. “Tell me your names.”"]}],
  [{t:"say",lines:["{P1} said it. {P2} sang it. {P3} said it and then spelled it.","{P4} only whispered it.","{Coach} heard it anyway."]},
   {t:"scene",src:"s7",alt:"Children’s faces leaning in around their crouching coach, all talking at once"}],
  [{t:"scene",src:"s8",wide:"l",band:true,lines:["It rained, and {Coach} came. It was a hundred degrees, and {Coach} came."],alt:"The coach in rain, in sun, and alone on an empty field"},{t:"scene",src:"s8",wide:"r",band:true,lines:["Once they moved the game and forgot to tell us. {Coach} came to that one too."],alt:""}],
  [{t:"scene",src:"s9",alt:"Two big hands holding a tiny tooth on a napkin"},
   {t:"say",lines:["Here is what nobody says at the meeting. Coaching is mostly shoelaces.","It’s knowing that {P5} needs a joke and {P6} needs a minute.","It’s holding {P9}’s tooth until the game is over."]}],
  [{t:"say",lines:["Then came the big game.","Ask {P8}, and we won. Ask {P7}, and it was close.","Ask {P10}, and there was a bird."]},
   {t:"scene",src:"s10",alt:"A child nose to beak with a small bird while the others cheer far away"}],
  [{t:"scene",src:"s11",wide:"l",at:"t",lines:["At the end of the season, there was one more meeting. This time, we went."],alt:"The same cafeteria chairs, now with children on them"},{t:"scene",src:"s11",wide:"r",at:"t",lines:["“Who wants {Coach}?” said the woman with the clipboard."],alt:""}],
  [{t:"scene",src:"s12",wide:"l",alt:"Every child’s hand in the air"},{t:"scene",src:"s12",wide:"r",alt:""}],
  [{t:"last",lines:["That’s how we got {Coach}.","We’d raise our hands for you any day."]},
   {t:"photo",must:true,src:T+"coach-bucket",cap:"In case anybody asks who it was",name:"{Coach}, for real",note:"The first time we see {Coach}’s face in the whole book.",alt:"The coach sitting on a ball bucket by the empty field at dusk"}],
  [{t:"sign",title:"Draw {Coach}",sub:"As big or as small as you like.",tail:true},
   {t:"letter",title:"And one from the grown-ups",a:"We were at that meeting. We were the ones looking at our shoes.\n\nThank you for looking up.",by:"The parents"}],
  [{t:"teampic"},
   {t:"teamphoto",src:T+"team",alt:"The whole team in two rows on the grass with their coach at the end"}],
  [{t:"sign",title:"Hands up",sub:"Trace yours, or sign your name."},
   {t:"end",bye:"Thank you for putting your hand up.",lines:["Love, the {Season} {Team}"]}]]};
 b.spreads=[...b.before,...b.after];return b;})();
