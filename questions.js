// Story questions. Each answer: [text, 'the faith it fits best', 'faiths it also fits']. Best fit = 3 points, also = 1.5.
// To stay fair: every question uses all 15 faiths exactly once, and in each group of three questions
// every faith is a best fit exactly once. Each quiz uses three whole groups.
// The Church has two keys, hearth (duty) and heart (passion), so it comes up about twice as often as any other faith.
const Q=[
// group 1
['Bad luck has followed you for a month. What do you do first?',[
 ['Give something away. Kindness has a way of coming back around.','accord','hearth folk'],
 ['Look for the pattern. Something is causing this, and I can fix it.','design','sages mirage'],
 ['Get out of town. New road, new water, new luck.','horizon','wave heart'],
 ['Put up with it. Hard seasons always end.','hird','order sun'],
 ['Find out who, or what, is doing this to me.','dread','thorn wyrd']]],
['What would you most like to hear when you are at your lowest?',[
 ['\u201cYou are not alone.\u201d','hearth','accord folk'],
 ['\u201cLet it all out. Feel every bit of it.\u201d','heart','dread horizon'],
 ['\u201cThe tide always turns.\u201d','wave','hird wyrd'],
 ['\u201cYou have a place here, and it matters.\u201d','order','design sun'],
 ['\u201cThey lied to you. Here is the truth.\u201d','thorn','mirage sages']]],
['You step into an old, empty shrine. What do you do?',[
 ['Sweep the floor and leave something small.','folk','hearth accord'],
 ['Sit quietly until I can feel whatever still lives here.','wyrd','hird wave'],
 ['Study the carvings. Somebody was trying to teach something.','sages','design thorn'],
 ['Wait for the sunrise, to see how the light falls.','sun','order heart'],
 ['Search for what is hidden. There is always something hidden.','mirage','dread horizon']]],
// group 2
['What makes somebody a good person?',[
 ['They stand up for people who cannot do it themselves.','hearth','thorn wyrd'],
 ['They know their duty, and they do it.','order','sun sages'],
 ['They leave things better than they found them.','design','accord folk'],
 ['They stay strong when life is hard.','hird','wave mirage'],
 ['They are honest about what they want.','dread','heart horizon']]],
['You have one free day, and nobody needs you. How do you spend it?',[
 ['I go somewhere I have never been.','horizon','mirage dread'],
 ['I walk in the wild and listen.','wyrd','hird wave'],
 ['Music, art, love or trouble. Maybe all four.','heart','thorn sages'],
 ['I cook far too much food and invite everyone.','accord','folk hearth'],
 ['I get up early, rest properly, and put my things in order.','sun','order design']]],
['A friend tells you a secret that could hurt powerful people. What do you do?',[
 ['Help them spread it. People deserve to know.','thorn','heart horizon'],
 ['Keep it. Some truths are dangerous to let loose.','mirage','sun dread'],
 ['Put the kettle on, and ask how they are holding up.','folk','accord hearth'],
 ['Wait. The truth comes up in its own time.','wave','hird wyrd'],
 ['Check that it is true, and learn the whole story first.','sages','design order']]],
// group 3
['What do you think happens after we die?',[
 ['Somebody kind is waiting for us.','hearth','sun accord'],
 ['We go back into the earth, the trees and the water.','wyrd','hird wave'],
 ['One last journey, to a place nobody has come back from.','horizon','mirage heart'],
 ['We become part of something larger that was planned all along.','design','order sages'],
 ['Nobody knows, and I do not trust anyone who says they do.','dread','folk thorn']]],
['Which rule could you actually keep, every single day?',[
 ['Get up at dawn and greet the sun.','order','sun hearth'],
 ['Never turn a stranger away.','accord','hird thorn'],
 ['Practice one thing until I have mastered it.','sages','design mirage'],
 ['Leave a little food out for the spirits.','folk','wyrd wave'],
 ['No rules. I would rather follow my heart.','heart','horizon dread']]],
['What are you most afraid of?',[
 ['Being weak when it matters.','hird','order hearth'],
 ['Living inside a lie and never finding out.','mirage','sages design'],
 ['Letting down the people who came before me.','sun','folk accord'],
 ['Being forgotten, as if I was never here.','wave','horizon heart'],
 ['The powerful getting away with it.','thorn','dread wyrd']]],
// group 4
['Where do you feel closest to something greater than yourself?',[
 ['In a crowd, when everybody is singing the same song.','heart','accord hearth'],
 ['Somewhere wide and empty, with only water or sand in every direction.','wave','horizon mirage'],
 ['In a workshop or a training hall, when everything finally fits.','design','sages order'],
 ['Under an old tree, or beside a very old stone.','hird','wyrd folk'],
 ['In a small dark room, with one candle and people I trust.','thorn','dread sun']]],
['Somebody has wronged you badly. What do you want?',[
 ['For them to understand, and to make it right.','accord','hearth thorn'],
 ['Justice, from somebody with the right to give it.','order','sun design'],
 ['To learn from it, so it can never happen again.','sages','hird mirage'],
 ['Revenge. I would rather be honest about it.','dread','heart wyrd'],
 ['To move on. There is a whole world out there.','horizon','folk wave']]],
['What do people notice first when they visit your home?',[
 ['A garden I look after myself, and something half finished on the table.','hearth','heart design'],
 ['A warm kitchen, a full pot, and a good story already started.','folk','accord horizon'],
 ['Animals, muddy boots, and odd things I found outside.','wyrd','hird wave'],
 ['Old family treasures, kept with great care.','sun','order sages'],
 ['Nothing much. Not until they look very closely.','mirage','thorn dread']]],
// group 5
['You are offered great power. What is your first thought?',[
 ['\u201cWho could I help with this?\u201d','hearth','accord folk'],
 ['\u201cWhat does it cost?\u201d','mirage','wyrd wave'],
 ['\u201cYes.\u201d','dread','heart horizon'],
 ['\u201cWho does this really belong to?\u201d','thorn','order sun'],
 ['\u201cAm I ready for it?\u201d','sages','hird design']]],
['What kind of story do you love most?',[
 ['A long journey into the unknown.','horizon','mirage wave'],
 ['A great love, or a terrible one.','heart','sun dread'],
 ['A clever trick that makes a fool of somebody important.','wyrd','sages thorn'],
 ['Ordinary people who take care of each other.','accord','folk hearth'],
 ['Somebody builds, or rebuilds, something great.','order','design hird']]],
['How do you make a hard decision?',[
 ['I work it out, step by step.','design','order sages'],
 ['I look for a sign: the weather, a bird, a dream.','hird','wyrd horizon'],
 ['I get quiet and listen. Something always answers.','wave','dread mirage'],
 ['I think about the promises I have already made.','sun','hearth thorn'],
 ['I talk it over with somebody I trust, over a hot meal.','folk','accord heart']]],
// group 6
['What do you keep in your pocket for luck?',[
 ['A stone, a feather or a bone that I found.','wyrd','hird folk'],
 ['A coin from somewhere far away.','horizon','sages dread'],
 ['A tool that I use every day.','design','hearth accord'],
 ['A letter or a ribbon from someone I love.','heart','thorn wave'],
 ['Something very old that has been in my family for ages.','sun','order mirage']]],
['What should people do with a truth that frightens them?',[
 ['Shout it from the rooftops.','thorn','heart horizon'],
 ['Guard it, and share it only with those who are ready.','mirage','sun sages'],
 ['Look straight at it, and then use it.','dread','design wyrd'],
 ['Carry it together, so nobody has to face it alone.','accord','hearth folk'],
 ['Accept it. It was always going to be true.','wave','hird order']]],
['Whom do you admire most?',[
 ['A parent who never gives up on a child.','hearth','accord thorn'],
 ['A sentry who keeps the watch all night, in the snow.','hird','wyrd sun'],
 ['A teacher whose lessons last a hundred years.','sages','mirage design'],
 ['A ruler with a great plan, who never once wavers.','order','dread wave'],
 ['A cook who can make any stranger laugh.','folk','heart horizon']]]];

