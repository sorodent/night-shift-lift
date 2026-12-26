// What happens around the visitors. See STORY.md for what it all means.
export const INTRO = [
  'Bombay, July 1972. It has been raining for nineteen days.',
  'They made this city out of seven islands and a great many stones. This month the sea has come to look under the stones.',
  'Hotel Sagar Mahal has the last dry rooms on the road, and the only lift still running. You run it. You have always run it.',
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
  { id: 'log2', kind: 'log', title: 'Lift log, 2 July 1901', by: 'liftman', text: ['Water in the pit again. All day they fill the sea with stones, and all night the sea hands the stones back.', 'Seven men are on the night shift below. I am on the winch. Mr Alcock says there will be ten floors, and the sea may have a room if it behaves.'] },
  { id: 'log3', kind: 'log', title: 'Lift log, 3 July 1901', by: 'liftman', text: ['The wall went at four in the morning, with seven men below. I told Mr Alcock, back in five minutes, and I took the lift down to them.', 'In the wage book, beside our eight names, he has written: gone up to seven.'] },
];
export const PAPERS = [
  { id: 'cutting', kind: 'cutting', title: 'The Evening Dispatch, July 1901', by: 'reader', text: ['Labourers not missing, says contractor.', 'Mr Alcock states that the men at the Sagar Mahal plot were not lost. They have been transferred to an upper floor. The building has, at present, two floors.'] },
  { id: 'letter', kind: 'letter', title: 'From room 6B to the manager, 1958', by: 'clerk', text: ['Sir. You reply that there is nothing above my ceiling but the eighth floor. I have now measured the stairs.', 'There are eighteen steps between every floor of this hotel. Between six and eight there are thirty-six. Kindly explain, and kindly ask them to walk more softly.'] },
  { id: 'card', kind: 'card', title: 'A postcard, in crayon', by: 'boy', text: ['Dear Liftman Uncle. I drew our hotel and Teacher said I counted wrong.', 'From the road there are ten rows of windows. From inside there are nine. I waved at the extra one. They waved back. Love, Pintu.'] },
  { id: 'notice', kind: 'cutting', title: 'Municipal notice, Ward A', by: 'reader', text: ['Residents are reminded that this ward stands on ground taken from the sea, between seven islands.', 'The sea was not consulted. Residents are asked not to discuss this near the drains.'] },
  { id: 'service', kind: 'card', title: 'Lift inspection card', by: 'reader', text: ['Inspected 1911, 1924, 1938 and 1951. Attendant polite. Would not give his name. Same attendant.', 'Cable worn in one place only, as if it stops every night at a floor we did not fit.'] },
  { id: 'song', kind: 'letter', title: 'A net-mending song', by: 'fisher', text: ['Seven went down where the stones were poured. The sea learned their names, for the sea was bored.', 'Seven come knocking, wet to the bone. Pity the eighth one, who works alone.'] },
];
export const SEVEN = [
  'After the last visitor, you close the gate. You do not touch the handle. The lift goes up.',
  'Five. Six. Then the needle crosses the part of the dial where nothing is written, and stops.',
  'There is a corridor. You have never seen it before, and you know where the light switch is.',
];
export const LOST = ['Nobody is standing there. There is only a stool, about your height, worn down in the middle.', 'They are standing where you left them. They don’t look angry. They look like people waiting for a lift.'];
export const LAST = ['On the stool there is one more page.', 'There are eight hooks on the wall. Seven are empty and wet. The eighth has your name over it. It has been there for seventy-one years.'];
export const BED = 'The bed is soaked through, and the door was locked from the inside.';
export const NEWS = {
  quiet: 'Morning, of a kind. Everyone you let in is still here.', nobody: 'Morning, of a kind. The rooms are all dry and all empty.',
  prints: 'Long wet handprints run up the outside of the gate, as high as the arch.', alone: 'All night the lift went up and down by itself. Do not spend another night alone in this hotel.',
  flood: 'The water has taken the first floor. Anyone sleeping there must be moved before tonight.',
};
export const TAKEN = ['In the morning nobody answers when you knock. There is nobody left who could.', 'Then all the doors open together, and something polite asks you which floor.'];
export const ALONE = ['The second night alone, the lift comes down to fetch you.', 'The gate opens. It is very good at your voice.'];
export const HOW = [
  'Each night, visitors come to the gate. You have three questions or checks for each one. Then take them up to a floor, or turn them away.',
  'Some of them are not people. Each of those has at least two signs. A real person may have one odd sign as well, so one alone proves nothing.',
  'The second question has an answer you can check in the register, which lists the guests and everyone known at the gate. Look at the water on them, too.',
  'By day, visit the people you let in. Talk to them, use your few checks, move them, or send them back down. If you are wrong, the others will hide from you.',
  'If something got in, it may take someone on its own floor or the next one. The neighbours hear which way it came. It will lie about that.',
  'Never spend two nights alone.',
];
