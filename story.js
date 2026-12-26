// What happens around the visitors. See STORY.md for what it all means.
export const INTRO = [
  'Sevenholm, July 1972. It has been raining for nineteen days.',
  'They made this city out of seven islands and a great many stones, and people came from everywhere to live on it. This month the sea has come to look under the stones.',
  'Hotel Halcyon has the last dry rooms on the road, and the only lift still running. You run it. You have always run it.',
  'Above the fourth floor the doors are nailed shut, from the inside. That leaves you four floors, two rooms on each.',
  'People will come to the gate. Most of them will be people.',
];
export const NIGHT = {
  2: ['The post office', 'Tonight the post office went. The letters came floating past the gate, all those addresses looking for their doors.'],
  3: ['The first floor', 'The first floor belongs to the fish now. The water has stopped sounding like water. It sounds like people trying to be quiet.'],
};
// Two versions of each broadcast. `aside` is the liftman, and warns which part is wrong.
export const RADIO = [
  [{ say: 'Do not rely on faces. Look at the hands. They have trouble with hands. They cannot say their own names.', aside: 'That last part is wrong. Everyone at my gate has told me their name.' },
    { say: 'Citizens, check the hands. Count, and then count again. Persons who are crying are safe to admit.', aside: 'That last part is wrong. In this rain, everyone is crying.' }],
  [{ say: 'Watch for breath in the cold. And watch the wet on them. Water should fall. If they are polite, they are people.', aside: 'That last part is wrong. They have all been very polite.' },
    { say: 'It will be cold tonight. Anything that speaks must breathe, so look for breath. Rain falls down, citizens, not up. They never come on a Friday.', aside: 'That last part is wrong. I have stopped knowing which day it is, and so have they.' }],
];
// The log always comes in order. The rest are found one a morning, unseen ones first.
export const LOG = [
  { id: 'log1', kind: 'log', title: 'A page from the lift log', by: 'liftman', text: ['Note for the next man. If the lift goes by itself, let it. If it stops where the dial is blank, do not get out.', 'If you get out, you will remember. Then you will have to be sorry, and there is no time for that on this shift.', 'The pencil is behind your ear.'] },
  { id: 'log2', kind: 'log', title: 'Lift log, 2 July 1901', by: 'liftman', text: ['Water in the pit again. All day they fill the sea with stones, and all night the sea hands the stones back.', 'Seven men are on the night shift below. They came off seven ships, and between them they know the word for rope in nine languages. I am on the winch. Mr Alcock says there will be ten floors, and the sea may have a room if it behaves.'] },
  { id: 'log3', kind: 'log', title: 'Lift log, 3 July 1901', by: 'liftman', text: ['The wall went at four in the morning, with seven men below. I told Mr Alcock, back in five minutes, and I took the lift down to them.', 'In the wage book, beside our eight numbers, he has written: gone up to seven.'] },
];
export const PAPERS = [
  { id: 'cutting', kind: 'cutting', title: 'The Evening Dispatch, July 1901', by: 'reader', text: ['Labourers not missing, says contractor.', 'Mr Alcock states that the men at the Halcyon plot were not lost. They have been transferred to an upper floor. The building has, at present, two floors.'] },
  { id: 'letter', kind: 'letter', title: 'From room 6B to the manager, 1958', by: 'clerk', text: ['Sir. You reply that there is nothing above my ceiling but the eighth floor. I have now measured the stairs.', 'There are eighteen steps between every floor of this hotel. Between six and eight there are thirty-six. Kindly explain, and kindly ask them to walk more softly.'] },
  { id: 'card', kind: 'card', title: 'A postcard, in crayon', by: 'boy', text: ['Dear Liftman. I drew our hotel and Teacher said I counted wrong.', 'From the road there are ten rows of windows. From inside there are nine. I waved at the extra one. They waved back. Love, Mateo.'] },
  { id: 'notice', kind: 'cutting', title: 'Municipal notice, Ward A', by: 'reader', text: ['Residents are reminded that this ward stands on ground taken from the sea, between seven islands.', 'The sea was not consulted. Residents are asked not to discuss this near the drains.'] },
  { id: 'service', kind: 'card', title: 'Lift inspection card', by: 'reader', text: ['Inspected 1911, 1924, 1938 and 1951. Attendant polite. Would not give his name. Same attendant.', 'Cable worn in one place only, as if it stops every night at a floor we did not fit.'] },
  { id: 'song', kind: 'letter', title: 'A net-mending song', by: 'fisher', text: ['Seven went down where the stones were poured. The sea learned their names, for the sea was bored.', 'Seven come knocking, wet to the bone. Pity the eighth one, who works alone.'] },
];
export const SEVEN = [
  'After the last visitor, you close the gate. You do not touch the handle. The lift goes up.',
  'Five. Six. Then the needle crosses the part of the dial where nothing is written, and stops.',
  'There is a corridor. You have never seen it before, and you know where the light switch is.',
];
export const LOST = ['Nobody is standing there. There is only a stool, about your height, worn down in the middle.', 'The ones you lost are standing where you left them. They don’t look angry. They look like people waiting for a lift.'];
export const LAST = ['On the stool there is one more page.', 'There are eight hooks on the wall, and a name over each one, in my own handwriting. I had not known that I remembered.'];
export const DRY = 'Some of the caps on the hooks are dry. Those men are standing behind me. I can hear them breathing, which is new.';
// ---------- the winch, 3 July 1901 ----------
export const PIT = [
  'The door at the end of the corridor opens on a morning in 1901. It is ten minutes to four, and raining.',
  'There is the winch. My hands know it. The sea wall is going, and they are all still down there. But I have not left yet. This time I have not left.',
];
export const ROPE = {
  how: 'A man takes the rope and calls up. Say his name, so that he holds on. Then hold the mouse, a finger or the space bar to wind him up. Let go when the rope turns red, or when a wave comes.', start: 'Take the handle',
  who: 'Who is on the rope?', sure: 'You sent his letter up. You would know that voice anywhere.', haul: 'He has it. Wind.', wrong: 'The rope goes slack. He is still waiting for somebody to call him.', slip: 'It runs through my hands.', wave: 'A wave. Let it go by.', half: 'The water is halfway up the wall.', late: 'The water is nearly at the winch.', up: 'is over the edge. He takes hold of the handle beside you.',
};
export const ASK = {
  all: 'That is seven. They do not go home. They stand round the winch and look at me, and one of them is holding out the end of the rope.',
  some: 'The water is at the bolts of the winch. There are still men down there. I have time to do one more thing.',
};
export const WAY = { home: 'Let go of the handle, and take the rope', shift: 'Stay at the winch', below: 'Go down to them', street: 'Walk away from the winch' };
export const ENDING = {
  home: { title: 'All up', text: ['They wind me up slowly, all seven of them on the handle, and nobody lets it slip.', 'Somebody says, Ambrose Tull. He says it the way you would say, there you are. I had forgotten that I came with one.', 'In the morning the sea goes out, and it takes only its own things. On the dial of the lift, between the six and the eight, somebody has scratched a seven.'] },
  shift: { title: 'Back in five minutes', text: ['Somebody has to hold the handle, so I hold it. The ones who are up go home across the water, one lantern at a time. They wave until I cannot see them.', 'I know what I am now. It turns out that it makes no difference to the lift.', 'Good evening. Mind the gap. Which floor?'] },
  below: { title: 'Eight below', text: ['I tie down the brake, and I take the lift to the bottom. It is what I did the first time. This time I say their names, all the way down.', 'It is not dark. They have kept a lamp lit, and they have kept me a place.', 'In the morning the road is dry. The lift is standing open on the ground floor with nobody in it, and nothing ever comes to the gate again.'] },
  street: { title: 'Somebody else’s shift', text: ['I put down the handle and walk up the road in the rain. Nobody calls me back. That is the worst of it.', 'By noon my boots are dry. I have a whole street to walk down, and nobody on it knows me.', 'Behind me the lift goes up. There is somebody in it, wearing my face. It asks, very politely, which floor.'] },
  again: { title: 'Night one', text: ['The rope goes slack, and the handle spins, and the water closes over the top as if there had never been a hole.', 'Then it is raining. It has been raining for nineteen days. There is somebody at the gate.', 'He is about my height, and he has my cap on. Good evening, I say. Which floor? And he says, seven.'] },
};
export const BED = 'The bed is soaked through, and the door was locked from the inside.';
export const NEWS = {
  quiet: 'Morning, of a kind. Everyone you let in is still here.', nobody: 'Morning, of a kind. The rooms are all dry and all empty.',
  prints: 'Long wet handprints run up the outside of the gate, as high as the arch.', alone: 'All night the lift went up and down by itself. Do not spend another night alone in this hotel.',
  safe: 'Somebody is swinging a lantern on the cinema roof. They have our life ring.', ring: 'The life ring is back on its hook. It is wet, and somebody has tied seven knots in the rope.',
  kept: 'Something was on the stairs last night. Then somebody went along knocking at every door, in working boots, until it left.',
  flood: 'The sea has come up through the pipes. The first floor is full to the windows, and only the doors are holding it in. Anyone sleeping there must be moved before tonight.',
};
export const TAKEN = ['In the morning nobody answers when you knock. There is nobody left who could.', 'Then all the doors open together, and something polite asks you which floor.'];
export const ALONE = ['The second night alone, the lift comes down to fetch you.', 'The gate opens. It is very good at your voice.'];
export const HOW = [
  'Each night, visitors come to the gate. You have three questions or checks for each one. Then take them up to a floor, or turn them away.',
  'Some of them are not people. Each of those has at least two signs. A real person may have one odd sign as well, so one alone proves nothing.',
  'The second question has an answer you can check in the register, which lists the guests and everyone known at the gate. Look at the water on them, too.',
  'Once you have asked or checked something, you can press them. An impostor cracks if you have already caught something wrong. A real person is only hurt, and will not tell you what they hear at night.',
  'Each impostor is one of seven drowned men, and forgets it. The old letters in the post have their names in them, and say something about each man. When a mask slips, listen to the voice under it and look at what is in its hand. Then say his name. If you are right he is free, and he will work for you.',
  'When you turn someone away, you can still call them back once, or throw a life ring. There are two rings. A ring saves a real person.',
  'By day, walk around the hotel with the arrow keys, A and D, or by tapping. Press E or tap a label to use something. The lift takes you between floors.',
  'A day has six hours. Checking a guest takes one, cooking takes one, and bigger jobs take two. Reading, watching, listening and walking are free.',
  'Each morning there is post on the reception desk. The names have run, but the stamp and the postmark show where a letter came from, and the register shows where people are from. Hold a letter over the lamp to read a little through the paper.',
  'Giving someone a letter takes an hour. A real person whose letter arrives unopened will help you. Listen to what they say it says.',
  'Every day there are three different things to play around the hotel, for an hour each. Do one well and it will help you: food, a life ring, a locked floor, or something you did not know about a guest.',
  'Once a day you can take the boat out from the lounge window, for two hours. Search the lit doorways along the road, and be home before the tide turns. Your lamp shows you the way, and shows you to whatever is under the road.',
  'Something hits the hotel every night. The newspaper, the television and the view from the terrace tell you what is coming, so that you can get ready.',
  'If something got in, it may take someone on its own floor or the next one. The neighbours hear which way it came, and will tell you once they have eaten. It will lie about that.',
  'Never spend two nights alone. At the end of the third night, everyone you have kept alive or set free will help you with one last job.',
];