// Narrowing rounds: drawn from whichever faiths are still closest. k = how many, p = points. Two versions of each.
const F=[
{k:5,p:3,v:[
{q:'What do you most want your faith to give you?',a:{hearth:'Comfort, and a reason to be good.',heart:'A feeling so strong that I forget to be afraid.',hird:'The strength to last.',accord:'A place where everybody is welcome.',mirage:'A look at what is really there.',folk:'A little luck, and good neighbors.',wyrd:'A bond with something wild.',wave:'Peace with how things end.',order:'A clear role, and pride in doing it well.',horizon:'A great adventure, and a story to tell.',design:'Proof that all of this fits together.',sun:'A link to the people I come from.',thorn:'Justice for people who have been ignored.',sages:'A good teacher, and a lesson for tomorrow.',dread:'The power to change what everybody else puts up with.'}},
{q:'Which of these sounds the most like you?',a:{hearth:'I keep my promises, even the ones nobody remembers.',heart:'I would rather feel too much than too little.',hird:'I complain less than other people, and I last longer.',accord:'I cannot enjoy a meal if somebody nearby is hungry.',mirage:'I notice when a story does not add up.',folk:'I say thank you to things that cannot answer.',wyrd:'I trust animals more quickly than people.',wave:'I am hardly ever in a hurry.',order:'I like to know who is in charge, and why.',horizon:'I get restless if I stay in one place.',design:'I cannot leave a broken thing alone.',sun:'I think about where I come from, more than I admit.',thorn:'I root for whoever the powerful are afraid of.',sages:'I would like to be better at this tomorrow than I am today.',dread:'I would cross a line that other people only talk about.'}}]},
{k:3,p:3,v:[
{q:'Which of these could you see yourself doing?',a:{hearth:'Growing a rose for somebody I will never meet.',heart:'Dancing or singing until I forget where I am.',hird:'Stopping at a stream to speak to an old tree.',accord:'Giving a stranger the last of my supper.',mirage:'Answering a question with a riddle.',folk:'Leaving milk on the doorstep every night.',wyrd:'Building a small shrine on a mountain path.',wave:'Saying the names of the drowned at the edge of the water.',order:'Stopping everything at first light to bow to the sun.',horizon:'Throwing a feast into the sea before a voyage.',design:'Making one small thing, every single day.',sun:'Praying at dawn and at dusk, wherever I am.',thorn:'Hiding a hunted person under my floor.',sages:'Repeating one lesson for a year, until I understand it.',dread:'Whispering a name that I was told never to say.'}},
{q:'What would your friends tease you about?',a:{hearth:'Worrying about everyone.',heart:'Falling in love with everything.',hird:'Never admitting that I am cold.',accord:'Bringing home strays, mostly people.',mirage:'Never giving a straight answer.',folk:'Apologizing to rocks.',wyrd:'Talking to animals, and waiting for a reply.',wave:'Staring at the water for an hour.',order:'Folding things.',horizon:'My lucky charms, and my terrible plans.',design:'Taking apart something that was working perfectly well.',sun:'Being very serious about small promises.',thorn:'Arguing with anybody in a nice hat.',sages:'Turning everything into a lesson.',dread:'Going quiet when somebody mentions the dark.'}}]},
{k:2,p:4,v:[
{q:'When everything else is gone, what would you still believe?',a:{hearth:'Somebody is watching over us, even in silence.',heart:'What we feel is the most real thing we have.',hird:'What has deep roots will stand.',accord:'We only get through this together.',mirage:'The truth is there, behind everything else.',folk:'Small kindnesses are never wasted.',wyrd:'The world itself is alive, and it knows us.',wave:'Everything that was taken will be returned.',order:'There is a right order to things, and it will come back.',horizon:'There is always something past the edge.',design:'There is a plan, and I am part of it.',sun:'The light we were given is worth guarding.',thorn:'The truth belongs to the people, and it will rise again.',sages:'There is always more to learn.',dread:'The world is broken, and someone has to do something about it.'}},
{q:'Which promise could you keep for your whole life?',a:{hearth:'I will care for whoever is in front of me.',heart:'I will never live a dull or a false life.',hird:'I will not give in.',accord:'Nobody goes hungry while I have food.',mirage:'I will guard what I have seen.',folk:'I will never forget the little ones.',wyrd:'I will respect what was here before us.',wave:'I will remember the lost, and wait.',order:'I will serve well, and stand where I am needed.',horizon:'I will find out what is out there.',design:'I will leave things better than I found them.',sun:'I will keep my word, by day and by night.',thorn:'I will never sell out a friend.',sages:'I will always be somebody\u2019s student.',dread:'I will have what I was promised.'}}]}];

