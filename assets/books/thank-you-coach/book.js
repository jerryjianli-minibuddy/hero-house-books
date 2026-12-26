/* Thank You, Coach: the finished example book. The coach, the team and every word here are made up.
   team:true = one page for each player on the team, between "before" and "after" (assets/team.js). The number of pages follows the number of players.
   The idea: every player got a title this season, and there is one left for the coach. */
(window.HHBooks=window.HHBooks||{})["thank-you-coach"]=(()=>{
 const b={title:"Thank You, {Coach}",team:true,coach:"m1b",styles:[["team","Team colors"]],forLine:"For {Coach}",madeBy:"the {Season} {Team}",
 /* name, title, why, what the player said to the coach, cartoon head and skin (assets/players.js), a real head cut from a photo (made up) */
 players:[
  ["Mateo","Mayor of Second Base","Welcomed everybody who got there. Both teams.","You said good players talk to each other, so I talked to everybody.","b4c"],
  ["Ruby","The Human Vacuum","If it was on the ground, it was already picked up.","You said get in front of it. Now I get in front of everything.","g3b","sample-head"],
  ["Owen","Dandelion Inspector","Four in one inning. Also caught the fly ball.","You never got mad about the dandelions.","b3a"],
  ["Priya","Captain of Loud","Cheered until the other dugout joined in.","I lost my voice and you said it was the best thing anybody lost all year.","g5c"],
  ["Theo","Director of Sliding","Slid into first. Slid into home. Slid into the snack table.","You told me I don’t have to slide into the car.","b6a"],
  ["Zoe","The Wall","Nothing got by. A goose tried.","I was scared of catching. You put the gear on first and let me throw at you.","g2e"],
  ["Sam","Minister of Snacks","Knew the snack schedule better than the batting order.","You kept an extra granola bar in your bag and never said who it was for.","b2b"],
  ["Lily","The Cartwheel Department","Nine in left field. No missed balls.","You said nobody can teach what I do out there.","g1a"],
  ["Jamal","Last One Out","Carried the bats to your car after every single practice.","You said the one who stays to help is the one you can count on.","b5e"],
  ["Nora","One More Pitch","Struck out in April. Came back in May.","You threw to me until the streetlights came on.","g4a"],
  ["Eli","The Quiet Cannon","Said about four words all season. One of them was “Out.”","Thank you for not making me talk.","b1d"],
  ["Ava","Shoelace Commissioner","You tied them. They came undone. This went on all spring.","I can tie them now. I still like it when you do it.","g6a"]],
 before:[
  [{t:"back",quote:"“Shake it off. The next one’s yours.”",who:"{Coach}, every game"},
   {t:"cover",art:"cover",by:"From the {Season} {Team}",alt:"A coach on one knee tying a small player’s shoe while she grins at the camera"}],
  [{t:"title",sub:"From the {Season} {Team}"},
   {t:"note",lines:["You gave {Count} kids a season.","This is what they did with it."]}],
  [{t:"photo",src:"first-practice",slot:0,cap:"The first practice",alt:"Young players in their own jackets around their coach, one with a glove on his head and two sword fighting with foam noodles"},
   {t:"qa",k:"first",q:"The first practice",a:"One of us wore a glove as a hat. Two of us were sword fighting. You looked at all of it and said, good, we’re all here."}],
  [{t:"qa",k:"said",big:true,said:true,q:"What {Coach} always said",a:"“Shake it off. The next one’s yours.”"},
   {t:"photo",src:"huddle",slot:1,cap:"Hands in",alt:"A ring of players’ faces and their coach looking down, all hands stacked in the middle"}],
  [{t:"stats",title:"The season in numbers",rows:[["Shoelaces you tied","We stopped counting at 90"],["Times you yelled","Once, at a goose"],["Practices in the rain","Three. Four if you count the parking lot"],["Orange slices","All of them"],["Bugs shown to you","Every one we found"],["Scores we remember","Two"]]},
   {t:"section",title:"The {Team}",sub:"Everybody on this team earned a title this season. Here is who had them."}]],
 after:[
  [{t:"photo",src:"hit",slot:2,cap:"There it goes",alt:"A small player starts to run after a hit while the dugout jumps behind her"},
   {t:"qa",k:"game",q:"The game we still talk about",a:"Last inning, two outs, and Ava’s shoelace came undone. You called time and tied it. Then Ava hit the ball farther than anybody had all year, and ran the whole way in shoes that stayed on."}],
  [{t:"qa",k:"lost",q:"The day we lost 14 to 2",qr:"The day we lost",a:"You bought everybody slushies and asked who had the bluest tongue. We had to look up the score to write this."},
   {t:"grid",id:"g",src:["slushies","rain","ride","cover"],alt:"Four snapshots from the season"}],
  [{t:"photo",src:"goose",slot:3,up:true,cap:"Our toughest opponent",alt:"A goose standing on home plate while players and their coach stare at it"},
   {t:"qa",k:"laugh",q:"The thing only we think is funny",a:"The goose. We’re not going to explain it. You had to be there, and so did the goose."}],
  [{t:"ride",q:"From the one who rides home with you",a:"At practice I call you Coach. In the car you let me pick the music. Sometimes we’re already home and you let the song finish.",by:"Zoe"},
   {t:"letter",title:"What we saw from our seats",a:"You left work early every Tuesday and never said what it took.\n\nYou learned every name at the first practice. By the second one you knew who needed a joke and who needed a minute.\n\nSomebody else’s kids, and you were always there before they were.\n\nWe watched them stand a little taller all season. We know where they got it.",by:"The parents"}],
  [{t:"teampic",src:"team",alt:"The whole team in two rows on the grass with their coach at the end"},
   {t:"last",lines:["Every player on this team has a title.","There was one left."]}],
  [{t:"award",a:"The One Who Stayed Until Every Ride Came",why:"Every practice. Every game. Every glove somebody forgot."},
   {t:"photo",src:"coach-bucket",slot:4,cap:"",alt:"The coach sitting on a ball bucket by the empty field at dusk, holding a small glove somebody left behind"}],
  [{t:"sign",title:"Sign here",sub:"One pen, the whole team, at the party."},
   {t:"end",bye:"Thank you for every Tuesday.",lines:["Love, the {Season} {Team}"]}]]};
 b.spreads=[...b.before,...b.after];return b;})();
