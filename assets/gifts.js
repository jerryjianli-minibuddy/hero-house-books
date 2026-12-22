/* Hero House Books gift lineup. Test site: every person, quote and drawing here is made up.
   Sample text uses {Tokens} filled from the names a shopper types; defaults come from each field's def. */
window.HHGifts=[
{
 id:"fridge-gallery", artUp:60, gcopy:true, sibIdx:1, sib:["A gallery for {Kid}\u2019s brother, sister or cousin","Their own art book, same frames and layout."], look:4, photo:"An open hardcover book of a child's crayon drawings on a kitchen table, next to the closed book with a rainbow cat on the cover, and a fridge full of drawings behind", name:"My First Art Book", short:"Maya's Year in Art",
 tags:["kids","parents","grandparents"], forLine:"For the artist, and the grandparents who want copies", card:"kidRocket",
 tagline:"Snap their school art all year. We turn it into a private online gallery and, in June, a hardcover book of the year.",
 price:69, priceNote:"40-page hardcover, up to 60 pieces, online gallery included",
 pair:[["A copy for the grandparents","The same book of {Kid}'s year, for Grandma and Grandpa's shelf."],["A book for a brother or sister","Each kid gets their own year in art."]],
 facts:[["Who buys it","Parents, often with grandparents chipping in"],["The moment","End of the school year, or a birthday"],["Best for kids aged","2 to 12"],["You see it first","Every page, with one free round of changes"]],
 fit:{occ:["schoolyear","birthday","holidays","grandparent","just"],to:["child","grandma","grandpa","mom","dad"],from:["me","mekids","family"],ages:[2,12]},
 time:{collect:2,make:3,needs:"phone photos of the art you've kept, and a word or two about any favorites"},
 fields:[{k:"Kid",label:"Artist's name",def:"Maya"},{k:"Age",label:"Artist's age",type:"number",min:2,max:14,def:5}],
 why:"Every family has the same pile on the counter and the same guilt about the recycling bin. This keeps the piece without keeping the paper, and it gives the grandparents a link they'll open every week. Rivals charge $99 to $175 and most want you to mail the originals in a box.",
 how:[["Snap it","Take a phone photo of each piece as it comes home. Add what they said about it if you like."],["We clean it up","We straighten, crop and color-correct each photo so it looks like a gallery print."],["Share the gallery","Grandparents get a private link, grouped by school year."],["Get the book","In June, or whenever you're ready, we design the year into a hardcover."]],
 inside:["Each piece on its own page or paired by theme","Your child's title and what they said about it","A school-year index at the back","A matching online gallery to share"],
 faq:[["Do I mail in the art?","No. Phone photos are enough. Originals stay home."],["Who can see the gallery?","Only people you send the private link to."],["Can I add more than 60 pieces?","Yes, extra pages are added at cost."]],
 sample:{title:"{Kid}'s Year in Art", caption:"Sample book. {Kid} and the art are made up.", link:["See a sample online gallery","../gallery/maya.html"], spreads:[
  [{art:"kidRocket"},{html:`<h4>{Kid}'s Big Year</h4><p class="small">{Grade}, Room 12</p><p>31 drawings, 4 paintings and 1 macaroni necklace (photographed).</p>`}],
  [{art:"kidCat"},{html:`<p class="who">Rainbow Cat, September</p><p class="said">"She is rainbow because she ate a rainbow."</p><p class="small">{Kid}, age {Age}</p>`}],
  [{art:"kidDino"},{art:"kidHouse"}],
  [{html:`<p class="who">{Kid} at the end of {Grade}</p><p><b>Favorite color:</b> purple, "but sparkly."</p><p><b>Best thing I made:</b> "The dinosaur. He likes tacos."</p>`},{art:"kidFamily"}]
 ]}
},
{
 id:"in-my-words", gcopy:true, sib:["Same book by {Kid}\u2019s brother, sister or cousin","Same questions about {Rel}, their own answers and drawings."], book:true, fillDemo:{raw:"photo-steps-raw",done:"photo-steps"}, bookNote:"Leo, his dad, the answers and the drawings are made up.", photo:"The hardcover book Dad, According to Leo propped on a sunny kitchen table, with a second copy open to a crayon drawing and a box of crayons", name:"In My Words", short:"Dad, According to Leo",
 tags:["parents"], forLine:"For Mom, Dad or a grandparent, from the kids", card:"kidDad",
 tagline:"Your child describes Mom, Dad or a grandparent in their own words. Every answer goes in the book exactly as they said it, next to their own drawings.",
 price:49, priceNote:"Hardcover, 8.5 × 8.5 in, about 26 pages, free shipping on two books",
 pair:[["A copy for {Copy}","The same book, so {Copy} can keep one too."],["A second book about {Other}","{Kid} answers a new set of questions about {Other}. Another 15 minutes, a whole new book."]],
 facts:[["Who buys it","The other parent, or a grandparent"],["The moment","Mother's Day, Father's Day, a birthday"],["Best for kids aged","3 to 12"],["You see it first","Every page, with one free round of changes"]],
 fit:{occ:["mothers","fathers","birthday","holidays","lunar","grandparent","just"],to:["mom","dad","grandma","grandpa"],from:["kids","mekids","family"],ages:[3,12]},
 time:{collect:3,make:3,needs:"15 minutes of your child answering questions on your phone, 6 to 10 of their drawings and up to 4 family photos"},
 fields:[{k:"Rel",label:"The book is about",type:"select",opts:["Dad","Mom","Grandpa","Grandma"],def:"Dad"},{k:"Kid",label:"Child's name",def:"Leo"},{k:"Age",label:"Child's age",type:"number",min:2,max:14,def:6}],
 why:"Nobody else can write this book. A six-year-old's answer to \"What does Dad do when you're scared?\" is the kind of thing a parent forgets in a year and wants back for the rest of their life. We don't improve the words, and the drawings stay exactly as wonky as they were.",
 how:[["Get 20 questions","We send a short list made for their age: what's Dad's job, what makes him laugh, what do you want to tell him."],["Record 15 minutes","Ask them on your phone, video or voice, in one go or over a week. Send the recordings, 6 to 10 of their drawings and up to 4 family photos."],["We write nothing","We type their answers word for word, pick the best 12 to 14, draw crayon doodles on your photos and design the book around their art."],["See it first","You get every page to check and one free round of changes before we print."]],
 inside:["A cover with their drawing of the person","Their best 12 to 14 answers, word for word","Their drawings, cleaned up but never redrawn","Your family photos, with crayon doodles drawn on them","Their handprint, and a last page: \"What do you want to tell them?\"","A blank page at the back for the grown-up to write back"],
 faq:[["What if my child is shy?","Short sessions work best. Most families record 3 or 4 short chats over a week. Silly answers are the best ones."],["Can two kids share one book?","Yes. Each answer is signed with who said it, up to 3 kids."],["Do you use AI to write it?","No. Every word is your child's. A person on our team lays out the book."]],
 sample:{title:"{Rel}, According to {Kid}", caption:"Sample book. {Kid}, {Rel} and the drawings are made up.", spreads:[
  [{art:"kidDad"},{html:`<h4>{Rel}, According to {Kid}</h4><p class="small">Words by {Kid}, age {Age}. Drawings by {Kid}.</p><p>Everything in this book is exactly what {Kid} said.</p>`}],
  [{html:`<p class="who">What is your {rel}'s job?</p><p class="said">"{He} fixes computers. And {he} fixes me when I fall off my bike."</p><p class="who">What does {Rel} cook best?</p><p class="said">"Pancakes shaped like a T-rex. They look like a potato."</p>`},{art:"kidPancakes"}],
  [{art:"kidHeart"},{html:`<p class="who">How much do you love {Rel}?</p><p class="said">"More than a hundred thousand. And also the moon."</p>`}],
  [{html:`<p class="who">What does {Rel} do when you're scared?</p><p class="said">"{He} sits on the floor by my bed until I'm asleep. {He} thinks I don't know {he}'s there, but I know."</p>`},{art:"kidSun"}],
  [{html:`<p class="who">What do you want to tell {Rel}?</p><p class="said">"Can we go to the lake again. I'll be brave with the worms this time."</p>`},{html:`<p class="small">Recorded at the kitchen table, April 2027.</p><p class="small">{Kid}, age {Age}.</p>`}]
 ]}
},
{
 id:"two-sides", book:true, fillDemo:{raw:"photo-early-raw",done:"photo-early"}, bookNote:"Marcus, Dana, their answers and their photos are made up.", upload:{coverWhat:"one cover picture",coverBtn:"Add a cover picture",coverDone:"Your picture is on the cover. In a real book an artist can turn it into a watercolor sketch.",doneAlt:"The same photo with a few white ink doodles drawn on it",doneSub:"A few ink doodles drawn to fit your picture.",pageSub:"Right next to both of your answers."}, photo:"The book Two Sides of Us on a linen sofa, with a copy open to watercolor sketches of a first date and two coffee mugs beside it", name:"Two Sides of Us", short:"Marcus and Dana, Ten Years",
 tags:["partner"], forLine:"For a husband, wife or partner, or for your parents' anniversary", card:"couple",
 tagline:"You both answer the same questions, separately. The book puts your answers side by side, and neither of you sees the other's until it's opened.",
 price:49, priceNote:"Hardcover, 32 pages, free shipping on two books",
 pair:[["A copy for each of you","The same book, one for each nightstand."],["Two Sides for your parents","Their own how-we-met book, for their anniversary."]],
 facts:[["Who buys it","One partner, or grown kids for their parents"],["The moment","An anniversary, a wedding, Valentine's Day"],["Works for","Any couple, any number of years"],["You see it first","Every page, with one free round of changes"]],
 fit:{occ:["anniversary","valentines","birthday","just"],to:["partner","parents"],from:["me","family"]},
 time:{collect:7,make:3,needs:"both of you answering 15 questions separately; a friend can ask your partner if it's a surprise"},
 fields:[{k:"A",label:"First partner",def:"Marcus"},{k:"B",label:"Second partner",def:"Dana"},{k:"Years",label:"Years together",type:"number",min:1,max:75,def:10}],
 why:"Most couple books are a story about a generic pair with your names pasted in. This one is the two of you disagreeing about who said \"I love you\" first. The gap between the two answers is where the laughing and the crying happen.",
 how:[["Two private links","Each of you gets 15 questions. If it's a surprise, a friend asks your partner for you."],["Answer in your own words","Type or record. Long or short, funny or serious."],["We pair the answers","Same question, two sides, one spread. We add a small drawing for each chapter."],["Open it together","It arrives sealed with a note: open on the day."]],
 inside:["How you met, told twice","The most \"us\" thing you do","What I've never told you","A blank last page to write the next chapter"],
 faq:[["Can I do it without my partner knowing?","Yes. A friend or family member can send them the questions as a \"fun quiz\"."],["Can it be for my parents' 50th?","Yes. Grown kids gather both parents' answers, often over a phone call each."]],
 sample:{title:"Two Sides of Us", caption:"Sample book. {A} and {B} are made up.", spreads:[
  [{art:"couple"},{html:`<h4>Two Sides of Us</h4><p class="small">{A} and {B}, {Years} years</p><p>We asked them the same questions, separately. Neither has seen the other's answers until now.</p>`}],
  [{html:`<p class="who">When did you know? {A}</p><p class="said">"Our second date. {B} got a parking ticket and laughed so hard there were tears. I thought: I want to be near that."</p>`},{html:`<p class="who">When did you know? {B}</p><p class="said">"Month four. {A} drove three hours with soup when I had the flu. The soup was bad. I stayed anyway."</p>`}],
  [{art:"cafe"},{html:`<p class="who">The most "us" thing we do</p><p><b>{A}:</b> "Sunday pancakes."</p><p><b>{B}:</b> "Fight about the thermostat, then share a blanket."</p>`}],
  [{html:`<p class="who">What I've never told you. {A}</p><p class="said">"I still keep the parking ticket in my wallet."</p>`},{html:`<p class="who">What I've never told you. {B}</p><p class="said">"When you nap on the couch, I check that you're breathing. Every time."</p>`}]
 ]}
},
{
 id:"grandpas-stories", look:3, photo:"The book Grandpa Walt's Stories on an old oak table, with a copy open to a pencil drawing of a pickup truck and an old farmhouse photo", name:"Tell Me When You Were Little", short:"Grandpa Walt's Stories",
 tags:["grandparents"], forLine:"For a grandparent, and for the grandkids after", card:"porch",
 tagline:"A grandparent tells us six stories, one a week, by phone. We turn them into an illustrated hardcover, with a code on each chapter to hear their voice.",
 price:89, priceNote:"Hardcover, 40 pages, voice recordings kept online",
 pair:[["A copy for another family","The same stories, so each grown child's house has one."],["{Spouse}'s stories too","A second book of stories, in {Spouse}'s own voice."]],
 facts:[["Who buys it","Grown kids, for their parent and their own kids"],["The moment","A grandparent's birthday, the holidays, a big anniversary"],["Works for","Any grandparent or older parent who can talk on the phone"],["You see it first","Every page, with one free round of changes"]],
 fit:{occ:["birthday","holidays","lunar","grandparent","mothers","fathers","just"],to:["grandma","grandpa","mom","dad"],from:["me","family","mekids"]},
 time:{collect:42,make:5,needs:"your grandparent free for six short phone calls, one a week, and a few old photos"},
 fields:[{k:"Elder",label:"What the grandkids call them",def:"Grandpa Walt"},{k:"Role",label:"They are a",type:"select",opts:["Grandpa","Grandma"],def:"Grandpa"},{k:"Grandkid",label:"Grandchild's name",def:"Noah"}],
 why:"The stories a grandparent tells at dinner are gone the day they are. Memoir services ask an 80-year-old to type answers for a year. This asks them to talk, which they're already good at, and keeps their actual voice for the grandkids.",
 how:[["Pick six questions","From our list or your own: the house they grew up in, how they met, the worst job they ever had."],["One call a week","Each week they call a number and tell one story. No app, no typing."],["We write it up","We tidy the transcript but keep their words and their way of saying things."],["Illustrated and printed","Each chapter gets a drawing from an old photo you send, plus a code that plays their voice."]],
 inside:["Six chapters in their own voice","A drawing for each chapter, made from your old photos","A code on each chapter that plays the recording","A family page for photos and dates"],
 faq:[["What if they ramble?","Good. We keep the best of it and the recording keeps all of it."],["Can more than one grandparent take part?","Yes, as a pair book. Each story is signed."],["How long are the recordings kept?","We'd keep them online for at least 10 years, and give you the files."]],
 sample:{title:"{Elder}'s Stories", caption:"Sample book. {Elder}, {Grandkid} and the photo are made up.", spreads:[
  [{art:"porch"},{html:`<h4>Tell Me When You Were Little</h4><p class="small">{Elder}'s stories, told for {Grandkid}</p><p>Six Sundays, six phone calls, one book.</p>`}],
  [{art:"oldPhoto"},{html:`<p class="who">Chapter 2. The summer of 1974</p><p>"Your {spouse} and I had eleven dollars and a car with no reverse gear. So we only went places we could drive straight through. That's how we ended up in Galveston."</p><p class="small">Scan to hear {Elder} tell it.</p>`}],
  [{html:`<p class="who">Chapter 5. What I'd tell you at sixteen, {Grandkid}</p><p>"Learn to change a tire. Write thank-you notes by hand. And when you're wrong, say so fast. Being wrong slow is what costs you."</p>`},{art:"kitchen"}]
 ]}
},
{
 id:"the-year-you-were", gcopy:true, series:true, sibIdx:1, sib:["Same book starring {Kid}\u2019s brother, sister or cousin","Their own year, with the same look and keepsake pages."], look:4, photo:"The book Ava at Five on a party table with balloons and cake, with a copy open to a number five made of balloons", name:"The Year You Were Five", short:"Ava at Five",
 tags:["kids"], forLine:"For a child's birthday, from parents or grandparents", card:"cake",
 tagline:"One small book every birthday: what they said, loved and feared that year, and a letter from you. By eighteen it's a shelf of who they were.",
 price:49, priceNote:"Hardcover, 32 pages, free shipping on two books",
 pair:[["A copy for the grandparents","The same book of {Kid} at {AgeWord}, for Grandma and Grandpa."],["One for a brother or sister","Each kid gets their own year."]],
 facts:[["Who buys it","Parents, and grandparents who want to start the shelf"],["The moment","Every birthday, from the first to the eighteenth"],["Ages","0 to 18, one book a year"],["You see it first","Every page, with one free round of changes"]],
 fit:{occ:["birthday","baby"],to:["child"],from:["me","family"],ages:[0,18]},
 time:{collect:5,make:3,needs:"their answers to a few questions for their age, a few photos or drawings, and a letter from you"},
 fields:[{k:"Kid",label:"Child's name",def:"Ava"},{k:"Age",label:"Age this birthday",type:"number",min:0,max:18,def:5}],
 why:"Parents swear they'll remember the funny things. They don't. One book a year, same size, numbered on the spine, becomes the most important shelf in the house. No subscription: we just send a reminder a month before the birthday.",
 how:[["We send a reminder","A month before the birthday, with this year's questions for their age."],["Fill it in over a week","Their answers, a few photos or drawings, and a letter from you."],["We design that year","Same layout every year so the books match, with that year's colors."],["Add it to the shelf","The spine shows their name and age."]],
 inside:["\"At five, Ava says\": best food, scariest thing, what I'll be","Things they learned this year","Their drawing of themselves at that age","A letter from you, to read when they're grown"],
 faq:[["Is this a subscription?","No. You order each year if you want to. We only send a reminder."],["Can I start at 7 and go back?","Yes. You can make earlier years from what you remember and your photos."],["What about a new baby?","Book zero, The Year You Were Born, is filled in by you: the day they arrived, the first weeks, a letter."]],
 sample:{title:"{Kid} at {AgeWord}", caption:"Sample book. {Kid} and the family are made up.", spreads:[
  [{art:"cake{Age}"},{html:`<h4>The Year You Were {AgeWordCap}</h4><p class="small">{Kid}, book {Age} of the shelf</p><p>{Candles}.</p>`}],
  [{html:`<p class="who">At {AgeWord}, {Kid} says</p><p><b>Best food:</b> "Noodles with nothing on them."</p><p><b>Scariest thing:</b> "The hand dryer at the store."</p><p><b>When I grow up:</b> "A vet and a mermaid, on different days."</p>`},{art:"kidCat"}],
  [{art:"beach"},{html:`<p class="who">Things {Kid} learned this year</p><p>To swim without the noodle. To whistle, almost. That the moon follows the car.</p>`}],
  [{html:`<p class="who">Dear {Kid}</p><p>"This was the year you started reading signs out loud, every sign, everywhere. Please never stop. Love, Mom and Dad."</p>`},{art:"kidSun"}]
 ]}
},
{
 id:"big-sibling", gcopy:true, sibIdx:1, sib:["A book for another big kid","Each big brother or sister gets their own book, with their own photos and jobs."], photo:"The book Mia Is Going to Be a Big Sister on a nursery dresser, next to a mint baby blanket and a stuffed bunny", name:"Big Sister, Big Brother", short:"Mia Is Going to Be a Big Sister",
 tags:["kids","grandparents"], forLine:"For a child about to become a big sister or brother", card:"bigSib",
 tagline:"A book that stars your child, not a cartoon family: their photos, their room, the new baby's real name and the jobs only a big sister or brother can do. Read it together before the baby comes.",
 price:49, priceNote:"Hardcover, 8.5 × 8.5 in, 32 pages, free shipping on two books",
 pair:[["A copy for {Copy}","The same book, so {Kid} can read it at Grandma and Grandpa's too."],["A book for another big kid","Each big brother or sister gets their own book, with their own photos and jobs."]],
 facts:[["Who buys it","Parents, and grandparents getting ready too"],["The moment","The months before a new baby, any time of year"],["Best for kids aged","1 to 8"],["You see it first","Every page, with one free round of changes"]],
 fit:{occ:["baby","just"],to:["child"],from:["me","family"],ages:[1,8]},
 time:{collect:2,make:3,needs:"8 to 12 photos of your child, the baby's name or nickname, and a photo of the baby's room or a sonogram if you like"},
 fields:[{k:"Kid",label:"Big kid's name",def:"Mia"},{k:"Sib",label:"Becoming a big",type:"select",opts:["Sister","Brother"],def:"Sister"},{k:"Baby",label:"Baby's name or nickname",def:"Theo"},{k:"Age",label:"Big kid's age",type:"number",min:1,max:10,def:3}],
 why:"A new baby is the biggest change in a small child's life, and most books about it star somebody else's family. This one shows your child in your house, uses the baby's real name and gives them a job. Grandparents usually want a copy to read at their house too.",
 how:[["Send photos","8 to 12 of your child, and the baby's room or a sonogram if you like. Tell us the baby's name, or a nickname for now."],["Pick their jobs","Choose the big sister or brother jobs that fit your child: singing the song, finding the pacifier, showing the baby how to laugh."],["We make the book","Your photos, with crayon doodles drawn on them, and your family's own words for Mom, Dad or Grandma."],["See it first","You get every page to check and one free round of changes before we print."]],
 inside:["A cover with your child holding the baby, from your photo","What your house is like now, with them in it","What babies are like: tiny, loud, no teeth","The jobs only a big sister or brother can do","\"Our hearts don't split, they get bigger\"","A page for them to draw the baby's first picture"],
 faq:[["We haven't picked a name yet.","Use a nickname or just \"the baby\". You can send the real name before we print."],["The baby is already here.","Even better. We use photos of the two of them together."],["We call each other different names.","Tell us. Mama, Papa, two moms, a grandma who lives with you: the book uses your family's words."],["Do you use AI to write it?","No. A person on our team writes it around your child and your family, and you check every page."]],
 sample:{title:"{Kid} Is Going to Be a Big {Sib}", caption:"Sample book. {Kid}, {Baby} and the family are made up.", spreads:[
  [{art:"bigSib",arg:"{Sib}"},{html:`<h4>{Kid} Is Going to Be a Big {Sib}</h4><p class="small">Starring {Kid}, age {Age}. Coming soon: {Baby}.</p><p>This is a true story about our family, and it's mostly about {Kid}.</p>`}],
  [{art:"kidHouse"},{html:`<p class="who">Right now</p><p>{Kid} is the only kid at our house. {Kid} likes the big slide, dinosaurs and pancakes shaped like the letter {Initial}.</p><p>Soon, a very small person is moving in.</p>`}],
  [{html:`<p class="who">What babies are like</p><p>{Baby} will be tiny. {Baby} won't walk, talk or eat pancakes. {Baby} will cry sometimes, because that's how babies talk.</p><p>{Baby} will already love {Kid}'s voice.</p>`},{art:"kidBaby"}],
  [{art:"kidSun"},{html:`<p class="who">Jobs only a big {sib} can do</p><p>Sing the song that makes {Baby} stop crying. Find the lost sock. Show {Baby} how to laugh. Hold {Baby} with a grown-up, very gently.</p>`}],
  [{html:`<p class="who">One more thing, {Kid}</p><p class="said">"Hearts don't split when a baby comes. They get bigger. We loved you first, and that never changes."</p><p class="small">Love, Mom and Dad</p>`},{art:"kidHeart"}]
 ]}
},
{
 id:"our-pet", photo:"The book All About Biscuit on a living room rug, with a copy open to drawings of a golden puppy, next to a dog toy and leash", name:"All About Our Pet", short:"All About Biscuit",
 tags:["parents","kids"], forLine:"For a dog or cat the family loves, or one you're missing", card:"pet",
 tagline:"Send photos of your dog or cat and a few answers. We make a funny, true book about them: the favorite spot, the worst crime, the way they say hello. A gentle Forever edition remembers a pet you've lost.",
 price:49, priceNote:"Hardcover, 8.5 × 8.5 in, 32 pages, free shipping on two books",
 pair:[["A copy for another family member","The same book, for a grown kid, a grandparent or the pet sitter who loved {Pet} too."],["A book for your other pet","{Pet}'s housemate gets a book of their own."]],
 facts:[["Who buys it","Pet families, and friends of someone who just lost a pet"],["The moment","A gotcha day, the holidays, or saying goodbye"],["Works for","Dogs and cats, any age"],["You see it first","Every page, with one free round of changes"]],
 fit:{occ:["pet","birthday","holidays","just"],to:["family","child","friend","partner","parents","mom","dad"],from:["me","mekids","kids","family","group"]},
 time:{collect:2,make:3,needs:"10 to 20 photos of your pet and a few answers about them"},
 fields:[{k:"Pet",label:"Pet's name",def:"Biscuit"},{k:"Kind",label:"Dog or cat",type:"select",opts:["Dog","Cat"],def:"Dog"},{k:"Sex",label:"Boy or girl",type:"select",opts:["Boy","Girl"],def:"Boy"},{k:"Ed",label:"Edition",type:"select",opts:["All About","Forever (in memory)"],def:"All About"},{k:"Years",label:"Years with you",type:"number",min:1,max:25,def:9}],
 why:"Most families have hundreds of pet photos and nowhere to put them but a phone. This puts the best ones on a shelf, with the stories that go with them. And when a pet dies, the Forever edition gives the family something to hold that isn't another sympathy card.",
 how:[["Send photos","10 to 20 of your pet, the silly ones too."],["Answer a few questions","Favorite spot, worst crime, how they say hello, the nickname only your house uses."],["We make the book","A person on our team writes it around your answers, with crayon doodles drawn on your photos."],["See it first","You get every page to check and one free round of changes before we print."]],
 inside:["A cover with your pet, from your photo","The day they came home","Favorite spot, favorite toy, worst crime","How they say hello","A page of the family's best photos","In the Forever edition, a gentle last page and room for everyone to write a memory"],
 faq:[["Is the Forever edition sad?","Mostly it's happy, because it's about their whole life. Only the last page says goodbye, gently, in your family's words."],["Can I send it to a friend who lost a pet?","Yes. A few photos and the pet's name are enough. Leave the questions you can't answer blank, and we keep the book to what you know."],["What about other animals?","Dogs and cats first. Tell us about your rabbit and we'll see."],["Do you use AI to write it?","No. A person on our team writes it from your answers, and you check every page."]],
 sample:{title:"{Title}", caption:"Sample book. {Pet} and the family are made up.", spreads:[
  [{art:"pet",arg:"{Kind}"},{html:`<h4>{Title}</h4><p class="small">{Sub}</p><p>{Intro}</p>`}],
  [{art:"kidHouse"},{html:`<p class="who">The day {he} came home</p><p>{Pet} was smaller than a shoebox and cried the whole way home. By bedtime {he} had picked a spot on the couch, and {he} has kept it for {YearsTxt}.</p>`}],
  [{html:`<p class="who">Things {Pet} loves</p><p>{Loves}</p><p class="who">Worst crime</p><p>{Worst}</p>`},{art:"kidHeart"}],
  [{art:"pet",arg:"{Kind}"},{html:`<p class="who">{LastQ}</p><p class="said">"{LastA}"</p><p class="small">{LastNote}</p>`}]
 ]}
},
{
 id:"far-youve-come", gcopy:true, photo:"The book Look How Far You've Come, Nia on a desk with a graduation cap and flowers, with a copy open to watercolors of a girl walking to school", name:"Look How Far You've Come", short:"Look How Far You've Come, Nia",
 tags:["kids","parents"], forLine:"For a graduate, from preschool to high school", card:"grad",
 tagline:"One photo from every year, from the very first to the last, with a line about who they were that year. It ends with a letter from you. For preschool, kindergarten, 8th grade and high school graduations.",
 price:49, priceNote:"Hardcover, 8.5 × 8.5 in, 32 pages, free shipping on two books",
 pair:[["A copy for {Copy}","The same book, so {Copy} can see every year too."],["A book for a classmate","A best friend graduating the same day. Same book, their photos."]],
 facts:[["Who buys it","Parents, and grandparents who kept every school photo"],["The moment","Graduation day, and the summer before the next school"],["Works for","Preschool, kindergarten, 8th grade and high school"],["You see it first","Every page, with one free round of changes"]],
 fit:{occ:["graduation","schoolyear"],to:["child"],from:["me","mekids","family"],ages:[4,18]},
 time:{collect:2,make:3,needs:"one photo from each year (the school picture is fine) and a short letter from you"},
 fields:[{k:"Kid",label:"Graduate's name",def:"Nia"},{k:"Stage",label:"Graduating from",type:"select",opts:["Preschool","Kindergarten","8th grade","High school"],def:"High school"},{k:"School",label:"School",def:"Maple Street"},{k:"From",label:"Letter from",def:"Mom and Dad"}],
 why:"Most families take a first-day photo every year and never see them side by side. Put in a row, they tell the story better than any speech: the missing teeth, the haircut year, the sudden height. The letter at the end is the part they keep.",
 how:[["Send one photo a year","The first-day photo, the school picture, or any photo from that year."],["Add a line for each year","What they loved, what they said, who the teacher was. Skip any year you like."],["Write the letter","A few lines or a page. We send a few questions if you're stuck, and your answers become the letter."],["See it first","You get every page to check and one free round of changes before we print."]],
 inside:["A cover with their photo from the first year and the last","One page for every year, with your line about it","A height chart drawn across the years","A page for friends and teachers to sign","Your letter, last"],
 faq:[["How many photos do I need?","One for each year: about 5 for preschool, 6 for kindergarten, 9 for 8th grade and 13 for high school. A missing year gets a drawing instead."],["What if I'm not good at writing letters?","We send a few questions, like what you hoped for on the first day and what surprised you most. Your answers become the letter, in your words."],["Can grandparents give it?","Yes. Anyone with the photos can make it, and a copy for the grandparents is half off."]],
 sample:{title:"Look How Far You've Come", caption:"Sample book. {Kid} and {School} are made up.", spreads:[
  [{art:"grad",arg:"{Kid}"},{html:`<h4>Look How Far You've Come</h4><p class="small">{Kid}, {Stage} graduate, {School}</p><p>{N} years, one photo for each. This is the whole way here.</p>`}],
  [{art:"kidSun"},{html:`<p class="who">{FirstLabel}</p><p>{FirstLine}</p>`}],
  [{html:`<p class="who">{MidLabel}</p><p>{MidLine}</p>`},{art:"kidRocket"}],
  [{art:"kidHeart"},{html:`<p class="who">A letter from {From}</p><p>{Letter}</p><p class="small">Love, {From}</p>`}]
 ]}
},
{
 id:"in-loving-memory", gcopy:true, multi:true, photo:"Two copies of the book Remembering Grandma Rose on a side table, with reading glasses, a cup of tea and pink roses", name:"In Loving Memory", short:"Remembering Grandma Rose",
 tags:["grandparents","parents"], forLine:"For a family missing a grandparent or parent", card:"oldPhoto",
 tagline:"Family photos and the memories everyone writes in, made into one keepsake book about a grandparent or parent who has died. A copy for every brother's and sister's house.",
 price:49, priceNote:"Hardcover, 8.5 × 8.5 in, 32 pages, every extra copy half off",
 pair:[["Copies for other families","The same book for each brother's and sister's house. Every extra copy is half off."],["A copy for the grandkids' shelf","Their own copy, so the little ones grow up knowing {Loved}."]],
 facts:[["Who buys it","Grown children, for their brothers, sisters and the grandkids"],["The moment","A memorial, the first holidays without them, a birthday they would have had"],["Works for","Grandparents and parents"],["You see it first","Every page, with one free round of changes"]],
 fit:{occ:["memorial","holidays","just"],to:["family","parents","mom","dad","grandma","grandpa"],from:["me","family","group","mekids"]},
 time:{collect:7,make:3,needs:"20 to 40 family photos, and one link shared with the family so each person can write a memory"},
 fields:[{k:"Loved",label:"Their name, as the family says it",def:"Grandma Rose"},{k:"Role",label:"They were",type:"select",opts:["Grandma","Grandpa","Mom","Dad"],def:"Grandma"},{k:"Family",label:"Family name",def:"Alvarez"}],
 why:"After a funeral, the photos end up spread across a dozen phones and the stories stay in people's heads. This gathers both in one place, in everyone's own words, so the grandkids who were too little to remember still get to know them. Families almost always want more than one copy.",
 how:[["Share one link","With brothers, sisters, cousins and old friends. No sign-up for them."],["Everyone adds a memory","A line or a page, plus any photos they have."],["We make the book","A person on our team arranges every memory and photo, gently, adding nothing the family didn't say."],["See it first","You get every page to check and one free round of changes before we print."]],
 inside:["A cover with their photo","Their life, in the family's photos","Every memory, signed","What they always used to say","A page for the grandkids who were too little to remember"],
 faq:[["Can I order a copy for each brother and sister?","Yes. Every extra copy is half off, and each one can ship straight to its own house with a note from you."],["Is it sad?","Mostly it's warm, because it's about a whole life. It's the stories people tell at the gathering after the funeral, kept."],["What if some people never write anything?","That's fine. We make the book from the memories that come in, and you choose when to close the link."]],
 sample:{title:"In Loving Memory", caption:"Sample book. {Loved}, the {Family} family and every memory are made up.", spreads:[
  [{art:"oldPhoto"},{html:`<h4>In Loving Memory</h4><p class="small">{Loved}, remembered by the {Family} family</p><p>Twenty-three people wrote something down. This is who {he} was to all of us.</p>`}],
  [{html:`<p class="who">What {he} always said</p><p class="said">"{Saying}"</p><p class="small">Written down by four of the grandkids, separately.</p>`},{art:"kitchen"}],
  [{art:"grandmaGarden"},{html:`<p class="who">What we'll miss most</p><p>{His} laugh came up in nine of the notes. The Sunday phone call came up in seven. Nobody could agree on {his} best recipe, so all four are in here.</p>`}],
  [{art:"kidHeart"},{html:`<p class="who">For the grandkids who were too little</p><p>This is who {Loved} was. Ask anyone in this book, and they'll tell you more.</p>`}]
 ]}
},
{
 id:"welcome-baby", gcopy:true, photo:"The book Welcome to the World, Luna on a nursery armchair, with a copy open to a watercolor moon and tiny footprints, next to a knit baby hat", name:"Welcome to the World", short:"Welcome to the World, Luna",
 tags:["kids","parents"], forLine:"For a new baby, from the parents or the shower guests", card:"kidBaby",
 tagline:"The first ultrasound, the nursery, the first photos and a letter from Mom and Dad, made into the baby's very first book. Shower guests can each add a wish and chip in together.",
 price:49, priceNote:"Hardcover, 8.5 × 8.5 in, 32 pages, free shipping on two books",
 pair:[["A copy for {Copy}","The same book, so the grandparents have the first pictures too."],["A Big Sister, Big Brother book","For the older child, so the new baby isn't the only one with a book."]],
 facts:[["Who buys it","Parents-to-be, and shower guests who want a gift that isn't on the registry"],["The moment","A baby shower, or the first weeks home"],["Works for","Before the birth or after"],["You see it first","Every page, with one free round of changes"]],
 fit:{occ:["baby"],to:["family","parents","friend","child","mom","dad"],from:["me","group","family","mekids"]},
 time:{collect:2,make:3,needs:"the ultrasound or first photos, a photo of the nursery, and a short letter from the parents"},
 fields:[{k:"Baby",label:"Baby's name or nickname",def:"Luna"},{k:"Due",label:"The baby is",type:"select",opts:["Coming soon","Already here"],def:"Coming soon"},{k:"From",label:"Letter from",def:"Mom and Dad"}],
 why:"Baby gifts get outgrown in a month. This one gets read for years, and it holds the parts nobody else saves: the fuzzy first picture, the room before anyone slept in it, what the parents hoped for before they'd met. Guests at a shower can each write a wish and chip in, so it comes from all of them.",
 how:[["Send the first pictures","The ultrasound, the nursery, the bump, or the first photos if the baby is here."],["Write the letter","A few lines or a page. We send a few questions if you're stuck, and your answers become the letter."],["Guests add a wish","Share one link at the shower. Each guest writes one line and can chip in toward the book."],["See it first","You get every page to check and one free round of changes before we print."]],
 inside:["A cover with the first picture","The ultrasound, the bump and the nursery","Who's waiting to meet them","A page of wishes from family and friends","The letter from Mom and Dad, last"],
 faq:[["We haven't picked a name.","Use a nickname or just \"Baby\". You can send the real name before we print."],["Can shower guests give it together?","Yes. One person starts it, shares one link, and each guest writes a wish and adds what they like toward it."],["The baby is already here.","Even better. Pick Already here and we use the first photos alongside the ultrasound."]],
 sample:{title:"Welcome to the World, {Baby}", caption:"Sample book. {Baby} and the family are made up.", spreads:[
  [{art:"kidBaby"},{html:`<h4>Welcome to the World, {Baby}</h4><p class="small">{Sub}</p><p>Before we ever saw you, we were already getting ready for you.</p>`}],
  [{html:`<p class="who">The first picture of you</p><p>Fuzzy, black and white, and about the size of a lime. We put it on the fridge anyway, and we showed everyone.</p>`},{art:"kidSun"}],
  [{art:"kidHouse"},{html:`<p class="who">Your room</p><p>Yellow walls, one very soft rabbit, and a chair by the window where somebody will rock you at three in the morning. We already practiced.</p>`}],
  [{art:"kidHeart"},{html:`<p class="who">A letter from {From}</p><p>{Letter}</p>`}]
 ]}
},
{
 id:"goodnight", gcopy:true, sibIdx:1, sib:["A Goodnight book for {Kid}\u2019s brother, sister or cousin","Same story, their name, their buddy, their own best excuse."], photo:"The book Goodnight, Nora on a nightstand beside a warm lamp and a plush bunny, with a copy open to a watercolor moon over a sleeping town", name:"Goodnight, Little Hero", short:"Goodnight, Nora",
 tags:["kids","parents","grandparents"], forLine:"For bedtime, ages 2 to 8", card:"kidSun",
 tagline:"Every house tells Bedtime \"Oh no.\" Tonight your child says \"Come in,\" and puts Bedtime to bed. A few taps for their name, their buddy and their best stalling line, then see the whole book free.",
 price:59, priceNote:"Hardcover, 8.5 × 8.5 in, 36 pages, one story, free shipping at $69",
 pair:[["A copy for {Copy}","The same story, so bedtime at the grandparents' sounds like home."],["A book for a brother or sister","Same story, with their name, their own buddy and their own excuse."]],
 facts:[["Who buys it","Parents and grandparents"],["The moment","Birthdays, the holidays, a new big-kid bed"],["Best for kids aged","2 to 8"],["You see it first","Every page, with one free round of changes"]],
 fit:{occ:["birthday","holidays","just","grandparent"],to:["child"],from:["me","family","mekids"],ages:[2,8]},
 time:{collect:0,make:3,needs:"their name and a few taps; a photo for the last page if you like"},
 fields:[{k:"Kid",label:"Child's name",def:"Nora"},{k:"Skin",label:"Their skin",type:"select",opts:["Light","Tan","Brown","Deep brown"],def:"Light"},{k:"Hair",label:"Their hair",type:"select",opts:["Black","Dark brown","Blond","Red"],def:"Dark brown"},{k:"Stall",label:"What they say to put off bed",type:"select",opts:["My sock feels funny.","I need some water.","One more story?","I forgot to tell you something."],def:"My sock feels funny."},{k:"Buddy",label:"Bedtime buddy",type:"select",opts:["Bunny","Teddy","Puppy","Dragon"],def:"Bunny"},{k:"Loves",label:"Loves",type:"select",opts:["Space","The ocean","Dinosaurs"],def:"Space"},{k:"Tuck",label:"Who tucks them in",type:"select",opts:["Mom and Dad","Mom","Dad","Grandma"],def:"Mom and Dad"},{k:"Last",label:"The last thing before lights out",type:"select",opts:["A kiss on the nose","One quiet song","Three hand squeezes","A very long hug"],def:"A kiss on the nose"},{k:"Far",label:"Someone they love who lives somewhere else",def:"Grandpa Joe"},{k:"Place",label:"Where that person lives",def:"Tucson"}],
 why:"Bedtime is the one part of the day you read the same book forty times. This one has the excuse they actually use, the buddy they actually sleep with, and the last thing you actually do before the light goes out. It takes about four minutes and gets quieter as it goes.",
 how:[["Tap a few things","Their name, skin and hair color, their buddy, what they say to put off bed and who tucks them in. That's all."],["See the whole book","Every page, free, right away. Change anything once for free."],["Add a photo if you like","The last page puts your photo of them beside the hero in the book."],["We print it","A hardcover, made in the USA."]],
 inside:["One story, about four minutes read aloud","Their own stalling line, which Bedtime tries on them","Their bedtime buddy, who gives up a spot in the bed","Someone they love who lives far away, on Bedtime's route","The last thing you do before lights out, by name","Your photo on the last page, the real hero"],
 faq:[["Does the hero look like my child?","You pick the skin and hair color. The hero wears hooded star pajamas and is mostly seen from behind, so you see hands, feet and a little hair. Your photo goes on the last page."],["How long is the story?","About four minutes read aloud. It gets slower and quieter toward the end."],["Can I change the words?","Yes. You see every page before we print and get one free round of changes."]],
 sample:{title:"Goodnight, {Kid}", caption:"Sample book. {Kid} and the family are made up. Tap a buddy or an excuse above and the story changes.", night:true, spreads:[
  [{img:"cover",lay:"sh"},{html:`<h4>Goodnight, {Kid}</h4><p class="small">A bedtime story starring {Kid}</p>`}],
  [{img:"p1"},{html:`<p>Every night, at the same time, Bedtime comes to {Kid}'s house.</p><p>And every night, {Kid} says the same thing.</p><p>"{Stall}"</p>`}],
  [{img:"p2",lay:"sh"},{html:`<p>Bedtime never argues. It just waits out in the hall until {Kid} is ready.</p><p>Nobody ever thinks to look out there.</p><p>Tonight, {Kid} looked.</p>`}],
  [{img:"p3"},{html:`<p>Bedtime was sitting on the floor with its shoes off.</p><p>It was smaller than you'd think. It had a long blue coat, sore feet and a very full bag.</p><p>"Take your time," said Bedtime. "Everybody does."</p>`}],
  [{img:"p4"},{html:`<p>"Who's everybody?" asked {Kid}.</p><p>"Every house there is," said Bedtime. "I knock. They open the door. And do you know what they say?"</p><p>{Kid} did know.</p><p>"They say, 'Oh no.'"</p>`}],
  [{img:"p5"},{html:`<p>"In one house they hide behind the couch. I can see their feet. In another they all start brushing the dog. And in {Place} there's {Far}, who tells me, 'I'm only resting my eyes.'"</p><p>"I know {Far}!" said {Kid}.</p><p>"Then you know," said Bedtime.</p>`}],
  [{img:"p6",lay:"sh"},{html:`<p>{Kid} thought about all those doors. {Kid} had said "Oh no" on Monday. And on Tuesday, twice.</p><p>"Who puts you to bed?" asked {Kid}.</p><p>Bedtime checked one coat pocket. Then it checked the other.</p><p>"I don't think I have one of those," it said.</p>`}],
  [{img:"p7",lay:"sh"},{html:`<p>"Well," said {Kid}, "come in."</p><p>Nobody had ever said that to Bedtime before.</p><p>It wiped its feet. Then it wiped them again, to make it last.</p>`}],
  [{img:"p8-{BuddyImg}",lay:"sh"},{html:`<p>{Kid} lifted up the blanket.</p><p>{Buddy} had been planning to stay up and talk about {loves}. But {Buddy} took one look at Bedtime and moved over.</p>`}],
  [{img:"p9",lay:"sh"},{html:`<p>"Now close your eyes," said {Kid}.</p><p>Bedtime closed one eye.</p><p>"{StallSay}" said Bedtime.</p><p>{Kid} knew that one. {Kid} had invented it.</p>`}],
  [{img:"p10",lay:"sh"},{html:`<p>"I'm not even tired," said Bedtime.</p><p>"You don't have to be tired," said {Kid}. "You just have to lie there."</p><p>That was what {Tuck} always said. It had never made sense before.</p>`}],
  [{img:"p11",lay:"sh"},{html:`<p>"What's in the bag?" asked {Kid}.</p><p>"Tomorrow," said Bedtime. "I can't leave it until everyone's asleep."</p><p>{Kid} leaned over and sniffed the bag.</p><p>It smelled like toast.</p>`}],
  [{img:"p12",lay:"s"},{html:`<p>"There's one more thing," said {Kid}. "It's the last thing. It comes from {Tuck}, and it works."</p><p>And {Kid} gave Bedtime {last}.</p><p>"Oh," said Bedtime.</p><p>Not "Oh no." Just "Oh."</p>`}],
  [{img:"p13",lay:"sh"},{html:`<p>Bedtime fell asleep holding on to {Kid}'s sleeve. It had been up every night there ever was.</p><p>{Kid} lay very, very still, so as not to wake it.</p>`}],
  [{img:"p14",lay:"sh"},{html:`<p>And if you have ever lain very, very still, so as not to wake somebody, you know what happens next.</p><p>{Kid} closed one eye.</p><p>Then the other.</p>`}],
  [{img:"p15",lay:"sh"},{html:`<p>Late that night, Bedtime woke up and put on its shoes. It pulled the blanket up to {Kid}'s chin.</p><p>Then it opened the bag and left one tomorrow at the end of the bed.</p><p>It picked out a good one.</p>`}],
  [{html:`<p class="gn-last">Goodnight, {Kid}.</p><p>Bedtime will be back tomorrow.</p><p>You know what to say.</p>`},{img:"p16"}]
 ]}
},
{
 id:"from-all-of-us", look:3, photo:"The book Thank You, Denise on an office desk, with a copy open to a collage of handwritten notes, next to sunflowers and coffee", name:"From All of Us", short:"Thank You, Denise",
 tags:["coworkers"], forLine:"For a coworker, coach, teacher or graduate, from the whole group", card:"office",
 tagline:"Everyone adds a memory through one link. We turn the notes into a real hardcover for a retirement, a farewell, a graduation or the end of the season.",
 price:79, priceNote:"Hardcover, 40 pages, about $4 each when 20 people chip in",
 pair:[["A copy for {Honoree}'s family","The same book, so the people at home see what the team wrote."],["A book for the next goodbye","Another teammate, teacher or coach. Same easy group link."]],
 facts:[["Who buys it","The one person who always organizes the card"],["The moment","Retirement, a farewell, a teacher's last day, a graduation, a baby shower"],["Group size","5 to 100 people"],["You see it first","Every page, with one free round of changes"]],
 fit:{occ:["retirement","teacher","graduation","baby","birthday","holidays"],to:["coworker","teacher","friend","child","mom","dad","grandma","grandpa"],from:["group","family"]},
 time:{collect:14,make:3,needs:"one link shared with the group; each person writes a note, with a photo if they like"},
 fields:[{k:"Honoree",label:"Who it's for",def:"Denise"},{k:"Years",label:"Years (at work, in school, as coach)",type:"number",min:1,max:60,def:22},{k:"Org",label:"Team, school or company",def:"Bright Path"}],
 why:"The group card gets read once and the digital board disappears with the link. Years of somebody's work deserve something that sits on a shelf. The organizer collects the money, we do the rest, and nobody has to pass a card around.",
 how:[["Share one link","With the team, the parents, the whole club. No sign-up for them."],["Everyone writes a note","A sentence or a page, plus an optional photo."],["We make the book","Every note goes in, signed. We add drawings and a \"what we'll miss\" page."],["One payment","The organizer pays once and can split it through the link."]],
 inside:["Every note, signed","Photos people added","A \"what we'll miss most\" page from all the notes","Space for the last few people who were late"],
 faq:[["What if someone writes something awkward?","The organizer sees every note before we print."],["Can it be for a teacher or a graduate?","Yes. A class thank-you for a teacher, or family and friends writing to a graduate, both work the same way."]],
 sample:{title:"Thank You, {Honoree}", caption:"Sample book. {Honoree}, the notes and {Org} are made up.", spreads:[
  [{art:"office",arg:"{Honoree}"},{html:`<h4>From All of Us</h4><p class="small">{Honoree}, {Years} years at {Org}</p><p>31 people wanted to say something.</p>`}],
  [{html:`<p class="said">"You trained me on my first day, and you still answer my questions like it's my first day."</p><p class="who">Ray, dispatch</p><p class="said">"The birthday cakes. Every single one. For {Years} years."</p><p class="who">Linh, accounting</p>`},{art:"desk"}],
  [{art:"cake{Years}"},{html:`<p class="who">What we'll miss most about {Honoree}</p><p>The laugh came up in 14 of 31 notes. The cakes came up in 11. "Answering the phone like you were happy to hear from us" came up in 9.</p>`}]
 ]}
},
{
 id:"family-epic", gcopy:true, look:3, photo:"The comic book The Parkers and the Gator of Caddo Lake on a lake dock, with a copy open to comic panels of a family canoe trip", name:"The Family Epic", short:"The Parkers and the Gator of Caddo Lake",
 tags:["kids","parents"], forLine:"For the whole family, about a trip you took", card:"lake",
 tagline:"Send photos and the story of a real family trip. We turn it into a comic book where your family are the heroes, and the dramatic parts get more dramatic.",
 price:49, priceNote:"Comic book hardcover, 32 pages, free shipping on two books",
 pair:[["A copy for the grandparents","The same adventure, for the house the kids visit most."],["An epic for the cousins","Their family gets their own adventure."]],
 facts:[["Who buys it","Parents, after a trip the kids still talk about"],["The moment","Holidays, a birthday, the end of summer"],["Best for kids aged","4 to 14"],["You see it first","Every page, with one free round of changes"]],
 fit:{occ:["holidays","birthday","just","schoolyear"],to:["child","family"],from:["me","family","mekids"],ages:[4,14]},
 time:{collect:3,make:7,needs:"the story of the trip in a few sentences, and clear photos of each person"},
 fields:[{k:"Family",label:"Family name",def:"Parkers"},{k:"Place",label:"Where you went",def:"Caddo Lake"},{k:"Kid",label:"A child's name",def:"Junie"},{k:"Age",label:"Their age",type:"number",min:2,max:17,def:7}],
 why:"Kids retell the trip for years, getting the gator bigger each time. This makes it official. It's the one we're least sure of: drawing the same faces right on every page is hard, so we'd test it before selling it.",
 how:[["Tell us the trip","Where you went, who was there and the one moment everyone retells."],["Send photos","A few clear photos of each person and some from the trip."],["We draw the episode","A person on our team writes and draws it in our comic style."],["See it first","Every page, with one round of changes."]],
 inside:["A cover where you're the heroes","The real trip, told as an adventure","Each person's character page","A \"true story, mostly\" page with your real photos"],
 faq:[["Will the faces look like us?","That's the risk. We'd only sell it once our test books look right."],["Can we pick the style?","One house comic style at first."]],
 sample:{title:"The {Family} and the Gator of {Place}", caption:"Sample book. The {Family} are made up.", spreads:[
  [{art:"lake"},{html:`<h4>The {Family} vs. the Gator of {Place}</h4><p class="small">Episode 1</p><p>Starring Dad (captain), Mom (navigator) and {Kid}, age {Age} (gator expert).</p>`}],
  [{art:"comic"},{html:`<p class="who">Based on a true story. Mostly.</p><p>The gator was a log. {Kid} still says it blinked.</p>`}],
  [{html:`<p class="who">{Kid}'s field notes</p><p class="said">"Gators are 100 feet. This one was 99."</p>`},{art:"kidDino"}]
 ]}
}
];

