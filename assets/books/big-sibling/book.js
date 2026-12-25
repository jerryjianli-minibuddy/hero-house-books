/* Big Sister, Big Brother: one story with a fixed plot. Somebody is coming who has never seen a door, so the big kid explains the world
   through the belly every night and sings the same song. When the baby arrives, that voice is the one thing the baby already knows.
   The family fills in the names, age, front door color, song and who signs the letter. No pronouns for the child or the baby.
   Mia, Theo and the family are made up. */
(window.HHBooks=window.HHBooks||{})["big-sibling"]={
 title:"{Kid} Is Going to Be a Big {Sib}",
 plot:true, forLine:"For {Kid}, who got here first", madeBy:"{Folks}", /* photos and words are the family's: HHBook plotSpots */
 sampleSpreads:17,
 spreads:[
  [{t:"back",quote:"“{Baby} has never seen a door. I have seen all of them.”",who:"{Kid}, age {Age}"},
   {t:"cover",art:"draw-cover",by:"Starring {Kid}, age {Age}",alt:"Cut-paper picture of a small child in a big armchair holding a baby, a grown-up’s hand under the baby’s head and a red heart above them"}],
  [{t:"title",sub:"A story about somebody new, and somebody who got here first"},
   {t:"tale",big:true,lines:["Somebody is coming to live at {Kid}’s house.","Somebody who has never seen a door."]}],
  [{t:"art",full:true,src:"draw-house-{DoorKey}",alt:"Cut-paper picture of a small brick house at night with a {door} front door and one window glowing"},
   {t:"tale",lines:["Not the front door. Not any door.","Never seen the moon, either. Or a sock. Or soup.","“Not even <i>soup</i>?” said {Kid}."]}],
  [{t:"tale",lines:["{Kid} had been in the world for {AgeYrs}.","{Kid} had seen hundreds of doors. {Kid} knew where the moon goes, and which slide is the fast one.","This was going to be a lot of explaining."]},
   {t:"photo",src:"photo-kid",slot:0,cap:"{Kid}, expert",alt:"A small child from behind at the top of a playground slide, with crayon doodles of stars on the photo"}],
  [{t:"art",full:true,src:"draw-belly",alt:"Cut-paper picture of a round belly with a red heart on it, a small hand resting on top and a grown-up’s hand below"},
   {t:"tale",lines:["“Where is {Baby} now?”","In there. In the dark. No windows.","{Kid} leaned in close.","“THERE IS A THING,” said {Kid}, “CALLED A DOOR.”","Something inside went bump."]}],
  [{t:"tale",img:"spot-moon",lines:["So every night, {Kid} explained the world.","On Monday, {Kid} did the moon. On Tuesday, dogs, with the noises.","On Wednesday, stairs. Stairs took a long time."]},
   {t:"tale",img:"spot-door-{DoorKey}",tallImg:true,lines:["Some things were hard to explain.","“{Door},” said {Kid}, and stopped, and thought.","“{Door} is the door.”"]}],
  [{t:"tale",lines:["On Thursday, {Kid} did the word “no.” It’s a very useful word.","On Friday, {Kid} did birthdays, and had to lie down after.","On Saturday, it rained, so {Kid} just did rain."]},
   {t:"frame",slot:2,cap:"{Kid}, explaining something",sub:"Your photo"}],
  [{t:"photo",src:"photo-room",slot:1,cap:"{Baby}’s bed. Nobody in it yet.",alt:"An empty crib by a sunny window with a folded blanket, with crayon doodles of a sun and a toy duck on the photo"},
   {t:"tale",lines:["Then there was a bed with nobody in it.","{Kid} looked it over.","“It has bars,” {Kid} told the belly. “Don’t worry. I know how to get out.”"]}],
  [{t:"tale",img:"spot-song",lines:["And every night, when {Kid} ran out of world, {Kid} sang “{Song}.”","The same song. Every night.","Nobody in there ever clapped. {Kid} sang it anyway."]},
   {t:"tale",big:true,lines:["Then one day, {Baby} came."]}],
  [{t:"art",full:true,src:"draw-cry",alt:"Cut-paper picture of a crying baby on a quilt, the cry coming out as loud colored music notes"},
   {t:"tale",lines:["{Baby} came in through the {door} door and did not even look at it. Or at {Kid}.","{Baby} cried at the light. {Baby} cried at the ceiling. {Baby} cried at a perfectly nice lamp.","It was all too big, and {Baby} had never met any of it."]}],
  [{t:"tale",lines:["The grown-ups tried rocking. They tried walking. They tried the other blanket.","“{Baby} doesn’t know anybody,” said {Kid}.","And {Kid} climbed up and sat down, the way you have to, and somebody helped with the head."]},
   {t:"tale",lines:["{Kid} leaned in close.","{Kid} did not explain anything.","{Kid} sang “{Song}.”"]}],
  [{t:"tale",big:true,lines:["And {Baby} stopped."]},
   {t:"art",full:true,src:"draw-cover",alt:"Cut-paper picture of a small child in a big armchair holding a quiet baby, a grown-up’s hand under the baby’s head"}],
  [{t:"tale",img:"spot-heart",lines:["Because there was one thing in the whole world that {Baby} already knew.","It was {Kid}."]},
   {t:"tale",lines:["{Baby} opened one eye.","{Kid} looked around the room for somewhere to start.","“Okay,” said {Kid}. “<i>That</i> is a door.”"]}],
  [{t:"reply",title:"Things {Baby} has never seen",sub:"{Kid}’s list. Cross them off as you show {Baby}, one at a time."},
   {t:"reply",title:"{Kid} explains the moon",sub:"A grown-up writes it down, word for word."}],
  [{t:"frame",slot:3,cap:"{Kid}, showing {Baby} the door",sub:"Your photo"},
   {t:"frame",slot:4,cap:"{Baby}, meeting the moon",sub:"Your photo"}],
  [{t:"reply",title:"What {Baby} thought of soup",sub:"This page can wait. Soup takes a few months."},
   {t:"frame",slot:5,cap:"{Kid}, explaining soup to {Baby}",sub:"Your photo"}],
  [{t:"note",lines:["Dear {Kid},","For {AgeYrs} you have been showing us things we had stopped looking at.","Now there’s somebody new to show. We can’t wait to hear how you explain soup.","Love, {Folks}"]},
   {t:"end",lines:["{Kid} got here first.","Good thing, too."]}]
 ]
};
