// Each entry is "word|vague hint". The hint only shows to the imposter, and only if hints are on.
const pack = (text) => text.trim().split('\n').map((line) => {
  const [word, hint] = line.split('|');
  return { word, hint };
});

export const PACKS = {
  Food: pack(`
Pizza|Sharing
Sushi|Delicate
Tacos|Messy
Pancakes|Morning
Ice cream|Melting
Popcorn|Loud
Spaghetti|Twirling
Hot dog|Stadium
Watermelon|Summer
Garlic bread|Side
Ramen|Steam
Cheeseburger|Stacked
Avocado|Timing
Donut|Hole
Pickle|Jar
Lasagna|Layers
Guacamole|Bowl
Bacon|Sizzle
Mac and cheese|Comfort
Burrito|Wrapped
Fried chicken|Bucket
Chocolate|Gift
Pretzel|Twisted
Oysters|Slippery
Waffles|Squares`),
  Animals: pack(`
Penguin|Waddle
Giraffe|Tall
Octopus|Clever
Kangaroo|Pouch
Sloth|Slow
Shark|Teeth
Flamingo|Balance
Hedgehog|Prickly
Raccoon|Trash
Owl|Night
Elephant|Memory
Chameleon|Hidden
Dolphin|Friendly
Peacock|Showing off
Skunk|Warning
Camel|Dry
Beaver|Builder
Parrot|Repeating
Crocodile|Patient
Hamster|Wheel
Jellyfish|Drifting
Cheetah|Quick
Goat|Climbing
Bat|Upside down
Koala|Sleepy`),
  Movies: pack(`
Titanic|Cold
Jurassic Park|Fence
Shrek|Swamp
The Lion King|Family
Star Wars|Father
Finding Nemo|Lost
Jaws|Beach
Toy Story|Childhood
Frozen|Sisters
The Matrix|Choice
Home Alone|Holiday
Avatar|Blue
Harry Potter|School
Spider-Man|Responsibility
Ghostbusters|Phone call
Back to the Future|Car
Rocky|Stairs
Barbie|Pink
Up|Balloons
Ratatouille|Kitchen
Mean Girls|Lunch
Top Gun|Sunglasses
The Hangover|Forgetting
King Kong|Climbing
Pirates of the Caribbean|Rum`),
  Celebrities: pack(`
Taylor Swift|Eras
Dwayne Johnson|Muscles
Beyoncé|Royalty
Gordon Ramsay|Yelling
Snoop Dogg|Relaxed
Oprah Winfrey|Giving
LeBron James|Crown
Kim Kardashian|Famous
Keanu Reeves|Kind
Lady Gaga|Outfits
Tom Cruise|Running
Rihanna|Umbrella
Elvis Presley|Hips
MrBeast|Money
Adele|Heartbreak
Will Smith|Prince
Shakira|Dancing
Morgan Freeman|Voice
Michael Jackson|Glove
Serena Williams|Powerful
Ryan Reynolds|Sarcasm
Tony Hawk|Unrecognized
Lionel Messi|Left
Bob Ross|Calm
Dolly Parton|Hair`),
  Places: pack(`
Airport|Waiting
Beach|Towel
Hospital|Quiet
Las Vegas|Lights
Library|Whisper
Paris|Romance
Gym|Mirrors
Movie theater|Dark
Casino|Losing
Zoo|Walking
Egypt|Ancient
Dentist|Chair
Hawaii|Flowers
Prison|Time
School|Bells
Antarctica|Empty
Haunted house|Screaming
Museum|Do not touch
Water park|Lines
Submarine|Cramped
Grocery store|List
New York City|Busy
Farm|Early
Bowling alley|Shoes
The Moon|Footprints`),
  'Everyday objects': pack(`
Umbrella|Forgotten
Toothbrush|Twice
Toilet paper|Roll
Alarm clock|Annoying
Remote control|Missing
Scissors|Sharp
Pillow|Soft
Backpack|Straps
Candle|Smell
Mirror|Face
Ladder|Careful
Headphones|Tangled
Fridge|Humming
Vacuum|Noisy
Sunglasses|Bright
Keys|Pocket
Blanket|Cozy
Microwave|Seconds
Stapler|Office
Water bottle|Refill
Lightbulb|Idea
Duct tape|Fix
Wallet|Folded
Plunger|Emergency
Shopping cart|Wobbly`),
};
