/* Big Sister, Big Brother: one story with a fixed plot. Somebody is coming who has never seen a door, so the big kid explains the world
   through the belly every night and sings the same song. When the baby arrives, that voice is the one thing the baby already knows.
   The family fills in the names, age, front door color, song and who signs the letter. No pronouns for the baby, whose sex we never ask.
   The plot is the same at every age, but a one-year-old and a nine-year-old explain a door differently: the pages below are for ages 3 to 4,
   and "versions" holds the pages that change for the other ages (key = spread number and l or r, see versioned() in assets/book.js).
   Pictures: draw-cover-<1|3|5|8>-<girl|boy>-<light|tan|brown|deep>, draw-belly-<girl|boy>-<skin>, draw-cry-<skin>. draw-cover.webp is the 3-year-old girl for the home page.
   Mia, Theo and the family are made up. */
(window.HHBooks=window.HHBooks||{})["big-sibling"]={
 title:"{Kid} Is Going to Be a Big {Sib}",
 plot:true, forLine:"For {Kid}, who got here first", madeBy:"{Folks}", /* photos and words are the family's: HHBook plotSpots */
 sampleSpreads:17,
 spreads:[
  [{t:"back",quote:"“{Baby} has never seen a door. I have seen all of them.”",who:"{Kid}, age {Age}"},
   {t:"cover",art:"draw-cover-{KidPic}-{SkinKey}",by:"Starring {Kid}, age {Age}",alt:"Cut-paper picture of a {SexPic} of {Age} in a big armchair holding a baby, a grown-up’s hand close by and a red heart above them"}],
  [{t:"title",sub:"A story about somebody new, and somebody who got here first"},
   {t:"tale",big:true,lines:["Somebody is coming to live at {Kid}’s house.","Somebody who has never seen a door."]}],
  [{t:"art",full:true,src:"draw-house-{DoorKey}",alt:"Cut-paper picture of a small brick house at night with a {door} front door and one window glowing"},
   {t:"tale",lines:["Not the front door. Not any door.","Never seen the moon, either. Or a sock. Or soup.","“Not even <i>soup</i>?” said {Kid}."]}],
  [{t:"tale",lines:["{Kid} had been in the world for {AgeYrs}.","{Kid} had seen hundreds of doors. {Kid} knew where the moon goes, and which slide is the fast one.","This was going to be a lot of explaining."]},
   {t:"photo",src:"photo-kid",slot:0,cap:"{Kid}, expert",alt:"A small child from behind at the top of a playground slide, with crayon doodles of stars on the photo"}],
  [{t:"art",full:true,src:"draw-belly-{SexPic}-{SkinKey}",alt:"Cut-paper picture of a round belly with a red heart on it, a small hand resting on top and a grown-up’s hand below"},
   {t:"tale",lines:["“Where is {Baby} now?”","In {belly}. In the dark. No windows.","{Kid} leaned in close.","“THERE IS A THING,” said {Kid}, “CALLED A DOOR.”","Something inside went bump."]}],
  [{t:"tale",img:"spot-moon",lines:["So every night, {Kid} explained the world.","On Monday, {Kid} did the moon. On Tuesday, dogs, with the noises.","On Wednesday, stairs. Stairs took a long time."]},
   {t:"tale",img:"spot-door-{DoorKey}",tallImg:true,lines:["Some things were hard to explain.","“{Door},” said {Kid}, and stopped, and thought.","“{Door} is the door.”"]}],
  [{t:"tale",lines:["On Thursday, {Kid} did the word “no.” It’s a very useful word.","On Friday, {Kid} did birthdays, and had to lie down after.","On Saturday, it rained, so {Kid} just did rain."]},
   {t:"frame",slot:2,cap:"{Kid}, explaining something",sub:"Your photo"}],
  [{t:"photo",src:"photo-room",slot:1,cap:"{Baby}’s bed. Nobody in it yet.",alt:"An empty crib by a sunny window with a folded blanket, with crayon doodles of a sun and a toy duck on the photo"},
   {t:"tale",lines:["Then there was a bed with nobody in it.","{Kid} looked it over.","“It has bars,” {Kid} told the belly. “Don’t worry. I know how to get out.”"]}],
  [{t:"tale",img:"spot-song",lines:["And every night, when {Kid} ran out of world, {Kid} sang “{Song}.”","The same song. Every night.","Nobody in there ever clapped. {Kid} sang it anyway."]},
   {t:"tale",big:true,lines:["Then one day, {Baby} came."]}],
  [{t:"art",full:true,src:"draw-cry-{SkinKey}",alt:"Cut-paper picture of a crying baby on a quilt, the cry coming out as loud colored music notes"},
   {t:"tale",lines:["{Baby} came in through the {door} door and did not even look at it. Or at {Kid}.","{Baby} cried at the light. {Baby} cried at the ceiling. {Baby} cried at a perfectly nice lamp.","It was all too big, and {Baby} had never met any of it."]}],
  [{t:"tale",lines:["The grown-ups tried rocking. They tried walking. They tried the other blanket.","“{Baby} doesn’t know anybody,” said {Kid}.","And {Kid} climbed up and sat down, the way you have to, and somebody helped with the head."]},
   {t:"tale",lines:["{Kid} leaned in close.","{Kid} did not explain anything.","{Kid} sang “{Song}.”"]}],
  [{t:"tale",big:true,lines:["And {Baby} stopped."]},
   {t:"art",full:true,src:"draw-cover-{KidPic}-{SkinKey}",alt:"Cut-paper picture of a {SexPic} of {Age} in a big armchair holding a quiet baby, a grown-up’s hand close by"}],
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
 ],
 baseVersion:"3 to 4",
 versions:{
  /* A handful of words, and all of them useful. */
  "1 to 2":{
   "0l":{quote:"“Door.”"},
   "2r":{lines:["Not the front door. Not any door.","Not the moon. Not a dog. Not soup."]},
   "3l":{lines:["{Kid} had been in the world for {AgeYrs}.","{He} had a few words. The good ones.","“Door.” “Dog.” “Moon.” “No.”"]},
   "4r":{lines:["Where was {Baby}?","In {belly}. In the dark. No windows.","{Kid} went right up close.","“DOOR,” said {Kid}.","Something inside went bump."]},
   "5l":{lines:["So {Kid} told {Baby} about the moon.","“Moon,” said {Kid}.","{Kid} told {Baby} about dogs.","“Woof,” said {Kid}."]},
   "5r":{lines:["{Kid} told {Baby} about the {door} door.","{He} knocked on the belly, very softly.","Something inside knocked back."]},
   "6l":{lines:["{Kid} told {Baby} about “no.”","“No,” said {Kid}. “No, no, no, no, no.”","{Baby} was going to need that one."]},
   "7r":{lines:["Then there was a little bed with nobody in it.","{Kid} looked through the bars.","“Baby?” said {Kid}.","Not yet."]},
   "8l":{lines:["And every night, there was “{Song}.”","{Kid} sang the parts {he} knew. The end was loud.","Then {he} clapped."]},
   "9r":{lines:["{Baby} came in through the {door} door.","{Baby} cried at the light. {Baby} cried at the ceiling. {Baby} cried at a perfectly nice lamp.","It was all so new."]},
   "10l":{lines:["The grown-ups tried rocking. They tried walking. They tried the other blanket.","Then {Kid} climbed up and sat down, and somebody laid {Baby} across {his} lap and didn’t let go."]},
   "10r":{lines:["{Kid} leaned in close.","{He} didn’t say “door.” {He} didn’t say “moon.”","{He} sang “{Song},” the parts {he} knew."]},
   "12r":{lines:["{Baby} opened one eye.","{Kid} looked around the room for somewhere to start.","{He} pointed.","“Door,” said {Kid}."]},
   "13l":{sub:"Cross them off as you show {Baby} together, one at a time."},
   "13r":{title:"{Kid}’s words so far",sub:"A grown-up writes them down, spelled the way {Kid} says them."},
   "16l":{lines:["Dear {Kid},","For {AgeYrs} you have been pointing at things we had stopped looking at. The moon, mostly.","Now there’s somebody new to point for. You are still our baby, too. There’s room.","Love, {Folks}"]}
  },
  /* Knows how school works, so there are lessons. */
  "5 to 7":{
   "0l":{quote:"“{Baby} has never seen a door. So we’re starting with doors.”"},
   "3l":{lines:["{Kid} had been in the world for {AgeYrs}.","{He} had been to school. {He} knew where the moon goes, and which slide is the fast one.","{Baby} didn’t know any of it. {Baby} was going to need lessons."]},
   "4r":{lines:["{Baby} was in {belly}, in the dark, with no windows.","“Can {Baby} hear me?” said {Kid}.","“A little,” said the grown-ups.","{Kid} leaned in close. “LESSON ONE,” {he} said. “A DOOR.”","Something inside went bump."]},
   "5l":{lines:["So every night, {Kid} gave a lesson.","Monday was the moon. Tuesday was dogs, with the noises.","Wednesday was stairs. {Kid} drew some and held the picture up to the belly, the right way around."]},
   "5r":{lines:["Some things were hard to explain to somebody in the dark.","“Our door is {door},” said {Kid}. “{Door} is a color. A color is...”","{He} stopped. “We’ll come back to that one,” said {Kid}."]},
   "6l":{lines:["Thursday was the word “no,” and when it works. Friday was birthdays, with the song.","On Saturday, there was a test.","{Baby} kicked twice. {Kid} gave {Baby} a star."]},
   "7r":{lines:["Then there was a bed with nobody in it.","{Kid} checked it, corner by corner.","“It has bars,” {he} told the belly. “It’s not a zoo. I asked.”"]},
   "8l":{lines:["And at the end of every lesson, {Kid} sang “{Song}.”","The same song. Every night.","Nobody in there ever clapped. {Kid} decided there wasn’t room."]},
   "9r":{lines:["{Baby} came in through the {door} door and did not even look at it. After all those lessons.","{Baby} cried at the light. {Baby} cried at the ceiling. {Baby} cried at a perfectly nice lamp.","It was all too big, and {Baby} had never met any of it."]},
   "10l":{lines:["The grown-ups tried rocking. They tried walking. They tried the other blanket.","“{Baby} forgot everything I said,” said {Kid}.","But {he} sat down, all the way back, the way you have to, and held out {his} arms, and somebody helped with the head."]},
   "10r":{lines:["{Kid} leaned in close.","There was no lesson this time.","{Kid} sang “{Song}.”"]},
   "12r":{lines:["{Baby} opened one eye.","{Kid} looked around the room for somewhere to start.","“Okay,” said {Kid}. “Lesson one, again. <i>That</i> is a door.”"]},
   "13r":{sub:"In {Kid}’s own writing. Spelling doesn’t count."},
   "16l":{lines:["Dear {Kid},","We listened to every lesson. We learned a few things, too.","When you came, we were the ones who had to explain the world, and we forgot half of it. {Baby} is lucky to have you. So are we.","Love, {Folks}"]}
  },
  /* Old enough to feel silly talking to a belly, and to do it anyway. */
  "8 to 10":{
   "2r":{lines:["Not the front door. Not any door.","Never seen the moon, either. Or a sock. Or soup.","“So, nothing,” said {Kid}."]},
   "0l":{quote:"“{Baby} has never seen a door. I made some notes.”"},
   "3l":{lines:["{Kid} had been in the world for {AgeYrs}.","{He} could cook an egg. {He} knew why the moon changes shape, and how to get the good seat.","But it had been a long time since {he} had thought about doors. How do you explain a door?"]},
   "4r":{lines:["{Baby} was in {belly}, in the dark, with no windows.","“A little,” said the grown-ups, when {Kid} asked if {Baby} could hear.","{Kid} felt silly. {He} leaned in close anyway.","“Hi,” said {Kid}. “So. There’s a thing called a door.”","Something inside went bump."]},
   "5l":{lines:["So every night, {Kid} explained the world.","On Monday, {he} did the moon, and how far away it is. On Tuesday, {he} did dogs, and did the noises quietly.","On Wednesday, stairs. Stairs are strange, once you have to explain them."]},
   "5r":{lines:["Some things were harder than they looked.","“The front door is {door},” said {Kid}. “{Door} is like...”","Like what? {He} tried four ways. “You’ll see,” said {Kid}."]},
   "6l":{lines:["On Thursday, {Kid} did school. On Friday, {he} did lunch, which is its own subject.","On Saturday, {he} did the family: who hums, who loses the keys, and who to ask for the last bite.","On Sunday, it rained, so they just listened to that."]},
   "7r":{lines:["Then there was a bed with nobody in it.","It was a lot smaller than {Kid}’s.","“You get bars,” {he} told the belly. “Everybody gets bars at first. It’s fine.”"]},
   "8l":{lines:["And every night, at the end, {Kid} sang “{Song}.”","{He} was much too old for it. {He} sang it anyway, the whole thing.","Nobody in there ever clapped."]},
   "10l":{lines:["The grown-ups tried rocking. They tried walking. They tried the other blanket.","“Can I try?” said {Kid}.","{He} sat down, all the way back, and held {Baby} with one hand under the head. A grown-up sat close and didn’t need to help."]},
   "10r":{lines:["The whole room was listening.","{Kid} leaned in close and didn’t explain anything.","{He} sang “{Song}.”"]},
   "13r":{sub:"In {Kid}’s own words. {Baby} will want to read this one day."},
   "16l":{lines:["Dear {Kid},","For {AgeYrs} you have been showing us things we had stopped looking at.","{Baby} won’t remember who sang, or how quiet the room got. We will. When {Baby} is old enough, you tell it. Start with the door.","There’s a new baby in this house. There’s still only one you.","Love, {Folks}"]}
  }
 }
};