/* Choosing helpers shared by the chooser and gift pages */
window.HHChoose={
 occasions:[["birthday","A birthday"],["anniversary","An anniversary"],["mothers","Mother's Day"],["fathers","Father's Day"],["valentines","Valentine's Day"],["lunar","Lunar New Year"],["holidays","The holidays"],["grandparent","Grandparents Day"],["schoolyear","End of the school year"],["graduation","A graduation"],["retirement","A retirement or farewell"],["teacher","Thanking a teacher or coach"],["baby","A new baby"],["pet","A pet, or remembering one"],["memorial","Remembering someone we lost"],["just","Just because"]],
 recipients:[["mom","Mom"],["dad","Dad"],["grandma","Grandma"],["grandpa","Grandpa"],["partner","My partner"],["parents","My parents, as a couple"],["child","A child"],["family","The whole family"],["coworker","A coworker or boss"],["teacher","A teacher or coach"],["friend","A friend"]],
 givers:[["me","Just me"],["mekids","Me and the kids"],["kids","The kids"],["family","Our family"],["group","A group: coworkers, a class, a team, friends"]],
 have:[["kids","Kids who can answer a few questions"],["drawings","Their drawings"],["photos","Family photos"],["stories","Someone with stories to tell"],["voices","A voice to keep, on video or a voice memo"],["group","Notes from a group: class, team or family"],["lang","Someone who reads Chinese or Spanish first"]],
 budgets:[["50","Under $50: one book"],["80","Under $80: two $49 books fit"],["100","Under $100: a Family Pack of three"],["any","Whatever it takes"]],
 SECOND:0.5
};
