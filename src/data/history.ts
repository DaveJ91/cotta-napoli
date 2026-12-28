export interface PizzeriaHistory {
  /** Verified founding year or era, only included when documented. */
  founded?: string;
  /** Verified founders, family lineage, or lead pizzaioli. */
  owners?: string;
  /** Non-fiction historical note and notable true stories. */
  story: string;
  /** Extra surnames or identifying terms to redact alongside pizzeria name in Blind Mode. */
  redactTerms?: string[];
}

const SORBILLO_HISTORY: PizzeriaHistory = {
  founded: "1935",
  owners: "Sorbillo family (founded by Luigi Sorbillo & Carolina Esposito; led by Gino Sorbillo)",
  story:
    "Founded on Via dei Tribunali by Luigi Sorbillo and Carolina Esposito, who famously had 21 children, nearly all of whom became pizzaioli. Eldest daughter Esterina kept the oven running through World War II and trained her nephew Gino, who turned the family shop into one of Naples' best-known ambassadors.",
  redactTerms: ["Sorbillo", "Gino", "Esterina", "Carolina Esposito", "Via dei Tribunali"],
};

const SALVO_HISTORY: PizzeriaHistory = {
  founded: "1968 (San Giorgio a Cremano) · 2018 (Chiaia)",
  owners: "Brothers Francesco & Salvatore Salvo",
  story:
    "Rooted in a third-generation family pizzeria in San Giorgio a Cremano on the slopes of Vesuvius, brothers Francesco and Salvatore Salvo opened their Riviera di Chiaia flagship in 2018. They helped pioneer seasonal agricultural sourcing in Naples, treating regional tomato varieties and olive oils with wine-like precision.",
  redactTerms: ["Salvo", "Francesco", "Salvatore", "San Giorgio a Cremano", "Riviera di Chiaia"],
};

const CONCETTINA_HISTORY: PizzeriaHistory = {
  founded: "1951",
  owners: "Oliva family (founded by grandmother Concettina; led by Ciro Oliva)",
  story:
    "Opened in 1951 in the heart of Rione Sanita by Ciro Oliva's grandmother Concettina, named after a nearby votive shrine to three saints. Fourth-generation pizzaiolo Ciro Oliva turned the neighbourhood institution into a catalyst for Sanita's revival, pairing traditional fried and baked pizzas with fine-dining collaborations.",
  redactTerms: ["Concettina", "Oliva", "Ciro", "Sanita", "Rione Sanita"],
};

const VESI_HISTORY: PizzeriaHistory = {
  owners: "Vesi family (led by Giuseppe Vesi)",
  story:
    "Descended from a multi-generational Neapolitan pizza family from the historic centre, Giuseppe Vesi helped champion stone-ground flours, long dough maturation, and regional D.O.P. tomato pairings across his Via dei Tribunali and waterfront outposts.",
  redactTerms: ["Vesi", "Giuseppe", "Via dei Tribunali", "Caracciolo"],
};

/**
 * Verified non-fiction history for documented Naples pizzerias (keyed by pizzaId).
 * Pizzerias without verified public history are intentionally omitted rather than invented.
 */
