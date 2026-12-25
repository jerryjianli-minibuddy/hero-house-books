/* The Year You Were: handover notes. The age the child is leaving writes to the age that takes over ("Dear Six, you start on my birthday").
   The plot is fixed; in a real book the child's own answers fill the notes. Next year's book opens with the last note from this one.
   Ages come from vars() in site.js: {Me}, {Next}, {Prev} and the lines that change for a first book. Ava and the family are made up. */
(window.HHBooks=window.HHBooks||{})["the-year-you-were"]={
 title:"{Kid} at {Me}",
 plot:true, forLine:"For {Next}, from {Me}", madeBy:"{Kid} at {Me}, and a grown-up who wrote it down", /* HHBook.plotSpots makes the photo spots, the questions (ask) and the words from the pages below */
 sampleSpreads:17,
 spreads:[
  [{t:"back",quote:"“Noodles with nothing on them. I worked hard on this. Don’t let them change it.”",who:"{Me}, to {Next}",ask:"One line of theirs for the back cover",hint:"The best thing they said all year, exactly the way they said it."},
   {t:"cover",art:"draw-cover",by:"Book {Age} on {Kid}’s shelf",alt:"Cut-paper picture of a birthday cake, balloons and a gold paper crown"}],
  [{t:"title",sub:"Everything {Next} needs to know, by {Me}"},
   {t:"tale",lines:["Dear {Next},","You start on our birthday. From then on, {Kid} is you.","I’ve been {Me} for a whole year and I know how everything works. You’re new, so I’m leaving you notes.","A grown-up is writing them down. I’m watching to make sure they do it right."]}],
  [{t:"photo",src:"photo-birthday",slot:0,cap:"My first day",alt:"A girl from behind at a birthday cake on a kitchen table, with crayon doodles of balloons and a crown on the photo"},
   {t:"tale",lines:["This is my first day as {Me}. That’s my crown. Everybody sang to {Kid}, and I looked around, and it was me.","{PrevNote}"],ask:"What happened on the birthday they turned {Age}?",hint:"The cake, the crown, who sang, what they said when it was over."}],
  [{t:"art",full:true,src:"draw-handdryer-{DryKey}",theirs:"A picture of the thing to watch out for",alt:"Cut-paper picture of a loud hand dryer with zigzag noise lines and a small child holding both hands over their ears"},
   {t:"tale",lines:["So here is a better note.","The hand dryer is in the bathroom at the store. It sounds like a dragon with a cold.","Do not dry your hands. Wipe them on a grown-up."],ask:"What should {Next} watch out for?",hint:"Something loud, itchy or just wrong. What should {Next} do about it?"}],
  [{t:"tale",lines:["Next, food.","The best food is noodles with nothing on them. At our house they’re called {Kid} noodles.","It took me all year to get them to stop adding the green stuff. I worked hard on this, {Next}. Don’t let them start again."],ask:"What does {Next} need to know about food?",hint:"The best food, the worst food, and how to defend it."},
   {t:"art",full:true,src:"draw-noodles",theirs:"A picture of the food",alt:"Cut-paper picture of a bowl of plain buttered noodles with a fork standing straight up"}],
  [{t:"tale",lines:["Rules I found out:","You can’t wear a swimsuit to the library.","You can wear it under your clothes. Nobody has said anything yet. If they do, you’re not {Kid}."],ask:"Which rules did {Kid} find out about this year?",hint:"And is there a way around one of them?"},
   {t:"frame",slot:3,cap:"Me, not breaking a rule",sub:"Your photo"}],
  [{t:"photo",src:"photo-costume",slot:1,cap:"Me at work",alt:"A girl in a homemade mermaid tail made of a green blanket, holding a toy stethoscope, with a crayon fish and bubbles"},
   {t:"tale",lines:["When we grow up, we’re going to be a vet and a mermaid. On different days. The sign will say DR. {Kid}, and on the other days it will be wet.","I already told everybody, so please don’t change it without asking me.","My first patient was a fish. The fish is fine now."],ask:"What are they going to be when they grow up?",hint:"Ask what the job is like, and who the first customer was."}],
  [{t:"stats",title:"What I’m leaving you",rows:[["Height","3 feet 7 inches. Keep going."],["Teeth","One is missing. It was in a pancake."],["Shoes","Size 11. They won’t fit you. Sorry."],["Best friend","Noor, next door. Be nice to Noor."],["Can do","A hundred and eleventy. Start there."]],asks:["How tall is {Kid}?","What’s new with their teeth or hair?","What size are their shoes?","Who is their best friend?","How high can they count, or what else can they do?"]},
   {t:"tale",lines:["Things I didn’t finish:","Whistling. It’s almost done. It just needs the sound.","And the moon follows our car. Not other cars. Ours. Please find out why."],ask:"What didn’t they finish this year?",hint:"Something they’re still learning, or a question nobody has answered."}],
  [{t:"frame",cap:"Where everything is",sub:"{Kid} draws a map of the room here and marks the best place to hide."},
   {t:"tale",lines:["The good scissors are up high.","You’ll be able to reach them.","I’m a little jealous about that."]}],
  [{t:"tale",lines:["Words I’m leaving you: “actually.” It goes at the front of everything.","There’s another one, “whatever.” Don’t use it yet. They say “{Kid},” and that’s all they say, and there’s a look."],ask:"Which word or saying is all theirs this year?",hint:"Where do they use it, and what happens then?"},
   {t:"frame",slot:4,cap:"The look",sub:"Your photo"}],
  [{t:"photo",src:"photo-swim",slot:2,cap:"I went",alt:"A girl from behind jumping into a pool, arms out, with a crayon doodle of a medal on the photo"},
   {t:"tale",lines:["This one took the longest.","I stood on the side for a lot of days. Everybody said, “You can do it, {Kid}.” Then one day nobody said anything, and I went.","So you don’t have to be scared of the water, {Next}. I did that part for you."],ask:"What was hard this year, and they did it anyway?",hint:"This is the page you’ll both read again. What happened just before they did it?"}],
  [{t:"tale",lines:["At night the closet door goes all the way shut. Not almost.","I’ve looked, and there’s nothing in there but coats.","Shut it anyway."],ask:"What has to happen at bedtime?",hint:"The door, the light, the stuffed animal, the last question."},
   {t:"frame",slot:5,cap:"A good day. There were a lot.",sub:"Your photo"}],
  [{t:"frame",slot:6,cap:"Us, by {Me}",sub:"{Kid}’s own drawing"},
   {t:"tale",lines:["I drew this so you’ll know what we look like.","The arms are long because I was waving at you."]}],
  [{t:"frame",cap:"{Me}’s hand",sub:"Trace {Kid}’s hand here"},
   {t:"tale",lines:["Put your hand on top of mine.","If yours is bigger, that’s right. That’s what’s supposed to happen."]}],
  [{t:"tale",lines:["The grown-ups here are pretty good.","At night they come in and look at us when we’re asleep. They whisper “{Kid},” and they don’t want anything. Don’t tell them we know.","Sometimes they say, “Stop growing.” I asked. It’s not allowed."]},
   {t:"tale",lines:["So be extra nice to them on your first day.","I think they’re going to miss me.","Good luck. You’ll be good at it.","Love, {Me}"]}],
  [{t:"note",lines:["Dear {Me},","We wrote down all your notes, {Kid}. We didn’t change a word.","{MissLine}","Love, the grown-ups"]},
   {t:"art",full:true,src:"draw-cover",alt:"Cut-paper picture of a birthday cake, balloons and a gold paper crown"}],
  [{t:"reply",title:"One last note for {Next}",sub:"Ask on the night before the birthday. It will be the first page of the next book."},
   {t:"end",lines:["{Kid} was {AgeWordLow} for one whole year.","{Next} starts in the morning.","Good night, {Kid}."]}]
 ]
};
