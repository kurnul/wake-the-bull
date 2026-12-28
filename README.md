# Wake the Bull

The bull is asleep. As the market cap grows, each animal wakes up the next one: bear, crab, bunny, fox, whale, bull. At $150,000 the fees buy back WAKE and burn it. The world is drawn in text characters.

- `public/config.js` holds everything to change at launch: the contract address (`ca`), the launch switch (`released`), the X link and the burn link.
- `public/critters.js` has the drawings, `cute.js` poses them, `ascii.js` turns them into characters.
- `public/world.js` is the playable hill, `voices.js` what the animals say, `site.js` the page and the live data.
- `api/` reads the price, holders and fees. Set `HELIUS_API_KEY` in Vercel for the full holder list.
