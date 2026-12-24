export const CATEGORIES = [
  "All", "Fiction", "African voices", "Poetry", "Philosophy", "Personal growth",
  "Psychology", "Relationships", "Romance", "Mystery", "Fantasy & sci-fi",
  "History", "Biography", "STEM & science", "Business", "Spirituality", "Non-fiction", "Book talk", "Reading life", "Book reviews", "Adult fiction", "Erotica (18+)"
];
export const MOODS = ["Hopeful","Reflective","Curious","Escapist","Romantic","Adventurous","Overwhelmed","Low energy","Challenged","Inspired"];
export const WEATHER = ["Any","Sunny","Warm","Cloudy","Rainy","Cool","Windy","Snowy"];
export const SEASONS = ["Any","Spring","Summer","Autumn","Winter"];
export const MUSIC = ["Any","Silence","Instrumentals","Ambient","Soundtracks","With lyrics"];
export const SHELF_STATUSES = ["Want to read","Currently reading","Read","Re-reading","Paused","Did not finish"];

const img = (url, alt) => ({type:"image",url,alt});
const vid = (url, poster, alt) => ({type:"video",url,poster,alt});

export const SEED_POSTS = [
  {
    id:"80000000-0000-4000-8000-000000000001", curated:true, post_type:"carousel", category:"Poetry",
    creator_label:"The Book Tribe", creator_handle:"@thebooktribe_",
    title:"This Too Shall Pass", book_title:"This Too Shall Pass: A Stream of Consciousness Anthology",
    book_author:"Compiled by Momentary Existentialism",
    body:"A collection of passages about love, time, choices and the weight of the words we build our lives around.",
    hot_take:"The thread running through these pages is simple: words can build a city of hope, but only actions decide whether anyone gets to live in it.",
    mood_tags:["Reflective","Romantic","Challenged"], season_tags:["Autumn","Winter"], weather_tags:["Rainy","Cloudy","Cool"], music_tags:["Silence","Ambient","Instrumentals"],
    media_items:[
      img("/85c83d19576e415fe825518b3f10c78b.webp","This Too Shall Pass anthology cover"),
      img("/4d9a78f253b4775f6926d0e047748ff3.webp","Khush Bakht passage about a city of hope"),
      img("/d3cd87eb22ae6894515147992b2b4e34.webp","Passage about love and replaceability"),
      img("/76a3a6c97b5575c2550472e80853348c.webp","Passage about peace of mind"),
      img("/f1f402635e7179b1d6dddd394c07d288.webp","Passage about relationships becoming performances"),
      img("/3a5c77666d93aabc87f6e22681c9977a.webp","Janine Hemmer passage about paths crossing"),
      img("/c13a723cea93500dc6218bb2d7f73dbd.webp","Passage about being loved as you are")
    ]
  },
  {
    id:"80000000-0000-4000-8000-000000000002", curated:true, post_type:"photo", category:"Personal growth",
    creator_label:"Books for Life GH", creator_handle:"@booksforlifegh",
    title:"Don't Leave Anything for Later", book_title:"Don't Leave Anything for Later: Stop Waiting, Start Living",
    book_author:"Library Mindset",
    body:"A reminder to stop postponing the small, meaningful things that make a life feel like your own.",
    hot_take:"The real cost of waiting is that the calendar keeps moving even when we decide we're not ready.",
    mood_tags:["Inspired","Challenged","Hopeful"], season_tags:["Spring","Summer"], weather_tags:["Sunny","Warm"], music_tags:["Instrumentals","Soundtracks","With lyrics"],
    media_items:[img("/099982c71569325f9c60991cb3f85dcc.webp","Don't Leave Anything for Later book cover")]
  },
  {
    id:"80000000-0000-4000-8000-000000000003", curated:true, post_type:"quote", category:"Personal growth",
    creator_label:"Books for Life GH", creator_handle:"@booksforlifegh",
    title:"The work you keep avoiding", book_title:"Book notes & highlighted passages",
    book_author:"Passage credited to Dipen Parmar",
    body:"The magic you are looking for is in the work you are avoiding.",
    hot_take:"Sometimes the next door is not hidden. It's the task we've been negotiating with ourselves to avoid.",
    mood_tags:["Challenged","Inspired"], season_tags:["Spring","Summer"], weather_tags:["Sunny","Warm","Cloudy"], music_tags:["Instrumentals","Ambient"],
    media_items:[img("/2925ecbd135f6e73a4852d425898047a.webp","Highlighted passage about the work you are avoiding")]
  },
  {
    id:"80000000-0000-4000-8000-000000000004", curated:true, post_type:"quote", category:"Philosophy",
    creator_label:"Books for Life GH", creator_handle:"@booksforlifegh",
    title:"The danger of waiting", book_title:"Book notes & highlighted passages",
    book_author:"Passage attributed to Charles Bukowski",
    body:"A passage about waiting for something extraordinary and the years passing while we wait.",
    hot_take:"Waiting can look like patience from the outside. From the inside, it can become a way of handing our choices to time.",
    mood_tags:["Reflective","Challenged"], season_tags:["Autumn","Winter"], weather_tags:["Rainy","Cool"], music_tags:["Silence","Ambient"],
    media_items:[img("/2e2c7b24200a78896c5635f5f499cf4e.webp","Highlighted Charles Bukowski passage")]
  },
  {
    id:"80000000-0000-4000-8000-000000000005", curated:true, post_type:"photo", category:"Psychology",
    creator_label:"Books for Life GH", creator_handle:"@booksforlifegh",
    title:"The choice in front of you", book_title:"Book notes & highlighted passages",
    book_author:"Reading note",
    body:"A page about delayed gratification, decisions and the difficult choice that asks more of us.",
    hot_take:"Discipline isn't a personality trait you either have or don't have. It's often a decision you practise while nobody is watching.",
    mood_tags:["Challenged","Curious"], season_tags:["Spring","Autumn"], weather_tags:["Cloudy","Cool"], music_tags:["Instrumentals","Silence"],
    media_items:[img("/33175d1f6892c1cf6b846d51ed1fc2c2.webp","Page about delayed gratification and the do it or don't do it choice")]
  },
  {
    id:"80000000-0000-4000-8000-000000000006", curated:true, post_type:"quote", category:"Personal growth",
    creator_label:"Books for Life GH", creator_handle:"@booksforlifegh",
    title:"Three small wins", book_title:"Book notes & highlighted passages",
    book_author:"Passage credited as Unknown",
    body:"A physical win. A mental win. A spiritual win. A small daily practice can make a day feel complete.",
    hot_take:"A reading habit is one of those quiet mental wins: small enough to repeat, meaningful enough to change how a day feels.",
    mood_tags:["Hopeful","Inspired"], season_tags:["Spring","Summer"], weather_tags:["Sunny","Warm"], music_tags:["Any","Instrumentals"],
    media_items:[img("/4c66e5b5e801964af44ab89be46db6b5.webp","Three daily wins passage")]
  },
  {
    id:"80000000-0000-4000-8000-000000000007", curated:true, post_type:"photo", category:"Personal growth",
    creator_label:"Books for Life GH", creator_handle:"@booksforlifegh",
    title:"Leave the safe harbour", book_title:"Book notes & highlighted passages",
    book_author:"Reading note",
    body:"A highlighted passage about taking thoughtful risks, exploring and learning something new.",
    hot_take:"Growth does not require reckless leaps. It can start with one deliberate step outside a routine that has become too small.",
    mood_tags:["Adventurous","Hopeful","Inspired"], season_tags:["Spring","Summer"], weather_tags:["Sunny","Windy","Warm"], music_tags:["Soundtracks","With lyrics"],
    media_items:[img("/54bdb8b0b2d4b5d55816da0832e79ce9.webp","Passage about taking risks and exploring")]
  },
  {
    id:"80000000-0000-4000-8000-000000000008", curated:true, post_type:"quote", category:"Psychology",
    creator_label:"Books for Life GH", creator_handle:"@booksforlifegh",
    title:"Stop standing in your own way", book_title:"Book notes & highlighted passages",
    book_author:"Reading note",
    body:"A passage about time, responsibility and choosing what helps you grow.",
    hot_take:"Self-improvement becomes more useful when it stops being a performance and becomes a series of honest, ordinary choices.",
    mood_tags:["Challenged","Reflective"], season_tags:["Autumn","Winter"], weather_tags:["Cloudy","Rainy"], music_tags:["Silence","Ambient"],
    media_items:[img("/c5c62ea0aa2ca078389ad97ca2d17357.webp","Passage about stopping wasted time")]
  },
  {
    id:"80000000-0000-4000-8000-000000000009", curated:true, post_type:"quote", category:"Personal growth",
    creator_label:"Books for Life GH", creator_handle:"@booksforlifegh",
    title:"Don't spend another year the same way", book_title:"Book notes & highlighted passages",
    book_author:"Reading note",
    body:"One short sentence that makes a long look at the year ahead.",
    hot_take:"A fresh page is useful only when we write a different next line.",
    mood_tags:["Challenged","Hopeful"], season_tags:["Winter","Spring"], weather_tags:["Cool","Sunny"], music_tags:["Instrumentals","Soundtracks"],
    media_items:[img("/b73add0de093f13b36d32169ed8b793e.webp","Passage about not repeating the same year")]
  },
  {
    id:"80000000-0000-4000-8000-000000000010", curated:true, post_type:"video", category:"Psychology",
    creator_label:"Reader video", creator_handle:"Community clip",
    title:"The Happiness Trap", book_title:"The Happiness Trap", book_author:"Russ Harris",
    body:"A short introduction to acceptance and commitment therapy, and the difference between chasing happiness and making room for a meaningful life.",
    hot_take:"The goal isn't to feel good every minute. It's to build a life that still matters when feelings change.",
    mood_tags:["Reflective","Challenged"], season_tags:["Autumn","Winter"], weather_tags:["Rainy","Cloudy","Cool"], music_tags:["Silence","Ambient"],
    media_items:[vid("/db6b5276c37bf32ec6a610b77a2a14d4.mp4","/db6b5276c37bf32ec6a610b77a2a14d4.mp4","The Happiness Trap video")]
  },
  {
    id:"80000000-0000-4000-8000-000000000011", curated:true, post_type:"video", category:"Relationships",
    creator_label:"Shredded Shelf", creator_handle:"@shredded_shelf",
    title:"Four books to rethink desire and attention", book_title:"Essays in Love · The Way of the Superior Man · Dopamine Detox",
    book_author:"Alain de Botton · David Deida · Thibaut Meurisse",
    body:"A fast list of books about love, intimacy, discipline and the way attention shapes our choices.",
    hot_take:"The interesting question isn't whether a book can change your relationships. It's which belief you're willing to question after reading it.",
    mood_tags:["Curious","Reflective","Challenged"], season_tags:["Any","Autumn"], weather_tags:["Any","Cloudy"], music_tags:["Any","Instrumentals"],
    media_items:[vid("/fb99ed1e8d13a0195cf71774d30e2ddd.mp4","/fb99ed1e8d13a0195cf71774d30e2ddd.mp4","Four books to rethink desire and attention")]
  },
  {
    id:"80000000-0000-4000-8000-000000000012", curated:true, post_type:"video", category:"Philosophy",
    creator_label:"Reader video", creator_handle:"Community clip",
    title:"A passage about the world within you", book_title:"The World Is in You All", book_author:"Title shown in the uploaded clip",
    body:"A highlighted passage that turns the reader's attention inward.",
    hot_take:"The best passages sometimes work like a mirror: they make you notice a thought you hadn't quite put into words.",
    mood_tags:["Reflective","Curious"], season_tags:["Autumn","Winter"], weather_tags:["Cloudy","Rainy"], music_tags:["Ambient","Silence"],
    media_items:[vid("/d8ad03c6b4f94076fcac6210e59644d7.mp4","/d8ad03c6b4f94076fcac6210e59644d7.mp4","A passage about the world within you")]
  },
  {
    id:"80000000-0000-4000-8000-000000000013", curated:true, post_type:"video", category:"Personal growth",
    creator_label:"Reader video", creator_handle:"Community clip",
    title:"When you're ready, this is how you heal", book_title:"When You're Ready, This Is How You Heal", book_author:"Brianna Wiest",
    body:"A short reading moment from Brianna Wiest's collection of reflections on healing and self-understanding.",
    hot_take:"Healing isn't a switch that flips. It is often a quiet return to yourself, made one decision at a time.",
    mood_tags:["Hopeful","Reflective","Low energy"], season_tags:["Winter","Spring"], weather_tags:["Rainy","Cool","Cloudy"], music_tags:["Ambient","Instrumentals"],
    media_items:[vid("/2d19c850bdc01589394d898bec223caa.mp4","/2d19c850bdc01589394d898bec223caa.mp4","When You're Ready, This Is How You Heal")]
  },
  {
    id:"80000000-0000-4000-8000-000000000014", curated:true, post_type:"video", category:"Reading life",
    creator_label:"Reader video", creator_handle:"Community clip",
    title:"One hour. Two months. A random night.", book_title:"A reading routine", book_author:"Reader-submitted clip",
    body:"A quiet reading routine, captured in a few seconds.",
    hot_take:"A reading life is usually built in small private moments, not in perfect-looking routines.",
    mood_tags:["Hopeful","Low energy"], season_tags:["Any"], weather_tags:["Any"], music_tags:["Silence","Ambient"],
    media_items:[vid("/3d682a0ea92b2f569e7dcaa7c02743ea.mp4","/3d682a0ea92b2f569e7dcaa7c02743ea.mp4","A quiet reading routine")]
  }
];

