// Hand edits for whenistestcricketonnext.com
// Loaded by the page (index.html).
//
// HAND_EDITS is for the things CricketData doesn't know or gets wrong.
// Each entry is matched to a Test by home team, away team and start date
// (within two days). Use the team names exactly as the site shows them,
// with " (w)" for women's teams.
//   watch: { home, away, uk } — channels in the home country, the away
//                                country and UK/Ireland (leave out any not known)
//   broadcaster:  "..."         — a single line of text instead
//   start:        "...Z"          — corrects CricketData's start time (GMT)
//   hide: true                    — removes a Test from the site
var AUS_NZ_WATCH = { home: "Seven / 7plus, Fox Cricket / Kayo Sports", away: "Sky Sport", uk: "TNT Sports" };
// England is the away side, so its channel is the UK/Ireland one; no separate away entry.
var SA_ENG_WATCH = { home: "SuperSport", uk: "Sky Sports" };
var HAND_EDITS = [
  { home: "South Africa", away: "Australia", date: "2026-10-18",
    watch: { home: "SuperSport", away: "Fox Cricket / Kayo Sports", uk: "Sky Sports" } },
  { home: "South Africa", away: "Australia", date: "2026-10-27",
    watch: { home: "SuperSport", away: "Fox Cricket / Kayo Sports", uk: "Sky Sports" } },
  { home: "South Africa", away: "Bangladesh", date: "2026-11-23",
    watch: { home: "SuperSport", away: "Rabbithole Prime", uk: "Sky Sports" } },
  // CricketData has Christchurch at 22:00 GMT on 27 Nov; it starts 11:00 local on 27 Nov, 22:00 GMT on 26 Nov.
  { home: "New Zealand", away: "India", date: "2026-11-27", start: "2026-11-26T22:00:00Z",
    watch: { home: "Sky Sport", away: "Sony Sports Network / Sony LIV", uk: "TNT Sports" } },
  { home: "South Africa (w)", away: "India (w)", date: "2026-12-09",
    watch: { home: "SuperSport", away: "Star Sports / JioHotstar", uk: "Sky Sports" } },
  { home: "South Africa", away: "England", date: "2026-12-17", watch: SA_ENG_WATCH },
  { home: "South Africa", away: "England", date: "2026-12-26", watch: SA_ENG_WATCH },
  { home: "South Africa", away: "England", date: "2027-01-03", watch: SA_ENG_WATCH },
  // Australia v New Zealand: Seven/7plus free-to-air and Fox Cricket/Kayo in AUS, Sky Sport in NZ, TNT Sports in UK/Ireland.
  { home: "Australia", away: "New Zealand", date: "2026-12-09", watch: AUS_NZ_WATCH },
  { home: "Australia", away: "New Zealand", date: "2026-12-17", watch: AUS_NZ_WATCH },
  // CricketData has the MCG Boxing Day Test at 11:30 GMT on 26 Dec; it starts 10:30 local, 23:30 GMT on 25 Dec.
  { home: "Australia", away: "New Zealand", date: "2026-12-26", start: "2026-12-25T23:30:00Z", watch: AUS_NZ_WATCH },
  // CricketData has the SCG Test at 23:30 GMT on 4 Jan; it starts 10:30 local on 4 Jan, 23:30 GMT on 3 Jan.
  { home: "Australia", away: "New Zealand", date: "2027-01-04", start: "2027-01-03T23:30:00Z", watch: AUS_NZ_WATCH }
];
