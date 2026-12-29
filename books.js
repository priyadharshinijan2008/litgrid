const covers = [
  'photo-1544947950-fa07a98d237f',
  'photo-1512820790803-83ca734da794',
  'photo-1543002588-bfa74002ed7e',
  'photo-1519682337058-a94d519337bc',
  'photo-1516979187457-637abb4f9353',
]

const img = (n) =>
  `https://images.unsplash.com/${covers[n % covers.length]}?auto=format&fit=crop&w=700&q=85`

export const genres = {
  Fiction: [
    'Love',
    'Fantasy',
    'Science fiction',
    'Mystery',
    'Thriller',
    'Horror',
    'Historical fiction',
    'Literary fiction',
    'Women’s fiction',
    'Graphic novels & manga',
    'Short stories & novellas',
  ],
  Nonfiction: [
    'Biography & autobiography',
    'Memoir',
    'History',
    'Self-help & personal development',
    'True crime',
    'Business',
    'Science & math',
    'Humanities & social sciences',
    'Philosophy',
    'Health & fitness',
    'Food & drink / cookbooks',
    'Travel',
    'Art & photography',
    'Music',
    'Essays & speeches',
    'Diaries & journals',
    'Humor',
    'Reference',
  ],
  Other: ['Poetry', 'Drama / plays', 'Children’s', 'Young Adult (YA)'],
}

// Original 25 curated Litgrid titles preserved with IDs 1–25.
const seedBooks = [
  ['The Midnight Library', 'Matt Haig', 'Fiction', 'Fantasy', 299, 4.8, 'A quiet library between life and death holds every possible version of one woman’s story.', 'Nora Seed'],
  ['The Silent Patient', 'Alex Michaelides', 'Fiction', 'Thriller', 349, 4.6, 'A psychological mystery about a painter who stops speaking after a shocking event.', 'Alicia Berenson'],
  ['A Thousand Bright Suns', 'Mira Sen', 'Fiction', 'Love', 249, 4.7, 'Two lives cross in a city that never quite sleeps, changing what home means.', 'Maya Rao'],
  ['The Clockwork Kingdom', 'Ari Vale', 'Fiction', 'Science fiction', 399, 4.5, 'An apprentice engineer discovers a machine that can rewrite forgotten memories.', 'Ilan Voss'],
  ['Whispers at Blackwood', 'Elena Frost', 'Fiction', 'Horror', 279, 4.4, 'A remote house keeps a record of every visitor who has disappeared.', 'Evelyn Hart'],
  ['The Last Monsoon', 'R. K. Menon', 'Fiction', 'Historical fiction', 319, 4.6, 'A family saga unfolds against a changing coastal India.', 'Arun'],
  ['Small Things, Deep Roots', 'Leela Narayan', 'Fiction', 'Literary fiction', 229, 4.3, 'Interconnected stories of ordinary people and extraordinary choices.', 'Anya'],
  ['Paper Moons', 'Nisha Kapoor', 'Fiction', 'Women’s fiction', 269, 4.5, 'Three friends rebuild their lives through art, courage and friendship.', 'Tara'],
  ['The Fox and the Ember', 'Jon Bell', 'Fiction', 'Short stories & novellas', 199, 4.2, 'A collection of magical, heartfelt tales about belonging.', 'Fox'],
  ['Panels of Tomorrow', 'K. Ito', 'Fiction', 'Graphic novels & manga', 449, 4.7, 'A visual adventure through a future city shaped by imagination.', 'Ren'],
  ['Build Your Better Day', 'Ananya Iyer', 'Nonfiction', 'Self-help & personal development', 199, 4.8, 'Practical habits for focused work, calmer days and sustainable growth.', ''],
  ['The Art of Starting', 'Dev Malhotra', 'Nonfiction', 'Business', 349, 4.6, 'A founder-friendly guide to testing ideas and building useful products.', ''],
  ['A Brief History of Us', 'M. Clarke', 'Nonfiction', 'History', 399, 4.5, 'A lively journey through the moments that shaped modern societies.', ''],
  ['Beyond the Blue Dot', 'Dr. Sana Ali', 'Nonfiction', 'Science & math', 499, 4.7, 'Big scientific ideas explained through clear stories and experiments.', ''],
  ['The Quiet Witness', 'Rohan Das', 'Nonfiction', 'True crime', 299, 4.4, 'An investigative account of evidence, memory and the pursuit of truth.', ''],
  ['Notes from a Long Walk', 'Ira Bose', 'Nonfiction', 'Memoir', 249, 4.6, 'A personal journey through change, resilience and finding direction.', ''],
  ['The Thinking Garden', 'A. Raman', 'Nonfiction', 'Philosophy', 279, 4.3, 'Everyday questions explored through timeless philosophical ideas.', ''],
  ['Everyday Energy', 'Maya Thomas', 'Nonfiction', 'Health & fitness', 349, 4.4, 'Simple movement, food and rest practices for a balanced routine.', ''],
  ['The Curious Kitchen', 'N. Joseph', 'Nonfiction', 'Food & drink / cookbooks', 449, 4.8, 'Approachable recipes and the stories behind familiar flavours.', ''],
  ['Atlas of Small Wonders', 'P. Sen', 'Nonfiction', 'Travel', 399, 4.5, 'A thoughtful guide to slow travel and unexpected discoveries.', ''],
  ['Collected Light', 'Rhea Das', 'Other', 'Poetry', 199, 4.7, 'Poems about seasons, memory and the small moments that stay.', ''],
  ['The Open Door', 'A. Joseph', 'Other', 'Drama / plays', 249, 4.2, 'A contemporary stage play about family, secrets and second chances.', ''],
  ['The Little Cloud', 'Mina Roy', 'Other', 'Children’s', 149, 4.8, 'A gentle picture-book adventure for curious young readers.', 'Pip'],
  ['The Young Inventor', 'Sam K.', 'Other', 'Young Adult (YA)', 299, 4.5, 'A teen inventor enters a national challenge and discovers teamwork.', 'Avi'],
  ['The Human Atlas', 'R. Mehta', 'Nonfiction', 'Biography & autobiography', 499, 4.6, 'An inspiring life story about curiosity, service and determination.', ''],
]

