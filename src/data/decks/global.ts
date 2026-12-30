import { Card } from '@/constants/types';

export type GlobalCategoryKey =
  | "movies"
  | "tv-series"
  | "animations"
  | "nickelodeon"
  | "disney"
  | "cartoon-network"
  | "anime"
  | "music"
  | "sports"
  | "sports-icons"
  | "celebrities"
  | "actors-actresses"
  | "countries"
  | "superheroes"
  | "jobs"
  | "historical-figures"
  | "famous-landmarks"
  | "objects"
  | "dirty-talk";

export interface GlobalCategoryDeck {
  key: GlobalCategoryKey;
  label: string;
  targetCount: number;
  nsfw?: boolean;
  subGenres?: Record<string, string[]>;
  items: string[];
}

export const GLOBAL_DECKS: Record<GlobalCategoryKey, GlobalCategoryDeck> = {
  movies: {
    key: "movies",
    label: "Movies",
    targetCount: 40,
    items: [], // Populated from earlier session curation (40)
  },

  "tv-series": {
    key: "tv-series",
    label: "TV Series",
    targetCount: 30,
    items: [], // Populated from earlier session curation (30)
  },

  animations: {
    key: "animations",
    label: "Animations",
    targetCount: 30,
    items: [], // Populated from earlier session curation (30)
  },

  nickelodeon: {
    key: "nickelodeon",
    label: "Nickelodeon",
    targetCount: 30,
    items: [], // Populated from earlier session curation (30)
  },

  disney: {
    key: "disney",
    label: "Disney",
    targetCount: 50,
    subGenres: {
      "animated-movies": [], // 15
      "disney-junior": [], // 15
      "disney-channel-xd": [], // 20
    },
    items: [],
  },

  "cartoon-network": {
    key: "cartoon-network",
    label: "Cartoon Network",
    targetCount: 30,
    items: [], // Populated from earlier session curation (30)
  },

  anime: {
    key: "anime",
    label: "Anime",
    targetCount: 20,
    items: [], // Populated from earlier session curation (20)
  },

  music: {
    key: "music",
    label: "Music",
    targetCount: 80,
    subGenres: {
      rap: [
        "Drake",
        "Kendrick Lamar",
        "J. Cole",
        "Kanye West",
        "Travis Scott",
        "Future",
        "21 Savage",
        "Lil Wayne",
        "Eminem",
        "Jay-Z",
        "50 Cent",
        "Nicki Minaj",
        "Cardi B",
        "Megan Thee Stallion",
        "Tyler, The Creator",
        "Metro Boomin",
        "Playboi Carti",
        "Central Cee",
        "2Pac",
        "The Notorious B.I.G.",
      ],
      pop: [
        "Michael Jackson",
        "Taylor Swift",
        "Rihanna",
        "Beyoncé",
        "Justin Bieber",
        "Ariana Grande",
        "Bruno Mars",
        "Ed Sheeran",
        "Dua Lipa",
        "Billie Eilish",
        "Sabrina Carpenter",
        "Olivia Rodrigo",
        "Lady Gaga",
        "Katy Perry",
        "Doja Cat",
      ],
      dancehall: [
        "Vybz Kartel",
        "Popcaan",
        "Shenseea",
        "Spice",
        "Alkaline",
        "Sean Paul",
        "Shaggy",
        "Mavado",
        "Skillibeng",
        "Masicka",
      ],
      afro: [
        "Burna Boy",
        "Wizkid",
        "Davido",
        "Rema",
        "Tems",
        "Ayra Starr",
        "Asake",
        "Omah Lay",
        "Fireboy DML",
        "Kizz Daniel",
        "Ckay",
        "Tyla",
        "Ruger",
        "Bnxn",
        "Sauti Sol",
      ],
      rnb: [
        "The Weeknd",
        "Chris Brown",
        "SZA",
        "Frank Ocean",
        "Don Toliver",
        "Odeal",
        "Brent Faiyaz",
        "Bryson Tiller",
        "Daniel Caesar",
        "Summer Walker",
        "H.E.R.",
        "Usher",
        "Alicia Keys",
        "Giveon",
        "Masego",
      ],
      other: [
        "Bad Bunny",
        "Coldplay",
        "Linkin Park",
        "Morgan Wallen",
        "Bob Marley",
      ],
    },
    items: [
      "Drake", "Kendrick Lamar", "J. Cole", "Kanye West", "Travis Scott",
      "Future", "21 Savage", "Lil Wayne", "Eminem", "Jay-Z", "50 Cent",
      "Nicki Minaj", "Cardi B", "Megan Thee Stallion", "Tyler, The Creator",
      "Metro Boomin", "Playboi Carti", "Central Cee", "2Pac",
      "The Notorious B.I.G.", "Michael Jackson", "Taylor Swift", "Rihanna",
      "Beyoncé", "Justin Bieber", "Ariana Grande", "Bruno Mars", "Ed Sheeran",
      "Dua Lipa", "Billie Eilish", "Sabrina Carpenter", "Olivia Rodrigo",
      "Lady Gaga", "Katy Perry", "Doja Cat", "Vybz Kartel", "Popcaan",
      "Shenseea", "Spice", "Alkaline", "Sean Paul", "Shaggy", "Mavado",
      "Skillibeng", "Masicka", "Burna Boy", "Wizkid", "Davido", "Rema",
      "Tems", "Ayra Starr", "Asake", "Omah Lay", "Fireboy DML", "Kizz Daniel",
      "Ckay", "Tyla", "Ruger", "Bnxn", "Sauti Sol", "The Weeknd",
      "Chris Brown", "SZA", "Frank Ocean", "Don Toliver", "Odeal",
      "Brent Faiyaz", "Bryson Tiller", "Daniel Caesar", "Summer Walker",
      "H.E.R.", "Usher", "Alicia Keys", "Giveon", "Masego", "Bad Bunny",
      "Coldplay", "Linkin Park", "Morgan Wallen", "Bob Marley",
    ],
  },

  sports: {
    key: "sports",
    label: "Sports",
    targetCount: 20,
    items: [
      "Football (Soccer)",
      "Basketball",
      "Tennis",
      "Volleyball",
      "Rugby",
      "Cricket",
      "Baseball",
      "Golf",
      "Table Tennis",
      "Badminton",
      "Boxing",
      "MMA / UFC",
      "Athletics (Sprinting / Distance)",
      "Swimming",
      "Wrestling",
      "Ice Hockey",
      "Skateboarding",
      "Cycling",
      "Gymnastics",
      "Archery",
    ],
  },

  "sports-icons": {
    key: "sports-icons",
    label: "Sports Icons",
    targetCount: 20,
    items: [
      "Lionel Messi",
      "Cristiano Ronaldo",
      "Pelé",
      "Diego Maradona",
      "Kylian Mbappé",
      "Michael Jordan",
      "LeBron James",
      "Kobe Bryant",
      "Stephen Curry",
      "Muhammad Ali",
      "Mike Tyson",
      "Usain Bolt",
      "Simone Biles",
      "Faith Kipyegon",
      "Serena Williams",
      "Roger Federer",
      "Tiger Woods",
      "Lewis Hamilton",
      "Max Verstappen",
      "Shohei Ohtani",
    ],
  },

  celebrities: {
    key: "celebrities",
    label: "Celebrities",
    targetCount: 30,
    items: [
      "MrBeast",
      "IShowSpeed",
      "Kai Cenat",
      "Khaby Lame",
      "PewDiePie",
      "Markiplier",
      "xQc",
      "Ibai",
      "Emma Chamberlain",
      "CaseOh",
      "Kim Kardashian",
      "Kylie Jenner",
      "Paris Hilton",
      "Oprah Winfrey",
      "Simon Cowell",
      "Gordon Ramsay",
      "Trevor Noah",
      "Jimmy Fallon",
      "Joe Rogan",
      "Steve Harvey",
      "Elon Musk",
      "Jeff Bezos",
      "Mark Zuckerberg",
      "Bill Gates",
      "Virgil Abloh",
      "Anna Wintour",
      "John Cena",
      "Undertaker",
      "Roman Reigns",
      "David Beckham",
    ],
  },

  "actors-actresses": {
    key: "actors-actresses",
    label: "Actors, Actresses & Producers",
    targetCount: 35,
    subGenres: {
      actorsAndActresses: [
        "Leonardo DiCaprio",
        "Denzel Washington",
        "Tom Cruise",
        "Brad Pitt",
        "Morgan Freeman",
        "Robert Downey Jr.",
        "Keanu Reeves",
        "Tom Holland",
        "Zendaya",
        "Timothée Chalamet",
        "Ryan Reynolds",
        "Will Smith",
        "Christian Bale",
        "Cillian Murphy",
        "Pedro Pascal",
        "Scarlett Johansson",
        "Margot Robbie",
        "Emma Stone",
        "Jennifer Lawrence",
        "Sandra Bullock",
        "Meryl Streep",
        "Viola Davis",
        "Anne Hathaway",
        "Florence Pugh",
        "Sydney Sweeney",
        "Jenna Ortega",
        "Lupita Nyong'o",
        "Idris Elba",
        "Jackie Chan",
        "Adam Sandler",
      ],
      producers: [
        "Steven Spielberg",
        "Christopher Nolan",
        "Jordan Peele",
        "Kevin Feige",
        "Jason Blum",
      ],
    },
    items: [
      "Leonardo DiCaprio", "Denzel Washington", "Tom Cruise", "Brad Pitt",
      "Morgan Freeman", "Robert Downey Jr.", "Keanu Reeves", "Tom Holland",
      "Zendaya", "Timothée Chalamet", "Ryan Reynolds", "Will Smith",
      "Christian Bale", "Cillian Murphy", "Pedro Pascal", "Scarlett Johansson",
      "Margot Robbie", "Emma Stone", "Jennifer Lawrence", "Sandra Bullock",
      "Meryl Streep", "Viola Davis", "Anne Hathaway", "Florence Pugh",
      "Sydney Sweeney", "Jenna Ortega", "Lupita Nyong'o", "Idris Elba",
      "Jackie Chan", "Adam Sandler", "Steven Spielberg", "Christopher Nolan",
      "Jordan Peele", "Kevin Feige", "Jason Blum",
    ],
  },

  countries: {
    key: "countries",
    label: "Countries",
    targetCount: 50,
    items: [
      "Kenya", "Nigeria", "South Africa", "Egypt", "Ghana", "Ethiopia",
      "Tanzania", "Uganda", "Rwanda", "Morocco", "DR Congo", "Senegal",
      "United Kingdom", "France", "Germany", "Italy", "Spain", "Portugal",
      "Netherlands", "Switzerland", "Sweden", "Greece", "Ukraine", "Poland",
      "Japan", "China", "India", "South Korea", "Saudi Arabia",
      "United Arab Emirates", "Qatar", "Turkey", "Thailand", "Indonesia",
      "Vietnam", "Philippines", "United States", "Canada", "Mexico", "Brazil",
      "Argentina", "Colombia", "Jamaica", "Cuba", "Chile", "Peru", "Barbados",
      "Australia", "New Zealand", "Fiji",
    ],
  },

  superheroes: {
    key: "superheroes",
    label: "Superheroes",
    targetCount: 20,
    items: [
      "Spider-Man",
      "Iron Man",
      "Captain America",
      "Thor",
      "Hulk",
      "Black Panther",
      "Doctor Strange",
      "Deadpool",
      "Wolverine",
      "Scarlet Witch",
      "Black Widow",
      "Batman",
      "Superman",
      "Wonder Woman",
      "The Flash",
      "Aquaman",
      "Green Lantern",
      "Harley Quinn",
      "Invincible",
      "Homelander",
    ],
  },

  jobs: {
    key: "jobs",
    label: "Jobs",
    targetCount: 20,
    items: [
      "Doctor",
      "Chef",
      "Firefighter",
      "Police Officer",
      "Teacher",
      "Waiter / Bartender",
      "Barber / Hairdresser",
      "Delivery Driver",
      "Mechanic",
      "Construction Worker",
      "Farmer",
      "Software Engineer / Hacker",
      "Electrician",
      "Pilot",
      "Photographer",
      "DJ",
      "News Anchor",
      "Lawyer / Judge",
      "Astronaut",
      "Magician",
    ],
  },

  "historical-figures": {
    key: "historical-figures",
    label: "Historical Figures",
    targetCount: 20,
    items: [
      "Nelson Mandela",
      "Wangari Maathai",
      "Jomo Kenyatta",
      "Kwame Nkrumah",
      "Cleopatra",
      "Mahatma Gandhi",
      "Martin Luther King Jr.",
      "Abraham Lincoln",
      "Napoleon Bonaparte",
      "Julius Caesar",
      "Albert Einstein",
      "Isaac Newton",
      "Marie Curie",
      "Nikola Tesla",
      "Leonardo da Vinci",
      "Charles Darwin",
      "Neil Armstrong",
      "William Shakespeare",
      "Ludwig van Beethoven",
      "Rosa Parks",
    ],
  },

  "famous-landmarks": {
    key: "famous-landmarks",
    label: "Famous Landmarks",
    targetCount: 20,
    items: [
      "Pyramids of Giza",
      "Table Mountain",
      "Victoria Falls",
      "Eiffel Tower",
      "Colosseum",
      "Big Ben",
      "Stonehenge",
      "Sagrada Família",
      "Acropolis of Athens",
      "Great Wall of China",
      "Taj Mahal",
      "Burj Khalifa",
      "Mount Fuji",
      "Angkor Wat",
      "Petra",
      "Statue of Liberty",
      "Golden Gate Bridge",
      "Machu Picchu",
      "Christ the Redeemer",
      "Sydney Opera House",
    ],
  },

  objects: {
    key: "objects",
    label: "Objects",
    targetCount: 20,
    items: [
      "Blender",
      "Microwave",
      "Toaster",
      "Thermos",
      "Umbrella",
      "Padlock",
      "Backpack",
      "Sunglasses",
      "Remote Control",
      "Headphones",
      "Tripod",
      "Chainsaw",
      "Hammer",
      "Flashlight",
      "Hammock",
      "Suitcase",
      "Treadmill",
      "Globe",
      "Hourglass",
      "Sponge",
    ],
  },

  "dirty-talk": {
    key: "dirty-talk",
    label: "Dirty Talk",
    targetCount: 30,
    nsfw: true,
    items: [
      "Blowjob",
      "Deepthroat",
      "Face-sitting",
      "French kiss",
      "Hickey",
      "Teasing",
      "Handjob",
      "Titfuck",
      "Doggy style",
      "Cowgirl",
      "Reverse cowgirl",
      "Missionary",
      "Spooning",
      "Sixty-nine (69)",
      "Pull-out game",
      "Rough sex",
      "Balcony fuck",
      "Quickie in the car",
      "Shower sex",
      "Mile-high club",
      "Backseat hookup",
      "Bathroom stall",
      "Hotel room",
      "Morning wood",
      "Threesome",
      "Foursome / Orgy",
      "Roleplay",
      "Blindfold",
      "Walk of shame",
      "Cumshot",
    ],
  },
};

// Flatten every global deck into a Card[] for charades/decks consumers.
// subGenres are flattened in declared order; nsfw decks are included here but
// consumers (act-it-out / age-gated pickers) must filter on `nsfw` themselves.
export const globalcards: Card[] = Object.values(GLOBAL_DECKS).flatMap((deck) => {
  const items = deck.subGenres
    ? Object.values(deck.subGenres).flat()
    : deck.items;
  return items.map((text, index) => ({
    id: `g-${deck.key}-${index + 1}`,
    text,
    category: deck.label,
    deck: 'global',
    intensity: 'Chill' as Card['intensity'],
    nsfw: deck.nsfw === true,
    custom: false,
  }));
});

// Decks that hold explicit adult content and must be hidden unless enabled.
export const NSFW_DECK_KEYS: GlobalCategoryKey[] = ['dirty-talk'];