// Patron questions: one per faith, or two versions for the large ones. Each patron is in exactly one answer.
// The last patron question then offers the closest few, using the line written for each in lore.js.
const CHURCHQ=[
['Your town is in serious trouble. What is your part in helping?',[
 ['I get people somewhere safe, and stand at the door.','mother knight'],
 ['I make a plan, find the tools and start working.','librarian smith'],
 ['I know old things: remedies, last words, what to say at a graveside.','crone watcher'],
 ['I give people a reason to feel something, or to hope again.','dancer painter'],
 ['I find the way out, by any trick I can.','explorer troubadour']]],
['It is the middle of the night, and you cannot sleep. What do you do?',[
 ['Train, or work with my hands, until I am tired.','knight smith'],
 ['Read, draw, or follow a strange idea as far as it goes.','librarian painter'],
 ['Get up, make something hot, and check that everyone is all right.','mother crone'],
 ['Go and find music and company.','dancer troubadour'],
 ['Walk in the dark, and think about where everything goes.','explorer watcher']]]];
const PQ={hearth:CHURCHQ,heart:CHURCHQ,
wyrd:[['You have to spend one night alone outdoors. Where do you choose?',[
 ['High on a bare hill, with the wind and the cold.','koke hvit koosh'],
 ['Deep in the forest, where the paths stop.','kudaa herio raythe'],
 ['At the edge of the fields, near animals and people.','ingon whims manma'],
 ['Somewhere hidden: a cave, or a hollow with no moonlight.','hisui otsu']]],
 ['An animal crosses your path. What do you hope it means?',[
 ['That I will be strong enough for what is coming.','ingon hvit raythe'],
 ['That good news, or a good dinner, is on the way.','koosh whims manma'],
 ['That something very old has noticed me.','koke hisui herio'],
 ['That my life is about to change completely.','kudaa otsu']]]],
sages:[['What kind of teacher do you learn best from?',[
 ['A strict one, who makes me practice.','s_adamas s_kryos s_tempus'],
 ['A playful one, who teaches with tricks and stories.','s_nox s_aer s_est'],
 ['A dazzling one, whom I cannot look away from.','s_lumen s_pir s_non'],
 ['A gentle one, who waits until I am ready.','s_gaea s_hydor s_interitus']]],
 ['Which lesson do you need the most right now?',[
 ['When to act, and when to wait.','s_tempus s_hydor s_kryos'],
 ['How to begin again after everything falls apart.','s_pir s_interitus s_est'],
 ['How to stand up for what I love.','s_adamas s_gaea s_lumen'],
 ['How to let go.','s_aer s_nox s_non']]]],
order:[['A great banquet is under way at the Palace of Dawn. Where are you?',[
 ['By the door, watching everybody\u2019s hands.','h_adamas h_tempus h_kryos'],
 ['At the table, working out what each guest really wants.','h_nox h_interitus h_hydor'],
 ['Making sure that nobody ever forgets this evening.','h_pir h_est h_non'],
 ['Out of sight, quietly serving: a meal, a lesson, a record, a robe.','h_gaea h_aer h_lumen']]],
 ['The Empire gives you one great task. Which would make you proudest?',[
 ['Winning a war, or ending one.','h_adamas h_nox h_hydor'],
 ['Keeping the palace and the streets safe.','h_tempus h_kryos h_lumen'],
 ['Creating something that outlives me: a school, a machine, a play.','h_gaea h_est h_pir'],
 ['Being trusted with its records, its coin or its secrets.','h_aer h_non h_interitus']]]],
hird:[['The clan is snowed in, and food is running low. What do you do?',[
 ['Go to the oldest tree I know, and ask for help properly.','hird1'],
 ['Eat less, joke more, and dig us out.','hird2'],
 ['Tell the others about the dream I had last night.','hird3']]]],
accord:[['A caravan of strangers arrives, tired and dirty. What do you do?',[
 ['Start cooking.','accord1'],
 ['Start unloading. They can explain later.','accord2'],
 ['Show them the good ground, the clean water, and what not to step on.','accord3']]]],
mirage:[['A young traveler begs you to tell them the truth about the world. What do you do?',[
 ['Give them a riddle, and walk with them while they work on it.','mirage1'],
 ['Say no, kindly. They do not know what they are asking for.','mirage2'],
 ['Send them into the desert, the way I was sent.','mirage3']]]],
folk:[['You move into an old, empty house. What comes first?',[
 ['Bread and salt by the hearth, for whoever was here before me.','folk1'],
 ['A stack of small stones by the gate.','folk2'],
 ['A word of thanks, and then I start fixing the roof.','folk3']]]],
wave:[['You find a wreck on the beach. What do you do?',[
 ['Take only what I need, and give the sea something in return.','wave1'],
 ['Put my ear to the wood, and listen.','wave2'],
 ['Look for the crew\u2019s names, and write them down.','wave3']]]],
horizon:[['The ship leaves at dawn. What do you do the night before?',[
 ['Throw a good supper over the side. It is only polite.','horizon1'],
 ['Sleep on board, and tell the ship where we are going.','horizon2'],
 ['Buy everybody a drink, and make a wild promise.','horizon3']]]],
design:[['You are handed a strange, humming device. What do you do?',[
 ['Study it for weeks. It might be the missing piece of my work.','design1'],
 ['Open it. I am sure I can make it more interesting.','design2'],
 ['Put it down. It feels as if I was meant to have it, and I do not like that.','design3']]]],
sun:[['You are far from home, and you have a quiet moment. When does it happen?',[
 ['Early, with the first light on my face.','sun1'],
 ['Late, when the first stars come out.','sun2'],
 ['Whenever I touch the thing that reminds me of my promise.','sun3']]]],
thorn:[['Soldiers are searching the street. What are you doing?',[
 ['Singing a very old song a little too loudly.','thorn1'],
 ['Moving the rug back over the trapdoor.','thorn2'],
 ['Counting them. We will need to know, one day.','thorn3']]]],
dread:[['It is midnight, and a voice you know is calling. What do you do?',[
 ['Answer it. It is the only one that ever listened.','dread1'],
 ['Ask what it knows, and what it wants for it.','dread2'],
 ['Cover my ears, and count until morning.','dread3']]]]};
