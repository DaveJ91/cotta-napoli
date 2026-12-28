export type MargheritaStyle = "Classic" | "Ruota di Carro" | "Canotto" | "Contemporary";

export interface Pizza {
  id: string;
  photo: string;
  pizzeria: string;
  neighbourhood: string;
  address: string;
  style: MargheritaStyle;
  /** Fermentation hours, shown Tinder-style as the card's "age". */
  age: 24 | 36 | 48 | 72;
  bio: string;
  /** Dating-app intent metadata. */
  intent: string;
  /** Classic Hinge/Tinder prompt question and deadpan answer. */
  promptLabel: string;
  prompt: string;
  credit: string;
  /** Compact spec & vibe chips. */
  essentials: string[];
  /** Ambient sound metadata. */
  anthem: string;
}

export const STYLE_LABEL: Record<MargheritaStyle, string> = {
  Classic: "Classic Margherita",
  "Ruota di Carro": "Ruota di Carro",
  Canotto: "Canotto Margherita",
  Contemporary: "Contemporary Margherita",
};

export const PIZZAS: Pizza[] = [
  {
    "id": "michele-margherita",
    "photo": "./photos/michele-margherita.jpg",
    "pizzeria": "L'Antica Pizzeria da Michele",
    "neighbourhood": "Forcella",
    "address": "Via Cesare Sersale 1, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Short king (1.5cm crust), still has a 45-minute queue",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "Looking for",
    "prompt": "Someone willing to lie and say we met while hiking.",
    "credit": "Napoli map gallery",
    "essentials": [
      "28cm",
      "460°C",
      "62% hydration",
      "Finished in 60s"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "sorbillo-margherita",
    "photo": "./photos/sorbillo-margherita.jpg",
    "pizzeria": "Gino Sorbillo",
    "neighbourhood": "Via dei Tribunali",
    "address": "Via dei Tribunali 32, Napoli",
    "style": "Ruota di Carro",
    "age": 36,
    "bio": "6'2\" in pizza years (spills off the plate)",
    "intent": "Someone who eats by hand",
    "promptLabel": "Two truths and a lie",
    "prompt": "I'm 35cm wide, I'm wood-fired, and I love being eaten with a fork.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "35cm",
      "475°C",
      "75% hydration",
      "Oak-fired"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "kalo-margherita",
    "photo": "./photos/kalo-margherita.jpg",
    "pizzeria": "50 Kalò",
    "neighbourhood": "Mergellina",
    "address": "Piazza Sannazaro 201, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "4cm cornicione in heels",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "My simple pleasures",
    "prompt": "78% hydration, San Marzano tomatoes, and a mild 485°C indoor breeze.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "36cm",
      "490°C",
      "78% hydration",
      "High moisture"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "concettina-margherita",
    "photo": "./photos/concettina-margherita.jpg",
    "pizzeria": "Concettina ai Tre Santi",
    "neighbourhood": "Sanità",
    "address": "Via Arena della Sanità 7 bis, Napoli",
    "style": "Contemporary",
    "age": 72,
    "bio": "My starter is older than you",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "Together, we could",
    "prompt": "Smuggle a cold beer into the queue and pretend we're locals.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "31cm",
      "485°C & blushing",
      "77% hydration",
      "Bring napkins"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "salvo-margherita",
    "photo": "./photos/salvo-margherita.jpg",
    "pizzeria": "Pizzeria Salvo",
    "neighbourhood": "Chiaia",
    "address": "Via Riviera di Chiaia 271, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Flat where it counts, tall at the edges",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "Unusual skills",
    "prompt": "Staying completely flat in the middle while keeping dramatic edges.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "35cm",
      "470°C",
      "68% hydration",
      "Cash only"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "capuano-canotto-margherita",
    "photo": "./photos/capuano-canotto-margherita.jpg",
    "pizzeria": "Vincenzo Capuano",
    "neighbourhood": "Chiaia",
    "address": "Via Riviera di Chiaia 38, Napoli",
    "style": "Canotto",
    "age": 72,
    "bio": "Don't swipe right if you're under 32cm",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "Don't swipe right if",
    "prompt": "You're intimidated by a 4cm crust that takes up half the table.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "34cm",
      "485°C",
      "76% hydration",
      "Fold only"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "attilio-margherita",
    "photo": "./photos/attilio-margherita.jpg",
    "pizzeria": "Da Attilio",
    "neighbourhood": "Pignasecca",
    "address": "Via Pignasecca 17, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Red flag: knife and fork",
    "intent": "No forks, no time wasters",
    "promptLabel": "Biggest red flag",
    "prompt": "Asking for 'just a tiny bite' and taking the only basil leaf.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "34cm",
      "450°C",
      "73% hydration",
      "No forks"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "petrucci-margherita",
    "photo": "./photos/petrucci-margherita.jpg",
    "pizzeria": "Palazzo Petrucci",
    "neighbourhood": "Centro Storico",
    "address": "Piazza San Domenico Maggiore 4, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Uncensored 485°C forno porno",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "My ideal first date",
    "prompt": "Ninety seconds of intense eye contact at 485°C, then silence.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "29cm",
      "465°C",
      "66% hydration",
      "Blistered rim"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "starita-margherita",
    "photo": "./photos/starita-margherita.jpg",
    "pizzeria": "Starita a Materdei",
    "neighbourhood": "Materdei",
    "address": "Via Materdei 27, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "90 seconds old, looking for something serious",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "Typical Sunday",
    "prompt": "Out of the oven by noon, folded in four, gone before 12:04 PM.",
    "credit": "Napolike",
    "essentials": [
      "33cm",
      "480°C",
      "75% hydration",
      "485°C crush"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "bro-margherita",
    "photo": "./photos/bro-margherita.jpg",
    "pizzeria": "Bro Pizzeria",
    "neighbourhood": "Piazza Mercato",
    "address": "Piazza Mercato, Napoli",
    "style": "Contemporary",
    "age": 36,
    "bio": "35cm, because apparently that matters",
    "intent": "Someone who eats by hand",
    "promptLabel": "Don't hate me if",
    "prompt": "I'm completely fine with you seeing a pizza fritta on the side.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "28cm",
      "495°C",
      "71% hydration",
      "Zero chill"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "lombardi-margherita",
    "photo": "./photos/lombardi-margherita.jpg",
    "pizzeria": "Lombardi 1892",
    "neighbourhood": "Santa Chiara",
    "address": "Via Benedetto Croce 59, Napoli",
    "style": "Classic",
    "age": 48,
    "bio": "Short king energy, long memory for anyone who folds the slice wrong",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "Dating me is like",
    "prompt": "Wearing a white linen shirt to a first date and learning a lesson.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "32cm",
      "460°C",
      "65% hydration",
      "72h patience"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "dimatteo-margherita",
    "photo": "./photos/dimatteo-margherita.jpg",
    "pizzeria": "Pizzeria Di Matteo",
    "neighbourhood": "Via dei Tribunali",
    "address": "Via dei Tribunali 94, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "No time wasters, and no cutlery either",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "My non-negotiable",
    "prompt": "Order your own. Reach across the table and we are done.",
    "credit": "Flickr",
    "essentials": [
      "36cm",
      "475°C",
      "74% hydration",
      "Extra basil"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "vitagliano-margherita",
    "photo": "./photos/vitagliano-margherita.jpg",
    "pizzeria": "Diego Vitagliano",
    "neighbourhood": "Bagnoli",
    "address": "Via Nuova Bagnoli 684, Napoli",
    "style": "Canotto",
    "age": 72,
    "bio": "Cornicione in heels, emotionally available after the first bite",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "My toxic trait",
    "prompt": "Blazing hot for 90 seconds, then emotionally distant ten minutes later.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "32cm",
      "490°C",
      "67% hydration",
      "Paper plate"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "brandi-margherita",
    "photo": "./photos/brandi-margherita.jpg",
    "pizzeria": "Pizzeria Brandi",
    "neighbourhood": "Chiaia",
    "address": "Salita Sant'Anna di Palazzo 1, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Born where Margherita started, still unimpressed by your playlist",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "Fact about me that surprises people",
    "prompt": "All my photos are from this year. Yes, I really look this blistered.",
    "credit": "Flickr",
    "essentials": [
      "35cm",
      "455°C",
      "64% hydration",
      "Queue magnet"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "sorbillo-ruota-di-carro",
    "photo": "./photos/sorbillo-ruota-di-carro.jpg",
    "pizzeria": "Gino Sorbillo",
    "neighbourhood": "Via dei Tribunali",
    "address": "Via dei Tribunali 32, Napoli",
    "style": "Ruota di Carro",
    "age": 48,
    "bio": "Ruota di carro, so the plate is more of a suggestion",
    "intent": "No forks, no time wasters",
    "promptLabel": "Change my mind",
    "prompt": "If it fits comfortably inside the plate, they were being stingy.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "36cm",
      "470°C",
      "72% hydration",
      "Wood-fired"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "porzio-margherita",
    "photo": "./photos/porzio-margherita.jpg",
    "pizzeria": "Errico Porzio",
    "neighbourhood": "Soccavo",
    "address": "Via Cornelia dei Gracchi 41, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Canotto standards. If your crust is shy, keep scrolling",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "Hot take",
    "prompt": "Nobody here actually cares about pineapple anymore. We're just bored.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "34cm",
      "485°C",
      "63% hydration",
      "Hot & fast"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "salvo-margherita-basilico",
    "photo": "./photos/salvo-margherita-basilico.jpg",
    "pizzeria": "Pizzeria Salvo",
    "neighbourhood": "Chiaia",
    "address": "Via Riviera di Chiaia 271, Napoli",
    "style": "Contemporary",
    "age": 36,
    "bio": "Extra basil, same flat centre, taller opinions",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "The key to my heart is",
    "prompt": "Folding me a portafoglio with zero cutlery and mild wrist confidence.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "29cm",
      "450°C",
      "62% hydration",
      "Soft centre"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "vigliena-margherita",
    "photo": "./photos/vigliena-margherita.jpg",
    "pizzeria": "Vigliena",
    "neighbourhood": "San Giovanni a Teduccio",
    "address": "Via Ponte dei Granili 25, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Ninety seconds old and already tired of small talk",
    "intent": "Someone who eats by hand",
    "promptLabel": "Green flags I look for",
    "prompt": "Carries exact coins, eats standing up, never asks for ranch.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "33cm",
      "465°C",
      "70% hydration",
      "Leopard spots"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "concettina-oliva-margherita",
    "photo": "./photos/concettina-oliva-margherita.jpg",
    "pizzeria": "Concettina ai Tre Santi",
    "neighbourhood": "Sanità",
    "address": "Via Arena della Sanità 7 bis, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Olive oil gloss, uncensored, still a Margherita",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "We'll get along if",
    "prompt": "You text back fast and forgive me for ghosting you every Monday.",
    "credit": "TasteAtlas",
    "essentials": [
      "28cm",
      "480°C",
      "78% hydration",
      "Closed Monday"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "attilio-margherita-classica",
    "photo": "./photos/attilio-margherita-classica.jpg",
    "pizzeria": "Da Attilio",
    "neighbourhood": "Pignasecca",
    "address": "Via Pignasecca 17, Napoli",
    "style": "Classic",
    "age": 72,
    "bio": "Classica, cash only, and I will know if you used a knife",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "My love language is",
    "prompt": "Sitting quietly in a cold room for 72 hours just to look good for you.",
    "credit": "Scatti di Gusto",
    "essentials": [
      "32cm",
      "495°C",
      "77% hydration",
      "No pineapple"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "acqua-di-mare-margherita",
    "photo": "./photos/acqua-di-mare.jpg",
    "pizzeria": "Pizza Acqua di Mare",
    "neighbourhood": "Centro Storico",
    "address": "Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Dough mixed with seawater, emotionally mixed with commitment issues",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "My most irrational fear",
    "prompt": "Being put in a cardboard box and arriving home steamed like a dumpling.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "460°C",
      "68% hydration",
      "No ranch"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "acunzo-margherita",
    "photo": "./photos/acunzo.jpg",
    "pizzeria": "Pizzeria Acunzo",
    "neighbourhood": "Vomero",
    "address": "Via Domenico Cimarosa 60, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Vomero local, 1964, still waiting for you to take the funicular",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "Never have I ever",
    "prompt": "Entered a microwave and come out with my dignity intact.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "31cm",
      "475°C",
      "76% hydration",
      "Fresh bufala"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "addo-guaglione-margherita",
    "photo": "./photos/addo-guaglione.jpg",
    "pizzeria": "Addò Guaglione",
    "neighbourhood": "Fuorigrotta",
    "address": "Via Consalvo 101, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Fuorigrotta after the match, louder than your last situationship",
    "intent": "No forks, no time wasters",
    "promptLabel": "What I order for the table",
    "prompt": "Nothing. Everyone gets their own Margherita like functioning adults.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "35cm",
      "490°C",
      "73% hydration",
      "Marble counter"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "aiello-margherita",
    "photo": "./photos/aiello.jpg",
    "pizzeria": "Antica Pizzeria Aiello",
    "neighbourhood": "Centro Storico",
    "address": "Via Santa Maria di Costantinopoli, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Ninety years on Via Costantinopoli and still not replying to hey",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "First round is on me if",
    "prompt": "You know you want me before the waiter even reaches the table.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "30cm",
      "455°C",
      "66% hydration",
      "Alley classic"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "al-22-margherita",
    "photo": "./photos/al-22.jpg",
    "pizzeria": "Pizzeria Al 22",
    "neighbourhood": "Pignasecca",
    "address": "Via Pignasecca 22, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Pignasecca market energy: loud, cheap, and somehow your type",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "I'm overly competitive about",
    "prompt": "Leopard spotting. Those aren't burn marks, that's character.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "34cm",
      "470°C",
      "75% hydration",
      "Crust first"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "alba-margherita",
    "photo": "./photos/alba.jpg",
    "pizzeria": "Pizzeria Alba",
    "neighbourhood": "Vomero",
    "address": "Piazza dell'Immacolata 14, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Arenella simplicity, zero filters, one basil leaf doing all the work",
    "intent": "Someone who eats by hand",
    "promptLabel": "Believe it or not, I",
    "prompt": "Am strictly friends with the Marinara in my second photo. Relax.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "29cm",
      "485°C",
      "71% hydration",
      "Late night"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "antica-pizzeria-chiaja-margherita",
    "photo": "./photos/antica-pizzeria-chiaja.jpg",
    "pizzeria": "Antica Pizzeria Chiaja",
    "neighbourhood": "Chiaia",
    "address": "Piazza Amedeo 16/A, Napoli",
    "style": "Classic",
    "age": 48,
    "bio": "Chiaja, old furniture, older opinions about pineapple",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "Worst idea I've ever had",
    "prompt": "Letting a tourist take 14 photos while my fior di latte went cold.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "33cm",
      "450°C",
      "65% hydration",
      "No leftovers"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "basta-margherita",
    "photo": "./photos/basta.jpg",
    "pizzeria": "Basta",
    "neighbourhood": "Centro Storico",
    "address": "Napoli",
    "style": "Contemporary",
    "age": 36,
    "bio": "Cut into slices already, because I refuse to be a group project",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "I won't shut up about",
    "prompt": "How 485°C oak heat fixes almost every personality flaw in 60 seconds.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "28cm",
      "465°C",
      "74% hydration",
      "Oven warm"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "bellini-margherita",
    "photo": "./photos/bellini.jpg",
    "pizzeria": "Pizzeria Bellini",
    "neighbourhood": "Centro Storico",
    "address": "Via Santa Maria di Costantinopoli 80, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Since 1946, and yes, I noticed you liked my photo from 2019",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "My greatest strength",
    "prompt": "Finishing in 60 seconds and still leaving you speechless.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "32cm",
      "480°C",
      "67% hydration",
      "Olive oil glow"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "benvenuti-al-sud-margherita",
    "photo": "./photos/benvenuti-al-sud.jpg",
    "pizzeria": "Benvenuti al Sud",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Welcome south. Please remove your shoes and your knife and fork",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "This year, I really want to",
    "prompt": "Meet someone who doesn't leave the cornicione behind like a crime scene.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "495°C",
      "64% hydration",
      "San Marzano"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "boutique-pizza-margherita",
    "photo": "./photos/boutique-pizza.jpg",
    "pizzeria": "La Boutique della Pizza",
    "neighbourhood": "San Giovanni a Teduccio",
    "address": "Corso San Giovanni a Teduccio 461, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Dressed like a boutique, priced like an old friend",
    "intent": "No forks, no time wasters",
    "promptLabel": "Looking for",
    "prompt": "Someone who respects a 48-hour cold ferment and a soft middle.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "31cm",
      "460°C",
      "72% hydration",
      "Big rim energy"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "cafasso-margherita",
    "photo": "./photos/cafasso.jpg",
    "pizzeria": "Pizzeria Cafasso",
    "neighbourhood": "Fuorigrotta",
    "address": "Via Giulio Cesare 156, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Fuorigrotta since 1953, emotionally available on weekends only",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "Two truths and a lie",
    "prompt": "I cost six euros, I'm blistered to perfection, and I enjoy garlic dip.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "35cm",
      "475°C",
      "63% hydration",
      "Quick finish"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "campagnola-margherita",
    "photo": "./photos/campagnola.jpg",
    "pizzeria": "Pizzeria La Campagnola",
    "neighbourhood": "Borgo dei Vergini",
    "address": "Via Fuori Porta San Gennaro 13, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Borgo dei Vergini neighbourhood pizza, not a tourist scavenger hunt",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "My simple pleasures",
    "prompt": "Watching olive oil drip onto someone's brand-new white trainers.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "30cm",
      "490°C",
      "62% hydration",
      "Napkin needed"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "campanella-margherita",
    "photo": "./photos/campanella.jpg",
    "pizzeria": "Bar Napoli Salotto Campanella",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Contemporary",
    "age": 36,
    "bio": "Gluten-free magician. Tell me now, not after the first bite",
    "intent": "Someone who eats by hand",
    "promptLabel": "Together, we could",
    "prompt": "Ignore the queue length, stand in the rain, and complain proudly.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "34cm",
      "455°C",
      "70% hydration",
      "Hand-stretched"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "cantina-del-gallo-margherita",
    "photo": "./photos/cantina-del-gallo.jpg",
    "pizzeria": "Antica Cantina del Gallo",
    "neighbourhood": "Rione Sanità",
    "address": "Via Telesino 21, Napoli",
    "style": "Classic",
    "age": 48,
    "bio": "Sanità cantina, low lighting, high standards, one rooster in the name",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "Unusual skills",
    "prompt": "Holding 78% hydration without ever losing my structural dignity.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "29cm",
      "470°C",
      "78% hydration",
      "Brick oven"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "cantina-mille-margherita",
    "photo": "./photos/cantina-mille.jpg",
    "pizzeria": "La Cantina dei Mille",
    "neighbourhood": "Piazza Garibaldi",
    "address": "Piazza Garibaldi 22, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Piazza Garibaldi arrival pizza, still warmer than the station coffee",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "Don't swipe right if",
    "prompt": "You call me 'just a plain cheese' to my face.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "33cm",
      "485°C",
      "77% hydration",
      "Zero coperto"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "capasso-margherita",
    "photo": "./photos/capasso.jpg",
    "pizzeria": "Antica Pizzeria Capasso",
    "neighbourhood": "Sanità",
    "address": "Via Porta San Gennaro 2, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Porta San Gennaro since 1847. I am not old, I am vintage inventory",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "Biggest red flag",
    "prompt": "Asking the waiter for a knife, a fork, and 'maybe some ketchup'.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "28cm",
      "450°C",
      "68% hydration",
      "No reheating"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "caprese-margherita",
    "photo": "./photos/caprese.jpg",
    "pizzeria": "Trattoria Caprese",
    "neighbourhood": "Vomero",
    "address": "Vomero, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Trattoria energy: come for dinner, stay for the second pizza",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "My ideal first date",
    "prompt": "A wobbly plastic table, one cold beer, and zero menu negotiations.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "32cm",
      "465°C",
      "76% hydration",
      "Thin & proud"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "carminiello-margherita",
    "photo": "./photos/carminiello.jpg",
    "pizzeria": "Pizzeria Da Carminiello",
    "neighbourhood": "Secondigliano",
    "address": "Corso Secondigliano 350, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Secondigliano classic, no influencer lighting, all leopard spots",
    "intent": "No forks, no time wasters",
    "promptLabel": "Typical Sunday",
    "prompt": "Making a grown adult queue 40 minutes while pretending not to care.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "480°C",
      "73% hydration",
      "Tall crust"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "carmnella-margherita",
    "photo": "./photos/carmnella.jpg",
    "pizzeria": "Pizzeria Carmnella",
    "neighbourhood": "Piazza Garibaldi",
    "address": "Via Cristoforo Marino 22, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Corso Garibaldi favourite, quietly famous, loudly delicious",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "Don't hate me if",
    "prompt": "My centre is soupy and you need two napkins before bite three.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "31cm",
      "495°C",
      "66% hydration",
      "No drama"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "cartolina-margherita",
    "photo": "./photos/cartolina.jpg",
    "pizzeria": "La Cartolina di Napoli",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Postcard pizza. I promise this photo is from this year. Mostly.",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "Dating me is like",
    "prompt": "A summer fling: 60 seconds of heat, zero leftovers, lifelong regret.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "35cm",
      "460°C",
      "75% hydration",
      "Finished in 60s"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "castellano-margherita",
    "photo": "./photos/castellano.jpg",
    "pizzeria": "Castellano Le Pizze di Luca",
    "neighbourhood": "Colli Aminei",
    "address": "Viale dei Pini 25, Napoli",
    "style": "Ruota di Carro",
    "age": 48,
    "bio": "Ruota di carro that spills off the plate and out of your league",
    "intent": "Someone who eats by hand",
    "promptLabel": "My non-negotiable",
    "prompt": "No rolling pins. Hands only, or I'm calling my grandmother.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "475°C",
      "71% hydration",
      "Oak-fired"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "ciarly-margherita",
    "photo": "./photos/ciarly.jpg",
    "pizzeria": "Pizzeria Ciarly",
    "neighbourhood": "Fuorigrotta",
    "address": "Fuorigrotta, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Near the stadium, priced for students, judged by everyone",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "My toxic trait",
    "prompt": "Burning the roof of your mouth and refusing to apologise.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "34cm",
      "490°C",
      "65% hydration",
      "High moisture"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "cilea-margherita",
    "photo": "./photos/cilea.jpg",
    "pizzeria": "Pizzeria Cilea",
    "neighbourhood": "Vomero",
    "address": "Via Francesco Cilea 43, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Vomero trattoria, small room, big opinions about crust height",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "Fact about me that surprises people",
    "prompt": "I have three ingredients and still outlast every situationship.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "29cm",
      "455°C",
      "74% hydration",
      "Bring napkins"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "ciro-cascella-30-margherita",
    "photo": "./photos/ciro-cascella-30.jpg",
    "pizzeria": "3.0 Ciro Cascella",
    "neighbourhood": "Chiaia",
    "address": "Via San Pasquale 68, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Chiaia 3.0, software update pending, feelings still on version 1",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "Change my mind",
    "prompt": "Eating me with scissors is fine. Eating me with a fork is a felony.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "33cm",
      "470°C",
      "67% hydration",
      "Cash only"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "ciro-pellone-margherita",
    "photo": "./photos/ciro-pellone.jpg",
    "pizzeria": "Ciro Pellone",
    "neighbourhood": "Fuorigrotta",
    "address": "Via Mario Gigante 94, Napoli",
    "style": "Ruota di Carro",
    "age": 24,
    "bio": "Fuorigrotta Pellone branch, ruota di carro, zero interest in sharing",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "Hot take",
    "prompt": "If you can hold a slice straight out without it drooping, it's a cracker.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "34cm",
      "485°C",
      "64% hydration",
      "Fold only"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "condurro-margherita",
    "photo": "./photos/condurro.jpg",
    "pizzeria": "Da Michele I Condurrò",
    "neighbourhood": "Fuorigrotta",
    "address": "Fuorigrotta, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Old-school family classic, still folding like it's 1970",
    "intent": "No forks, no time wasters",
    "promptLabel": "The key to my heart is",
    "prompt": "Starting from the pointy end, folding gently, and never hesitating.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "32cm",
      "450°C",
      "72% hydration",
      "No forks"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "crazy-pizza-margherita",
    "photo": "./photos/crazy-pizza.jpg",
    "pizzeria": "Crazy Pizza",
    "neighbourhood": "Chiaia",
    "address": "Via Nazario Sauro 1, Napoli",
    "style": "Ruota di Carro",
    "age": 24,
    "bio": "Flashy seafront ruota di carro. Yes, that one. No, I won't explain",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "Green flags I look for",
    "prompt": "Hears a scooter pass two inches from their chair and keeps chewing.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "465°C",
      "63% hydration",
      "Blistered rim"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "curniciello-margherita",
    "photo": "./photos/curniciello.jpg",
    "pizzeria": "Trattoria Pizzeria 'O Curniciello",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Named after the cornicione, which is also my personality",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "We'll get along if",
    "prompt": "You judge people quietly for asking for grated parmesan on top.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "31cm",
      "480°C",
      "62% hydration",
      "485°C crush"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "da-alfredo-margherita",
    "photo": "./photos/da-alfredo.jpg",
    "pizzeria": "Pizzeria Da Alfredo",
    "neighbourhood": "Poggioreale",
    "address": "Via Traccia 608, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Poggioreale, seventy years of tradition, still cash and a paper napkin",
    "intent": "Someone who eats by hand",
    "promptLabel": "My love language is",
    "prompt": "Arriving at your table 90 seconds after you finally stop complaining.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "35cm",
      "495°C",
      "70% hydration",
      "Zero chill"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "da-donato-margherita",
    "photo": "./photos/da-donato.jpg",
    "pizzeria": "Antica Trattoria Pizzeria Da Donato",
    "neighbourhood": "Porta Nolana",
    "address": "Via Silvio Spaventa 41, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Porta Nolana since 1956, trattoria first, heartbreak second",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "My most irrational fear",
    "prompt": "Being cut into eight neat American triangles by a nervous tourist.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "30cm",
      "460°C",
      "78% hydration",
      "72h patience"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "da-ettore-margherita",
    "photo": "./photos/da-ettore.jpg",
    "pizzeria": "Pizzeria Da Ettore",
    "neighbourhood": "Santa Lucia",
    "address": "Via Santa Lucia 56, Napoli",
    "style": "Classic",
    "age": 48,
    "bio": "Santa Lucia, sea air, bufala curiosity, classic intentions",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "Never have I ever",
    "prompt": "Needed truffle oil to feel interesting in a room.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "34cm",
      "475°C",
      "77% hydration",
      "Extra basil"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "da-gaetano-margherita",
    "photo": "./photos/da-gaetano.jpg",
    "pizzeria": "Pizzeria Da Gaetano",
    "neighbourhood": "Porta Capuana",
    "address": "Via Casanova 109, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Porta Capuana, neighbourhood regular, not here for a photoshoot",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "What I order for the table",
    "prompt": "A stack of waxy paper napkins that absorb absolutely nothing.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "29cm",
      "490°C",
      "68% hydration",
      "Paper plate"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "da-gennaro-bagnoli-margherita",
    "photo": "./photos/da-gennaro-bagnoli.jpg",
    "pizzeria": "Antica Pizzeria Da Gennaro 1956",
    "neighbourhood": "Bagnoli",
    "address": "Via Ascanio 25, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Bagnoli since 1956, sea breeze, stubborn dough, loyal regulars",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "First round is on me if",
    "prompt": "You pronounce 'fior di latte' without sounding like a hostage.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "33cm",
      "455°C",
      "76% hydration",
      "Queue magnet"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "da-gennaro-centenaria-margherita",
    "photo": "./photos/da-gennaro-centenaria.jpg",
    "pizzeria": "Pizzeria Da Gennaro",
    "neighbourhood": "Secondigliano",
    "address": "Corso Secondigliano, Napoli",
    "style": "Classic",
    "age": 48,
    "bio": "Centenarian energy. I'm 152, the app won't let me change it",
    "intent": "No forks, no time wasters",
    "promptLabel": "I'm overly competitive about",
    "prompt": "How fast I ruin a diet you started on Monday morning.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "28cm",
      "470°C",
      "73% hydration",
      "Wood-fired"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "del-popolo-margherita",
    "photo": "./photos/del-popolo.jpg",
    "pizzeria": "Pizzeria del Popolo",
    "neighbourhood": "Piazza Mercato",
    "address": "Piazza Mercato 44, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Piazza Mercato, pizza for the people, drama for nobody. Allegedly",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "Believe it or not, I",
    "prompt": "Only really open up at 485°C. Everything below that is small talk.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "32cm",
      "485°C",
      "66% hydration",
      "Hot & fast"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "di-napoli-margherita",
    "photo": "./photos/di-napoli.jpg",
    "pizzeria": "Pizzeria Di Napoli",
    "neighbourhood": "Fuorigrotta",
    "address": "Via Marc'Antonio 31, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Fuorigrotta Di Napoli, straightforward name, complicated feelings",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "Worst idea I've ever had",
    "prompt": "Agreeing to 'just split one' with someone who eats twice my speed.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "450°C",
      "75% hydration",
      "Soft centre"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "diametro-33-margherita",
    "photo": "./photos/diametro-33.jpg",
    "pizzeria": "Diametro 33",
    "neighbourhood": "Centro Storico",
    "address": "Piazza Sant'Eframo 6, Napoli",
    "style": "Canotto",
    "age": 72,
    "bio": "The cornicione is pronounced. So is my opinion about ranch",
    "intent": "Someone who eats by hand",
    "promptLabel": "I won't shut up about",
    "prompt": "My 72-hour cold ferment. Yes, I am basically a sourdough guy now.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "32cm",
      "465°C",
      "71% hydration",
      "Leopard spots"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "don-vince-margherita",
    "photo": "./photos/don-vince.jpg",
    "pizzeria": "Don Vince",
    "neighbourhood": "Chiaia",
    "address": "Riviera di Chiaia, Napoli",
    "style": "Canotto",
    "age": 48,
    "bio": "Capuano family seaside canotto, tall rim, taller standards",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "My greatest strength",
    "prompt": "Puffy, airy crust with zero emotional baggage inside.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "33cm",
      "480°C",
      "65% hydration",
      "Closed Monday"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "evo-50-margherita",
    "photo": "./photos/evo-50.jpg",
    "pizzeria": "EVO 50",
    "neighbourhood": "Centro Storico",
    "address": "Calata Santi Cosma e Damiano 22, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Vicolo hideout, quiet room, loud leopard spots",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "This year, I really want to",
    "prompt": "Watch someone eat me without saying 'honestly, I'm so full' halfway.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "30cm",
      "495°C",
      "74% hydration",
      "No pineapple"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "fabio-errico-margherita",
    "photo": "./photos/fabio-errico.jpg",
    "pizzeria": "Pizzeria Errico di Fabio Errico",
    "neighbourhood": "Vomero",
    "address": "Via Luigia Sanfelice 8, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Vomero, two tomatoes, one Fabio, zero interest in small talk",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "Looking for",
    "prompt": "High moisture, firm boundaries, and zero ranch dressing on the table.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "34cm",
      "460°C",
      "67% hydration",
      "No ranch"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "figlia-del-presidente-margherita",
    "photo": "./photos/figlia-del-presidente.jpg",
    "pizzeria": "La Figlia del Presidente",
    "neighbourhood": "Centro Storico",
    "address": "Via del Grande Archivio 23, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Cacialli daughter, Grande Archivio, family history with extra basil",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "Two truths and a lie",
    "prompt": "I'm hand-stretched, I wear fresh bufala, and I enjoy being frozen.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "29cm",
      "475°C",
      "64% hydration",
      "Fresh bufala"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "figlie-di-iorio-margherita",
    "photo": "./photos/figlie-di-iorio.jpg",
    "pizzeria": "Dalle Figlie di Iorio",
    "neighbourhood": "Centro Storico",
    "address": "Via Conte Olivares 73, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "World champion lineage, still expects you to text first",
    "intent": "No forks, no time wasters",
    "promptLabel": "My simple pleasures",
    "prompt": "Cold marble, warm wood smoke, and a basil leaf placed with intention.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "33cm",
      "490°C",
      "72% hydration",
      "Marble counter"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "figlio-del-presidente-margherita",
    "photo": "./photos/figlio-del-presidente.jpg",
    "pizzeria": "Il Figlio del Presidente",
    "neighbourhood": "Centro Storico",
    "address": "Via Duomo 181, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Cacialli son, Via Duomo, sibling rivalry served at 485°C",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "Together, we could",
    "prompt": "Walk past four tourist traps and still argue over which alley is best.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "28cm",
      "455°C",
      "63% hydration",
      "Alley classic"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "figlio-e-michele-margherita",
    "photo": "./photos/figlio-e-michele.jpg",
    "pizzeria": "Addò Figlio 'e Michele",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Old family recipe, camera-shy, still not ready for labels",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "Unusual skills",
    "prompt": "Making you forget the name of every pizza you ate before today.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "32cm",
      "470°C",
      "62% hydration",
      "Crust first"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "fiorenzano-margherita",
    "photo": "./photos/fiorenzano.jpg",
    "pizzeria": "Pizzeria Fiorenzano dal 1897",
    "neighbourhood": "Montesanto",
    "address": "Via Montesanto 6, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Montesanto since 1897, funicular nearby, patience not included",
    "intent": "Someone who eats by hand",
    "promptLabel": "Don't swipe right if",
    "prompt": "You're going to dab my olive oil off with a napkin like a coward.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "485°C",
      "70% hydration",
      "Late night"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "fortuna-margherita",
    "photo": "./photos/fortuna.jpg",
    "pizzeria": "Pizzeria Fortuna",
    "neighbourhood": "Duchesca",
    "address": "Via Pasquale Stanislao Mancini 8, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Duchesca, Coccia family, fortune in the name, queue in the street",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "Biggest red flag",
    "prompt": "Asking for a doggy bag after eating three slices. Finish the job.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "31cm",
      "450°C",
      "78% hydration",
      "No leftovers"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "franco-gallifuoco-margherita",
    "photo": "./photos/franco-gallifuoco.jpg",
    "pizzeria": "Pizzeria Franco Gallifuoco",
    "neighbourhood": "Piazza Garibaldi",
    "address": "Corso Arnaldo Lucci 195, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Always open, which is more than I can say for my last match",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "My ideal first date",
    "prompt": "Cash on the counter, no reservations, standing shoulder to shoulder.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "35cm",
      "465°C",
      "77% hydration",
      "Oven warm"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "fresco-caracciolo-margherita",
    "photo": "./photos/fresco-caracciolo.jpg",
    "pizzeria": "Fresco Caracciolo",
    "neighbourhood": "Lungomare",
    "address": "Via Caracciolo 14, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Lungomare Caracciolo, sea view, sunset lighting, dangerous confidence",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "Typical Sunday",
    "prompt": "A light glow of extra-virgin olive oil and mild seaside arrogance.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "30cm",
      "480°C",
      "68% hydration",
      "Olive oil glow"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "fresco-forgione-margherita",
    "photo": "./photos/fresco-forgione.jpg",
    "pizzeria": "Fresco",
    "neighbourhood": "Santa Lucia",
    "address": "Via Partenope, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Seafront mignon energy, still a full-sized personality",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "Don't hate me if",
    "prompt": "I'm 76% hydration and leave a faint red souvenir on your sleeve.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "34cm",
      "495°C",
      "76% hydration",
      "San Marzano"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "gaetano-genovesi-margherita",
    "photo": "./photos/gaetano-genovesi.jpg",
    "pizzeria": "Pizzeria Gaetano Genovesi",
    "neighbourhood": "Vomero",
    "address": "Via Manzoni 26/i, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Solo pizza, not solo emotionally. Okay, maybe solo emotionally",
    "intent": "No forks, no time wasters",
    "promptLabel": "Dating me is like",
    "prompt": "Meeting someone who peaked in 1889 and still gets a 45-minute queue.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "29cm",
      "460°C",
      "73% hydration",
      "Big rim energy"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "gennaro-rallo-margherita",
    "photo": "./photos/gennaro-rallo.jpg",
    "pizzeria": "Pizzeria Gennaro Rallo",
    "neighbourhood": "Portanova",
    "address": "Piazza Sedile di Portanova, Napoli",
    "style": "Ruota di Carro",
    "age": 48,
    "bio": "Portanova, ruota di carro, electric oven, traditional attitude",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "My non-negotiable",
    "prompt": "If I overhang the plate by 3cm, you pretend that's normal.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "475°C",
      "66% hydration",
      "Quick finish"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "giu-giu-margherita",
    "photo": "./photos/giu-giu.jpg",
    "pizzeria": "Pizzeria Giù Giù",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Giù Giù, short name, long stare if you ask for ketchup",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "My toxic trait",
    "prompt": "Drooping right when you try to look cool on a first date.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "28cm",
      "490°C",
      "75% hydration",
      "Napkin needed"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "gorizia-1916-margherita",
    "photo": "./photos/gorizia-1916.jpg",
    "pizzeria": "Pizzeria Gorizia 1916",
    "neighbourhood": "Vomero",
    "address": "Via Bernini 29, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Vomero 1916, oldest pizzaiolo energy, youngest sense of humour",
    "intent": "Someone who eats by hand",
    "promptLabel": "Fact about me that surprises people",
    "prompt": "I've been hand-stretched since before your grandparents had knees.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "32cm",
      "455°C",
      "71% hydration",
      "Hand-stretched"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "guardascione-margherita",
    "photo": "./photos/guardascione.jpg",
    "pizzeria": "Federico Guardascione",
    "neighbourhood": "Vomero",
    "address": "Via Cilea 151, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Guardascione at Vomero, Monte di Procida roots, city crust",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "Change my mind",
    "prompt": "Cold leftover pizza for breakfast is a cry for help, not a vibe.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "470°C",
      "65% hydration",
      "Brick oven"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "i-decumani-margherita",
    "photo": "./photos/i-decumani.jpg",
    "pizzeria": "Pizzeria I Decumani",
    "neighbourhood": "Centro Storico",
    "address": "Via dei Tribunali 58, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Tribunali 58, between the decumani, between talking stages",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "Hot take",
    "prompt": "Four-cheese pizza is just a Margherita with commitment issues.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "31cm",
      "485°C",
      "74% hydration",
      "Zero coperto"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "ieri-oggi-domani-margherita",
    "photo": "./photos/ieri-oggi-domani.jpg",
    "pizzeria": "Trattoria Ieri Oggi Domani",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Ieri, oggi, domani: three tenses, one pizza, no closure",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "The key to my heart is",
    "prompt": "Eating me while I'm still steaming instead of filming a reel.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "35cm",
      "450°C",
      "67% hydration",
      "No reheating"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "il-forno-margherita",
    "photo": "./photos/il-forno.jpg",
    "pizzeria": "Il Forno Panificio Pizzetteria",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Panificio by day, pizzetteria by mood, tray of margherita by evening",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "Green flags I look for",
    "prompt": "Doesn't ask 'is the crust crispy?' like we're in Rome.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "30cm",
      "465°C",
      "64% hydration",
      "Thin & proud"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "impasto-55-margherita",
    "photo": "./photos/impasto-55.jpg",
    "pizzeria": "Impasto 55",
    "neighbourhood": "Chiaia",
    "address": "Piazza Vittoria 11, Napoli",
    "style": "Contemporary",
    "age": 72,
    "bio": "Piazza Vittoria, 55 hydration, 100 percent unavailable on Mondays",
    "intent": "No forks, no time wasters",
    "promptLabel": "We'll get along if",
    "prompt": "You appreciate a tall rim and never call it 'too much bread'.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "34cm",
      "480°C",
      "72% hydration",
      "Tall crust"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "imperatore-1906-margherita",
    "photo": "./photos/imperatore-1906.jpg",
    "pizzeria": "1906 Imperatore",
    "neighbourhood": "Centro Storico",
    "address": "Via Duomo 218, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Via Duomo 1906, older than your grandparents' first date",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "My love language is",
    "prompt": "Zero menu gimmicks, zero truffle foam, zero excuses.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "29cm",
      "495°C",
      "63% hydration",
      "No drama"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "impossibile-margherita",
    "photo": "./photos/impossibile.jpg",
    "pizzeria": "Pizzeria dell'Impossibile",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Named impossible, actually very possible if you eat with your hands",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "My most irrational fear",
    "prompt": "Ending up in a 'Top 10 Hidden Gems' TikTok with a ukulele soundtrack.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "33cm",
      "460°C",
      "62% hydration",
      "Finished in 60s"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "johnny-take-ue-margherita",
    "photo": "./photos/johnny-take-ue.jpg",
    "pizzeria": "Johnny Take Uè",
    "neighbourhood": "Corso Vittorio Emanuele",
    "address": "Corso Vittorio Emanuele 84, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Corso Vittorio Emanuele, takeaway window, commitment issues in a box",
    "intent": "Someone who eats by hand",
    "promptLabel": "Never have I ever",
    "prompt": "Met a stuffed crust I didn't want to report to the authorities.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "28cm",
      "475°C",
      "70% hydration",
      "Oak-fired"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "la-notizia-margherita",
    "photo": "./photos/la-notizia.jpg",
    "pizzeria": "La Notizia",
    "neighbourhood": "Vomero",
    "address": "Via Michelangelo da Caravaggio 53, Napoli",
    "style": "Contemporary",
    "age": 72,
    "bio": "Enzo Coccia, Vomero, the margherita people write essays about",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "What I order for the table",
    "prompt": "One sparkling water to balance out the 78% hydration I bring.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "32cm",
      "490°C",
      "78% hydration",
      "High moisture"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "lucignolo-margherita",
    "photo": "./photos/lucignolo.jpg",
    "pizzeria": "Pizzeria Lucignolo",
    "neighbourhood": "Piazza Nazionale",
    "address": "Piazza Nazionale 87, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Piazza Nazionale, bella pizza, modest bio, immodest cornicione",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "First round is on me if",
    "prompt": "You fold me in four without getting tomato on your chin.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "455°C",
      "77% hydration",
      "Bring napkins"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "maestri-pizzaioli-margherita",
    "photo": "./photos/maestri-pizzaioli.jpg",
    "pizzeria": "I Maestri Pizzaioli",
    "neighbourhood": "Capodichino",
    "address": "Via Cassano 75, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Capodichino Abbate dynasty, four generations of not texting first",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "I'm overly competitive about",
    "prompt": "Being the only five-euro date in Europe that never disappoints.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "31cm",
      "470°C",
      "68% hydration",
      "Cash only"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "magno-margherita",
    "photo": "./photos/magno.jpg",
    "pizzeria": "Magno",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Big appetite, zero ego. All the ego is in the crust",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "Believe it or not, I",
    "prompt": "Look my absolute best right after 60 seconds in a brick furnace.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "35cm",
      "485°C",
      "76% hydration",
      "Fold only"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "manfredi-margherita",
    "photo": "./photos/manfredi.jpg",
    "pizzeria": "Osteria Pizzeria Manfredi",
    "neighbourhood": "Chiaia",
    "address": "Via Santa Teresa a Chiaia 33, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Chiaia osteria, close-up crust, distant about feelings",
    "intent": "No forks, no time wasters",
    "promptLabel": "Worst idea I've ever had",
    "prompt": "Dating someone who said 'actually, I prefer thin and crunchy'.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "30cm",
      "450°C",
      "73% hydration",
      "No forks"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "mary-rose-margherita",
    "photo": "./photos/mary-rose.jpg",
    "pizzeria": "Pizzeria Mary Rose",
    "neighbourhood": "Corso Vittorio Emanuele",
    "address": "Corso Vittorio Emanuele 497, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Friggitoria plus pizzeria, fried things on the side, monogamy optional",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "I won't shut up about",
    "prompt": "San Marzano soil minerals. No, you cannot leave the table yet.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "34cm",
      "465°C",
      "66% hydration",
      "Blistered rim"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "mattozzi-margherita",
    "photo": "./photos/mattozzi.jpg",
    "pizzeria": "Pizzeria Mattozzi",
    "neighbourhood": "Piazza Carità",
    "address": "Piazza Salvo d'Acquisto 2, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Piazza Carità since the old days, tourists welcome, shortcuts not",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "My greatest strength",
    "prompt": "Making your nonna nod once, which is basically a standing ovation.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "29cm",
      "480°C",
      "75% hydration",
      "485°C crush"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "maturo-margherita",
    "photo": "./photos/maturo.jpg",
    "pizzeria": "Maturo Pizzeria",
    "neighbourhood": "Fuorigrotta",
    "address": "Via Diocleziano 318, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Via Diocleziano, mature dough, immature jokes, serious tomato",
    "intent": "Someone who eats by hand",
    "promptLabel": "This year, I really want to",
    "prompt": "Stop being compared to your friend's backyard Ooni experiment.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "33cm",
      "495°C",
      "71% hydration",
      "Zero chill"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "mille-gourmet-margherita",
    "photo": "./photos/mille-gourmet.jpg",
    "pizzeria": "1000 Gourmet",
    "neighbourhood": "Chiaia",
    "address": "Via San Pasquale 50, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Eduardo Alfano, Sting's pizzaiolo, still not a celebrity about it",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "Looking for",
    "prompt": "Someone who doesn't ask for chilli oil before taking a single bite.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "28cm",
      "460°C",
      "65% hydration",
      "72h patience"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "mio-viaggio-margherita",
    "photo": "./photos/mio-viaggio.jpg",
    "pizzeria": "Il Mio Viaggio a Napoli",
    "neighbourhood": "Quartieri Spagnoli",
    "address": "Via Lungo Gelso 102, Napoli",
    "style": "Ruota di Carro",
    "age": 36,
    "bio": "Ruota di carro, passport ready, never leaving the alley",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "Two truths and a lie",
    "prompt": "I spill past the rim, I smell like oak smoke, and I'm meant for sharing.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "35cm",
      "475°C",
      "74% hydration",
      "Extra basil"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "moccia-terrazzo-margherita",
    "photo": "./photos/moccia-terrazzo.jpg",
    "pizzeria": "Moccia al Terrazzo",
    "neighbourhood": "Colli Aminei",
    "address": "Viale Colli Aminei 99, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Colli Aminei terrace, family tradition, view included, patience extra",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "My simple pleasures",
    "prompt": "A paper plate bending under pressure and zero table service.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "490°C",
      "67% hydration",
      "Paper plate"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "nana-margherita",
    "photo": "./photos/nana.jpg",
    "pizzeria": "Pizzeria Nanà",
    "neighbourhood": "Vomero",
    "address": "Via Serafino Biscardi 7, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Vomero Nanà, small street, large basil leaves, soft launch energy",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "Together, we could",
    "prompt": "Give a fake Italian name to the host and miss our slot anyway.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "31cm",
      "455°C",
      "64% hydration",
      "Queue magnet"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "napoli-centro-margherita",
    "photo": "./photos/napoli-centro.jpg",
    "pizzeria": "Pizzeria Napoli Centro",
    "neighbourhood": "Pendino",
    "address": "Via Miroballo al Pendino 29, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Pendino, central by address, unavailable by temperament",
    "intent": "No forks, no time wasters",
    "promptLabel": "Unusual skills",
    "prompt": "Tasting better eaten on a kerb at midnight than at a white tablecloth.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "35cm",
      "470°C",
      "72% hydration",
      "Wood-fired"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "olio-pomodoro-margherita",
    "photo": "./photos/olio-pomodoro.jpg",
    "pizzeria": "Olio & Pomodoro",
    "neighbourhood": "Vomero",
    "address": "Via Francesco Cilea 270, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Vomero, oil and tomato, two ingredients, one very clear type",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "Don't swipe right if",
    "prompt": "You're going to order a side salad to 'balance things out'.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "30cm",
      "485°C",
      "63% hydration",
      "Hot & fast"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "oliva-sanita-margherita",
    "photo": "./photos/oliva-sanita.jpg",
    "pizzeria": "Oliva alla Sanità da Carla e Salvatore",
    "neighbourhood": "Rione Sanità",
    "address": "Piazza Sanità 11, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Sanità, Carla and Salvatore, family counter, no drama except the queue",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "Biggest red flag",
    "prompt": "Claiming 'I'm not even hungry' and then reaching for my best slice.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "34cm",
      "450°C",
      "62% hydration",
      "Soft centre"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "oliva-vomero-margherita",
    "photo": "./photos/oliva-vomero.jpg",
    "pizzeria": "Oliva al Vomero",
    "neighbourhood": "Vomero",
    "address": "Via Tino da Camaino 2, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Vomero Oliva branch, same family, different hill, same basil loyalty",
    "intent": "Someone who eats by hand",
    "promptLabel": "My ideal first date",
    "prompt": "No small talk, no cutlery, just heavy breathing over blistered dough.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "29cm",
      "465°C",
      "70% hydration",
      "Leopard spots"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "oltre-margherita",
    "photo": "./photos/oltre.jpg",
    "pizzeria": "Oltre Pizzeria Democratica",
    "neighbourhood": "Napoli",
    "address": "Via del Fiumicello 6, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Democratic pizza, everyone gets a vote, nobody gets the last slice",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "Typical Sunday",
    "prompt": "Doing my best work until 11 PM, then vanishing all day Monday.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "33cm",
      "480°C",
      "78% hydration",
      "Closed Monday"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "oro-bianco-margherita",
    "photo": "./photos/oro-bianco.jpg",
    "pizzeria": "Pizzeria Oro Bianco",
    "neighbourhood": "Piazza Nazionale",
    "address": "Piazza Nazionale 57, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "White gold energy, mild red flags in the dating history",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "Don't hate me if",
    "prompt": "I'm 77% hydration, dangerously hot, and ruin your shirt immediately.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "28cm",
      "495°C",
      "77% hydration",
      "No pineapple"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "palato-margherita",
    "photo": "./photos/palato.jpg",
    "pizzeria": "Palato Pizza Experience",
    "neighbourhood": "Fuorigrotta",
    "address": "Fuorigrotta, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Near the Maradona, experience in the title, expectations in the crust",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "Dating me is like",
    "prompt": "Ordering 'just one drink' in Naples and waking up full of dough.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "32cm",
      "460°C",
      "68% hydration",
      "No ranch"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "pellone-margherita",
    "photo": "./photos/pellone.jpg",
    "pizzeria": "Pizzeria Pellone",
    "neighbourhood": "Piazza Garibaldi",
    "address": "Via Nazionale 92, Napoli",
    "style": "Ruota di Carro",
    "age": 24,
    "bio": "Via Nazionale since 1960, the pellonata, more pizza than plate",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "My non-negotiable",
    "prompt": "Bufala goes on fresh. Anyone suggesting shredded cheddar is blocked.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "475°C",
      "76% hydration",
      "Fresh bufala"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "pizzaioli-veraci-margherita",
    "photo": "./photos/pizzaioli-veraci.jpg",
    "pizzeria": "Pizzaioli Veraci",
    "neighbourhood": "Fuorigrotta",
    "address": "Viale Augusto 68, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Fuorigrotta veraci, traditional, allergic to trends and to forks",
    "intent": "No forks, no time wasters",
    "promptLabel": "My toxic trait",
    "prompt": "Judging your entire country based on how you fold a slice.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "31cm",
      "490°C",
      "73% hydration",
      "Marble counter"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "portalba-margherita",
    "photo": "./photos/portalba.jpg",
    "pizzeria": "Antica Pizzeria Port'Alba",
    "neighbourhood": "Centro Storico",
    "address": "Via Port'Alba 18, Napoli",
    "style": "Classic",
    "age": 48,
    "bio": "Under the arch since 1738. Looking for dinner, not a 2 AM slice",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "Fact about me that surprises people",
    "prompt": "I'm folded like a wallet and somehow still smarter with money than you.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "35cm",
      "455°C",
      "66% hydration",
      "Alley classic"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "prigiobbo-margherita",
    "photo": "./photos/prigiobbo.jpg",
    "pizzeria": "Pizzeria Prigiobbo",
    "neighbourhood": "Quartieri Spagnoli",
    "address": "Via Portacarrese a Montecalvario 96, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Tiny backstreet tavern, warm brick oven, slightly magical",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "Change my mind",
    "prompt": "The cornicione is the whole relationship. The centre is just foreplay.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "30cm",
      "470°C",
      "75% hydration",
      "Crust first"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "puteca-margherita",
    "photo": "./photos/puteca.jpg",
    "pizzeria": "A Puteca da Pizza",
    "neighbourhood": "Via dei Tribunali",
    "address": "Via dei Tribunali, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Tribunali takeaway, folded if needed, unfolded if you behave",
    "intent": "Someone who eats by hand",
    "promptLabel": "Hot take",
    "prompt": "If the pizzeria has an English menu with photos, keep walking.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "34cm",
      "485°C",
      "71% hydration",
      "Late night"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "quintili-margherita",
    "photo": "./photos/quintili.jpg",
    "pizzeria": "I Quintili Pizzafood",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Pizzafood, contemporary, still a margherita underneath the branding",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "The key to my heart is",
    "prompt": "Eating every last charred blister without asking for dipping sauce.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "29cm",
      "450°C",
      "65% hydration",
      "No leftovers"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "raf-bonetta-margherita",
    "photo": "./photos/raf-bonetta.jpg",
    "pizzeria": "Raf Bonetta",
    "neighbourhood": "Vomero",
    "address": "Via Domenico Cimarosa 144, Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Vomero newcomer, gluten-free option, not free of opinions",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "Green flags I look for",
    "prompt": "Knows the difference between fior di latte and mozzarella di bufala.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "33cm",
      "465°C",
      "74% hydration",
      "Oven warm"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "regina-margherita-margherita",
    "photo": "./photos/regina-margherita.jpg",
    "pizzeria": "Pizzeria Regina Margherita",
    "neighbourhood": "Santa Lucia",
    "address": "Via Partenope 19, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Partenope lungomare, named after the queen, acts like it",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "We'll get along if",
    "prompt": "You call me Margherita, never 'the normal one'. It hurts my feelings.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "28cm",
      "480°C",
      "67% hydration",
      "Olive oil glow"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "santucci-margherita",
    "photo": "./photos/santucci.jpg",
    "pizzeria": "Salvatore Santucci",
    "neighbourhood": "Vomero",
    "address": "Via Giotto 14, Napoli",
    "style": "Contemporary",
    "age": 72,
    "bio": "Alternative doughs, STG heart, still figuring out my star sign",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "My love language is",
    "prompt": "72 hours of quiet patience followed by 60 seconds of pure chaos.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "32cm",
      "495°C",
      "64% hydration",
      "San Marzano"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "sorelle-bandiera-margherita",
    "photo": "./photos/sorelle-bandiera.jpg",
    "pizzeria": "Le Sorelle Bandiera",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Sisters in the name, standards in the kitchen, no time wasters",
    "intent": "No forks, no time wasters",
    "promptLabel": "My most irrational fear",
    "prompt": "Someone turning on their phone flash and ruining my leopard spots.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "460°C",
      "72% hydration",
      "Big rim energy"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "tavolo-riservato-margherita",
    "photo": "./photos/tavolo-riservato.jpg",
    "pizzeria": "Tavolo Riservato",
    "neighbourhood": "Posillipo",
    "address": "Via Caio Duilio 26/A, Napoli",
    "style": "Contemporary",
    "age": 72,
    "bio": "Posillipo, reserved table, unreserved opinions about hydration",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "Never have I ever",
    "prompt": "Needed more than 90 seconds to leave a lasting impression.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "31cm",
      "475°C",
      "63% hydration",
      "Quick finish"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "terrazza-margherita",
    "photo": "./photos/terrazza.jpg",
    "pizzeria": "La Terrazza",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Terrace optional, margherita mandatory, small talk discouraged",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "What I order for the table",
    "prompt": "One cold Peroni and zero unsolicited opinions about New York style.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "35cm",
      "490°C",
      "62% hydration",
      "Napkin needed"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "trianon-margherita",
    "photo": "./photos/trianon.jpg",
    "pizzeria": "Pizzeria Trianon da Ciro",
    "neighbourhood": "Forcella",
    "address": "Via Pietro Colletta 42, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Forcella 1923, Maria Sofia margherita, queue as a personality trait",
    "intent": "Someone who eats by hand",
    "promptLabel": "First round is on me if",
    "prompt": "You make me laugh fast. The brick oven doesn't wait for your bit.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "30cm",
      "455°C",
      "70% hydration",
      "Hand-stretched"
    ],
    "anthem": "Scissors cutting crust (extended)"
  },
  {
    "id": "troisi-margherita",
    "photo": "./photos/troisi.jpg",
    "pizzeria": "Pizzeria Troisi",
    "neighbourhood": "Vomero",
    "address": "Vomero, Napoli",
    "style": "Contemporary",
    "age": 24,
    "bio": "Vomero asporto, Bonci school, box included, romance optional",
    "intent": "Long-term, open to pizza fritta",
    "promptLabel": "I'm overly competitive about",
    "prompt": "Being finished before the person next to you picks a wine.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "34cm",
      "470°C",
      "78% hydration",
      "Brick oven"
    ],
    "anthem": "Scooter passing a vicolo"
  },
  {
    "id": "umberto-margherita",
    "photo": "./photos/umberto.jpg",
    "pizzeria": "Pizzeria Umberto",
    "neighbourhood": "Chiaia",
    "address": "Via Alabardieri 30, Napoli",
    "style": "Classic",
    "age": 48,
    "bio": "Chiaia since 1916, Alabardieri, old room, older starter",
    "intent": "Short-term heat, 90 seconds max",
    "promptLabel": "Believe it or not, I",
    "prompt": "Am 77% hydration and still drier than most people's Hinge openers.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "29cm",
      "485°C",
      "77% hydration",
      "Zero coperto"
    ],
    "anthem": "Fresh mozzarella settling"
  },
  {
    "id": "vesi-caracciolo-margherita",
    "photo": "./photos/vesi-caracciolo.jpg",
    "pizzeria": "Vesi a Via Caracciolo",
    "neighbourhood": "Lungomare",
    "address": "Via Caracciolo, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Caracciolo seafront Vesi, classic margherita, wind in the basil",
    "intent": "A plus-one who folds, never cuts",
    "promptLabel": "Worst idea I've ever had",
    "prompt": "Getting into a delivery bag on the back of a scooter in August.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "33cm",
      "450°C",
      "68% hydration",
      "No reheating"
    ],
    "anthem": "Espresso cup clink at 10 PM"
  },
  {
    "id": "vesi-tribunali-margherita",
    "photo": "./photos/vesi-tribunali.jpg",
    "pizzeria": "Pizzeria Vesi",
    "neighbourhood": "Via dei Tribunali",
    "address": "Via dei Tribunali 388, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Tribunali Vesi, tradition pure, phone on silent, oven on loud",
    "intent": "Serious commitment, 48h dough",
    "promptLabel": "I won't shut up about",
    "prompt": "Why air-frying me the next morning violates the Geneva Convention.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "28cm",
      "465°C",
      "76% hydration",
      "Thin & proud"
    ],
    "anthem": "Wood fire at 485°C (live)"
  },
  {
    "id": "visconti-margherita",
    "photo": "./photos/visconti.jpg",
    "pizzeria": "L'Albero dei Visconti",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Contemporary",
    "age": 48,
    "bio": "Visconti family tree, contemporary crust, ancestral side-eye",
    "intent": "No forks, no time wasters",
    "promptLabel": "My greatest strength",
    "prompt": "Showing up hot in 60 seconds with zero debrief about your ex.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "32cm",
      "480°C",
      "73% hydration",
      "Tall crust"
    ],
    "anthem": "Quiet queue shuffling forward"
  },
  {
    "id": "vittoria-margherita",
    "photo": "./photos/vittoria.jpg",
    "pizzeria": "Pizzeria Vittoria",
    "neighbourhood": "Vomero",
    "address": "Via Piscicelli 34, Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Vomero Vittoria, good pizza, famous calzone, I am not the calzone",
    "intent": "Casual, standing up with a napkin",
    "promptLabel": "This year, I really want to",
    "prompt": "Delete this app. We have pizza to eat and no time for bios.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "36cm",
      "495°C",
      "66% hydration",
      "No drama"
    ],
    "anthem": "Basil hitting hot tomato"
  },
  {
    "id": "zi-teresa-margherita",
    "photo": "./photos/zi-teresa.jpg",
    "pizzeria": "Zi Teresa",
    "neighbourhood": "Borgo Marinari",
    "address": "Via Borgo Marinari 1, Napoli",
    "style": "Classic",
    "age": 36,
    "bio": "Borgo Marinari, harbour lights, margherita with a sea breeze",
    "intent": "Dinner, not a midnight slice",
    "promptLabel": "Looking for",
    "prompt": "Dinner plans, not breakfast. High hydration, low patience.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "31cm",
      "460°C",
      "75% hydration",
      "Finished in 60s"
    ],
    "anthem": "Brick oven crackle (acoustic)"
  },
  {
    "id": "zombino-margherita",
    "photo": "./photos/zombino.jpg",
    "pizzeria": "Pizzeria Fratelli Zombino",
    "neighbourhood": "Napoli",
    "address": "Napoli",
    "style": "Classic",
    "age": 24,
    "bio": "Brothers in the kitchen, no third wheel unless it's fresh basil",
    "intent": "Someone who eats by hand",
    "promptLabel": "Two truths and a lie",
    "prompt": "I'm 485°C hot, I finish in 60 seconds, and I love a microwave.",
    "credit": "Luciano Pignataro",
    "essentials": [
      "35cm",
      "475°C",
      "71% hydration",
      "Oak-fired"
    ],
    "anthem": "Scissors cutting crust (extended)"
  }
];

export const PIZZA_BY_ID: Record<string, Pizza> = Object.fromEntries(PIZZAS.map((p) => [p.id, p]));

export function mapsUrl(p: Pizza): string {
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.pizzeria + ", " + p.address);
}
