/* Default spec columns, eras, ranks and other fixed lists. */
"use strict";

/* ---------- constants ---------- */
const DEFAULT_FIELDS = [
  {key:"caseDiameter", label:"Case diameter"},
  {key:"caseMaterial", label:"Case material"},
  {key:"movement", label:"Movement"},
  {key:"waterResistance", label:"Water resistance"},
  {key:"crystal", label:"Crystal"},
  {key:"bracelet", label:"Bracelet / strap"}
];
const ERAS = [{key:"vintage", name:"Vintage"}, {key:"old", name:"Old"}, {key:"modern", name:"Modern"}];
/* Ranks follow watch-rankings.com, highest first */
const RANKS = [
  {key:"ultra", name:"Ultra Luxury", short:"U", stars:5, band:"Over $40,000", lo:40000, hi:null},
  {key:"high", name:"High-End Luxury", short:"H", stars:4, band:"$10,000 – $40,000", lo:10000, hi:40000},
  {key:"luxury", name:"Luxury", short:"L", stars:3, band:"$5,000 – $10,000", lo:5000, hi:10000},
  {key:"basic", name:"Basic Luxury", short:"B", stars:2, band:"$1,500 – $5,000", lo:1500, hi:5000},
  {key:"entry", name:"Entry Luxury", short:"E", stars:1, band:"$500 – $1,500", lo:500, hi:1500},
  {key:"watches", name:"Watches", short:"W", stars:0, band:"Under $500", lo:null, hi:500}
];
const rankOf = k => RANKS.find(r => r.key === k);
const rankName = k => RANKS.find(r => r.key === k)?.name || "";
const SLOTS = [{key:"front", label:"Front of case"}, {key:"back", label:"Case back"}, {key:"strap", label:"Strap / bracelet"}];
const FLAGS = {"switzerland":"CH","germany":"DE","japan":"JP","france":"FR","united kingdom":"GB","england":"GB","italy":"IT","united states":"US","usa":"US","austria":"AT","denmark":"DK","sweden":"SE","netherlands":"NL","finland":"FI","russia":"RU","china":"CN","belgium":"BE","spain":"ES","monaco":"MC","hong kong":"HK","australia":"AU","canada":"CA","czech republic":"CZ","norway":"NO","poland":"PL","singapore":"SG","south korea":"KR","india":"IN","ireland":"IE","portugal":"PT"};