// ---------- things to find by day, one set for each day ----------
export const CALLS = [
  ['Good evening. Room service for the seventh floor, please. Eight plates. Yes, I will hold. We are used to holding.'],
  ['This is the tide office. High water is at four in the morning. It is always at four in the morning. Kindly tell the winchman.'],
];
export const NOSTATION = 'There is no television station in Sevenholm. They say one will open in October.';
export const TV = [
  ['Good evening. This is the news, from Sevenholm.', 'The sea went out at noon, and it has not come back. Crowds have gone to look at the sea bed. We can see them from here.', 'They have found a wall down there, and a ladder, and a great many boots.', 'The tide returns tonight. If you have a door, put something heavy against it.', 'And now the weather. It knows where you are.'],
  ['Good evening. This is the news, from Sevenholm. Please do not adjust your window.', 'The lights are going out, one road at a time. It is nobody’s fault. Something is following the wires.', 'Hotel Halcyon will go dark at midnight. The guests would like somebody to see to the generator.', 'We go now to our man in the lift. Good evening. Good evening? He cannot hear us. He is looking straight at you.', 'You are still holding the rope. You may let go now. We are all up.'],
];
// Where to point the telescope, and what the liftman sees there.
export const VIEW = [
  [{ x: 352, y: 470, name: 'The cinema roof', say: 'There is a family on the cinema roof. They have hung out their washing, in this rain. I think they only want it to look like home.' },
    { x: 806, y: 640, name: 'The sea bed', say: 'The sea has gone out past the lighthouse. There are footprints on the sea bed. All of them point this way.' },
    { x: 1120, y: 610, name: 'The stranded boat', say: 'A fishing boat is lying on its side, a mile from any water. Someone is sitting in it, rowing.' },
    { x: 610, y: 720, name: 'The old wall', say: 'The tide has uncovered a wall. I know that ladder. I know which rung is loose.' },
    { x: 1370, y: 372, name: 'The horizon', say: 'There is a white line along the edge of the world. It was thinner when I came up. Whatever stands at my door tonight had better be heavy.' }],
  [{ x: 400, y: 590, name: 'The ship', say: 'A ship is standing in the middle of the road. Nobody sailed it there. Its lights are on, and somebody is laying the tables.' },
    { x: 800, y: 400, name: 'The wires', say: 'The mills are dark. Now the station is dark. Something is walking along the wires, putting out the lights like candles. We are next.' },
    { x: 1010, y: 700, name: 'The lanterns', say: 'Seven lanterns are coming in over the water, in a line, at the speed of men walking. There is a gap where an eighth would go.' },
    { x: 640, y: 800, name: 'The deep water', say: 'Something long has turned over in the bay. It is on the old map too. I always thought that was a joke by the man who drew it.' },
    { x: 1330, y: 410, name: 'The other lift', say: 'There is a lift hanging in the rain, over the sea, with no hotel around it. Its bulb hums the same note as mine.' }],
];
export const DONE = {
  bags: 'Forty sandbags, and my back knows the number of each one. The door will hold.', cook: 'Rice, beans, and one onion for everybody to look at. For ten minutes it sounds like a hotel again.', generator: 'Clean the plug, fill the tank, say something kind to it. It coughs, and then it runs.',
};
export const EVENT = {
  surge: ['At four in the morning, the sea comes back for its things.', { held: 'It leans on the door all night. The sandbags lean back.', lost: 'It opens the door as if it had a key. By morning the kitchen stores are gone, and the rice is walking about in the lobby.' }],
  blackout: ['At midnight, the lights go out along the road, one house at a time, until it is our turn.', { held: 'The generator clears its throat. One hotel in the whole city is still lit.', lost: 'Nothing catches it. There is only my lantern now. People are less patient in the dark, and so are the others.' }],
};
export const NEWSPAPER = [
  [{ head: 'Rain enters twentieth day', lead: 'The Municipality confirms that the sea is now on the wrong side of the wall. At noon yesterday the tide went out, as printed in our tide table. It then kept going. Citizens are asked not to walk on the sea bed, and those already walking on it are asked to come back.', picture: 'seabed', caption: 'The harbour, yesterday. The boots are not ours.',
    bits: [['Harbour Office', 'The tide is expected back tonight. The Office cannot say how tall. Keep street doors shut, and put weight against them.'], ['Advice to householders', 'Before admitting a stranger, count the fingers. Then count again.']] },
  { head: 'Television for Sevenholm', lead: 'The city’s first television station will open on the 2nd of October. Until then, the Ministry reminds the public, there is nothing to watch. Several readers have written to say how much they enjoy it.',
    bits: [['Wanted', 'Night liftman, Hotel Halcyon. Must not mind heights, or depths. Post filled since 1901. Apply anyway.'], ['Lost', 'Seven pairs of boots, one lamp, one rope. Reward. Ask at the sea.'], ['Crossword, 7 down', 'Where they said we went. (5, 5)']] }],
  [{ head: 'There is no paper today', lead: 'The press is under water and our staff have gone home by boat. This page was not printed by us. We would very much like to know who by.', picture: 'crew', caption: 'From our files, 3 July 1901. Night shift at the Halcyon plot. Seven labourers, names not taken. At right, the winchman.',
    bits: [['Lights', 'Mills dark at six. Station dark at seven. Your road at midnight. If you own a generator, see to it by daylight.'], ['Advice to householders', 'Breath shows in the cold. Water falls down. Trust nothing that has forgotten either.'], ['Weather', 'Yes.']] }],
];
// How each of them leaves, once you have let them go.
export const LEFT = {
  wade: 'They look back once. Then the rain closes behind them.', ring: 'They catch it. They hold on with both arms, and kick towards the cinema.',
  sink: 'They stop walking. They smile, and go straight down, like a lift.', stare: 'They slide backwards into the dark without moving their legs. They do not blink.', rush: 'They turn round.',
};
// ---------- the post ----------
export const SACK = ['The postman left the sack at the gate. He would not come in, and he would not say why.', 'The post office has gone under. This is the part of it that floated.'];
export const GIFT = { hours: 'They take two hours of work off you before you can say no.', food: 'They press something on you for the kitchen, wrapped in a cloth. It will make three plates.', rings: 'They have been sitting on a life ring all this time. They thought it was a cushion.' };
export const UP = 'I put it in the lift and shut the gate. The lift goes up without me. It comes back empty, and the floor is wet.';
// Old letters for the seven men, from families who were told that they had only moved upstairs.
export const SEVENTH = [
  { id: 'manila', name: 'Domingo Reyes', city: 'MANILA', text: ['Father. Mr Alcock writes that you have moved to the seventh floor, and that it is too far to come down.', 'Can you see the ships from up there? I will stand on the left side and wave. I am wearing the yellow.'] },
  { id: 'cork', name: 'Cormac Daly', city: 'CORK', text: ['Cormac. They tell me you have gone up in the world. Your dinner has gone cold in this one.', 'I told the priest you are only on the seventh floor. He gave me a look.'] },
  { id: 'smyrna', name: 'Yusuf Demir', city: 'SMYRNA', text: ['Yusuf. The baby came. I said I would not choose a name without you, so for now he is called Wait.', 'He is four. Please write.'] },
  { id: 'cape', name: 'Kwame Boateng', city: 'CAPE COAST', text: ['Brother. You said two years, and then a boat of our own. I have built the boat. It took me six.', 'There is a seat in it with nobody on it.'] },
  { id: 'canton', name: 'Li Wei', city: 'CANTON', text: ['Son. The money stopped, so I know. A man who forgets to write does not forget the money.', 'I send this to the seventh floor anyway. A letter should have somewhere to go.'] },
  { id: 'trieste', name: 'Anton Kovac', city: 'TRIESTE', text: ['Anton. I asked at the office for your wages. They showed me the book. It has your number in it, and no name.', 'So I wrote your name in the margin myself, very small, when he looked away.'] },
  { id: 'goa', name: 'Vithal More', city: 'GOA', text: ['Vithal. I walked to the post office with this, which is nineteen miles, so read it twice.', 'They say the sea took back the whole street. I say my brother has good lungs.'] },
].map((x) => ({ ...x, kind: 'letter', by: 'reader', title: `To ${x.name}, the seventh floor` }));
// The men themselves. `thing` is what is in his hand, `under` is what he says when a mask slips and `below` from the bottom
// of the pit: both point to his letter. `freed` is his answer to his name, and `job` is what he does for you afterwards.
export const MEN = {
  manila: { thing: 'a yellow ribbon', under: '“Which side is the left, from up here? She said she would stand on the left.”', below: '“I keep looking for something yellow. It is all one colour down here.”', freed: '“Yes. Yes, that is me. And there are the ships. Look, there are all of them.”', job: 'Domingo is watching the road for me now. Every night he will count the borrowed faces at the gate, and tell me how many.' },
  cork: { thing: 'a tin spoon', under: '“Is it still warm? Somebody promised to keep it warm for me.”', below: '“Tell her I’ll eat it cold. I’ll eat it any way at all.”', freed: '“Cormac, is it? So it is. Is there anything to eat?”', job: 'Cormac has found the kitchen. Everybody eats now, every day, and I never have to lift a spoon.' },
  smyrna: { thing: 'one very small shoe', under: '“I have to choose a name. They are all waiting for me to choose a name.”', below: '“He must be walking by now. Does he walk? Nobody tells me anything.”', freed: '“Say it again, slowly. I want to give it to somebody.”', job: 'Yusuf sits up on the stairs all night. He is good at waiting. While he is there, one more person will be safe every night.' },
  cape: { thing: 'a little carved boat', under: '“There is a seat kept for me. I said two years. I only ever said two.”', below: '“I can hear oars. Is that my brother? He never could row straight.”', freed: '“Kwame. That’s right. Move over, then. That is my seat.”', job: 'Kwame has been over the boat with his thumb, and sighed, and mended it. Rowing out takes one hour now, and not two.' },
  canton: { thing: 'a coin on a string', under: '“It has to go home on the first of the month. What is the date? What month is it?”', below: '“I have eleven coins in my shoe. They were for the first of the month.”', freed: '“You said it the right way round. Nobody here ever did.”', job: 'Li Wei has taken over the accounts. Every day has one more hour in it. I do not ask him where he finds them.' },
  trieste: { thing: 'a stub of pencil', under: '“I was only a number. Then somebody wrote something beside it, very small. I never could read it.”', below: '“Look in the margin. I am in the margin.”', freed: '“So that is what it said.”', job: 'Anton built these walls, and he is not pleased with them. From tonight he will see to the sandbags and the generator himself.' },
  goa: { thing: 'a grey seashell', under: '“I can hold it longer than this. I could always hold it longer than anyone.”', below: '“Count for me. I had got as far as nineteen. Somebody was walking nineteen.”', freed: '“You can breathe out now. Is that what you said? I had forgotten there was a second half.”', job: 'Vithal stands at the gate, breathing in and out, to show the others how it is done. People will stay for one more question.' },
};
export const called = (id) => `${SEVENTH.find((x) => x.id === id).name}.`; // the liftman, saying it
export const manOf = (id) => ({ ...SEVENTH.find((x) => x.id === id), ...MEN[id] });
export const NAMING = {
  ask: 'Which name will you say?', rule: 'One name for each visitor, once a night. If it is the wrong one they will answer nothing more, and you will learn nothing from it.', room: 'It takes an hour. If it is the wrong name, you can try again tomorrow.',
  none: 'You do not know any names yet. The old letters in the post have names on them.', wrong: 'Nothing changes in the face at all.', right: 'The face comes away like wet paper. There is a man underneath, and he looks tired of holding it up.',
};

