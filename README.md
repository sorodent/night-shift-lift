# Night Shift Lift

Sevenholm, July 1972. It has rained for nineteen days, the city is drowning, and you run the last working lift. People come to the gate. Most of them are people.

Nights 1 to 3 are playable, with ten visitors. Who is human changes every game. By day you walk the hotel, sort the post, play three of six small games, and can row out along the drowned road.

The ones who are not people are wearing borrowed faces. The old letters for the seventh floor say who seven men were; say the right name to the right one and he is free, and helps you. On the last night you wind the rest up on a rope. There are five endings, and a photograph for everybody who came to the gate.

Play it in the browser: https://sorodent.itch.io/night-shift-lift

## Run it
No build and no packages. Serve the folder (`python3 -m http.server`) and open it. Add `?seed=5` to replay the same game. `npm test` needs Node 22.

`rules.js` is the game with no drawing or words. `cast.js` is what visitors say, `story.js` is everything around them, and `STORY.md` explains what it means (spoilers). `voices.js` casts the voices; after changing a spoken line, record it with `tools/make-voices.mjs`. `paint.js` has the ink pen and the watercolour, `people.js` draws the visitors, `lobby.js` paints the gate and the views of the hotel, `places.js` paints the rooms you walk through by day and says how they join up, `post.js` draws the letters and their stamps, `tasks.js` has the six small games, `boat.js` the boat trip and `rope.js` the winch as rules only, `board.js`, `road.js` and `pit.js` draw them, `men.js` draws the seven and `ends.js` the endings, `sound.js` makes every sound, and `main.js` runs the screen.

## Credits
Voices: recorded with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache 2.0. Font: Almendra by Ana Sanfelippo, under the Open Font License in `almendra-OFL.txt`.
