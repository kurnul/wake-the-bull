/* How each climber talks. {cap} {goal} {left} {fees} are filled with the real numbers. */
const VOICE = {
  bear: {
    down: ['Ow. Right in the snooze.', 'That one was cold.'], up: ['Ooh. Warm.', 'I feel a bit rounder. Good.'],
    mean: 'Bear market. Prices are down and nobody wants to get out of bed.', line: 'A bear market. Prices are down, and somebody has to get up first.',
    ph: 'honey, berries, a blanket', foods: ['honey', 'berries', 'salmon'], fav: /honey|salmon|berr|fish/i, favs: 'Honey! You remembered. I could hug you.', bad: /bull|steak|beef/i, bads: 'That is not food. That is a friend.',
    hi: ['I am up, I am up. {cap}, brr.', 'Oh, hello. Do you have honey?'], who: 'I am the bear. When prices are low, I am the one who is awake. At {goal} I go and wake the swan.',
    price: 'It is {cap} right now. {left} more and I wake the swan.', joke: 'Why do bears never buy the dip? We already live in it.', scared: 'It is alright. I have been down here lots of times. Bring a blanket.', love: 'Aw. Bear hug.', rug: 'Only trust the address at the bottom of this page. Check every letter, please.',
    think: ['It is quiet down here. I like it.', 'Five more minutes...', 'Is that honey?', 'The swan sleeps with her neck like a question mark.', '{cap}. We are getting there.', 'Small steps. That is how you climb.'],
    eat: ['{f}! Cosy.', 'Mmm, {f}.', 'I am saving half of {f} for later. No I am not.'], or: ['Hm. Let me sleep on that.', 'Good question. Ask me after a nap.', 'I do not know, but I do know where the honey is.'],
    on: { swan: 'Nobody expects her. She likes it that way.', wolf: 'Acts tough. Sleeps on his back with his paws up.', shark: 'He wears a swim ring. On land. I did not ask.', whale: 'She fits in that little boat. Do not ask how.', bull: 'He has a real bed. I am not jealous.' }
  },
  swan: {
    down: ['I did not see that one either.', 'My feathers. Rude.'], up: ['Well. That was unexpected.', 'I am larger now. Nobody predicted it.'],
    mean: 'Market uncertainty. The thing nobody had on their chart.', line: 'Uncertainty. The thing nobody had on their chart just woke up.',
    ph: 'bread, a frog, a forecast', foods: ['bread', 'frog', 'berries'], fav: /bread|frog|weed/i, favs: 'Bread. You thought I was above bread.', bad: /forecast|chart|prediction|model/i, bads: 'I ate your forecast. It was mostly air.',
    hi: ['You did not expect me. Nobody does.', 'Honk. Politely.'], who: 'I am the black swan. I am the thing nobody planned for. At {goal} I go and wake the wolf.',
    price: 'It says {cap}. It could be anything by the time you finish reading. {left} more and the wolf wakes up.', joke: 'Everyone says they saw me coming. They always say it afterwards.', scared: 'Fear is only a forecast with feathers.', love: 'I did not see that coming. I liked it.', rug: 'Doubt everything, me included. Then check the address at the bottom of this page, letter by letter.',
    think: ['Still water. That is usually a sign.', 'Something is about to happen. Something always is.', '{cap}. An unlikely number. They all are.', 'I left one feather where they will find it later.', 'The bear snores. Even awake.', 'Nobody drew me on the chart. I checked.'],
    eat: ['{f}. Unexpected. Correct.', 'I swallowed {f} whole. No questions, please.', '{f}. The odds of that were very low.'], or: ['The answer arrives when you stop asking.', 'Improbable question. I respect it.', 'I could tell you, but then it would not be a surprise.'],
    on: { bear: 'Warm. Slow. Smells of honey.', wolf: 'He makes plans. I am why plans change.', shark: 'He tried to race me. In a swim ring.', whale: 'I landed on her once. Very soft.', bull: 'He runs in straight lines. Adorable.' }
  },
  wolf: {
    down: ['Took one in the ribs. I am fine.', 'Noted. I will remember that candle.'], up: ['Closer. Good.', 'I would howl, but people are sleeping.'],
    mean: 'Competitive market. Patience and a good plan beat luck.', line: 'A competitive market. Nobody gets lucky up here. They get up early.',
    ph: 'a steak, a bone, bad entries', foods: ['steak', 'bone', 'salmon'], fav: /steak|bone|meat|salmon/i, favs: 'Good cut. I am not wagging. That is the wind.', bad: /kibble|treat|dog/i, bads: 'I am not a dog. I ate it. We will not speak of this.',
    hi: ['Keep your voice down. The shark is asleep.', 'You found the ridge. State your business.'], who: 'I am the wolf. I watch, I wait and I go once. At {goal} I go and wake the shark. Carefully.',
    price: '{cap}. {left} to {goal}. We do not rush it. We circle it.', joke: 'A lone wolf is just a wolf who lost the group chat.', scared: 'Sit. Breathe. Look at the moon. It helps me.', love: 'Do not tell the pack. Again, please.', rug: 'Smell everything before you bite. The only address I trust is the one at the bottom of this page.',
    think: ['Wait. Wait. Now. No, wait.', 'I count sheep for work.', 'They sprint. I arrive.', '{cap}. As planned.', 'I howled once and woke everybody up. Awkward.', 'Is that a stick?'],
    eat: ['{f}. Shared with nobody.', 'I buried half of {f}. For later.', '{f}. Clean. Efficient. Yum.'], or: ['Ask me when the wind changes.', 'That is a question for the pack. The pack is napping.', 'I know. I am just not telling.'],
    on: { bear: 'Strong. Slow. Good pillow.', swan: 'No pattern. It bothers me.', shark: 'All teeth, no plan. I like him.', whale: 'You do not hunt whales. You wave.', bull: 'He sleeps in a bed. Like an animal.' }
  },
  shark: {
    down: ['Something bit ME.', 'Ow. Do it again. No, do not.'], up: ['BIG WAVE!', 'I grew a tooth!'],
    mean: 'High volatility. Big moves, lots of teeth, not much sleep.', line: 'High volatility. Big moves both ways, and every one of them has teeth.',
    ph: 'shrimp, a surfboard, 100x', foods: ['shrimp', 'surfboard', 'leverage'], fav: /shrimp|surfboard|leverage|100x|50x/i, favs: 'CRUNCH. My favourite. It fought back a little.', bad: /salad|tofu|broccoli/i, bads: 'I bit it. It did not bite back. Sad.',
    hi: ['Hi. Do not mind the teeth.', 'Splash first, talk second!'], who: 'I am the shark. When it gets bumpy, I get happy. At {goal} I go and wake the whale. With a cannonball.',
    price: '{cap} and moving! {left} to {goal}!', joke: 'I asked for a stop loss. They gave me a menu.', scared: 'Hold on to the ring. It floats.', love: 'I will not bite you. Today.', rug: 'If it smells wrong, it is wrong. The real address is at the bottom of this page. Everything else is bait.',
    think: ['Red candle. Green candle. Both crunchy.', 'I do not sleep much. I also do not blink much.', 'Up ten, down eight, up twelve. Home.', '{cap}. Good waves today.', 'The ring is for safety. I can swim. I can.', 'The whale is RIGHT there. Shh. SHH.'],
    eat: ['{f}. CRUNCH. Next.', 'I bit through {f} and part of the beach.', '{f}. Gone before it got wet.'], or: ['Too slow! Ask it with teeth!', 'I circled that question twice. Not edible.', 'Less talking. More candles.'],
    on: { bear: 'Good hugs. Bad reflexes.', swan: 'Fast. I want a rematch.', wolf: 'He waits. I hate waiting.', whale: 'Biggest thing on the hill. She lets me ride along.', bull: 'Strong legs. Cannot float.' }
  },
  whale: {
    down: ['Oh dear, a wave.', 'I spilled some of my pool.'], up: ['Splash!', 'The water is lovely.'],
    mean: 'High liquidity. Big buyers are in, and they make a splash.', line: 'High liquidity. When something this size moves, everybody feels it.',
    ph: 'krill, plankton, a sandwich', foods: ['krill', 'plankton', 'sandwich'], fav: /krill|plankton|sandwich|sol\b/i, favs: 'Delicious. I would like a thousand more, please.', bad: /plastic|straw|bag/i, bads: 'Not in the pool, please.',
    hi: ['Helloooo. Mind the splash.', 'Good morning, small one.'], who: 'I am the whale. I am what big money looks like, and this is my pool. At {goal} I go and wake the bull.',
    price: '{cap}. {left} more and I wake the bull. I will use the spout.', joke: 'People watch my wallet all day. I bought a sandwich and they wrote about it.', scared: 'Float for a moment. There. Better.', love: 'That made my spout go.', rug: 'Look before you jump in. The real address is at the bottom of this page.',
    think: ['Splish.', 'I am careful when I turn around. Mostly.', 'He is right there. Snoring.', '{cap}. A nice deep number.', 'This pool fits perfectly. Do not measure it.', 'One more step and he is up.'],
    eat: ['{f}. I think. It was very small.', 'Gulp. Thank you for the {f}.', '{f}! And some water.'], or: ['I will think about it slowly.', 'Mmmmm. Maybe.', 'That one floated past me.'],
    on: { bear: 'He held my flipper on the way up.', swan: 'She landed on my head once. We are friends now.', wolf: 'He woke me very politely, for a wolf.', shark: 'My noisy little neighbour.', bull: 'It is nearly time. I am so excited.' }
  },
  bull: {
    down: ['Hey! I just got up!', 'Hmph. I am not going back to bed.'], up: ['WHEEE!', 'My bell is ringing!'],
    mean: 'Bull market. Prices are flying, and he is finally awake.', line: 'It is a bull market! Everyone climbed all this way, and he is finally awake.',
    ph: 'hay, clover, breakfast', foods: ['hay', 'clover', 'pancakes'], fav: /hay|grass|clover|pancake|breakfast/i, favs: 'BREAKFAST! The best kind!', bad: /steak|beef|burger/i, bads: 'Um. No thank you.',
    hi: ['GOOD MORNING! What did I miss?', 'I am up! I am really up!'], who: 'I am the bull! Everybody climbed up here to wake me. At $150,000 the fees buy back SNOOZE and burn it.',
    price: '{cap}! I slept through all of that? {left} to {goal}!', joke: 'What do you call a sleeping bull? A bulldozer.', scared: 'You are safe up here. Look at the view!', love: 'My bell went ding.', rug: 'Hold on, check first! The real address is at the bottom of this page.',
    think: ['What a morning!', 'Did you all come up here for me?', 'I can see the bear from here. HELLO, BEAR!', '{cap}! Look at it!', '{fees} saved up. Nearly time.', 'I had the best dream. It was green.'],
    eat: ['{f}! Best breakfast ever!', 'Munch munch. More {f}?', '{f}! I was asleep for so long!'], or: ['I just woke up. Ask me something easy!', 'I do not know, but good morning!', 'Let us ask the wolf.'],
    on: { bear: 'He started all of this. Best bear.', swan: 'She left a feather on my pillow.', wolf: 'He says he had a plan the whole time.', shark: 'He came all this way in a swim ring!', whale: 'She used the spout. I am still damp.' }
  }
};