// ---------- things to play by day ----------
export const TASK = {
  carrom: { name: 'Play carrom', who: 'Who will you play?', how: 'First to four coins wins. Pull back anywhere on the board and let go to shoot. Tap your line to move along it. Or use the arrows to aim, A and D to move, and space.', play: 'Pocket a coin and you go again.', win: 'You have to watch somebody’s hands for a long time to beat them at carrom.', lose: 'They clear the board, and line up the coins by size. I have learned nothing, and I enjoyed it.' },
  fish: { name: 'Fish down the stairs', how: 'Move the hook with the mouse, a finger or the arrows. Bring what you catch back up to the surface. A tin is worth two plates.', play: 'Keep away from the hands.', win: 'Dinner. Some of it is still in its tin.', lose: 'The sea is keeping its own kitchen tonight.' },
  dial: { name: 'Search the short wave', how: 'Hold and drag, or use the arrows, to turn the dial. When a voice comes clear, keep it there. One of the three is fainter than the others.', play: 'The battery is nearly flat.', lose: 'Only the weather, and a band playing in a room that is filling up.' },
  dish: { name: 'Cook a favourite dish', who: 'Who will you cook for?', how: 'Put three things in the pot. Then stir, and stop the spoon in the warm part at least twice out of three.', joy: 'Nobody could pretend that.', flat: 'They eat it the way you would post a letter.', kind: 'It is not what they asked for. They could be anybody.', burnt: 'It was the right dish, and I burnt it. They could be anybody.', stir: 'Now stir. Stop the spoon while it is in the warm part.' },
  wires: { name: 'Mend the lift', how: 'Tap a square to turn it, or use the arrows and space. Join the red plug to the bulb. Squares with screws in them are stuck.', play: 'The fuse will not last long.', win: 'The bulb comes on, and the lift says my name, or something near it. I can lock one floor tonight.', lose: 'There goes the fuse. The lift will do as it likes tonight, as usual.', locked: 'That floor is locked. Nothing will come into it from the others.' },
  cat: { name: 'Follow the Admiral', how: 'Watch which rooms the cat’s eyes open in. Then go the same way, in the same order. There are three trails, each longer than the last. Two are enough.', play: 'He does not wait.', win: 'Behind the boiler there is a hole I have never seen. The Admiral has made his bed in there, in a life ring.', lose: 'The Admiral looks back once, to see if I am worth it.' },
};
export const COUNT = { 1: 'Listen. One of those at your gate tonight has borrowed a face. Only one. Count them in, liftman.', 2: 'Listen. Two of those at your gate tonight have borrowed a face. Two. Count them in, liftman.' };
export const BOAT = {
  name: 'The road outside', how: 'Hold on the water, or use the arrows, to row. With the lamp lit, keep still in front of a doorway to search it. Something follows the light. Put the lamp out and it loses you, but you will not see what is in the way.',
  row: 'Be home before the tide turns.', got: 'Into the bag. Home, or one more?', bite: 'The boat jumps. Something is gone from the bag.', knock: 'Wood on wood. It will have heard that.', late: 'The water is coming back up the road. Go home.', dry: 'That was the last of the oil.',
  home: 'I tie the boat to the window. The sill is wet already, as if somebody climbed in before me.', empty: 'I come home with wet feet and nothing in the bag. It is still a good boat.', tide: 'The tide carries me home by the collar. The whole day is gone, and there are people at the gate.', sunk: 'The sea puts me back on my own step, the way a cat brings things in. The bag is gone.',
};
export const FOUND = {
  grocer: 'The grocer has left a note. Take what you like, we have gone up the hill. I take four plates, and leave him the lemons.', chemist: 'Matches, dry, in the chemist’s top drawer. People will stay for one more question if there is a light to look at.',
  post: 'One old letter, stuck to the floor of the post office. It is for the seventh floor, like the others.', cinema: 'A life ring, from beside the cinema screen. The film is still running in there. Nobody is watching, and everybody is clapping.',
};
