const covers = [
 'photo-1544947950-fa07a98d237f','photo-1512820790803-83ca734da794','photo-1543002588-bfa74002ed7e',
 'photo-1519682337058-a94d519337bc','photo-1516979187457-637abb4f9353','photo-151110xxxxx'
]
const img = (id, n) => `https://images.unsplash.com/${id || covers[n%5]}?auto=format&fit=crop&w=700&q=85`
const raw = [
 ['The Midnight Library','Matt Haig','Fiction','Fantasy',299,4.8,'A quiet library between life and death holds every possible version of one woman’s story.','Nora Seed'],
 ['The Silent Patient','Alex Michaelides','Fiction','Thriller',349,4.6,'A psychological mystery about a painter who stops speaking after a shocking event.','Alicia Berenson'],
 ['A Thousand Bright Suns','Mira Sen','Fiction','Love',249,4.7,'Two lives cross in a city that never quite sleeps, changing what home means.','Maya Rao'],
 ['The Clockwork Kingdom','Ari Vale','Fiction','Science fiction',399,4.5,'An apprentice engineer discovers a machine that can rewrite forgotten memories.','Ilan Voss'],
 ['Whispers at Blackwood','Elena Frost','Fiction','Horror',279,4.4,'A remote house keeps a record of every visitor who has disappeared.','Evelyn Hart'],
 ['The Last Monsoon','R. K. Menon','Fiction','Historical fiction',319,4.6,'A family saga unfolds against a changing coastal India.','Arun'],
 ['Small Things, Deep Roots','Leela Narayan','Fiction','Literary fiction',229,4.3,'Interconnected stories of ordinary people and extraordinary choices.','Anya'],
 ['Paper Moons','Nisha Kapoor','Fiction','Women’s fiction',269,4.5,'Three friends rebuild their lives through art, courage and friendship.','Tara'],
 ['The Fox and the Ember','Jon Bell','Fiction','Short stories & novellas',199,4.2,'A collection of magical, heartfelt tales about belonging.','Fox'],
 ['Panels of Tomorrow','K. Ito','Fiction','Graphic novels & manga',449,4.7,'A visual adventure through a future city shaped by imagination.','Ren'],
 ['Build Your Better Day','Ananya Iyer','Nonfiction','Self-help & personal development',199,4.8,'Practical habits for focused work, calmer days and sustainable growth.',''],
 ['The Art of Starting','Dev Malhotra','Nonfiction','Business',349,4.6,'A founder-friendly guide to testing ideas and building useful products.',''],
 ['A Brief History of Us','M. Clarke','Nonfiction','History',399,4.5,'A lively journey through the moments that shaped modern societies.',''],
 ['Beyond the Blue Dot','Dr. Sana Ali','Nonfiction','Science & math',499,4.7,'Big scientific ideas explained through clear stories and experiments.',''],
 ['The Quiet Witness','Rohan Das','Nonfiction','True crime',299,4.4,'An investigative account of evidence, memory and the pursuit of truth.',''],
 ['Notes from a Long Walk','Ira Bose','Nonfiction','Memoir',249,4.6,'A personal journey through change, resilience and finding direction.',''],
 ['The Thinking Garden','A. Raman','Nonfiction','Philosophy',279,4.3,'Everyday questions explored through timeless philosophical ideas.',''],
 ['Everyday Energy','Maya Thomas','Nonfiction','Health & fitness',349,4.4,'Simple movement, food and rest practices for a balanced routine.',''],
 ['The Curious Kitchen','N. Joseph','Nonfiction','Food & drink / cookbooks',449,4.8,'Approachable recipes and the stories behind familiar flavours.',''],
 ['Atlas of Small Wonders','P. Sen','Nonfiction','Travel',399,4.5,'A thoughtful guide to slow travel and unexpected discoveries.',''],
 ['Collected Light','Rhea Das','Other','Poetry',199,4.7,'Poems about seasons, memory and the small moments that stay.',''],
 ['The Open Door','A. Joseph','Other','Drama / plays',249,4.2,'A contemporary stage play about family, secrets and second chances.',''],
 ['The Little Cloud','Mina Roy','Other','Children’s',149,4.8,'A gentle picture-book adventure for curious young readers.','Pip'],
 ['The Young Inventor','Sam K.','Other','Young Adult (YA)',299,4.5,'A teen inventor enters a national challenge and discovers teamwork.','Avi'],
 ['The Human Atlas','R. Mehta','Nonfiction','Biography & autobiography',499,4.6,'An inspiring life story about curiosity, service and determination.','']
]
export const books = raw.map((b,i)=>({
 id:String(i+1), title:b[0], author:b[1], category:b[2], genre:b[3], price:b[4], rating:b[5],
 description:b[6], character:b[7], pages:180+(i*17)%260, format:i%3===0?'EPUB + PDF':i%2?'PDF':'EPUB',
 cover:img(covers[i%5],i), trending:i<8, isbn:`978-93-${String(1000000+i*791).slice(0,7)}-${i%9}`
}))
export const genres = {
 Fiction:['Love','Fantasy','Science fiction','Mystery','Thriller','Horror','Historical fiction','Literary fiction','Women’s fiction','Graphic novels & manga','Short stories & novellas'],
 Nonfiction:['Biography & autobiography','Memoir','History','Self-help & personal development','True crime','Business','Science & math','Humanities & social sciences','Philosophy','Health & fitness','Food & drink / cookbooks','Travel','Art & photography','Music','Essays & speeches','Diaries & journals','Humor','Reference'],
 Other:['Poetry','Drama / plays','Children’s','Young Adult (YA)']
}