const firstNames = [
  'Aarav', 'Ananya', 'Clara', 'Dev', 'Elena', 'Farhan', 'Grace', 'Harish', 'Ira', 'Julian',
  'Kavya', 'Liam', 'Meera', 'Noah', 'Priya', 'Rohan', 'Sana', 'Tara', 'Vikram', 'Zoya',
  'Nadia', 'Arjun', 'Lila', 'Omar', 'Hana', 'Rhea', 'Kabir', 'Nikhil', 'Sonia', 'Ethan',
  'Maya', 'Daniel', 'Aisha', 'Siddharth', 'Sofia',
]

const lastNames = [
  'Sen', 'Kapoor', 'Nair', 'Menon', 'Iyer', 'Verma', 'Das', 'Bose', 'Rao', 'Malhotra',
  'Clarke', 'Patel', 'Reddy', 'Joshi', 'Kulkarni', 'Chauhan', 'Sharma', 'Roy', 'Fernandes', 'Thomas',
  'Gupta', 'Banerjee', 'Mehta', 'Singh', 'Bhat', 'Khan', 'Pillai', 'Bhatia', 'Dutta', 'Desai',
  'Krishnan', 'Mercer', 'Hale', 'Bennett', 'Kaur',
]

const genreBanks = {
  Love: {
    prefixes: ['Letters from', 'Golden Hour in', 'Postcards to', 'Promises Under', 'Before the Rain in', 'Echoes of', 'Second Chances at'],
    nouns: ['Monsoon Lane', 'Old Jaipur', 'Autumn Harbor', 'Cedar Street', 'Midnight Café', 'Silver Bridge', 'April Garden'],
    desc: 'An intimate romance about two people navigating timing, distance, and the quiet pull of home.',
    roles: ['Maya Rao', 'Aarav Sen', 'Clara Nair', 'Rohan Bose', 'Zoya Khan', 'Kabir Mehta', 'Hana Roy'],
    priceBase: 199,
  },
  Fantasy: {
    prefixes: ['Crown of', 'Chronicles of', 'The Heir of', 'Keeper of', 'Song of', 'Throne of', 'Lanterns of'],
    nouns: ['Ashen Realms', 'Starlit Tides', 'Shattered Glass', 'Emerald Oaks', 'Hollow Peaks', 'Silver Mist', 'Forgotten Runes'],
    desc: 'A sweeping fantasy adventure filled with ancient magic, unlikely alliances, and worlds beyond the map.',
    roles: ['Elara', 'Kael', 'Soren', 'Lyra', 'Rowan', 'Aurelia', 'Dorian'],
    priceBase: 279,
  },
  'Science fiction': {
    prefixes: ['Signal from', 'Orbital Drift:', 'Architects of', 'Children of', 'The Last', 'Drift Beyond', 'Protocol'],
    nouns: ['Kepler Station', 'Quiet Stars', 'Neon Horizon', 'Solar Dawn', 'Memory Gate', 'Echo Colony', 'Zero Meridian'],
    desc: 'A gripping science-fiction tale exploring distant worlds, bold technology, and human resilience.',
    roles: ['Ilan Voss', 'Commander Lin', 'Rhea', 'Tarek', 'Nova', 'Caleb', 'Sera'],
    priceBase: 319,
  },
  Mystery: {
    prefixes: ['The Clue in', 'Secrets of', 'Murder at', 'Casebook of', 'Missing from', 'The Locked', 'Footsteps on'],
    nouns: ['Harbor Row', 'Banyan Manor', 'West Pier', 'Glass Conservatory', 'Station Nine', 'Clocktower Square', 'Willow Lane'],
    desc: 'A clever puzzle of hidden motives, false alibis, and a sharp detective determined to uncover the truth.',
    roles: ['Inspector Rao', 'Clara Hale', 'Vikram Nair', 'Detective Roy', 'Nadia Sen', 'Arthur Finch', 'Meera Das'],
    priceBase: 249,
  },
  Thriller: {
    prefixes: ['Zero Hour:', 'Behind the', 'Blind Spot in', 'Cold Pursuit:', 'Final Warning:', 'Fractured', 'No Exit from'],
    nouns: ['Red Corridor', 'Glass Tower', 'Borderline', 'Night Train', 'Silent Witness', 'Vanishing Point', 'Dead Drop'],
    desc: 'A fast-paced suspense novel where every turn raises the stakes and trust becomes a luxury.',
    roles: ['Vikram', 'Elena', 'Rohan', 'Tessa', 'Arjun', 'Maya', 'Daniel'],
    priceBase: 299,
  },
  Horror: {
    prefixes: ['Shadows in', 'Beneath the', 'The Haunting of', 'Curse of', 'Voices from', 'Dread at', 'Nightfall in'],
    nouns: ['Ravine House', 'Old Chapel', 'Hollow Mill', 'Foggy Moor', 'Briar Ward', 'Bell Tower', 'Black Pines'],
    desc: 'An atmospheric horror story steeped in dread, eerie folklore, and secrets that refuse to stay buried.',
    roles: ['Evelyn', 'Nikhil', 'Sonia', 'Lucas', 'Mina', 'Gideon', 'Priya'],
    priceBase: 249,
  },
  'Historical fiction': {
    prefixes: ['The Silk Merchant of', 'Daughters of', 'Bells of', 'Letters from', 'Empire of', 'Lanterns Over', 'Harvest of'],
    nouns: ['Old Madras', '1920s Bombay', 'The River Delta', 'Calcutta Square', 'The spice Coast', 'Royal Fort', 'Silk Road'],
    desc: 'A richly researched period novel bringing forgotten eras, resilient families, and pivotal moments to life.',
    roles: ['Arun', 'Lakshmi', 'Farhan', 'Anjali', 'Raghav', 'Zara', 'Devika'],
    priceBase: 299,
  },
  'Literary fiction': {
    prefixes: ['The Weight of', 'Quiet Houses in', 'After the', 'Ordinary', 'Seasons of', 'Light Across', 'Notes on'],
    nouns: ['Quiet Rooms', 'Small Grace', 'Winter Sun', 'Long Summers', 'Soft Ground', 'Still Water', 'Paper Windows'],
    desc: 'Lyrical, character-driven prose illuminating memory, family ties, and the beauty in everyday moments.',
    roles: ['Anya', 'Siddharth', 'Claire', 'Nandini', 'Samir', 'Leela', 'Owen'],
    priceBase: 229,
  },
  'Women’s fiction': {
    prefixes: ['A Room of', 'Sisters of', 'Turning', 'Bloom After', 'What She', 'Chasing', 'Grace in'],
    nouns: ['Her Own Sky', 'Monsoon Days', 'New Pages', 'The Courtyard', 'Kept Quiet', 'Second Light', 'Wild Orchids'],
    desc: 'A warm, empowering story of friendship, reinvention, and women claiming space on their own terms.',
    roles: ['Tara', 'Nisha', 'Kavya', 'Shreya', 'Ritu', 'Aditi', 'Neha'],
    priceBase: 249,
  },
  'Graphic novels & manga': {
    prefixes: ['Ink & Blade:', 'Skyward', 'Neon District:', 'Chronicle', 'Spirit Walker:', 'Paper Frame:', 'Pixel Quest:'],
    nouns: ['Volume Zero', 'Crossroads', 'Cloud Nine', 'Shadow Arc', 'Star Guild', 'Drift City', 'Ember Clan'],
    desc: 'A vividly illustrated sequential story combining dynamic artwork, crisp dialogue, and unforgettable worlds.',
    roles: ['Ren', 'Akira', 'Sora', 'Hana', 'Kaito', 'Mio', 'Jin'],
    priceBase: 399,
  },
  'Short stories & novellas': {
    prefixes: ['Tales of', 'Nine Glimpses of', 'Pocket', 'Brief Encounters in', 'Stories for', 'Midnight', 'Small Fables of'],
    nouns: ['Rainy Sundays', 'Passing Trains', 'City Corners', 'Quiet Souls', 'Late Tea', 'Warm Lamps', 'Open Roads'],
    desc: 'A sharply crafted collection of compact, resonant stories designed to linger long after the final page.',
    roles: ['Kavi', 'Mina', 'Theo', 'Noor', 'Iris', 'Sam', 'Diya'],
    priceBase: 169,
  },
  'Biography & autobiography': {
    prefixes: ['Portrait of', 'The Life of', 'Architect of', 'Unbroken:', 'Pioneer:', 'Voices of', 'Journey of'],
    nouns: ['A Quiet Vision', 'Modern Science', 'The Stage', 'Bold Reform', 'Global Craft', 'Timeless Art', 'True Service'],
    desc: 'An illuminating portrait tracing the milestones, setbacks, and convictions behind a remarkable life.',
    roles: [],
    priceBase: 399,
  },
  Memoir: {
    prefixes: ['Coming Home to', 'Salt &', 'Learning to', 'Remembering', 'Along the', 'Pieces of', 'Walking Through'],
    nouns: ['My Mother’s Kitchen', 'Quiet Streets', 'Forgive Myself', 'Hill Country', 'Border Towns', 'Paper Maps', 'Change'],
    desc: 'A candid first-person narrative reflecting on memory, identity, family roots, and personal growth.',
    roles: [],
    priceBase: 249,
  },
  History: {
    prefixes: ['Empires of', 'Turning Points in', 'Trade &', 'Crossroads of', 'Rise of', 'Forgotten', 'Chronicles of'],
    nouns: ['The Indian Ocean', 'Ancient Cities', 'Modern Trade', 'Maritime Routes', 'World Printing', 'Early Republics', 'Great Ports'],
    desc: 'An engaging historical account uncovering the people, ideas, and turning points that shaped our world.',
    roles: [],
    priceBase: 349,
  },
  'Self-help & personal development': {
    prefixes: ['Atomic', 'Mindful', 'The Calm', 'Deep Focus:', 'Everyday', 'Rewire Your', 'Practical'],
    nouns: ['Mornings', 'Clarity', 'Momentum', 'Discipline', 'Resilience', 'Creativity', 'Habits'],
    desc: 'Actionable frameworks and grounded advice for building lasting habits, focus, and everyday balance.',
    roles: [],
    priceBase: 199,
  },
  'True crime': {
    prefixes: ['Cold Trail:', 'Anatomy of', 'Inside the', 'The Vanished', 'Shadow Files:', 'Evidence of', 'Final Verdict:'],
    nouns: ['Harbor Case', 'Night Heist', 'Missing Heir', 'Long Trial', 'Forged Will', 'Quiet Suburb', 'Secret Ledger'],
    desc: 'A gripping nonfiction investigation reconstructing clues, courtroom twists, and the human cost of crime.',
    roles: [],
    priceBase: 279,
  },
  Business: {
    prefixes: ['Scaling', 'The Playbook for', 'Founder’s Guide to', 'Smart', 'Rethinking', 'Zero to', 'Leading'],
    nouns: ['Modern Teams', 'Trust Economy', 'Product Strategy', 'Sustainable Growth', 'Digital Retail', 'Clear Decisions', 'Customer Loyalty'],
    desc: 'Clear, field-tested lessons on strategy, leadership, operations, and building enduring businesses.',
    roles: [],
    priceBase: 349,
  },
  'Science & math': {
    prefixes: ['Patterns of', 'Hidden', 'Decoding', 'Wonders of', 'Inside the', 'The Logic of', 'Elegant'],
    nouns: ['Living Cells', 'Prime Numbers', 'Quantum Fields', 'Deep Oceans', 'Planetary Orbits', 'Neural Maps', 'Wave Mechanics'],
    desc: 'Accessible, curiosity-driven explanations illuminating the discoveries and patterns shaping modern science.',
    roles: [],
    priceBase: 399,
  },
  'Humanities & social sciences': {
    prefixes: ['How We', 'Cities &', 'Power, Culture &', 'Rethinking', 'Living in', 'The Architecture of', 'Threads of'],
    nouns: ['Belong Together', 'Shared Memory', 'Modern Work', 'Public Spaces', 'Digital Life', 'Community Care', 'Language'],
    desc: 'Thought-provoking analysis examining how societies communicate, organize, evolve, and build meaning.',
    roles: [],
    priceBase: 319,
  },
  Philosophy: {
    prefixes: ['Meditations on', 'Ethics of', 'Questions for', 'The Art of', 'Quiet', 'Beyond', 'Dialogues in'],
    nouns: ['Everyday Choice', 'Modern Doubt', 'Stoic Calm', 'Good Living', 'Meaningful Work', 'Simple Truth', 'Perspective'],
    desc: 'Clear reflections drawing on classical and contemporary philosophy to illuminate life’s enduring questions.',
    roles: [],
    priceBase: 249,
  },
  'Health & fitness': {
    prefixes: ['Strong for', 'The Science of', 'Rest, Move &', 'Balanced', 'Mindful', 'Total', 'Daily'],
    nouns: ['Everyday Life', 'Deep Sleep', 'Clean Strength', 'Active Mobility', 'Heart Health', 'Core Vitality', 'Recovery'],
    desc: 'Evidence-informed routines for sustainable strength, nutrition, restorative sleep, and daily energy.',
    roles: [],
    priceBase: 279,
  },
  'Food & drink / cookbooks': {
    prefixes: ['The Weekend', 'Spice &', 'Modern', 'Simple', 'Flavors of', 'Morning', 'Table for'],
    nouns: ['Home Kitchen', 'Fresh Herbs', 'Coastal Table', 'Seasonal Bowls', 'Artisan Bread', 'Regional Curries', 'Warm Brews'],
    desc: 'Approachable recipes, pantry wisdom, and evocative kitchen stories celebrating bold seasonal flavours.',
    roles: [],
    priceBase: 349,
  },
  Travel: {
    prefixes: ['Slow Roads Through', 'Postcards from', 'Wandering', 'Weekend Escapes:', 'Footprints in', 'Across the', 'Field Guide to'],
    nouns: ['Mountain Passes', 'Southern Shores', 'Quiet Villages', 'Island Towns', 'Historic Quarters', 'Northern Trails', 'Local Markets'],
    desc: 'Inspiring itineraries, cultural notes, and slow-travel essays for curious wanderers everywhere.',
    roles: [],
    priceBase: 299,
  },
  'Art & photography': {
    prefixes: ['Framing', 'Color &', 'Visual Notes on', 'Light, Form &', 'Masters of', 'Quiet', 'Seen Through'],
    nouns: ['Street Light', 'Modern Textiles', 'Urban Lines', 'Printmaking', 'Raw Composition', 'Natural Grain', 'Minimal Spaces'],
    desc: 'A rich visual exploration of composition, craft, color theory, and creative storytelling through images.',
    roles: [],
    priceBase: 449,
  },
  Music: {
    prefixes: ['Rhythm of', 'Notes on', 'Echoes &', 'Inside the', 'Harmony in', 'Soundtracks of', 'Voices Behind'],
    nouns: ['Vinyl Culture', 'Classical Raga', 'Studio Craft', 'Modern Jazz', 'Folk Ballads', 'Live Acoustics', 'Choral Lines'],
    desc: 'A lively journey through sound, songcraft, listening culture, and the artists who shape music.',
    roles: [],
    priceBase: 319,
  },
  'Essays & speeches': {
    prefixes: ['In Praise of', 'Public', 'Dispatches on', 'Arguments for', 'Notes Against', 'Letters to', 'Thoughts on'],
    nouns: ['Slow Attention', 'Civic Courage', 'Reading Widely', 'Shared Craft', 'Hasty Judgments', 'Future Makers', 'Kindness'],
    desc: 'Sharp, memorable essays and speeches exploring culture, ethics, technology, and public life.',
    roles: [],
    priceBase: 219,
  },
  'Diaries & journals': {
    prefixes: ['Notebook of', 'Pages from', 'Morning', 'Winter', 'Field Notes:', 'Letters to', 'Diary of'],
    nouns: ['Small Joys', 'Quiet Observations', 'Rainy Months', 'Creative Sparks', 'A Year Abroad', 'Tomorrow’s Self', 'Slow Days'],
    desc: 'Intimate dated entries capturing fleeting observations, honest doubts, and everyday reflections.',
    roles: [],
    priceBase: 199,
  },
  Humor: {
    prefixes: ['Strictly', 'Accidentally', 'Survival Guide to', 'Confessions of', 'Mildly', 'Slightly', 'Unsolicited Advice on'],
    nouns: ['Office Meetings', 'Adulting Well', 'Family WhatsApp', 'Overthinking', 'Early Alarms', 'Small Talk', 'Modern Etiquette'],
    desc: 'Wry, laugh-out-loud observations on everyday mishaps, social quirks, and life’s absurd moments.',
    roles: [],
    priceBase: 179,
  },
  Reference: {
    prefixes: ['Complete', 'Essential', 'Concise', 'Pocket', 'Practical', 'Illustrated', 'Field'],
    nouns: ['Style Manual', 'Grammar Companion', 'World Almanac', 'Citation Guide', 'Map Compendium', 'Terminology Lexicon', 'Study Deskbook'],
    desc: 'A clear, well-organized reference built for quick lookup, accuracy, and everyday study.',
    roles: [],
    priceBase: 349,
  },
  Poetry: {
    prefixes: ['Songs for', 'Verses of', 'Saltwater', 'Lanterns in', 'Ink &', 'Blue', 'Petals After'],
    nouns: ['Dusk', 'Silver Rain', 'Silence', 'Quiet Windows', 'Wildfire', 'Still Mornings', 'October'],
    desc: 'Evocative poems weaving rhythm, imagery, and emotion across love, nature, loss, and renewal.',
    roles: [],
    priceBase: 149,
  },
  'Drama / plays': {
    prefixes: ['Act II:', 'Curtain at', 'Voices on', 'The Room Above', 'Three Nights in', 'Stage Directions for', 'After the'],
    nouns: ['Midnight', 'The Harbor', 'Courtyard Five', 'Monsoon Square', 'Old Theatre', 'Final Rehearsal', 'Encore'],
    desc: 'A tightly paced contemporary play written for live performance, brimming with tension and wit.',
    roles: ['Vikram', 'Meera', 'Dev', 'Ananya', 'Raghav', 'Nadia', 'Karan'],
    priceBase: 199,
  },
  'Children’s': {
    prefixes: ['The Curious', 'Brave Little', 'Adventures of', 'The Sleepy', 'A Picnic for', 'The Secret of', 'Magic of'],
    nouns: ['Paper Boat', 'Moonbeam Cat', 'Banyan Tree', 'Red Kite', 'Garden Snail', 'Rainbow Bridge', 'Teacup Town'],
    desc: 'A joyful, imaginative tale celebrating curiosity, kindness, and wonder for young readers.',
    roles: ['Pip', 'Milo', 'Toto', 'Lulu', 'Bibi', 'Nino', 'Gigi'],
    priceBase: 149,
  },
  'Young Adult (YA)': {
    prefixes: ['Paper', 'Running for', 'Bright', 'Chasing', 'Between', 'Our Last', 'Wild'],
    nouns: ['Summer Promises', 'The Finish Line', 'Broken Compasses', 'Midnight Signals', 'Two Worlds', 'School Bell', 'Open Skies'],
    desc: 'An uplifting coming-of-age story about identity, bold friendships, and discovering your own voice.',
    roles: ['Avi', 'Zara', 'Rishi', 'Chloe', 'Aanya', 'Leo', 'Tia'],
    priceBase: 249,
  },
}

