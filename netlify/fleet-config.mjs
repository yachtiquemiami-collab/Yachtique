/*
  YACHTIQUE FLEET SETTINGS
  The fleet on the site is pulled live from YCN Miami (ycn.yachts). Edit this file to change
  how it shows on yachtique.co. Changes go live about a minute after you commit.

  - markup:         added to every YCN price. 0.20 = +20%.
  - roundTo:        prices are rounded UP to this step, e.g. 5 → $2,118 becomes $2,120.
  - brokerShare:    what YCN charges us, as a share of its public price (its broker page shows
                    public × 0.85; checked on all 101 prices, 8 Nov 2026). Used for the margin
                    shown to Nektarios in the inquiry email and on the Accept page.
  - brokerListedOnly: true = only show yachts that are on YCN's broker page (the ones
                    YCN offers to brokers, with their live calendar).
  - featured:       the yachts shown on the home page (up to 6). The rest appear when a visitor
                    clicks "View all" or searches by date. Yachts always show lowest to highest
                    starting price, wherever they are listed; the order of this list doesn't matter.
  - hide:           yachts to leave off the site, by their handle (the last part of the
                    ycn.yachts/products/... link), e.g. "bimini-blue".
  - priceOverrides: a fixed price for one yacht and duration, used instead of the markup.
                    e.g. "bimini-blue": { "4 hours": 2400 }
  - onboard:        what YCN tells brokers on WhatsApp but doesn't put on its website, per yacht handle:
                    included (amenities on board), toys (replaces YCN's toy list), baths.
                    Paste from YCN's WhatsApp listing; never put YCN's prices here (they're our costs).
  - calendars:      backup list of each yacht's Google Calendar. The site reads the current
                    list from YCN's broker page first and only falls back to this.
  - promo:          a temporary lower markup for every yacht (YCN and direct), on until the end of `until`
                    (Miami time). A yacht with its own lower markup keeps the lower of the two.
                    Delete it, or let the date pass, to go back to normal prices.
  - direct:         yachts we get straight from their owner (not on YCN), by handle. Prices here
                    are NET (what the owner charges us). The site sells them at the same margin as
                    YCN yachts: net ÷ brokerShare × (1 + markup), rounded up like the rest.
                    net:        Friday–Sunday net price per duration
                    netWeekday: Monday–Thursday net price per duration (optional)
                    calendar + calendarMatch: the owner's Google Calendar, and the words an event title
                    must contain to count as this yacht's booking (the calendar can hold other boats).
*/
export default {
  markup: 0.20,
  // Holiday Week Rates (user, 20 Dec 2026): 8% instead of 20% to fill the boats Dec 21-30. NYE quotes are set by hand.
  promo: { markup: 0.08, until: "2026-12-30" },
  roundTo: 5,
  brokerShare: 0.85,
  brokerListedOnly: true,
  featured: ["prestige-58", "matrix", "aqua-life", "bimini-blue", "sea-suite", "dont-tell-mom", "orca", "makebighappen"],
  hide: ["dont-tell-mom"], // Dec 21: YCN lists the same price for 4/6/8 hours; hidden until Etienne confirms
  priceOverrides: {},
  // One short line under the model on each fleet card: [English, Spanish, Portuguese]. Direct yachts can also set tagline/taglineEs/taglinePt.
  taglines: {
    "let-it-be-3": ["Nassau, Bahamas · Power catamaran · Captain + stew", "Nassau, Bahamas · Catamarán a motor · Capitán + azafata", "Nassau, Bahamas · Catamarã a motor · Capitão + comissária"],
    "bimini-blue": ["Pickup Miami to Palm Beach · 45-knot day boat · Paddleboards", "Recogida de Miami a Palm Beach · 45 nudos · Paddleboards", "Embarque de Miami a Palm Beach · 45 nós · Pranchas de stand-up"],
    "caprice": ["Pickup Miami to Palm Beach · Floating mat + snorkeling", "Recogida de Miami a Palm Beach · Colchoneta flotante + snorkel", "Embarque de Miami a Palm Beach · Tapete flutuante + snorkel"],
    "somewhere": ["Key West · Sailing catamaran · Tender + snorkeling", "Key West · Catamarán de vela · Tender + snorkel", "Key West · Catamarã à vela · Bote de apoio + snorkel"],
    "grand-admiral": ["Key West · Classic Sea Ray · Snorkeling", "Key West · Sea Ray clásico · Snorkel", "Key West · Sea Ray clássico · Snorkel"],
    "kilauea": ["Pickup Miami to Palm Beach · 3 cabins · Captain + stew", "Recogida de Miami a Palm Beach · 3 camarotes · Capitán + azafata", "Embarque de Miami a Palm Beach · 3 cabines · Capitão + comissária"],
    "moltopiaciuto": ["Pickup Miami to the Bahamas · Tender · Starlink Wi-Fi", "Recogida de Miami a Bahamas · Tender · Wi-Fi Starlink", "Embarque de Miami às Bahamas · Bote de apoio · Wi-Fi Starlink"],
    "brusea": ["Nassau, Bahamas · Power catamaran · Seabob + paddleboards", "Nassau, Bahamas · Catamarán a motor · Seabob + paddleboards", "Nassau, Bahamas · Catamarã a motor · Seabob + pranchas de stand-up"],
    "tatou": ["West Palm Beach · Up to 37 knots · Paddleboards", "West Palm Beach · Hasta 37 nudos · Paddleboards", "West Palm Beach · Até 37 nós · Pranchas de stand-up"],
    "pacha": ["West Palm Beach · 2023 build · Seabobs + tender", "West Palm Beach · Construido en 2023 · Seabobs + tender", "West Palm Beach · Construído em 2023 · Seabobs + bote de apoio"],
    "acciaio-blu": ["Key West · Explore the Florida Keys · Captain + stew", "Key West · Explora los Cayos · Capitán + azafata", "Key West · Explore as Florida Keys · Capitão + comissária"],
    "sea-suite": ["South Beach · Fast Pershing · Captain + stew", "South Beach · Pershing veloz · Capitán + azafata", "South Beach · Pershing veloz · Capitão + comissária"],
    "exumas": ["Miami or the Bahamas · Tender + water scooter", "Miami o Bahamas · Tender + scooter acuático", "Miami ou Bahamas · Bote de apoio + scooter aquático"],
    "atlantia": ["Nassau, Bahamas · 6 cabins · Seabob + tender", "Nassau, Bahamas · 6 camarotes · Seabob + tender", "Nassau, Bahamas · 6 cabines · Seabob + bote de apoio"],
    "le-grand-bleu": ["Pickup across Miami · Big flybridge · Tender", "Recogida en todo Miami · Gran flybridge · Tender", "Embarque em toda Miami · Grande flybridge · Bote de apoio"],
    "dont-tell-mom": ["Key Biscayne · 2025 build · Floating pool + Seabob", "Key Biscayne · Construido en 2025 · Piscina flotante + Seabob", "Key Biscayne · Construído em 2025 · Piscina flutuante + Seabob"],
    "spysea": ["Pickup Miami to the Bahamas · Tender · Gratuity included", "Recogida de Miami a Bahamas · Tender · Propina incluida", "Embarque de Miami às Bahamas · Bote de apoio · Gorjeta incluída"],
    "lupo-ii": ["South Beach · Jet ski + floating pool · Gratuity included", "South Beach · Moto acuática + piscina flotante · Propina incluida", "South Beach · Jet ski + piscina flutuante · Gorjeta incluída"],
    "orca": ["Aventura · Jacuzzi · Seabob · Gratuity included", "Aventura · Jacuzzi · Seabob · Propina incluida", "Aventura · Jacuzzi · Seabob · Gorjeta incluída"],
    "carpediem1": ["South Beach · Built for entertaining · Gratuity included", "South Beach · Hecho para celebrar · Propina incluida", "South Beach · Feito para celebrar · Gorjeta incluída"],
    "sky": ["Hot tub · Pickup Miami to the Bahamas · Gratuity included", "Jacuzzi · Recogida de Miami a Bahamas · Propina incluida", "Jacuzzi · Embarque de Miami às Bahamas · Gorjeta incluída"],
    "makebighappen": ["Island Gardens · Private chef · Crew of 4 · Gratuity included", "Island Gardens · Chef privado · 4 tripulantes · Propina incluida", "Island Gardens · Chef particular · 4 tripulantes · Gorjeta incluída"],
    "rmmjob": ["South Beach · 4 cabins · Crew of 3", "South Beach · 4 camarotes · 3 tripulantes", "South Beach · 4 cabines · 3 tripulantes"],
    "astonish": ["South Beach · Refit 2023 · Floating pool", "South Beach · Renovado en 2023 · Piscina flotante", "South Beach · Reformado em 2023 · Piscina flutuante"],
    "no-curfew": ["Nassau, Bahamas · Jacuzzi · Seabob + tender", "Nassau, Bahamas · Jacuzzi · Seabob + tender", "Nassau, Bahamas · Jacuzzi · Seabob + bote de apoio"],
    "carpediem2": ["South Beach · Sleek and fast · Crew of 3 · Gratuity included", "South Beach · Elegante y veloz · 3 tripulantes · Propina incluida", "South Beach · Elegante e veloz · 3 tripulantes · Gorjeta incluída"],
  },
  onboard: {
    // YCN WhatsApp listing, 11 Nov 2026
    "moltopiaciuto": {
      included: ["Cooler and ice", "Sodas and water", "Towels", "LED lights", "Starlink Wi-Fi"],
      toys: ["Floating mat", "Snorkeling gear", "Tender (50hp dinghy)"],
      baths: 2,
    },
  },
  calendars: {
    "four-keeps": "benmiamirealestate@gmail.com",
    "let-it-be-3": "c_af5fcedb4925302075af8b9c04a47f4bce50b130814bf0ba8834ca228769f96e@group.calendar.google.com",
    "bimini-blue": "c_9a84d0bf2b1b346d4facc5c35708b6b28dff83808da32d730dd8b5b704a09ea9@group.calendar.google.com",
    "somewhere": "0904a30f4a68afcd07b0785db27ac2c2cda50510ffc27d8a377a8e5985125d1e@group.calendar.google.com",
    "caprice": "c_0861c13f03faa5868419d8f97a95c4c024c1a2329f7e8eb97b710f9ffa734a27@group.calendar.google.com",
    "grand-admiral": "laromayachts@gmail.com",
    "solaris": "c_51dac18651b5d6e06c508c37fe4ba1d96db8dca3afe0548d74d056cc3f9147e9@group.calendar.google.com",
    "kilauea": "c_981c25bd8112e50e895b5cd74c7ee0d720b3f6a7b4091d445ca2717138dcf09b@group.calendar.google.com",
    "moltopiaciuto": "c_a856eb6ccb4a18bc58d94dd61346f007a12051078c64c278015e3fa33db9a9ef@group.calendar.google.com",
    "brusea": "c_2af4d20917ba295e4efb91b5ce1049670b831d9d9e90fae8714db297330a23c9@group.calendar.google.com",
    "sea-suite": "c_7c006173eb06aba1283d7f6c22b3d1742b1d2a602392ac2c29fbcf9f49e347ee@group.calendar.google.com",
    "atlantia": "d3b26f15044ae5dcf0b9dd17eca86e7b9d58436adaf4df80273c70b7b38f84bd@group.calendar.google.com",
    "exumas": "c_2f545dc7bf24040e4b4e7e296d928efd0e0acf5dbaf20241d1cde6ae62e2e72b@group.calendar.google.com",
    "paragon": "4a8c3935509105e41f8c120af70f1b11dff33b6f786530b367e763ef358e74f0@group.calendar.google.com",
    "le-grand-bleu": "sf8m2t5lb9smhjosil5sandj83mi5n73@import.calendar.google.com",
    "dont-tell-mom": "c_2ba9ea17988c1fda21d45248d23f418e639f82bc6c47d371c7cdc97bce4f53b7@group.calendar.google.com",
    "spysea": "c_31ca4f15a5ce784c07ed646ad36f63d9e0bdf47d951a7cc4c85c0a2390b820ca@group.calendar.google.com",
    "orca": "c_4d31ad753b378991d747d74ef82a2dbc68cf0cd1b544ad9772920984eecfd857@group.calendar.google.com",
    "lupo-ii": "lupo2yacht@gmail.com",
    "carpediem1": "050ebcbbb3e0d1da85d68e9c6df7891e554c1a8368e5d1cd6a75dd81f4a4f99e@group.calendar.google.com",
    "makebighappen": "c_3913a41064752bcf432b10272e11a44d39fd160a1f05579267911f2a9202838b@group.calendar.google.com",
    "rmmjob": "c_29b0d0789a151a63ece847ab61fde2e7ab446d293ff3f4569dd99dc36ad0be78@group.calendar.google.com",
    "no-curfew": "c_c5e227864d8476d3981bbfaa5e785f8023eb6b559e50c08f4dfde5fa6d1171ad@group.calendar.google.com",
    "carpediem2": "f624bde7ca48e3205cf6f632cc3d2850a4eefd748e041893bef159ec8a6cabc2@group.calendar.google.com"
  },
  direct: {
    // Miami Boat Rent, 17 Dec 2026 (seen in person). NET broker rates (low season, may change in February);
    // $100 off Monday–Thursday. Gratuity not included. $300 refundable damage deposit.
    "prestige-58": {
      name: "Jack Trenton",
      builder: "Prestige 550 Flybridge",
      feet: 58,
      year: 2015,
      type: "Flybridge Yacht",
      guests: 13,
      cabins: 3,
      tagline: "Downtown Miami · Refit 2024 · Floating pool + paddleboard",
      taglineEs: "Downtown Miami · Renovado en 2024 · Piscina flotante + paddleboard",
      taglinePt: "Downtown Miami · Reformado em 2024 · Piscina flutuante + stand-up paddle",
      // Lower margin on purpose (user, 18 Dec 2026): 15% markup instead of 20%, to push volume with Miami Boat Rent
      markup: 0.15,
      net: { "4 hours": 1650, "6 hours": 2250, "8 hours": 3050 },
      netWeekday: { "4 hours": 1550, "6 hours": 2150, "8 hours": 2950 },
      departure: "Venetian Marina (Downtown Miami)",
      crew: ["Captain", "Mate"],
      toys: ["Inflatable floating pool", "Paddleboard"],
      rules: ["$300 refundable damage deposit"],
      calendar: "calendar.online:d64417749b9aa3a3ca89",
      summary: "A 58 ft Prestige flybridge yacht, refitted in 2024, departing from Downtown Miami on the Venetian Causeway. Up to 13 guests, three cabins and a floating pool for swim stops.",
      about: [
        { p: "A 58 ft Prestige flybridge yacht, built in 2015 and refitted in 2024, departing from Downtown Miami on the Venetian Causeway. Up to 13 guests. We went to see her in person before adding her to the fleet." },
        { h: "Deck spaces" },
        { p: "A big flybridge with a sunpad and lounge seating, a shaded aft deck with an outdoor dining table, and walkaround side decks to the bow." },
        { h: "Interior" },
        { p: "A bright salon with wraparound windows, a full-beam master cabin, a VIP cabin and a twin cabin, finished in warm wood." },
        { h: "On the water" },
        { p: "An inflatable floating pool and a paddleboard for swim stops at the sandbar or off Star Island." },
        { h: "On board" },
        { p: "Water, sparkling water and sodas included. Gratuity is not included. A $300 refundable damage deposit applies." },
      ],
      // Pro photos from Miami Boat Rent's Drive folder ("Prestige 550 / ready"), saved to our own site
      images: [
        "/assets/img/fleet/prestige-58/prestige-58-01.jpg",
        "/assets/img/fleet/prestige-58/prestige-58-02.jpg",
        "/assets/img/fleet/prestige-58/prestige-58-03.jpg",
        "/assets/img/fleet/prestige-58/prestige-58-04.jpg",
        "/assets/img/fleet/prestige-58/prestige-58-05.jpg",
        "/assets/img/fleet/prestige-58/prestige-58-06.jpg",
        "/assets/img/fleet/prestige-58/prestige-58-07.jpg",
        "/assets/img/fleet/prestige-58/prestige-58-08.jpg",
        "/assets/img/fleet/prestige-58/prestige-58-09.jpg",
        "/assets/img/fleet/prestige-58/prestige-58-10.jpg",
        "/assets/img/fleet/prestige-58/prestige-58-11.jpg",
        "/assets/img/fleet/prestige-58/prestige-58-12.jpg"
      ]
    },
    // Owner's WhatsApp listing ("Horizon FD90 Aston Martin"), 19 Nov 2026. Net broker prices, gratuity included.
    // Direct from owner Sabah (@matrix_yacht), 14 Dec 2026: NET broker pricing, fuel included for Miami day
    // charters at ideal speed. Calendar coming; booked in the Bahamas 24 Dec 2026 - 5 Jan 2027.
    "matrix": {
      name: "Matrix",
      builder: "Baglietto",
      feet: 135,
      type: "Super Yacht",
      guests: 13,
      tagline: "Coconut Grove · Sauna · Underwater scooters · Crew of 4",
      taglineEs: "Coconut Grove · Sauna · Scooters submarinos · 4 tripulantes",
      taglinePt: "Coconut Grove · Sauna · Scooters subaquáticos · 4 tripulantes",
      net: { "4 hours": 8000, "6 hours": 11000, "8 hours": 14000 },
      departure: "Grove Harbour Marina (Coconut Grove)",
      crew: ["Captain", "Mate", "Stew/Mate", "Stew"],
      toys: ["4 Sublue Vapor Jet underwater scooters", "3 paddleboards", "Snorkeling gear and fins", "Fiesta Island 8-person inflatable"],
      rules: ["No smoking", "No red wine", "No pets"],
      // Dates the yacht is away, until the owner's live calendar is connected: [first day, last day]
      blocked: [["2026-12-24", "2027-01-05"]],
      summary: "Matrix is a one-of-one 135 ft Baglietto superyacht departing from Grove Harbour Marina in Coconut Grove, with a sauna on board, underwater scooters and a crew of four.",
      about: [
        { p: "Matrix is a one-of-one 135 ft Baglietto superyacht departing from Grove Harbour Marina in Coconut Grove. Up to 13 guests, with a crew of four: captain, mate, stew/mate and stew. Fuel is included for Miami day charters." },
        { h: "Deck spaces" },
        { p: "A shaded flybridge lounge with sunpads, an outdoor dining table and an aft deck with sunpads right on the water." },
        { h: "Interior" },
        { p: "A wide main salon with wraparound sofas and windows on the bay, a round glass dining room, and en-suite cabins finished in warm wood." },
        { h: "Wellness" },
        { p: "A sauna on board: steam, then jump in the bay." },
        { h: "Water toys" },
        { p: "Four Sublue Vapor Jet underwater scooters, three paddleboards, snorkeling gear and fins, and an 8-person Fiesta Island inflatable." },
        { h: "On board" },
        { p: "No smoking, no red wine and no pets." },
      ],
      images: [
        "/assets/img/fleet/matrix/matrix-01.jpg?v=2",
        "/assets/img/fleet/matrix/matrix-02.jpg?v=2",
        "/assets/img/fleet/matrix/matrix-03.jpg?v=2",
        "/assets/img/fleet/matrix/matrix-04.jpg?v=2",
        "/assets/img/fleet/matrix/matrix-05.jpg?v=2",
        "/assets/img/fleet/matrix/matrix-06.jpg?v=2",
        "/assets/img/fleet/matrix/matrix-07.jpg?v=2",
        "/assets/img/fleet/matrix/matrix-08.jpg?v=2",
        "/assets/img/fleet/matrix/matrix-09.jpg?v=2",
        "/assets/img/fleet/matrix/matrix-10.jpg?v=2",
        "/assets/img/fleet/matrix/matrix-11.jpg?v=2",
        "/assets/img/fleet/matrix/matrix-12.jpg?v=2",
        "/assets/img/fleet/matrix/matrix-13.jpg?v=2",
        "/assets/img/fleet/matrix/matrix-14.jpg?v=2",
      ]
    },
    "aqua-life": {
      name: "Aqua Life",
      builder: "Horizon FD90 Sky Lounge",
      feet: 92,
      year: 2021,
      type: "Motor Yacht",
      guests: 13,
      // One short line on the fleet card, so clients see why it differs from similar yachts
      tagline: "Downtown Miami · 2 Seabobs + jet ski · Gratuity included",
      taglineEs: "Downtown Miami · 2 Seabobs + moto acuática · Propina incluida",
      taglinePt: "Downtown Miami · 2 Seabobs + jet ski · Gorjeta incluída",
      net: { "4 hours": 6000, "6 hours": 8000, "8 hours": 10000 },
      netWeekday: { "4 hours": 5500, "6 hours": 7500, "8 hours": 9000 },
      gratuityIncluded: true,
      departure: "Aston Martin Residences, Downtown Miami",
      crew: ["Captain", "Crew"],
      toys: ["2 Seabobs", "Jet ski (1 hour included)"],
      rules: ["No smoking", "No red wine", "No pets"],
      calendar: "hypertoyz11@gmail.com",
      calendarMatch: ["horizon", "aqua life", "aqualife"],
      summary: "A 2021 Horizon FD90 Sky Lounge departing from the private superyacht marina at the Aston Martin Residences in Downtown Miami, where the Miami River meets Biscayne Bay.",
      about: [
        { p: "A 2021 Horizon FD90 Sky Lounge departing from the private superyacht marina at the Aston Martin Residences in Downtown Miami, where the Miami River meets Biscayne Bay. Up to 13 guests, with gratuity included in the price." },
        { h: "Deck spaces" },
        { p: "Panoramic skyline views from the bow lounge with its two tables, and a sky lounge flybridge with seating, a bar and a sun pad." },
        { h: "Interior" },
        { p: "A modern open-plan salon with wraparound lounge seating, a dining table and a marble bar." },
        { h: "After dark" },
        { p: "Underwater LED lighting around the hull for evening cruises on the bay." },
        { h: "Water toys" },
        { p: "Two Seabobs and a jet ski (one hour of jet ski use included; a second jet ski is available)." },
        { h: "On board" },
        { p: "No smoking, no red wine and no pets." },
      ],
      images: [
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-RHLMps2/0/LJcbJNb4JJg4Ctz36WNcLxMgmPbtc6K85nPqtwfmj/X2/DJI_20260814110017_0583_D-X2.jpg",
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-t225tjT/0/KP8v8RcNWwjWQCbzbmhfL6G4fZp3VzGP2JZZmhKPh/X2/DJI_20260814110112_0613_D-X2.jpg",
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-mZ5shXs/0/KVT775RHNGDbZBvrGtWGcvmpwNL6tz7WwfWxp5LQM/X2/DJI_20260814113258_0830_D-X2.jpg",
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-kJdcVNZ/0/NWjdDDccZKHVSrHNzDbgFq5gFGBjsbtvnczW6tJpj/X2/DJI_20260814110210_0631_D-X2.jpg",
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-J5jHkJH/0/LzM626bHCGrRqdmXN66TrhrH43nNFpVZk9R6Bpnq8/X2/20261016_153126-X2.jpg",
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-dKCPjmm/0/KDL5qTQRTcMZ3xFKc3FCZFDHTKzmT4Dx5tsrqQtfc/X2/DSC04836-X2.jpg",
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-cbkDFRf/0/MLTjMNxSMTXK79PpcwstSJQVZXhnKt55dsm4QKZfP/X2/DSC04884-X2.jpg",
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-ck5QPkM/0/L8FTsTHhHFvRJGpDZmPCs6S7cV33Nb8NMHH3C2DNn/X2/DSC04891-X2.jpg",
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-3P8PsMM/0/Kp5bkbztbMHtd2XmmCBf4CfF3zgwLwD7B6KBTRBRj/X2/DSC04851-X2.jpg",
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-R6wh6HP/0/LFMsjxdtrzxvWZDLDzMqq6965fWHGGFFgphjmPLSz/X2/DSC04937-X2.jpg",
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-rvqDgmX/0/MHfgzNmzH3NSzkNwjF3nD73GNdfjDvVFNWZ7qGghM/X2/20261028_163959-X2.jpg",
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-GsdsGLR/0/MsqnJtvMdsZfs595457Vkqs74xnrc7RR2HXDp66Gw/X2/DSC05090-HDR-X2.jpg",
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-5DVtLR6/0/KSHxQQnHLCzNCfmcTbwFH4FKqsVfcSmPwXQpJzDhB/X2/DSC05015-HDR-X2.jpg",
        "https://photos.smugmug.com/AQUA-LIFE-2021-92-Horizon-FD90-Sky-Lounge/i-jDFxCSB/0/NCvgP2qKcrJPmGMsx7tpZxWxGcxS8jMj9f62Zv2JL/X2/20261028_070122-X2.jpg"
      ]
    },
    // Gale Yachting (Michael), West Palm Beach, 12 Dec 2026. sell = Gale's public rate; net = Gale's rate minus our 15% commission (confirmed by Michael).
    "tatou": {
      name: "Tatou",
      builder: "Princess V58",
      feet: 58,
      year: 2016,
      type: "Sports Yacht",
      guests: 12,
      cabins: 3,
      net: { "4 hours": 3400, "6 hours": 4250, "8 hours": 5100 },
      sell: { "4 hours": 4000, "6 hours": 5000, "8 hours": 6000 },
      departure: "Palm Beach Yacht Club (West Palm Beach)",
      crew: ["Captain", "Stew"],
      toys: ["Snorkeling gear with fins", "2 paddleboards", "Water mat", "Inflatable flamingo"],
      summary: "A sleek Princess V58 sports yacht in West Palm Beach, with a main deck salon made for entertaining and speeds up to 37 knots.",
      about: [
        { p: "A sleek Princess V58 sports yacht in West Palm Beach, up to 12 guests. She cruises with confidence and reaches up to 37 knots, ideal for stylish coastal cruising." },
        { h: "Interior" },
        { p: "The main deck salon has a U-shaped sofa around a dining table, a sideboard with glass and bottle storage, a refrigerator and a 46 inch TV. Below deck, large hull windows bring natural light into three cabins." },
        { h: "On board" },
        { p: "Captain and stew, water, sodas, ice and towels, snorkeling gear, two paddleboards, a water mat and an inflatable flamingo." },
      ],
      images: [
        "https://qegwmcapvobkgarrlvgy.supabase.co/storage/v1/object/public/fleet-images/1770930570567-1fsls3lq4j.png",
        "https://qegwmcapvobkgarrlvgy.supabase.co/storage/v1/object/public/fleet-images/1770930570567-3w7zxgzijtr.webp",
        "https://qegwmcapvobkgarrlvgy.supabase.co/storage/v1/object/public/fleet-images/1770930570567-c3l4a8aabkd.webp",
        "https://qegwmcapvobkgarrlvgy.supabase.co/storage/v1/object/public/fleet-images/1770930570567-up7oqwcqeao.webp"
      ]
    },
    "pacha": {
      name: "Pacha",
      builder: "Vanquish VQ58",
      feet: 58,
      year: 2023,
      type: "Sports Yacht",
      guests: 12,
      cabins: 1,
      net: { "4 hours": 5100, "6 hours": 5950, "8 hours": 7225 },
      sell: { "4 hours": 6000, "6 hours": 7000, "8 hours": 8500 },
      departure: "Palm Harbor Marina (West Palm Beach)",
      crew: ["Captain", "Stew"],
      toys: ["Seabobs", "Tender", "Pool float", "Snorkel gear"],
      summary: "A 2023 Vanquish VQ58 at Palm Harbor Marina in West Palm Beach: fast, dry and sharp to handle, with open lounging decks and a big swim platform.",
      about: [
        { p: "A 2023 Vanquish VQ58 in West Palm Beach, up to 12 guests. Her stepped hull delivers quick acceleration and a comfortable, dry ride even at speed." },
        { h: "On deck" },
        { p: "Wide open lounging areas and a generous swim platform for sunbathing and time in the water." },
        { h: "On board" },
        { p: "Captain and stew, water, sodas, ice and towels, Seabobs, a tender, a pool float and snorkel gear." },
      ],
      images: [
        "https://qegwmcapvobkgarrlvgy.supabase.co/storage/v1/object/public/fleet-images/1771265985707-7frkyfn0906.png",
        "https://qegwmcapvobkgarrlvgy.supabase.co/storage/v1/object/public/fleet-images/1771265985707-5yox2lg3o7u.jpg",
        "https://qegwmcapvobkgarrlvgy.supabase.co/storage/v1/object/public/fleet-images/1771265985707-in96yet6m8.jpeg",
        "https://qegwmcapvobkgarrlvgy.supabase.co/storage/v1/object/public/fleet-images/1771265985707-r90mxbndiy.webp"
      ]
    },
    // Gale Yachting (Michael), 12 Dec 2026: 10% commission, markup allowed. Sold at Gale's public rate + 5%,
    // so we keep about 15% like Tatou and Pacha. net = Gale's rate minus our 10%.
    "rock-stars": {
      name: "Rock Stars",
      builder: "Horizon FD92",
      feet: 92,
      year: 2022,
      type: "Motor Yacht",
      guests: 12,
      cabins: 4,
      tagline: "West Palm Beach · Jacuzzi · 4 cabins · Crew of 3",
      taglineEs: "West Palm Beach · Jacuzzi · 4 camarotes · 3 tripulantes",
      taglinePt: "West Palm Beach · Jacuzzi · 4 cabines · 3 tripulantes",
      net: { "4 hours": 10800, "6 hours": 12150, "8 hours": 13500 },
      sell: { "4 hours": 12600, "6 hours": 14175, "8 hours": 15750 },
      departure: "West Palm Beach",
      crew: ["Captain", "Mate", "Stew"],
      toys: ["Tender", "Floating island"],
      summary: "A 92 ft Horizon FD Series motor yacht in West Palm Beach, with huge interior volume, a jacuzzi and decks built for entertaining.",
      about: [
        { p: "A 92 ft Horizon FD Series motor yacht in West Palm Beach, up to 12 guests. Her fast-displacement hull, wide beam and big windows give her the volume and light of a much larger yacht." },
        { h: "Interior" },
        { p: "Four en-suite staterooms, including a full-beam master, plus day heads in the salon and sky lounge for day guests." },
        { h: "On board" },
        { p: "Captain, mate and stew, a jacuzzi, stabilizers, Wi-Fi and Bluetooth audio, water, sodas, ice and towels, a tender and a floating island." },
      ],
      images: [
        "https://qegwmcapvobkgarrlvgy.supabase.co/storage/v1/object/public/fleet-images/1772039548743-7wj1lgo35pc.png",
        "https://qegwmcapvobkgarrlvgy.supabase.co/storage/v1/object/public/fleet-images/1772039548743-s34qn9nzzj9.png",
        "https://qegwmcapvobkgarrlvgy.supabase.co/storage/v1/object/public/fleet-images/1772039548743-x7dogutgurc.png",
        "https://qegwmcapvobkgarrlvgy.supabase.co/storage/v1/object/public/fleet-images/1772039548743-cc316pi8tsl.png"
      ]
    }
  }
};
