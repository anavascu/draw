/* Draw it! - palabras para dibujar (ingles), cada una con su dibujito de ayuda. ES5.
   El iPad las baraja y no repite ninguna hasta haberlas usado todas. */
var WORDS = [
  // animals
  ['dog', '🐶'], ['cat', '🐱'], ['fish', '🐟'], ['dinosaur', '🦕'], ['T-rex', '🦖'], ['snake', '🐍'],
  ['elephant', '🐘'], ['lion', '🦁'], ['tiger', '🐯'], ['pig', '🐷'], ['cow', '🐮'], ['duck', '🦆'],
  ['bird', '🐦'], ['spider', '🕷️'], ['butterfly', '🦋'], ['snail', '🐌'], ['rabbit', '🐰'], ['horse', '🐴'],
  ['shark', '🦈'], ['octopus', '🐙'], ['turtle', '🐢'], ['monkey', '🐒'], ['frog', '🐸'], ['bee', '🐝'],
  ['whale', '🐳'], ['dolphin', '🐬'], ['giraffe', '🦒'], ['zebra', '🦓'], ['mouse', '🐭'], ['crab', '🦀'],
  ['owl', '🦉'], ['penguin', '🐧'], ['dragon', '🐉'], ['unicorn', '🦄'], ['bear', '🐻'], ['panda', '🐼'],
  ['koala', '🐨'], ['fox', '🦊'], ['wolf', '🐺'], ['chicken', '🐔'], ['chick', '🐥'], ['sheep', '🐑'],
  ['goat', '🐐'], ['camel', '🐫'], ['kangaroo', '🦘'], ['crocodile', '🐊'], ['bat', '🦇'], ['ladybird', '🐞'],
  ['ant', '🐜'], ['worm', '🪱'], ['caterpillar', '🐛'], ['jellyfish', '🪼'], ['squid', '🦑'], ['lobster', '🦞'],
  ['shrimp', '🦐'], ['hedgehog', '🦔'], ['squirrel', '🐿️'], ['parrot', '🦜'], ['flamingo', '🦩'], ['peacock', '🦚'],
  ['swan', '🦢'], ['eagle', '🦅'], ['rhino', '🦏'], ['hippo', '🦛'], ['gorilla', '🦍'], ['sloth', '🦥'],
  ['otter', '🦦'], ['seal', '🦭'], ['deer', '🦌'], ['llama', '🦙'], ['mammoth', '🦣'], ['beaver', '🦫'],
  ['scorpion', '🦂'], ['mosquito', '🦟'], ['fly', '🪰'], ['dodo', '🦤'], ['tropical fish', '🐠'],
  ['blowfish', '🐡'], ['poodle', '🐩'], ['rooster', '🐓'], ['turkey', '🦃'], ['lizard', '🦎'], ['skunk', '🦨'],
  ['badger', '🦡'], ['raccoon', '🦝'], ['bison', '🦬'], ['ox', '🐂'], ['paw print', '🐾'], ['shell', '🐚'],

  // home and everyday things
  ['house', '🏠'], ['chair', '🪑'], ['bed', '🛏️'], ['sofa', '🛋️'], ['door', '🚪'], ['window', '🪟'],
  ['light bulb', '💡'], ['clock', '⏰'], ['key', '🔑'], ['cup', '☕'], ['toothbrush', '🪥'], ['umbrella', '☂️'],
  ['glasses', '👓'], ['sunglasses', '🕶️'], ['book', '📖'], ['scissors', '✂️'], ['phone', '📱'], ['TV', '📺'],
  ['computer', '💻'], ['camera', '📷'], ['sock', '🧦'], ['hat', '🎩'], ['cap', '🧢'], ['shoe', '👟'],
  ['boot', '🥾'], ['T-shirt', '👕'], ['dress', '👗'], ['trousers', '👖'], ['gloves', '🧤'], ['scarf', '🧣'],
  ['backpack', '🎒'], ['bath', '🛁'], ['shower', '🚿'], ['toilet', '🚽'], ['soap', '🧼'], ['pencil', '✏️'],
  ['crayon', '🖍️'], ['paintbrush', '🖌️'], ['envelope', '✉️'], ['gift', '🎁'], ['candle', '🕯️'], ['bell', '🔔'],
  ['broom', '🧹'], ['bucket', '🪣'], ['hammer', '🔨'], ['magnet', '🧲'], ['ladder', '🪜'], ['spoon', '🥄'],
  ['fork and knife', '🍴'], ['plate', '🍽️'], ['teapot', '🫖'], ['baby bottle', '🍼'], ['mirror', '🪞'], ['basket', '🧺'],
  ['lock', '🔒'], ['battery', '🔋'], ['radio', '📻'], ['headphones', '🎧'], ['microphone', '🎤'], ['map', '🗺️'],
  ['ring', '💍'], ['lipstick', '💄'], ['handbag', '👜'], ['wallet', '👛'], ['tooth', '🦷'], ['bone', '🦴'],
  ['eye', '👁️'], ['ear', '👂'], ['nose', '👃'], ['hand', '✋'], ['foot', '🦶'], ['brain', '🧠'],
  ['comb', '🪮'], ['sponge', '🧽'], ['plaster', '🩹'], ['thermometer', '🌡️'], ['hourglass', '⏳'], ['calendar', '📅'],
  ['flashlight', '🔦'], ['magnifying glass', '🔍'], ['paper clip', '📎'], ['pin', '📌'], ['shopping cart', '🛒'], ['flag', '🚩'],

  // food
  ['apple', '🍎'], ['banana', '🍌'], ['pizza', '🍕'], ['ice cream', '🍦'], ['cake', '🎂'], ['carrot', '🥕'],
  ['egg', '🥚'], ['fried egg', '🍳'], ['cheese', '🧀'], ['bread', '🍞'], ['strawberry', '🍓'], ['watermelon', '🍉'],
  ['cookie', '🍪'], ['hot dog', '🌭'], ['lollipop', '🍭'], ['burger', '🍔'], ['grapes', '🍇'], ['pear', '🍐'],
  ['orange', '🍊'], ['lemon', '🍋'], ['cherries', '🍒'], ['pineapple', '🍍'], ['peach', '🍑'], ['coconut', '🥥'],
  ['avocado', '🥑'], ['broccoli', '🥦'], ['corn', '🌽'], ['tomato', '🍅'], ['potato', '🥔'], ['mushroom', '🍄'],
  ['chilli', '🌶️'], ['cucumber', '🥒'], ['onion', '🧅'], ['garlic', '🧄'], ['peanut', '🥜'], ['chips', '🍟'],
  ['popcorn', '🍿'], ['doughnut', '🍩'], ['cupcake', '🧁'], ['sweet', '🍬'], ['chocolate', '🍫'], ['honey', '🍯'],
  ['milk', '🥛'], ['juice', '🧃'], ['sandwich', '🥪'], ['taco', '🌮'], ['spaghetti', '🍝'], ['sushi', '🍣'],
  ['croissant', '🥐'], ['pretzel', '🥨'], ['pancakes', '🥞'], ['waffle', '🧇'], ['bacon', '🥓'], ['chicken leg', '🍗'],
  ['salad', '🥗'], ['soup', '🍲'], ['rice', '🍚'], ['kiwi', '🥝'], ['blueberries', '🫐'],
  ['mango', '🥭'], ['melon', '🍈'], ['aubergine', '🍆'], ['pepper', '🫑'], ['olive', '🫒'], ['salt', '🧂'],

  // toys, sport and things they like
  ['bike', '🚲'], ['motorbike', '🏍️'], ['scooter', '🛴'], ['water pistol', '🔫'], ['skates', '🛼'], ['skateboard', '🛹'],
  ['Lego', '🧱'], ['football', '⚽'], ['basketball', '🏀'], ['tennis', '🎾'], ['baseball', '⚾'], ['rugby ball', '🏉'],
  ['volleyball', '🏐'], ['ping pong', '🏓'], ['bowling', '🎳'], ['golf', '⛳'], ['goal', '🥅'], ['medal', '🏅'],
  ['trophy', '🏆'], ['boxing glove', '🥊'], ['swimming', '🏊'], ['surfing', '🏄'], ['skiing', '⛷️'], ['fishing', '🎣'],
  ['kite', '🪁'], ['yo-yo', '🪀'], ['teddy bear', '🧸'], ['puzzle', '🧩'], ['dice', '🎲'], ['video game', '🎮'],
  ['robot', '🤖'], ['rocket', '🚀'], ['UFO', '🛸'], ['alien', '👽'], ['magic wand', '🪄'], ['crystal ball', '🔮'],
  ['balloon', '🎈'], ['party popper', '🎉'], ['guitar', '🎸'], ['drum', '🥁'], ['piano', '🎹'], ['trumpet', '🎺'],
  ['violin', '🎻'], ['saxophone', '🎷'], ['crown', '👑'], ['ghost', '👻'], ['skull', '💀'], ['clown', '🤡'],
  ['pirate flag', '🏴‍☠️'], ['ninja', '🥷'], ['superhero', '🦸'], ['vampire', '🧛'], ['mermaid', '🧜'], ['fairy', '🧚'],
  ['wizard', '🧙'], ['zombie', '🧟'], ['genie', '🧞'], ['princess', '👸'], ['prince', '🤴'],
  ['sword', '🗡️'], ['bow and arrow', '🏹'], ['shield', '🛡️'], ['crane', '🏗️'], ['treasure', '💰'], ['diamond', '💎'],
  ['carousel', '🎠'], ['roller coaster', '🎢'], ['big wheel', '🎡'], ['circus', '🎪'], ['tent', '⛺'],
  ['painting', '🎨'], ['ticket', '🎟️'], ['mask', '🎭'], ['bubbles', '🫧'], ['sled', '🛷'],

  // vehicles and places
  ['car', '🚗'], ['racing car', '🏎️'], ['police car', '🚓'], ['fire engine', '🚒'], ['ambulance', '🚑'], ['taxi', '🚕'],
  ['bus', '🚌'], ['lorry', '🚚'], ['tractor', '🚜'], ['train', '🚂'], ['tram', '🚋'],
  ['plane', '✈️'], ['helicopter', '🚁'], ['parachute', '🪂'], ['boat', '⛵'], ['ship', '🚢'],
  ['canoe', '🛶'], ['speedboat', '🛥️'], ['anchor', '⚓'], ['traffic light', '🚦'], ['petrol pump', '⛽'], ['wheel', '🛞'],
  ['castle', '🏰'], ['church', '⛪'], ['school', '🏫'], ['hospital', '🏥'], ['factory', '🏭'],
  ['bridge', '🌉'], ['fountain', '⛲'], ['island', '🏝️'], ['desert', '🏜️'], ['camping', '🏕️'], ['stadium', '🏟️'],

  // nature and weather
  ['sun', '☀️'], ['moon', '🌙'], ['star', '⭐'], ['shooting star', '🌠'], ['rainbow', '🌈'], ['tree', '🌳'],
  ['palm tree', '🌴'], ['cactus', '🌵'], ['flower', '🌸'], ['sunflower', '🌻'], ['rose', '🌹'], ['tulip', '🌷'],
  ['leaf', '🍃'], ['four-leaf clover', '🍀'], ['cloud', '☁️'], ['rain', '🌧️'], ['lightning', '⚡'], ['snowflake', '❄️'],
  ['tornado', '🌪️'], ['wave', '🌊'], ['mountain', '⛰️'], ['volcano', '🌋'], ['planet', '🪐'], ['Earth', '🌍'],
  ['fire', '🔥'], ['drop of water', '💧'], ['rock', '🪨'], ['wood', '🪵'], ['nest', '🪺'], ['feather', '🪶'],
  ['beach', '🏖️'], ['comet', '☄️'], ['sunrise', '🌅'], ['night sky', '🌌'], ['seedling', '🌱'],

  // shapes, faces and feelings
  ['heart', '❤️'], ['broken heart', '💔'], ['smile', '😀'], ['crying', '😢'], ['angry', '😠'], ['sleeping', '😴'],
  ['laughing', '😂'], ['in love', '😍'], ['sick', '🤢'], ['cold', '🥶'], ['hot', '🥵'], ['surprised', '😮'],
  ['sneeze', '🤧'], ['wink', '😉'], ['poo', '💩'], ['thumbs up', '👍'], ['clap', '👏'], ['wave hello', '👋'],
  ['kiss', '💋'], ['muscles', '💪'], ['footprints', '👣'], ['speech bubble', '💬'], ['music', '🎵'], ['question mark', '❓'],
  ['exclamation mark', '❗'], ['arrow', '➡️'], ['target', '🎯'], ['zzz', '💤'],

  // people and jobs
  ['baby', '👶'], ['grandad', '👴'], ['grandma', '👵'], ['doctor', '🧑‍⚕️'], ['firefighter', '🧑‍🚒'], ['police officer', '👮'],
  ['astronaut', '🧑‍🚀'], ['chef', '🧑‍🍳'], ['farmer', '🧑‍🌾'], ['teacher', '🧑‍🏫'], ['builder', '👷'], ['dancer', '💃'],
  ['singer', '🧑‍🎤'], ['painter', '🧑‍🎨'], ['scientist', '🧑‍🔬'], ['detective', '🕵️'], ['juggler', '🤹'], ['runner', '🏃']
];