const TARGET_PER_GENRE = 35
const allBooks = []
const countByGenre = new Map()
const usedTitles = new Set()

const pushBook = (title, author, category, genre, price, rating, description, character, idx) => {
  allBooks.push({
    id: String(idx + 1),
    title,
    author,
    category,
    genre,
    price,
    rating,
    description,
    character,
    pages: 160 + ((idx * 23) % 290),
    format: idx % 3 === 0 ? 'EPUB + PDF' : idx % 2 ? 'PDF' : 'EPUB',
    cover: img(idx),
    trending: idx < 8,
    isbn: `978-93-${String(1000000 + idx * 791).slice(0, 7)}-${idx % 9}`,
  })
  countByGenre.set(genre, (countByGenre.get(genre) || 0) + 1)
  usedTitles.add(title.toLowerCase())
}

// 1. Add the 25 original curated books first.
for (const b of seedBooks) {
  pushBook(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], allBooks.length)
}

// 2. Top up every single genre in `genres` to strictly 35 unique titles.
let genreIndex = 0
for (const [category, genreList] of Object.entries(genres)) {
  for (const genre of genreList) {
    const bank = genreBanks[genre]
    let current = countByGenre.get(genre) || 0
    let seq = 0

    while (current < TARGET_PER_GENRE) {
      const pIdx = seq % bank.prefixes.length
      const nIdx = (Math.floor(seq / bank.prefixes.length) + seq * 3) % bank.nouns.length
      let title = `${bank.prefixes[pIdx]} ${bank.nouns[nIdx]}`.replace('The spice', 'the Spice')

      if (usedTitles.has(title.toLowerCase())) {
        const edition = Math.floor(seq / (bank.prefixes.length * bank.nouns.length)) + 2
        const suffixes = ['Revisited', 'Unbound', 'Collector Edition', 'Part II', 'Volume II', 'New Dawn', 'Lost Chapters']
        title = `${title}: ${suffixes[(seq + edition) % suffixes.length]}`
      }
      if (usedTitles.has(title.toLowerCase())) {
        title = `${title} #${seq + 1}`
      }

      const authorSlot = seq % 4
      const fn = firstNames[(genreIndex * 4 + authorSlot) % firstNames.length]
      const ln = lastNames[(genreIndex * 7 + authorSlot * 3) % lastNames.length]
      const author = `${fn} ${ln}`
      const price = bank.priceBase + ((seq * 50) % 250)
      const rating = Number((4.1 + ((genreIndex + seq * 3) % 9) * 0.1).toFixed(1))
      const character = bank.roles.length ? bank.roles[(seq + genreIndex) % bank.roles.length] : ''

      pushBook(title, author, category, genre, price, rating, bank.desc, character, allBooks.length)
      current++
      seq++
    }
    genreIndex++
  }
}

export const books = allBooks
export { TARGET_PER_GENRE }