export const STORY_STARTERS = [
  {slug:"the-rain-collector",title:"The Rain Collector",author:"Chapter Studio",genre:"Literary fiction",minutes:3,excerpt:"In a town that had forgotten how to wait for rain, a girl began collecting the sound of it.",body:"In the dry months, Amina kept a shelf of empty bottles beneath her bed. Her grandmother said every bottle had once held something important. Amina wanted to fill them with rain.\n\nThe first storm arrived on a Thursday. It came softly, tapping the iron roof like someone asking permission to enter. Amina set the bottles outside. By morning, they held only a little water, but each one sounded different when she tilted it. One whispered. One rang. One made a low, patient note.\n\nHer neighbours laughed until the next dry season, when the river withdrew and the garden leaves curled. Then they came with jars, tins and old cooking pots. Amina showed them where to place each vessel and how to listen.\n\nYears later, the town built a public fountain. At its centre stood ten glass bottles, filled whenever the clouds remembered them. Amina still kept one empty bottle beneath her bed. She liked to leave room for what had not arrived yet."},
  {slug:"the-last-matatu-to-ngara",title:"The Last Matatu to Ngara",author:"Chapter Studio",genre:"City fiction",minutes:4,excerpt:"The city had gone quiet, but the conductor was still collecting stories.",body:"At 10:47 p.m., Wanjiku climbed into a matatu that looked as if it had survived three different decades and one small war. The radio played an old love song. Two passengers sat at the back, arguing gently about whether Nairobi had become kinder or merely more expensive.\n\nThe conductor asked where she was going. Wanjiku said Ngara, though she had no particular reason to go there. She had missed her stop on purpose. Home was full of questions she was not ready to answer.\n\nAt the next stage, an old man boarded carrying a paper bag of oranges. He offered one to everyone. By the time they reached Ngara, Wanjiku had learned three names and a recipe for orange peel tea. She stepped out into the cool night feeling that the city had made a little space for her."},
  {slug:"a-map-of-small-things",title:"A Map of Small Things",author:"Chapter Studio",genre:"Romance",minutes:3,excerpt:"He never brought flowers. He left maps to places she had not noticed.",body:"Nuru found the first map inside a library book. It showed a tiny square near the old post office, with a note in the margin: The best place to watch the afternoon turn gold.\n\nShe went there on Saturday. The square was barely a square at all, just a bench under a jacaranda tree. Still, the light was beautiful.\n\nA week later, another map appeared in her newspaper. It led to a bakery that sold cardamom buns after four. Then a rooftop where the city sounded like distant rain. Then a footbridge where a boy fed crumbs to sparrows and pretended not to be lonely.\n\nOne afternoon she arrived at the jacaranda bench and found someone waiting with two cups of tea. For once, Nuru did not need directions."},
  {slug:"the-house-where-mangoes-remember",title:"The House Where Mangoes Remember",author:"Chapter Studio",genre:"Family drama",minutes:4,excerpt:"Every mango season, the old house returned a name nobody had spoken aloud.",body:"The house in Siaya had a mango tree that leaned over the kitchen roof. When the fruit ripened, it dropped them one by one, as if counting the family back home.\n\nAfter her mother died, Atieno stopped visiting. This year she went. The gate complained in the same familiar voice. Her aunt was waiting with a basin and a knife. They cut mangoes in silence until the juice ran down their wrists.\n\nInside, Atieno found her mother's handwritten labels on jars: ginger, cloves, sugar. There was one empty jar with her own name on it. Her aunt filled it with mango slices and sealed it carefully. “For the road,” she said.\n\nThe house did not ask her to stay. It only made sure she had something sweet to take with her."},
  {slug:"the-borrowed-sun",title:"The Borrowed Sun",author:"Chapter Studio",genre:"Magical realism",minutes:3,excerpt:"On the coldest morning of the year, a stranger arrived with a pocketful of sunshine.",body:"The stranger came to Naivasha with a yellow umbrella and a small brass box. At sunrise, he opened it. A warm square of light spilled across the floor. It smelled faintly of oranges and the dust after a long summer.\n\n“Is it magic?” Mara asked.\n\n“It is borrowed,” he replied. “Everything bright is borrowed.”\n\nFor seven mornings, the light visited the room. Mara brought tea and sat beside it before her shift. She thought of the plans she had postponed, the letters she had not sent, the courage she kept waiting to feel.\n\nOn the eighth morning, the stranger was gone. The brass box remained, empty except for a note: Return the light by using it. Mara opened the curtains. The sun came through on its own."}
];