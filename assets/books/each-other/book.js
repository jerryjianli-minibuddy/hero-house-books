/* According to Each Other: brothers and sisters answer questions about one another. {X0}..{X12} is who is asked and {Y0}..{Y12} is who it's about; site.js deals the kids out so everybody gets both (eachVars).
   The example answers are made up. A drawing or photo page with no src shows an empty frame in the example, and prints as one. */
(window.HHBooks=window.HHBooks||{})["each-other"]={
 kidArt:true,
 title:"{Kids}, According to Each Other",
 forLine:"For {Kids}, to read when you're not speaking to each other",
 spreads:[
  [{t:"back",quote:"“You can use the blue marker. Until Friday.”",who:"Somebody in this book"},
   {t:"cover",by:"Words and drawings by all of us"}],
  [{t:"title",sub:"Words and drawings by {Kids}"},
   {t:"note",lines:["Every word in this book was said by {Kids}.","The grown-ups asked the questions, one kid at a time, with the door closed.","Nothing was fixed. Some of it was denied later."]}],
  [{t:"photo",word:"US",slot:0,cap:"All of us, holding still."},
   {t:"qa",q:"{X0}, who is {Y0}?",a:"“{Y0} sleeps in my room and has my blue marker.”"}],
  [{t:"qa",q:"{X1}, what is {Y1} really good at?",a:"“Finding the last cookie. And going down the stairs without the bottom step.”"},
   {t:"art",kid:"{X1}",tilt:"r"}],
  [{t:"art",kid:"{X2}",tilt:"l"},
   {t:"qa",q:"{X2}, what is {Y2} bad at?",a:"“Whispering.”"}],
  [{t:"qa",q:"What makes {Y3} laugh, {X3}?",a:"“When I put my shirt on my legs. It works at church, too.”"},
   {t:"photo",word:"HA!",slot:1}],
  [{t:"qa",big:true,q:"{X4}, what does {Y4} say the most?",a:"“‘That’s mine.’ And ‘I was just looking at it.’”"},
   {t:"qa",big:true,q:"{X5}, what would {Y5} never share?",a:"“The window seat. Not even if you paid.”"}],
  [{t:"art",kid:"{X6}",tilt:"r"},
   {t:"qa",q:"{X6}, what’s the best thing you and {Y6} ever made?",a:"“A restaurant under the table. We only had crackers. It was full every night.”"}],
  [{t:"qa",q:"What does {Y7} do when you’re sad, {X7}?",a:"“Gives me the good stuffed animal. Then stands there until I give it back.”"},
   {t:"art",kid:"{X7}",tilt:"l"}],
  [{t:"art",kid:"{X8}",tilt:"r"},
   {t:"qa",q:"{X8}, if {Y8} were an animal, which one?",a:"“A raccoon. A fast one. With a backpack.”"}],
  [{t:"qa",big:true,q:"{X9}, what did you and {Y9} fight about last?",a:"“About who started it.”"},
   {t:"qa",big:true,q:"What do you know about {Y10} that the grown-ups don’t, {X10}?",a:"“I’m not telling. But don’t look behind the couch.”"}],
  [{t:"photo",word:"LATER",slot:2},
   {t:"qa",q:"{X11}, what will {Y11} be like as a grown-up?",a:"“The same, but with a car. I get to sit in front.”"}],
  [{t:"hand",ask:"All of you, put your hands here and trace around them.",cap:"All our hands. The biggest one goes first."},
   {t:"qa",big:true,q:"{X12}, what do you want to tell {Y12}?",a:"“You can use the blue marker. Until Friday.”"}],
  [{t:"reply",title:"The grown-ups’ turn",sub:"What do you know about {Kids} that they don’t know yet? Write it here."},
   {t:"end",lines:["This book was made by {Kids},","who were asked one at a time."],when:"Recorded on the stairs, one rainy Sunday."}]
 ]
};