export const PIZZERIA_HISTORY: Record<string, PizzeriaHistory> = {
  "michele-margherita": {
    founded: "1870 (Via Cesare Sersale since 1930)",
    owners: "Condurro family (5 generations)",
    story:
      "Michele Condurro learned pizza making from the masters of Torre Annunziata before opening his first shop in 1906 and moving to Via Cesare Sersale in 1930. Since World War II the marble-countered dining room has served only two pizzas, Margherita and Marinara, and gained worldwide fame after Julia Roberts filmed Eat Pray Love here.",
    redactTerms: ["Condurro", "Michele", "Cesare Sersale", "Eat Pray Love", "Julia Roberts"],
  },
  "sorbillo-margherita": SORBILLO_HISTORY,
  "sorbillo-ruota-di-carro": SORBILLO_HISTORY,
  "kalo-margherita": {
    founded: "2014",
    owners: "Ciro Salvo (3rd-generation pizzaiolo)",
    story:
      "Opened in Piazza Sannazaro by third-generation pizzaiolo Ciro Salvo from Portici. The name blends Neapolitan Smorfia cabala (50 stands for bread) with 'kalo', an old Neapolitan bakers' slang term derived from Greek meaning good dough.",
    redactTerms: ["Ciro Salvo", "Salvo", "Kalo", "Piazza Sannazaro", "Portici"],
  },
  "concettina-margherita": CONCETTINA_HISTORY,
  "concettina-oliva-margherita": CONCETTINA_HISTORY,
  "salvo-margherita": SALVO_HISTORY,
  "salvo-margherita-basilico": SALVO_HISTORY,
  "capuano-canotto-margherita": {
    owners: "Vincenzo Capuano (3rd-generation pizzaiolo)",
    story:
      "Third-generation pizzaiolo Vincenzo Capuano learned the craft from his grandfather Nonno Vincenzo and became a leading face of contemporary high-rimmed Neapolitan pizza, winning the World Pizza Championship STG title in 2022.",
    redactTerms: ["Capuano", "Vincenzo"],
  },
  "attilio-margherita": {
    founded: "1938",
    owners: "Bachetti family (founded by Attilio Bachetti)",
    story:
      "Founded in 1938 in the bustling Pignasecca market district by Attilio Bachetti and still family-run today. Alongside classic Margheritas, the pizzeria is famous for its eight-pointed star-shaped Carnevale pizza with ricotta-stuffed points.",
    redactTerms: ["Attilio", "Bachetti", "Pignasecca", "Carnevale"],
  },
  "petrucci-margherita": {
    founded: "2016",
    owners: "Edoardo Trotta (pizzaiolo Davide Ruotolo)",
    story:
      "Restaurateur Edoardo Trotta originally opened his Michelin-starred seafood restaurant inside the historic stables of Palazzo Petrucci on Piazza San Domenico Maggiore in 2007. When the fine-dining restaurant moved to the Posillipo seafront in 2016, he turned the noble palace rooms into a dedicated pizzeria.",
    redactTerms: ["Petrucci", "Trotta", "Ruotolo", "San Domenico Maggiore"],
  },
  "starita-margherita": {
    founded: "1901",
    owners: "Starita family (founded by Alfonso Starita; led by Antonio 'Don Antonio' Starita)",
    story:
      "Opened in 1901 by Alfonso Starita as a neighbourhood wine cellar in Materdei before becoming a legendary pizzeria and friggitoria. In 1954 it served as a filming base for Vittorio De Sica's classic film L'Oro di Napoli starring Sophia Loren, and helped popularise the fried-then-baked Montanara pizza.",
    redactTerms: ["Starita", "Materdei", "Alfonso", "Don Antonio", "Sophia Loren", "L'Oro di Napoli"],
  },
  "bro-margherita": {
    founded: "2019",
    owners: "Brothers Ciro & Antonio Tutino (5th generation)",
    story:
      "Opened in late 2019 in Piazza Mercato (site of Masaniello's 1647 revolt) by brothers Ciro and Antonio Tutino, fifth-generation bakers whose grandfather Ciro started baking in Porta Nolana in 1960. The name plays on Neapolitan slang 'o fra' (bro).",
    redactTerms: ["Tutino", "Piazza Mercato", "Porta Nolana"],
  },
  "lombardi-margherita": {
    founded: "1892",
    owners: "Lombardi family (5th generation, Enrico & Carlo Alberto Lombardi)",
    story:
      "Founded in 1892 by Errico Lombardi and still run by his great-grandchildren on Via Benedetto Croce near Santa Chiara. Another branch of the extended family, Gennaro Lombardi, emigrated to New York and opened America's first licensed pizzeria in 1905.",
    redactTerms: ["Lombardi", "Errico", "Benedetto Croce", "Santa Chiara"],
  },
  "dimatteo-margherita": {
    founded: "1936",
    owners: "Di Matteo family (founded by Salvatore Di Matteo)",
    story:
      "A Via dei Tribunali landmark since 1936, famous for both its dining room and its street-front fry counter. During the July 1994 G7 Summit in Naples, US President Bill Clinton stopped on foot to eat a folded pizza a portafoglio here, cementing its global legend.",
    redactTerms: ["Di Matteo", "Matteo", "Via dei Tribunali", "Bill Clinton", "G7"],
  },
  "vitagliano-margherita": {
    founded: "2017 (Bagnoli; originally Pozzuoli 2016)",
    owners: "Diego Vitagliano",
    story:
      "After starting in Pozzuoli in 2016, Diego Vitagliano moved his flagship '10' pizzeria to Bagnoli in 2017. Known for obsessive fermentation research and light, airy contemporary doughs, he has repeatedly ranked at the top of 50 Top Pizza Italia and World.",
    redactTerms: ["Vitagliano", "Diego", "Bagnoli", "Pozzuoli"],
  },
  "brandi-margherita": {
    founded: "1760 (originally 'Pietro... e basta cosi')",
    owners: "Brandi & Pagnani families",
    story:
      "Originally opened in the 18th century by Pietro Colicchio and passed to Enrico Brandi. In 1889 pizzaiolo Raffaele Esposito (married to Maria Giovanna Brandi) baked a red, white, and green tomato-mozzarella-basil pie for Queen Margherita of Savoy, giving Pizza Margherita its name and its commemorative plaque outside the door.",
    redactTerms: ["Brandi", "Pagnani", "Colicchio", "Raffaele Esposito", "Queen Margherita"],
  },
  "porzio-margherita": {
    founded: "1999",
    owners: "Errico Porzio (4th-generation pizzaiolo)",
    story:
      "Born into a historic Naples family of bakers and pizzaioli, Errico Porzio opened his first shop in Soccavo in 1999. Known as the 'social pizzaiolo' for his huge online following, he pairs crowd-pleasing fried and baked classics with traditional neighbourhood warmth.",
    redactTerms: ["Porzio", "Errico", "Soccavo"],
  },
  "acunzo-margherita": {
    founded: "1964",
    owners: "Acunzo family (founded by Raffaele Acunzo)",
    story:
      "Founded in 1964 on Via Domenico Cimarosa in Vomero by Raffaele Acunzo, tied to the same family's historic Friggitoria Vomero dating to 1938. Acunzo was among the first in Naples to put classic Sunday home-cooked recipes like Genovese ragu and parmigiana di melanzane onto pizza.",
    redactTerms: ["Acunzo", "Raffaele", "Vomero", "Cimarosa"],
  },
  "al-22-margherita": {
    founded: "1935",
    owners: "Improta family (founded by Giovanni Improta & Maria Frenna)",
    story:
      "Operating in the heart of the chaotic Pignasecca street market since 1935, when Giovanni Improta and Maria Frenna opened its doors. Today run by descendant and AVPN master instructor Giovanni Improta as both a classic pizzeria and neighbourhood trattoria.",
    redactTerms: ["Improta", "Frenna", "Pignasecca"],
  },
  "antica-pizzeria-chiaja-margherita": {
    owners: "Led by pizzaiolo Aniello Falanga",
    story:
      "Styled with vintage 1950s to 1970s Neapolitan decor in Piazza Amedeo, this Chiaia pizzeria revives mid-century recipes and historic baking formats like the iron-pan rutiello alongside classic wood-fired pies.",
    redactTerms: ["Chiaja", "Chiaia", "Falanga", "Piazza Amedeo"],
  },
  "bellini-margherita": {
    founded: "1946",
    owners: "Tommasino family",
    story:
      "Opened in 1946 just after World War II along Via Santa Maria di Costantinopoli near Piazza Bellini and the historic university quarter. Run across generations by the Tommasino family as a classic Centro Storico staple.",
    redactTerms: ["Bellini", "Tommasino", "Costantinopoli"],
  },
  "cafasso-margherita": {
    founded: "1953",
    owners: "Cafasso family (founded by Giuseppe Cafasso)",
    story:
      "Established in 1953 on Viale Giulio Cesare in Fuorigrotta by Giuseppe Cafasso and long guided by the late master pizzaiolo Ugo Cafasso. A neighbourhood fixture for engineering students, locals, and fans heading to the Maradona Stadium.",
    redactTerms: ["Cafasso", "Fuorigrotta", "Giulio Cesare"],
  },
  "cantina-del-gallo-margherita": {
    founded: "1898",
    owners: "Silvestri family (4 generations, founded by Domenico 'Minigone' Silvestri)",
    story:
      "Opened in 1898 in Rione Sanita near the Fontanelle Cemetery by Domenico Silvestri as a rural wine and oil cellar ('Vini e Olii') feeding tufa quarry workers. Still run by the fourth generation under Rosario Silvestri, serving traditional pizza and old-school Neapolitan dishes.",
    redactTerms: ["Gallo", "Silvestri", "Sanita", "Fontanelle"],
  },
  "capasso-margherita": {
    founded: "1847",
    owners: "Capasso family",
    story:
      "Founded in 1847 right beside the ancient Porta San Gennaro city gate, making it one of Naples' oldest continuously active pizzerias and a member of the Le Centenarie historic pizzerias union.",
    redactTerms: ["Capasso", "Porta San Gennaro", "Sanita"],
  },
  "carminiello-margherita": {
    founded: "1910",
    owners: "De Lucia family (founded by Carmine De Lucia)",
    story:
      "Started in 1910 by Carmine De Lucia as a mobile wooden street cart (carretto ambulante) selling hot pizzas around Secondigliano before settling into a permanent shop. Run across generations of the De Lucia family and treasured for textbook street-food fritti and classic pies.",
    redactTerms: ["Carminiello", "De Lucia", "Carmine", "Secondigliano"],
  },
  "carmnella-margherita": {
    founded: "1892",
    owners: "Esposito family (led by Vincenzo Esposito)",
    story:
      "Tracing its origins to 1892 in Borgo Sant'Antonio Abate, the pizzeria is named after great-grandmother Carmela ('Carmnella') Esposito. Now located near Piazza Garibaldi, it remains fiercely loyal to traditional Neapolitan dough and frying.",
    redactTerms: ["Carmnella", "Carmela", "Esposito", "Garibaldi"],
  },
  "ciarly-margherita": {
    owners: "Historic Fuorigrotta family pizzeria (early training ground of Raffaele Bonetta)",
    story:
      "A long-standing family institution on Piazzale Tecchio in Fuorigrotta. Beyond its neighbourhood following, it became famous as the family oven where contemporary dough star Raffaele Bonetta developed his fermentation craft.",
    redactTerms: ["Ciarly", "Fuorigrotta", "Piazzale Tecchio", "Bonetta"],
  },
  "cilea-margherita": {
    founded: "1955",
    owners: "Founded by Immacolata De Concilio, carried on by son Raffaele Nocerino",
    story:
      "Opened in February 1955 at the foot of the Via Cilea bridge when Vomero still had open fields. Founder Immacolata De Concilio had previously baked 'pizza a ogg' a otto' (eat today, pay eight days later) in the historic centre before bringing her oven up the hill.",
    redactTerms: ["Cilea", "De Concilio", "Nocerino", "Vomero"],
  },
  "ciro-cascella-30-margherita": {
    owners: "Ciro Cascella",
    story:
      "Founded by award-winning Neapolitan pizzaiolo Ciro Cascella on Via San Pasquale in Chiaia as an evolution ('3.0') of classic Neapolitan dough, focusing on high hydration, airy texture, and seasonal Campanian toppings.",
    redactTerms: ["Cascella", "Ciro", "Chiaia", "San Pasquale"],
  },
  "crazy-pizza-margherita": {
    founded: "2019 (Naples waterfront 2024)",
    owners: "Flavio Briatore & Francesco Costa",
    story:
      "Flavio Briatore brought his luxury, yeast-free, ultra-thin Roman-style chain to Naples' seafront in September 2024, triggering a city-wide debate in the birthplace of Neapolitan pizza. On opening day Gino Sorbillo famously turned up to gift Briatore a traditional Neapolitan good-luck horn.",
    redactTerms: ["Crazy Pizza", "Briatore", "Flavio", "Sorbillo", "Chiaia"],
  },
  "da-donato-margherita": {
    founded: "1956",
    owners: "Founded by brothers Vittorio & Salvatore Amoroso",
    story:
      "Opened in 1956 near Porta Nolana and Piazza Garibaldi by brothers Vittorio and Salvatore Amoroso. A deeply rooted working-class trattoria and pizzeria known for slow-cooked Neapolitan ragu, pasta e patate, and classic wood-fired pizza.",
    redactTerms: ["Donato", "Amoroso", "Porta Nolana", "Garibaldi"],
  },
  "da-ettore-margherita": {
    founded: "1938",
    owners: "Family-run Santa Lucia institution",
    story:
      "Operating since 1938 on Via Santa Lucia a short walk from Castel dell'Ovo. Long cherished by locals as an unpretentious refuge for traditional wood-fired pizza and crisp frittura all'italiana.",
    redactTerms: ["Ettore", "Santa Lucia", "Castel dell'Ovo"],
  },
  "da-gennaro-bagnoli-margherita": {
    founded: "1956",
    owners: "4 generations (led by Fabio Cristiano)",
    story:
      "Founded in 1956 in Bagnoli by a grandfather who originally fried pizzas on the street before moving into a permanent shop on Via Ascanio. Now in its fourth generation and an AVPN member preserving western Naples' neighbourhood traditions.",
    redactTerms: ["Gennaro", "Bagnoli", "Fabio Cristiano", "Via Ascanio"],
  },
  "del-popolo-margherita": {
    founded: "2005",
    owners: "Gianni Breglia / Sibilio family",
    story:
      "Opened in 2005 on historic Piazza Mercato, keeping working-class wood-fired Neapolitan pizza unpretentious and accessible in one of old Naples' oldest market squares.",
    redactTerms: ["Popolo", "Piazza Mercato", "Breglia", "Sibilio"],
  },
  "diametro-33-margherita": {
    owners: "Founded by Giuseppe Uliano",
    story:
      "Founded by pizzaiolo Giuseppe Uliano on Piazza Sant'Eframo Vecchio near the Botanical Garden, named literally after the strict 33 cm diameter of its round pies and awarded at Naples' Tutto Pizza competition.",
    redactTerms: ["Diametro 33", "Uliano", "Sant'Eframo"],
  },
  "figlia-del-presidente-margherita": {
    owners: "Maria Cacialli & Felice Messina",
    story:
      "Run by Maria Cacialli, daughter of Ernesto Cacialli, who earned the nickname 'Il Pizzaiolo del Presidente' during the 1994 G7 Summit after handing a freshly baked pizza to US President Bill Clinton on Via dei Tribunali.",
    redactTerms: ["Cacialli", "Maria", "Ernesto", "Presidente", "Bill Clinton", "G7"],
  },
  "figlie-di-iorio-margherita": {
    owners: "Teresa Iorio",
    story:
      "Led by Teresa Iorio, the 19th of 20 children born to veteran pizzaiolo Ernesto Iorio. Operating near Naples' port, she made history winning the Trofeo Caputo World Pizza Championship STG title under her motto 'A pizza e femmena!' (Pizza is female).",
    redactTerms: ["Iorio", "Teresa", "Ernesto"],
  },
  "figlio-del-presidente-margherita": {
    owners: "Paolo Cacialli",
    story:
      "Run on Via Duomo by Paolo Cacialli, son of Ernesto Cacialli ('Il Pizzaiolo del Presidente' who served Bill Clinton during the 1994 Naples G7 Summit), carrying on the family's classic historic-centre style alongside his sister's nearby shop.",
    redactTerms: ["Cacialli", "Paolo", "Ernesto", "Presidente", "Bill Clinton", "Via Duomo"],
  },
  "fiorenzano-margherita": {
    founded: "1897",
    owners: "Fiorenzano historic lineage",
    story:
      "Founded in 1897 in the bustling Montesanto and Pignasecca market district. Celebrated for over a century as a street-food temple of pizza fritta, cuoppi, frittatine di pasta, and fast-paced working-class baking.",
    redactTerms: ["Fiorenzano", "Montesanto", "Pignasecca"],
  },
  "franco-gallifuoco-margherita": {
    owners: "Franco Gallifuoco",
    story:
      "An AVPN-certified pizzeria on Corso Arnaldo Lucci near Naples' central station, combining a sit-down wood-fired dining room with a classic Neapolitan street-food counter for quick bites.",
    redactTerms: ["Gallifuoco", "Franco", "Arnaldo Lucci", "Garibaldi"],
  },
  "gaetano-genovesi-margherita": {
    owners: "Gaetano Genovesi (son of master pizzaiolo Antonio Genovesi)",
    story:
      "Gaetano Genovesi learned the trade from his father Antonio, an early Neapolitan maestro who traveled as far as Japan to teach authentic pizza making. Gaetano won the 'Pizzaiolo di Napoli' title in 1989 and runs his hillside Vomero dining room on Via Manzoni.",
    redactTerms: ["Genovesi", "Gaetano", "Antonio", "Vomero", "Via Manzoni"],
  },
  "gorizia-1916-margherita": {
    founded: "1916",
    owners: "Grasso family (founded by Salvatore Grasso)",
    story:
      "Opened in 1916 in the hilltop Vomero district during World War I and named after the Italian capture of Gorizia that same year. One of Naples' surviving centenary pizzerias, still anchored on Via Bernini.",
    redactTerms: ["Gorizia", "Grasso", "Vomero", "Via Bernini"],
  },
  "i-decumani-margherita": {
    owners: "Iorio family lineage",
    story:
      "Set right on Via dei Tribunali, one of the straight ancient Greek and Roman decumani cutting through Naples' historic centre, pairing classic Neapolitan baking with one of the street's liveliest menus.",
    redactTerms: ["Decumani", "Iorio", "Via dei Tribunali"],
  },
  "imperatore-1906-margherita": {
    founded: "1906",
    owners: "Imperatore family (4 generations)",
    story:
      "Standing on Via Duomo in the shadow of the Cathedral of San Gennaro since 1906, run across four generations of the Imperatore family. An AVPN member famous for neighbourhood lore and its Cappello di San Gennaro specialty pie.",
    redactTerms: ["Imperatore", "Via Duomo", "San Gennaro"],
  },
  "johnny-take-ue-margherita": {
    founded: "2012",
    owners: "Founded by Giovanni Kahn della Corte",
    story:
      "Started in 2012 when Giovanni Kahn della Corte won an Italian industrial invention patent for mounting a full wood-fired pizza oven onto a three-wheeled Piaggio Ape Car. Its brick-and-mortar ovens are tiled in colourful recycled metal bottle caps through artist Luigi Masecchia's social-inclusion project.",
    redactTerms: ["Johnny Take Ue", "Kahn della Corte", "Ape Car"],
  },
  "la-notizia-margherita": {
    founded: "1994",
    owners: "Enzo Coccia",
    story:
      "Opened in 1994 on Via Michelangelo da Caravaggio by Enzo Coccia, widely seen as the intellectual godfather of contemporary Neapolitan pizza. He helped secure EU STG recognition, revived pre-tomato Mastunicola pizza, and earned the first Michelin Guide listing for a Naples pizzeria.",
    redactTerms: ["La Notizia", "Enzo Coccia", "Coccia", "Caravaggio", "Vomero"],
  },
  "lucignolo-margherita": {
    owners: "Celio family lineage (including Pino Celio)",
    story:
      "Located on Piazza Nazionale and named after Pinocchio's mischievous friend Lampwick ('Lucignolo'), blending deep-rooted family baking and frying traditions with creative contemporary toppings.",
    redactTerms: ["Lucignolo", "Celio", "Piazza Nazionale"],
  },
  "mattozzi-margherita": {
    founded: "1833",
    owners: "Mattozzi family",
    story:
      "Founded in 1833 in Piazza Carita and recognized as a co-founder of the Associazione Verace Pizza Napoletana (AVPN) as well as a pillar of Le Centenarie, Naples' union of century-old pizzerias.",
    redactTerms: ["Mattozzi", "Piazza Carita"],
  },
  "mille-gourmet-margherita": {
    founded: "2017",
    owners: "Vittorio Ferraro & Michele 'Mitch' Imparato",
    story:
      "Opened in November 2017 on Via San Pasquale in upscale Chiaia by Vittorio Ferraro and Michele Imparato, focusing on contemporary dough styles and ingredient-driven pairings.",
    redactTerms: ["1000 Gourmet", "Ferraro", "Imparato", "Chiaia", "San Pasquale"],
  },
  "oliva-sanita-margherita": {
    owners: "Salvatore & Carla Oliva",
    story:
      "Located across from the Basilica of Santa Maria della Sanita, run by Salvatore Oliva (of the historic Sanita Oliva pizza dynasty) and his wife Carla, focusing on unhurried neighbourhood classics and traditional fritti.",
    redactTerms: ["Oliva", "Salvatore", "Carla", "Sanita"],
  },
  "oltre-margherita": {
    owners: "Brothers Dilan & Ivan Panico",
    story:
      "Run on Via del Fiumicello by brothers Dilan and Ivan Panico under a 'democratic' baking philosophy spanning classic Neapolitan round pies, fried pizza, and crisp Roman-style pala.",
    redactTerms: ["Oltre", "Panico", "Dilan", "Ivan", "Fiumicello"],
  },
  "pellone-margherita": {
    founded: "1972",
    owners: "Pellone family (founded by Antonio Pellone)",
    story:
      "Founded in 1972 by Antonio Pellone and beloved near Piazza Garibaldi for generously sized, plate-overflowing ruota di carro pies and towering fried calzones.",
    redactTerms: ["Pellone", "Antonio", "Garibaldi", "Via Nazionale"],
  },
  "portalba-margherita": {
    founded: "1738 (sit-down restaurant 1830)",
    owners: "Luciano family",
    story:
      "Widely regarded as the oldest pizzeria in the world, starting in 1738 as an oven supplying street peddlers who balanced heated tin pizza boxes on their heads before opening a sit-down room in 1830. Its ovens are lined with lava rock from Mount Vesuvius, and past regulars included King Ferdinand II and poet Gabriele D'Annunzio.",
    redactTerms: ["Port'Alba", "Luciano", "D'Annunzio", "Ferdinand II"],
  },
  "prigiobbo-margherita": {
    founded: "1917",
    owners: "Prigiobbo family (founded by Vincenzo; run by brothers Ciro & Gennaro)",
    story:
      "Opened in 1917 in the tight alleys of the Quartieri Spagnoli by grandfather Vincenzo Prigiobbo, handed to his son Antonio in the 1940s, and run since the 1960s by brothers Ciro and Gennaro. Officially recognized by the City of Naples as a Bottega Storica.",
    redactTerms: ["Prigiobbo", "Quartieri Spagnoli", "Montecalvario"],
  },
  "raf-bonetta-margherita": {
    owners: "Raffaele Bonetta",
    story:
      "Led by contemporary dough specialist Raffaele Bonetta, who first honed his craft in his family's Fuorigrotta pizzeria before earning national acclaim for flour blending and fermentation precision.",
    redactTerms: ["Bonetta", "Raffaele", "Vomero", "Cimarosa"],
  },
  "santucci-margherita": {
    owners: "Salvatore Santucci",
    story:
      "Led by veteran Neapolitan maestro Salvatore Santucci, widely respected in the local pizza community for decades of flour research and bridging classic technique with contemporary digestibility.",
    redactTerms: ["Santucci", "Salvatore", "Vomero"],
  },
  "trianon-margherita": {
    founded: "1923",
    owners: "Founded by Ciro Leone",
    story:
      "Founded in 1923 by Ciro Leone across from the historic Teatro Trianon in Forcella. Its multi-floor marble-tabled dining rooms became a late-night hangout for Neapolitan theatre icons and locals ordering oversized classic pies.",
    redactTerms: ["Trianon", "Ciro Leone", "Forcella"],
  },
  "umberto-margherita": {
    founded: "1916",
    owners: "Di Porzio family (founded by Ermelinda & Umberto Di Porzio)",
    story:
      "Founded in 1916 in Chiaia by Ermelinda and Umberto Di Porzio and still operated by the family more than a century later, pairing classic Neapolitan pizza with traditional bourgeois dining-room cooking.",
    redactTerms: ["Umberto", "Di Porzio", "Chiaia", "Alabardieri"],
  },
  "vesi-tribunali-margherita": VESI_HISTORY,
  "vesi-caracciolo-margherita": VESI_HISTORY,
  "zi-teresa-margherita": {
    founded: "1890",
    owners: "Founded by Teresa Fusco",
    story:
      "Born in Borgo Marinari beside Castel dell'Ovo when Teresa Fusco, daughter of a former Bourbon navy sailor, began cooking simple meals in a ground-floor basso and drew in local fishermen with the aroma. She set up waterfront tables around 1890, creating one of Naples' most storied harbour institutions.",
    redactTerms: ["Zi Teresa", "Teresa Fusco", "Borgo Marinari", "Castel dell'Ovo"],
  },
  "zombino-margherita": {
    owners: "De Angelis brothers (Salvatore 'Zombino' De Angelis)",
    story:
      "Salvatore De Angelis began baking in Naples' historic centre in 1980 and inherited the nickname 'Zombino' from his uncle Mario, a legendary Di Matteo pizzaiolo nicknamed 'O Zombi. The brothers carry on classic wagon-wheel pies and traditional street frying.",
    redactTerms: ["Zombino", "De Angelis", "Di Matteo", "Zombi"],
  },
};

export function historyFor(pizzaId: string): PizzeriaHistory | null {
  return PIZZERIA_HISTORY[pizzaId] ?? null;
}
