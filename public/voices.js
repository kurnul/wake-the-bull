/* How each climber talks. {cap} {goal} {left} {fees} are filled with the real numbers. */
const VOICE = {
  bear: {
    down: ['Ow. Right in the snooze.', 'That one was cold.'], up: ['Ooh. Warm.', 'I feel a bit rounder. Good.'],
    mean: 'Bear market. Prices are down and nobody wants to get out of bed.', line: 'A bear market. Prices are down, and somebody has to get up first.',
    ph: 'honey, berries, a blanket', foods: ['honey', 'berries', 'salmon'], fav: /honey|salmon|berr|fish/i, favs: 'Honey! You remembered. I could hug you.', bad: /bull|steak|beef/i, bads: 'That is not food. That is a friend.',
    hi: ['I am up, I am up. {cap}, brr.', 'Oh, hello. Do you have honey?'], who: 'I am the bear. When prices are low, I am the one who is awake. At {goal} I go and wake the crab.',
    price: 'It is {cap} right now. {left} more and I wake the crab.', joke: 'Why do bears never buy the dip? We already live in it.', scared: 'It is alright. I have been down here lots of times. Bring a blanket.', love: 'Aw. Bear hug.', rug: 'Only trust the address at the bottom of this page. Check every letter, please.',
    think: ['It is quiet down here. I like it.', 'Five more minutes...', 'Is that honey?', 'The crab is still asleep. So cute.', '{cap}. We are getting there.', 'Small steps. That is how you climb.'],
    eat: ['{f}! Cosy.', 'Mmm, {f}.', 'I am saving half of {f} for later. No I am not.'], or: ['Hm. Let me sleep on that.', 'Good question. Ask me after a nap.', 'I do not know, but I do know where the honey is.'],
    on: { crab: 'He sleeps with his eyes on stalks. It is very funny.', bunny: 'Big ears. Hears me snore.', fox: 'Too clever before breakfast.', whale: 'She fits in that little pool. Do not ask how.', bull: 'He has a real bed. I am not jealous.' }
  },
  crab: {
    down: ['Ouch, my shell.', 'Two steps back.'], up: ['Two steps up!', 'My claws feel strong.'],
    mean: 'Sideways market. A bit up, a bit down, mostly sideways.', line: 'A sideways market. A bit up, a bit down, and then we go again.',
    ph: 'seaweed, a shrimp, some chips', foods: ['seaweed', 'shrimp', 'chips'], fav: /seaweed|shrimp|chips|fries/i, favs: 'My favourite! I am doing the claw dance.', bad: /butter|crab|garlic/i, bads: 'Butter? Why did you bring butter?',
    hi: ['Hello! Left a bit. Right a bit. Done.', 'Snip snap. Good morning.'], who: 'I am the crab. When prices go sideways, so do I. At {goal} I go and wake the bunny.',
    price: 'It is {cap}. Left a bit, right a bit, {left} to go.', joke: 'I tried to walk straight once. I missed the party.', scared: 'Come and stand next to me. Sideways is still standing.', love: 'Careful, pinchy. But thank you.', rug: 'I check things twice, once with each eye. Use only the address at the bottom of this page.',
    think: ['Left. Right. Left. Nice.', 'Sand in the shell again.', 'I am not lost. I am going sideways.', '{cap}. Same as before, or not. Lovely.', 'The bunny twitches in her sleep.', 'One more snip and we go up.'],
    eat: ['Snip. {f} is gone.', '{f}! I ate it sideways.', 'Crunch. Thank you for the {f}.'], or: ['Could go either way.', 'I looked at it from the left and from the right. No idea.', 'Snip? Snap? Hard to say.'],
    on: { bear: 'He woke me with his nose. It was cold.', bunny: 'She hops over me. Every time.', fox: 'Walks in straight lines. Show-off.', whale: 'I would like to visit her pool.', bull: 'Still snoring up there. I can feel it in the sand.' }
  },
  bunny: {
    down: ['Eep!', 'I tripped on my ears.'], up: ['Hop! Hop! HOP!', 'That was a big one!'],
    mean: 'Recovery. The first real hops upward.', line: 'The market is recovering. These are the first real hops.',
    ph: 'a carrot, clover, a tulip', foods: ['carrot', 'clover', 'tulip'], fav: /carrot|clover|tulip|lettuce/i, favs: 'CARROT. Sorry. Carrot. Thank you.', bad: /stew|pie/i, bads: 'We do not say that word here.',
    hi: ['Hi hi hi! Did you see that hop?', 'Oh! You are here! Good!'], who: 'I am the bunny. I am the first real hop after a long nap. At {goal} I go and wake the fox.',
    price: '{cap}! Only {left} more hops. Well, dollars.', joke: 'What do you call a line of bunnies going backwards? A receding hare line.', scared: 'My nose does that too. Small hops. It helps.', love: 'My ears went warm.', rug: 'Look before you hop! The real address is at the bottom of this page.',
    think: ['Hop.', 'I can hear the bull snoring from here.', 'Flowers! More flowers!', '{cap}. That is so many carrots.', 'Small hops still count.', 'The fox smiles in his sleep. Suspicious.'],
    eat: ['{f}! Nom nom nom.', 'I ate {f} so fast. Is there more?', '{f} is my new best friend. Was.'], or: ['Ooh. I do not know! Shall we hop about it?', 'My nose says maybe.', 'I forgot the question. I saw a flower.'],
    on: { bear: 'So big! So sleepy! I love him.', crab: 'He waves at me with the big claw.', fox: 'We are friends now. We talked about it.', whale: 'She splashed me and it was the best day.', bull: 'I put a flower on his pillow.' }
  },
  fox: {
    down: ['I meant to do that.', 'Hmm. Noted.'], up: ['I saw that coming, naturally.', 'Fluffier already.'],
    mean: 'Uptrend. The clever ones have noticed, and prices keep climbing.', line: 'An uptrend. The clever ones have noticed, and prices keep climbing.',
    ph: 'grapes, an egg, a good plan', foods: ['grapes', 'egg', 'berries'], fav: /grape|egg|berr|plan/i, favs: 'Exquisite. You have taste.', bad: /dog|kibble/i, bads: 'I am not a dog. I ate it, but I am not a dog.',
    hi: ['There you are. I was expecting you.', 'Good morning. Lovely tail weather.'], who: 'I am the fox. When prices keep climbing, I have usually been awake for a while. At {goal} I go and wake the whale.',
    price: '{cap} and climbing. {left} more and I wake the whale. Gently.', joke: 'I tried to outfox the market. It asked for my number.', scared: 'Take a breath, make a plan, have a grape.', love: 'You may touch the tail. Once.', rug: 'Clever ones check first. The real address is at the bottom of this page. Every letter.',
    think: ['I got here early. Obviously.', 'Shh. Whales sleep lightly.', 'My tail is doing well today.', '{cap}. As planned.', 'I hid a grape somewhere here.', 'One step, then the next. That is the trick.'],
    eat: ['{f}. Excellent choice.', 'I shall remember this {f}.', '{f}, eaten with style.'], or: ['Ah. I know, but I like to keep a secret.', 'Clever question. Ask it again tomorrow.', 'I have a theory. It involves grapes.'],
    on: { bear: 'Slow, warm, reliable. I nap on him.', crab: 'Never where you left him.', bunny: 'We are friends now. She checks every day.', whale: 'The biggest sleeper on the hill, after the bull.', bull: 'Everyone climbs for him. He has no idea.' }
  },
  whale: {
    down: ['Oh dear, a wave.', 'I spilled some of my pool.'], up: ['Splash!', 'The water is lovely.'],
    mean: 'Big money. Big buyers are in, and they make a splash.', line: 'The big money is here. When something this size moves, everybody feels it.',
    ph: 'krill, plankton, a sandwich', foods: ['krill', 'plankton', 'sandwich'], fav: /krill|plankton|sandwich|sol\b/i, favs: 'Delicious. I would like a thousand more, please.', bad: /plastic|straw|bag/i, bads: 'Not in the pool, please.',
    hi: ['Helloooo. Mind the splash.', 'Good morning, small one.'], who: 'I am the whale. I am what big money looks like, and this is my pool. At {goal} I go and wake the bull.',
    price: '{cap}. {left} more and I wake the bull. I will use the spout.', joke: 'People watch my wallet all day. I bought a sandwich and they wrote about it.', scared: 'Float for a moment. There. Better.', love: 'That made my spout go.', rug: 'Look before you jump in. The real address is at the bottom of this page.',
    think: ['Splish.', 'I am careful when I turn around. Mostly.', 'He is right there. Snoring.', '{cap}. A nice deep number.', 'This pool fits perfectly. Do not measure it.', 'One more step and he is up.'],
    eat: ['{f}. I think. It was very small.', 'Gulp. Thank you for the {f}.', '{f}! And some water.'], or: ['I will think about it slowly.', 'Mmmmm. Maybe.', 'That one floated past me.'],
    on: { bear: 'He held my flipper on the way up.', crab: 'He asked to visit the pool. Of course.', bunny: 'So light! So quick!', fox: 'He woke me very politely.', bull: 'It is nearly time. I am so excited.' }
  },
  bull: {
    down: ['Hey! I just got up!', 'Hmph. I am not going back to bed.'], up: ['WHEEE!', 'My bell is ringing!'],
    mean: 'Bull market. Prices are flying, and he is finally awake.', line: 'It is a bull market! Everyone climbed all this way, and he is finally awake.',
    ph: 'hay, clover, breakfast', foods: ['hay', 'clover', 'pancakes'], fav: /hay|grass|clover|pancake|breakfast/i, favs: 'BREAKFAST! The best kind!', bad: /steak|beef|burger/i, bads: 'Um. No thank you.',
    hi: ['GOOD MORNING! What did I miss?', 'I am up! I am really up!'], who: 'I am the bull! Everybody climbed up here to wake me. At $150,000 the fees buy back WAKE and burn it.',
    price: '{cap}! I slept through all of that? {left} to {goal}!', joke: 'What do you call a sleeping bull? A bulldozer.', scared: 'You are safe up here. Look at the view!', love: 'My bell went ding.', rug: 'Hold on, check first! The real address is at the bottom of this page.',
    think: ['What a morning!', 'Did you all come up here for me?', 'I can see the bear from here. HELLO, BEAR!', '{cap}! Look at it!', '{fees} saved up. Nearly time.', 'I had the best dream. It was green.'],
    eat: ['{f}! Best breakfast ever!', 'Munch munch. More {f}?', '{f}! I was asleep for so long!'], or: ['I just woke up. Ask me something easy!', 'I do not know, but good morning!', 'Let us ask the fox.'],
    on: { bear: 'He started all of this. Best bear.', crab: 'He came all the way up. Sideways!', bunny: 'She left a flower on my pillow.', fox: 'He says he knew I would wake up today.', whale: 'She used the spout. I am still damp.' }
  }
};
