import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from app.config import settings

samples = [
("The Midnight Library","Matt Haig","Fiction","Fantasy",299,"A library between life and death holds every possible life.", "Nora Seed"),
("The Silent Patient","Alex Michaelides","Fiction","Thriller",349,"A psychological mystery about silence and truth.","Alicia Berenson"),
("A Thousand Bright Suns","Mira Sen","Fiction","Love",249,"Two lives cross in a city that never sleeps.","Maya Rao"),
("The Clockwork Kingdom","Ari Vale","Fiction","Science fiction",399,"An engineer discovers a machine that rewrites memories.","Ilan Voss"),
("Whispers at Blackwood","Elena Frost","Fiction","Horror",279,"A remote house remembers everyone who visits.","Evelyn Hart"),
("The Last Monsoon","R. K. Menon","Fiction","Historical fiction",319,"A family saga on India's changing coast.","Arun"),
("Small Things, Deep Roots","Leela Narayan","Fiction","Literary fiction",229,"Interconnected stories of ordinary people.","Anya"),
("Paper Moons","Nisha Kapoor","Fiction","Women's fiction",269,"Three friends rebuild their lives through art.","Tara"),
("The Fox and the Ember","Jon Bell","Fiction","Short stories & novellas",199,"Magical tales about belonging.","Fox"),
("Panels of Tomorrow","K. Ito","Fiction","Graphic novels & manga",449,"A visual adventure in a future city.","Ren"),
("Build Your Better Day","Ananya Iyer","Nonfiction","Self-help & personal development",199,"Practical habits for focused work and calmer days.",""),
("The Art of Starting","Dev Malhotra","Nonfiction","Business",349,"A guide to testing ideas and building useful products.",""),
("A Brief History of Us","M. Clarke","Nonfiction","History",399,"Moments that shaped modern societies.",""),
("Beyond the Blue Dot","Dr. Sana Ali","Nonfiction","Science & math",499,"Big scientific ideas explained through stories.",""),
("The Quiet Witness","Rohan Das","Nonfiction","True crime",299,"An account of evidence and the pursuit of truth.",""),
("Notes from a Long Walk","Ira Bose","Nonfiction","Memoir",249,"A personal journey through change and resilience.",""),
("The Thinking Garden","A. Raman","Nonfiction","Philosophy",279,"Everyday questions explored through philosophy.",""),
("Everyday Energy","Maya Thomas","Nonfiction","Health & fitness",349,"Simple movement, food and rest practices.",""),
("The Curious Kitchen","N. Joseph","Nonfiction","Food & drink / cookbooks",449,"Approachable recipes and their stories.",""),
("Atlas of Small Wonders","P. Sen","Nonfiction","Travel",399,"A guide to slow travel and discoveries.",""),
("Collected Light","Rhea Das","Other","Poetry",199,"Poems about seasons, memory and moments.",""),
("The Open Door","A. Joseph","Other","Drama / plays",249,"A stage play about family and second chances.",""),
("The Little Cloud","Mina Roy","Other","Children's",149,"A picture-book adventure for young readers.","Pip"),
("The Young Inventor","Sam K.","Other","Young Adult (YA)",299,"A teen inventor discovers the power of teamwork.","Avi"),
("The Human Atlas","R. Mehta","Nonfiction","Biography & autobiography",499,"A life story about curiosity, service and determination.","")
]
async def main():
    client=AsyncIOMotorClient(settings.mongodb_url); db=client[settings.database_name]
    await db.books.delete_many({})
    docs=[]
    for i,(title,author,category,genre,price,desc,character) in enumerate(samples):
        doc={"title":title,"author":author,"category":category,"sub_genre":genre,"price_inr":price,
             "cover_image_url":f"https://images.unsplash.com/photo-{['1544947950-fa07a98d237f','1512820790803-83ca734da794','1543002588-bfa74002ed7e','1519682337058-a94d519337bc','1516979187457-637abb4f9353'][i%5]}?auto=format&fit=crop&w=700&q=85",
             "description":desc,"formats":["EPUB","PDF"],"file_urls":{},"sample_url":None,
             "characters":[{"name":character,"role":"Protagonist","bio":"A central character in this sample story.","avatar_url":None}] if character else [],
             "rating":round(4.2+(i%7)*.1,1),"pages":180+(i*17)%260,"is_trending":i<8,"isbn":f"978-93-{1000000+i*791}-{i%9}"}
        docs.append(doc)
    await db.books.insert_many(docs)
    print(f"Inserted {len(docs)} Litgrid sample books.")
    client.close()
if __name__=="__main__": asyncio.run(main())
