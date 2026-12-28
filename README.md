# Wake the Bull

The bull is asleep at the top of a hill. As the market cap grows, each animal wakes up the next one: bear, crab, bunny, fox, whale, bull. At $150,000 the fees buy back WAKE and burn it.

- `public/config.js` holds everything to change at launch: the contract address (`ca`), the launch switch (`released`), the X link and the burn link.
- `public/critters.js` draws the animals and the icon, `public/hill.js` the hill and the six steps, `public/site.js` the page and the live data.
- `api/` reads the price, holders and fees. Set `HELIUS_API_KEY` in Vercel for the full holder list.
