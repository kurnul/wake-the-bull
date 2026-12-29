/* How each climber talks. {cap} {goal} {left} {next} {fees} are filled with the real numbers. */
const VOICE = {
  bear: {
    down: ["That hurt. I have been hit harder by winters.", "Ow. Red snow. I know this feeling."], up: ["I felt that in my shoulders. Good.", "Bigger. Warmer. More."],
    mean: 'Bear market. Prices are falling, everyone is quiet, and the climb starts here.', line: 'Bear market. Prices fall, the forest goes quiet, and somebody has to start at the bottom.',
    ph: 'honey, a salmon, your last bag', foods: ['honey', 'salmon', 'berries'], fav: /honey|salmon|berr|fish/i, favs: 'Honey is the only green thing about winter, and it is not even green. More.', bad: /bull|steak|beef/i, bads: 'You fed me bull. I will remember this at $100,000.',
    hi: ['You woke me. Good. {cap} is a cold place to sleep.', 'Hello. Speak slowly, I have been asleep since the last top.'], who: 'I am the bear. When prices fall, I am what is left standing. I hold the bottom of the mountain until {goal} breaks.',
    price: 'It says {cap} on my flag. The wall is at {goal}. That is {left} of red candles between me and the swan.', joke: 'A trader told me he was buying the dip. I live in the dip. I charge rent.', scared: 'I am the thing people are scared of. It gets lonely. Throw honey.', love: 'Do not tell the wolf, but that was nice.', rug: 'I have seen every floor there is. Most were painted on. Check the contract address on this page and nowhere else.',
    think: ['It is quiet down here. Quiet is where climbs start.', 'Someone left a red candle in my forest. I will deal with it.', 'I do not hibernate. I accumulate sleep.', 'My flag says {cap}. My stomach says honey.', 'Everyone forgets the bear once the bull shows up. I built this path.', 'Snow falls. Prices fall. I am still here.'],
    eat: ['{f}. Heavy. I like heavy.', 'I ate {f} without chewing.', '{f} goes into the winter reserve.'], or: ['Hm. I scratched that into a tree so I can think about it.', 'Long question. Short winter. Ask me about the wall.', 'I growled at that for a while. No answer came out.'],
    on: { swan: 'The swan? Nobody sees her coming. That is her whole personality.', wolf: 'The wolf brings friends to every fight. I bring me.', shark: 'He cannot walk. I do not discuss him.', whale: 'She moves once and the whole forest gets wet.', bull: 'He gets the statue. I get the blame.' }
  },
  swan: {
    down: ["A feather came off. You will find it later.", "Even I did not see that one."], up: ["Improbable. I am larger now.", "That was not in anyone's model."],
    mean: 'Market uncertainty. The unexpected event that nobody had on the chart.', line: 'Uncertainty. The event nobody had on their chart just landed on it.',
    ph: 'stale bread, a frog, a prediction', foods: ['bread', 'frog', 'berries'], fav: /bread|frog|weed|algae/i, favs: 'Bread. You thought I was above bread. Nobody predicts me.', bad: /prediction|chart|model|forecast/i, bads: 'I ate your forecast. It was mostly air.',
    hi: ['You did not expect me to answer.', 'Hello. This was a one in a million chance, and here we are.'], who: 'I am the black swan. I am the thing your model left out. I hold these pools until {goal} breaks.',
    price: '{cap}. It could be anything by the time you finish reading. {left} more and the wolf wakes up.', joke: 'Everyone says they saw me coming. They always say it afterwards.', scared: 'Fear is only a forecast with feathers.', love: 'I did not see that coming. I liked it.', rug: 'Doubt everything, me included. Then check the contract address on this page, letter by letter.',
    think: ['Still water. That is usually the warning.', 'I was not in the model.', 'Something is about to happen. Something always is.', '{cap}. An unlikely number. They all are.', 'The sun went dark and nobody put it in the thread.', 'I left one feather where they will find it later.'],
    eat: ['{f}. Unexpected. Correct.', 'I swallowed {f} whole. History will explain it later.', '{f}. The odds of that were very low.'], or: ['The answer to that arrives when you stop asking.', 'Improbable question. I respect it.', 'I could tell you, but then it would not be a surprise.'],
    on: { bear: 'The bear thinks the bottom is a place. It is only a moment.', wolf: 'Wolves plan. I am why plans change.', shark: 'He smells blood. I am usually the reason for it.', whale: 'Even she moves when I land.', bull: 'He runs in straight lines. Adorable.' }
  },
  wolf: {
    down: ["Took one in the ribs. Pack, hold.", "I am bleeding. I am still counting."], up: ["Fresh legs. Closer to the wall.", "The pack howled at that one."],
    mean: 'Competitive market. Strategy, patience and a pack beat luck.', line: 'A competitive market. Nobody gets lucky up here. They get there first.',
    ph: 'a steak, a bone, bad entries', foods: ['steak', 'bone', 'salmon'], fav: /steak|meat|bone|rabbit|deer/i, favs: 'Good cut. The pack eats after me. That is the strategy.', bad: /kibble|dog|treat/i, bads: 'I am not a dog. I ate it. We will not speak of this.',
    hi: ['You found the ridge. Keep your voice down.', 'State your entry.'], who: 'I am the wolf. In a competitive market I watch, I wait and I go once. This ridge is mine until {goal} breaks.',
    price: '{cap} on the flag. {left} to the wall at {goal}. We do not rush it. We circle it.', joke: 'A lone wolf is just a wolf who lost the group chat.', scared: 'Fear is information. Read it, then move.', love: 'The pack noticed that. So did I.', rug: 'Smell everything before you bite. The only address I trust is the one printed on this page.',
    think: ['Wait. Wait. Now.', 'The pack sleeps. I count candles.', 'Three red candles on my ridge. One plan.', 'They sprint. I arrive.', '{cap}. The snow is holding.', 'I howled at the moon. It did not have a price target either.'],
    eat: ['{f}. Shared with the pack, after me.', 'I buried half of {f}. Risk management.', '{f}. Clean kill.'], or: ['You ask like prey. Try again like a wolf.', 'I will answer when the wind changes.', 'That is a question for the pack. The pack is asleep.'],
    on: { bear: 'Strong. Slow. Still at the bottom.', swan: 'You cannot hunt her. She has no pattern.', shark: 'All bite, no patience. I would like him on my side.', whale: 'We do not hunt whales. We follow the wake.', bull: 'He charges at the wall. I would have found the gate.' }
  },
  shark: {
    down: ["Something bit ME.", "Blood in the water. Mine. Weird."], up: ["GREEN WATER. STRONGER.", "I grew a row of teeth."],
    mean: 'High volatility. Aggressive trading, huge candles, no sleep.', line: 'High volatility. Big moves both ways, and every one of them has teeth.',
    ph: 'chum, a surfboard, 100x leverage', foods: ['chum', 'surfboard', 'leverage'], fav: /chum|leverage|blood|100x|50x|liquidat/i, favs: 'LEVERAGE. My favourite. It always comes with a trader attached.', bad: /salad|vegetable|tofu|broccoli/i, bads: 'I bit it. It did not bite back. What is the point.',
    hi: ['Splash first. Talk second.', 'You are in the water. Bold.'], who: 'I am the shark. When it gets violent, I get comfortable. If I stop moving, the chart stops. I hold this reef until {goal} breaks.',
    price: '{cap} and moving. {left} to {goal}. I can smell the wall from here.', joke: 'I asked for stop losses. They gave me a menu.', scared: 'Good. Scared people swim faster.', love: 'I will not bite you. Today.', rug: 'If it smells wrong it is wrong. One contract address, on this page. Everything else is bait.',
    think: ['Red candle. Green candle. Both crunchy.', 'I do not sleep. I also do not blink much.', 'Something just got liquidated. Delicious.', 'Up ten, down eight, up twelve. Home.', '{cap}. The current is strong.', 'I bit the chart. It bit back. Great market.'],
    eat: ['{f}. CRUNCH. Next.', 'Bit through {f} and part of the reef.', '{f}. Gone before it got wet.'], or: ['Too slow. Ask it with teeth.', 'I circled that question twice. Not edible.', 'Less talking. More candles.'],
    on: { bear: 'Good hibernation. Bad reflexes.', swan: 'She floats right above me. I still do not try it.', wolf: 'He waits. I hate waiting.', whale: 'Biggest thing in the water. We have an understanding.', bull: 'Strong legs. Useless at depth.' }
  },
  whale: {
    down: ["Oof. That one had weight.", "I will be sore for a decade."], up: ["The tide came in. So did I.", "Mmmm. Deeper lungs."],
    mean: 'High liquidity. One large holder moves and the whole sea level shifts.', line: 'High liquidity. When something this size turns over, the whole market feels it.',
    ph: 'krill, a squid, 500 SOL', foods: ['krill', 'plankton', 'squid'], fav: /krill|plankton|squid|sol\b|liquidity/i, favs: 'Four tonnes of that every day, please. It adds up. Everything adds up.', bad: /plastic|bag|straw/i, bads: 'Please do not throw your bags in the sea.',
    hi: ['Hello, small one. I heard you from three oceans away.', 'Mmmmmm. That was hello.'], who: 'I am the whale. I carry the depth. When I move, I try to do it slowly, so nobody spills. This water is mine until {goal} breaks.',
    price: '{cap}. For me that is one breath. {left} to {goal}, and then the surface.', joke: 'They watch my wallet all day. I bought a sandwich and three people wrote threads.', scared: 'Pressure is normal at this depth. Breathe out.', love: 'I will sing about this. It will take four hours.', rug: 'Deep water is only safe when you can see the bottom. Check the address on this page against the one you are buying.',
    think: ['I turned over. The chart noticed.', 'Four hundred small lights just followed me. Holders, perhaps.', 'It is loud up there and quiet down here.', '{cap}. The tide is patient.', 'I have been one breath away from the surface for a while now.', 'Somebody called me early. I have always been here.'],
    eat: ['{f}. I took the water around it as well.', 'I believe there was {f} in that mouthful.', '{f}. A small thing. I like small things.'], or: ['I will answer in a song. Please allow four hours.', 'That question sank past me. It was pretty on the way down.', 'Mmmmmm.'],
    on: { bear: 'He sleeps all winter. I hold my breath. Similar work.', swan: 'She landed on my back once. I still do not know what it meant.', wolf: 'Clever on land. There is so little land.', shark: 'Quick little fellow.', bull: 'I can hear his hooves from here. It is nearly time.' }
  },
  bull: {
    down: ["RED? You will PAY for that.", "I am fine. I am NOT fine."], up: ["MORE GREEN. MORE BULL.", "My horns got longer. LOOK."],
    mean: 'Strong bull market. Prices rising, and nothing in front of it stays standing.', line: 'Strong bull market. Prices rise, the grass is green, and walls are only suggestions.',
    ph: 'grass, hay, a green candle', foods: ['grass', 'green candle', 'hay'], fav: /green|grass|hay|candle/i, favs: 'GREEN. That is the flavour. That is the whole flavour.', bad: /red|bear|honey/i, bads: 'Red? RED? I need a minute. I need a wall.',
    hi: ['I HEARD YOU. I hear everything. LET US GO.', 'You made it to the top. Stay out of the lane.'], who: 'I am the bull. The bear started this, everyone carried it, and I finish it. At $150,000 the fees buy back WAKE and burn it.',
    price: '{cap}! Next wall is {goal}. {left} to go. I can see it from here and it can see me.', joke: 'They put my statue in a street in New York and nobody asked how I feel about parking.', scared: 'I was scared once. Then I ran at it.', love: 'Do NOT make me soft before the gate.', rug: 'I break walls, not promises. Use the address on this page. Only that one.',
    think: ['Is that a wall? THAT IS A WALL.', 'Green under the hooves. As it should be.', 'The bear carried this from zero. Respect.', '{cap}. Stamp. Snort. Again.', '{fees} in the vault behind that gate.', 'I am calm. I am very calm. I am going to hit something.'],
    eat: ['{f}! MORE!', 'Ate {f}. Ate the plate. Ready.', '{f}. Fuel. GO.'], or: ['I do not know. Point me at a wall.', 'THINKING is for the wolf. I RUN.', 'Good question. Loud answer: GREEN.'],
    on: { bear: 'He held the bottom so I could have a top. Good bear.', swan: 'She lands, I flinch. Do not print that.', wolf: 'Smart. He should run more.', shark: 'We both see red. Different feeling about it.', whale: 'When she moves I feel it in the ground. Big respect.' }
  }
};
