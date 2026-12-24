/* All About Our Pet: one story with a fixed plot. Everything the pet does that looks silly turns out to be one job: counting the family.
   The clues (the crying, the couch, the window, the door) all come back at the end. One text for both editions: {Has}, {Now1}, {Now2} and
   {EndLines} switch for Forever. The family fills in the name, how many people the pet counts, the worst crime and the years. Biscuit is made up. */
(window.HHBooks=window.HHBooks||{})["our-pet"]={
 title:"{Title}",
 plot:true, forLine:"For everybody {Pet} counted", madeBy:"{Pet}’s family", /* photos and words are the family's: HHBook plotSpots */
 sampleSpreads:17,
 /* the paper pictures the family's own pet stands in, cut out of their photo (assets/cutout.js); measured on a page 952 wide. The empty scenes come from tools/cutout/make-scenes.py.
    A page names its scene with world:, eg: is the same page with our example dog, and from: borrows another page's photo. */
 worlds:{
  box:{bg:"our-pet/world-box",front:"our-pet/world-box-front",cx:468,lip:606,foot:880,w:430,h:395,dip:8},
  door:{bg:"our-pet/world-door",cx:584,foot:862,w:350,h:680},
  house:{bg:"our-pet/world-house",cx:476,foot:815,w:620,h:310}},
 spreads:[
  [{t:"back",quote:"“{Pet} {Has} one job. Nobody gave it to {him}.”",who:"The family"},
   {t:"cover",needs:"The best one you have of {Pet}. This book needs it: ours is a photo of our example dog.",art:"pet-cover",world:"box",eg:"eg-box",by:"{Sub}",alt:"A real photo of a scruffy little {kind}, cut out and popping up from a cardboard box made of cut paper"}],
  [{t:"title",sub:"{Sub}"},
   {t:"tale",big:true,lines:["{Pet} {Has} a job.","We didn’t give it to {him}. It took us a long time to find out what it was."]}],
  [{t:"photo",src:"photo-first",slot:0,cap:"The first night",alt:"A small {kind} asleep in a cardboard box lined with a blanket, with crayon doodles of stars on the photo"},
   {t:"tale",lines:["The first night, {he} was smaller than a shoebox, and {he} cried.","We thought {he} was cold, so we brought a blanket. {He} cried.","We thought {he} was hungry. {He} ate everything. Then {he} cried."]}],
  [{t:"tale",lines:["So somebody lay down on the kitchen floor, next to the box.","One ear came up. Then the other.","{Pet} looked over the edge, and looked again, as if {he} were checking something.","Then {he} went to sleep."]},
   {t:"art",full:true,src:"draw-box",alt:"Cut-paper picture of a cardboard box with two little ears poking out of the top"}],
  [{t:"art",full:true,src:"draw-name",alt:"Cut-paper picture of a list of names on paper, all crossed out except one, circled in red"},
   {t:"tale",lines:["We made a list of names and read them out loud.","{He} didn’t answer. {He} was busy. {He} was looking at us, one at a time.","Then somebody said “{Pet},” and one ear went up, and that was that."]}],
  [{t:"tale",lines:["{Pet} picked {his} own spot on the couch.","It wasn’t the soft end. It was the other end.","We never understood it. All you can do from there is see both doors."]},
   {t:"photo",src:"photo-spot",slot:1,cap:"The spot",alt:"A {kind} curled up in a patch of sunlight on a couch cushion, with crayon sun rays drawn on the photo"}],
  [{t:"art",full:true,src:"draw-crime",alt:"Cut-paper picture of an empty plate with crumbs and a tail disappearing off the edge"},
   {t:"tale",lines:["And yes, there was the matter of {crime}.","{Pet} never answered our questions about that day.","{He} only gave us a look, as if {he} had been passing through the kitchen on {his} way to check on somebody."]}],
  [{t:"photo",src:"photo-window",slot:2,cap:"Watching the birds, we thought",alt:"A {kind} looking out a front window from the back of a couch, with a crayon bird doodled outside"},
   {t:"tale",lines:["Every day, we left. School. Work. The store.","Every day, {Pet} climbed up and looked out the window until we came back.","We told people {he} liked the birds."]}],
  [{t:"tale",lines:["Then one night somebody couldn’t sleep, and saw {him}.","{Pet} came down the hall in the dark. {He} stopped at a door and looked in. Then {he} went to the next one, and looked in there.","{He} wasn’t lost. {He} was counting."]},
   {t:"tale",big:true,lines:["{CountLine}","All here.","And {he} lay down."]}],
  [{t:"tale",lines:["That was {Pet}’s job.","The spot on the couch was for keeping count.","The window was for when the number was wrong.","And this was for when it was right again."]},
   {t:"art",full:true,src:"draw-hello",world:"door",from:"cover",eg:"eg-door",alt:"The photo of the same {kind}, cut out and waiting in a red paper doorway"}],
  [{t:"tale",lines:["After that, we saw it everywhere.","On the stairs, {Pet} waited for whoever was last.","When we had company, {he} counted them, too, and looked worried until they went home."]},
   {t:"frame",slot:3,cap:"On duty",sub:"Your photo"}],
  [{t:"frame",slot:4,cap:"One sock, borrowed",sub:"Your photo"},
   {t:"tale",lines:["Once, one of us went away for a week.","{Pet} took a sock out of the laundry and slept with it.","We thought it was about the sock."]}],
  [{t:"tale",lines:["{Pet} never counted the vacuum.","We asked {him} to be fair about it. {He} left the room."]},
   {t:"frame",slot:5,world:"house",eg:"eg-house",cap:"Off duty",sub:"Your photo",alt:"A real photo of a sleeping {kind}, cut out and curled up in front of a little paper house at night"}],
  [{t:"tale",img:"spot-face",example:true,lines:["{Pet} had counted on the first night, too, in the box in the kitchen.","{He} got as far as one.","That was why {he} cried."]},
   {t:"tale",img:"spot-ears",lines:["Then somebody lay down on the floor.","Two."]}],
  [{t:"tale",lines:["{Now1}","{Now2}"]},
   {t:"tale",big:true,lines:["{CountLine}","{EndLine}"]}],
  [{t:"frame",slot:6,cap:"Everybody {Pet} counted",sub:"Your photo"},
   {t:"reply",title:"How we knew {he} liked us best",sub:"Everybody gets one line. Everybody will be sure it was them."}],
  [{t:"reply",title:"Signed, the count",sub:"Sign your name. If you ever slept on the kitchen floor, say so."},
   {t:"end",lines:["{LastNote}"]}]
 ]
};
