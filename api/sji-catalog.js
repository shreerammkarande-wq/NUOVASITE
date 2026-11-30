/* ═══════════════════════════════════════════════════════════════════════
   SHRI JAGDAMBA INDUSTRY — the product catalog, as the app has it

   GENERATED FROM manage/index.html. Do not hand-edit.

   The write endpoint has to reject a product name the app would not
   recognise. If a record went in as "Groundnut Oil 1 Ltr" instead of
   "Groundnut Oil (1 ltr)", it would save without complaint and then be
   invisible to every stock calculation — oil would leave the godown on
   paper and never be deducted. So the catalog has to be here, exactly as
   the app spells it.

   This is a copy, and copies drift. tcatalog.js re-extracts these three
   from index.html and fails if they have diverged. Run it after any change
   to the rate card.
   ═══════════════════════════════════════════════════════════════════════ */

const CATALOG_RATES = {
  "Groundnut Oil (200 ml)": {
    "name": "Groundnut Oil (200 ml)",
    "retail": 121,
    "wholesale": 105,
    "unit": "Bottles"
  },
  "Groundnut Oil (500 ml)": {
    "name": "Groundnut Oil (500 ml)",
    "retail": 179,
    "wholesale": 152,
    "unit": "Bottles"
  },
  "Groundnut Oil (1 ltr)": {
    "name": "Groundnut Oil (1 ltr)",
    "retail": 326,
    "wholesale": 284,
    "unit": "Bottles"
  },
  "Groundnut Oil (5 ltr)": {
    "name": "Groundnut Oil (5 ltr)",
    "retail": 1544,
    "wholesale": 1313,
    "unit": "Bottles"
  },
  "Groundnut Oil (Loose)": {
    "name": "Groundnut Oil (Loose)",
    "retail": 273,
    "wholesale": 252,
    "unit": "Litres (Ltr)"
  },
  "Groundnut Cake (Loose)": {
    "name": "Groundnut Cake (Loose)",
    "retail": 45,
    "wholesale": 40,
    "unit": "Kg"
  },
  "Groundnut Cake (50 Kg Bag)": {
    "name": "Groundnut Cake (50 Kg Bag)",
    "retail": 2200,
    "wholesale": 2000,
    "unit": "Bags (50Kg)"
  },
  "Sunflower Oil (200 ml)": {
    "name": "Sunflower Oil (200 ml)",
    "retail": 137,
    "wholesale": 126,
    "unit": "Bottles"
  },
  "Sunflower Oil (500 ml)": {
    "name": "Sunflower Oil (500 ml)",
    "retail": 200,
    "wholesale": 184,
    "unit": "Bottles"
  },
  "Sunflower Oil (1 ltr)": {
    "name": "Sunflower Oil (1 ltr)",
    "retail": 368,
    "wholesale": 336,
    "unit": "Bottles"
  },
  "Sunflower Oil (5 ltr)": {
    "name": "Sunflower Oil (5 ltr)",
    "retail": 1743,
    "wholesale": 1575,
    "unit": "Bottles"
  },
  "Sunflower Oil (Loose)": {
    "name": "Sunflower Oil (Loose)",
    "retail": 326,
    "wholesale": 305,
    "unit": "Litres (Ltr)"
  },
  "Sunflower Cake (Loose)": {
    "name": "Sunflower Cake (Loose)",
    "retail": 35,
    "wholesale": 30,
    "unit": "Kg"
  },
  "Sunflower Cake (50 Kg Bag)": {
    "name": "Sunflower Cake (50 Kg Bag)",
    "retail": 1700,
    "wholesale": 1500,
    "unit": "Bags (50Kg)"
  },
  "Safflower Oil (200 ml)": {
    "name": "Safflower Oil (200 ml)",
    "retail": 147,
    "wholesale": 137,
    "unit": "Bottles"
  },
  "Safflower Oil (500 ml)": {
    "name": "Safflower Oil (500 ml)",
    "retail": 215,
    "wholesale": 200,
    "unit": "Bottles"
  },
  "Safflower Oil (1 ltr)": {
    "name": "Safflower Oil (1 ltr)",
    "retail": 399,
    "wholesale": 368,
    "unit": "Bottles"
  },
  "Safflower Oil (5 ltr)": {
    "name": "Safflower Oil (5 ltr)",
    "retail": 1895,
    "wholesale": 1785,
    "unit": "Bottles"
  },
  "Safflower Oil (Loose)": {
    "name": "Safflower Oil (Loose)",
    "retail": 368,
    "wholesale": 336,
    "unit": "Litres (Ltr)"
  },
  "Safflower Cake (Loose)": {
    "name": "Safflower Cake (Loose)",
    "retail": 32,
    "wholesale": 28,
    "unit": "Kg"
  },
  "Safflower Cake (50 Kg Bag)": {
    "name": "Safflower Cake (50 Kg Bag)",
    "retail": 1550,
    "wholesale": 1350,
    "unit": "Bags (50Kg)"
  },
  "Mustard Oil (200 ml)": {
    "name": "Mustard Oil (200 ml)",
    "retail": 131,
    "wholesale": 121,
    "unit": "Bottles"
  },
  "Mustard Oil (500 ml)": {
    "name": "Mustard Oil (500 ml)",
    "retail": 189,
    "wholesale": 173,
    "unit": "Bottles"
  },
  "Mustard Oil (1 ltr)": {
    "name": "Mustard Oil (1 ltr)",
    "retail": 352,
    "wholesale": 320,
    "unit": "Bottles"
  },
  "Mustard Oil (5 ltr)": {
    "name": "Mustard Oil (5 ltr)",
    "retail": 1670,
    "wholesale": 1460,
    "unit": "Bottles"
  },
  "Mustard Oil (Loose)": {
    "name": "Mustard Oil (Loose)",
    "retail": 305,
    "wholesale": 273,
    "unit": "Litres (Ltr)"
  },
  "Mustard Cake (Loose)": {
    "name": "Mustard Cake (Loose)",
    "retail": 36,
    "wholesale": 32,
    "unit": "Kg"
  },
  "Mustard Cake (50 Kg Bag)": {
    "name": "Mustard Cake (50 Kg Bag)",
    "retail": 1750,
    "wholesale": 1550,
    "unit": "Bags (50Kg)"
  },
  "Coconut Oil (200 ml)": {
    "name": "Coconut Oil (200 ml)",
    "retail": 189,
    "wholesale": 173,
    "unit": "Bottles"
  },
  "Coconut Oil (500 ml)": {
    "name": "Coconut Oil (500 ml)",
    "retail": 278,
    "wholesale": 247,
    "unit": "Bottles"
  },
  "Coconut Oil (1 ltr)": {
    "name": "Coconut Oil (1 ltr)",
    "retail": 509,
    "wholesale": 457,
    "unit": "Bottles"
  },
  "Coconut Oil (5 ltr)": {
    "name": "Coconut Oil (5 ltr)",
    "retail": 2415,
    "wholesale": 2153,
    "unit": "Bottles"
  },
  "Coconut Oil (Loose)": {
    "name": "Coconut Oil (Loose)",
    "retail": 462,
    "wholesale": 420,
    "unit": "Litres (Ltr)"
  },
  "Coconut Cake (Loose)": {
    "name": "Coconut Cake (Loose)",
    "retail": 42,
    "wholesale": 38,
    "unit": "Kg"
  },
  "Coconut Cake (50 Kg Bag)": {
    "name": "Coconut Cake (50 Kg Bag)",
    "retail": 2050,
    "wholesale": 1850,
    "unit": "Bags (50Kg)"
  },
  "Sesame Oil (200 ml)": {
    "name": "Sesame Oil (200 ml)",
    "retail": 200,
    "wholesale": 189,
    "unit": "Bottles"
  },
  "Sesame Oil (500 ml)": {
    "name": "Sesame Oil (500 ml)",
    "retail": 289,
    "wholesale": 273,
    "unit": "Bottles"
  },
  "Sesame Oil (1 ltr)": {
    "name": "Sesame Oil (1 ltr)",
    "retail": 525,
    "wholesale": 504,
    "unit": "Bottles"
  },
  "Sesame Oil (5 ltr)": {
    "name": "Sesame Oil (5 ltr)",
    "retail": 2494,
    "wholesale": 1838,
    "unit": "Bottles"
  },
  "Sesame Oil (Loose)": {
    "name": "Sesame Oil (Loose)",
    "retail": 399,
    "wholesale": 357,
    "unit": "Litres (Ltr)"
  },
  "Sesame Cake (Loose)": {
    "name": "Sesame Cake (Loose)",
    "retail": 40,
    "wholesale": 35,
    "unit": "Kg"
  },
  "Sesame Cake (50 Kg Bag)": {
    "name": "Sesame Cake (50 Kg Bag)",
    "retail": 1950,
    "wholesale": 1700,
    "unit": "Bags (50Kg)"
  },
  "Flaxseed Oil (200 ml)": {
    "name": "Flaxseed Oil (200 ml)",
    "retail": 152,
    "wholesale": 137,
    "unit": "Bottles"
  },
  "Flaxseed Oil (500 ml)": {
    "name": "Flaxseed Oil (500 ml)",
    "retail": 221,
    "wholesale": 205,
    "unit": "Bottles"
  },
  "Flaxseed Oil (1 ltr)": {
    "name": "Flaxseed Oil (1 ltr)",
    "retail": 404,
    "wholesale": 373,
    "unit": "Bottles"
  },
  "Flaxseed Oil (5 ltr)": {
    "name": "Flaxseed Oil (5 ltr)",
    "retail": 1916,
    "wholesale": 1628,
    "unit": "Bottles"
  },
  "Flaxseed Oil (Loose)": {
    "name": "Flaxseed Oil (Loose)",
    "retail": 336,
    "wholesale": 315,
    "unit": "Litres (Ltr)"
  },
  "Flaxseed Cake (Loose)": {
    "name": "Flaxseed Cake (Loose)",
    "retail": 35,
    "wholesale": 30,
    "unit": "Kg"
  },
  "Flaxseed Cake (50 Kg Bag)": {
    "name": "Flaxseed Cake (50 Kg Bag)",
    "retail": 1700,
    "wholesale": 1450,
    "unit": "Bags (50Kg)"
  },
  "Almond Oil (200 ml)": {
    "name": "Almond Oil (200 ml)",
    "retail": 557,
    "wholesale": 557,
    "unit": "Bottles"
  },
  "Almond Oil (500 ml)": {
    "name": "Almond Oil (500 ml)",
    "retail": 1292,
    "wholesale": 1292,
    "unit": "Bottles"
  },
  "Almond Oil (1 ltr)": {
    "name": "Almond Oil (1 ltr)",
    "retail": 2436,
    "wholesale": 2436,
    "unit": "Bottles"
  }
};

const PACKAGING_TYPES = [
  {
    "id": "pkg_5l_bottle",
    "name": "5 Ltr Bottle",
    "category": "bottle",
    "icon": "fa-bottle-water",
    "unit": "Nos",
    "color": "#0D9488"
  },
  {
    "id": "pkg_1l_bottle",
    "name": "1 Ltr Bottle",
    "category": "bottle",
    "icon": "fa-bottle-water",
    "unit": "Nos",
    "color": "#14B8A6"
  },
  {
    "id": "pkg_500ml_bottle",
    "name": "500 ml Bottle",
    "category": "bottle",
    "icon": "fa-bottle-water",
    "unit": "Nos",
    "color": "#2DD4BF"
  },
  {
    "id": "pkg_200ml_bottle",
    "name": "200 ml Bottle",
    "category": "bottle",
    "icon": "fa-bottle-water",
    "unit": "Nos",
    "color": "#5EEAD4"
  },
  {
    "id": "pkg_100ml_bottle",
    "name": "100 ml Bottle",
    "category": "bottle",
    "icon": "fa-bottle-water",
    "unit": "Nos",
    "color": "#99F6E4"
  },
  {
    "id": "pkg_1lx6_box",
    "name": "1 LTRX6 NO BOX",
    "category": "box",
    "icon": "fa-box-open",
    "unit": "Nos",
    "color": "#854D0E"
  },
  {
    "id": "pkg_1lx10_box",
    "name": "1 LTRX10 NO BOX",
    "category": "box",
    "icon": "fa-box-open",
    "unit": "Nos",
    "color": "#A16207"
  },
  {
    "id": "pkg_5lx1_box",
    "name": "5 LTRX1 NO BOX",
    "category": "box",
    "icon": "fa-box-open",
    "unit": "Nos",
    "color": "#CA8A04"
  },
  {
    "id": "pkg_5lx2_box",
    "name": "5 LTRX2 NO BOX",
    "category": "box",
    "icon": "fa-box-open",
    "unit": "Nos",
    "color": "#EAB308"
  }
];

const SEED_TYPES = [
  {
    "id": "groundnut",
    "name": "Groundnut",
    "unit": "Kg",
    "yieldOil": 42,
    "yieldCake": 56
  },
  {
    "id": "sunflower",
    "name": "Sunflower",
    "unit": "Kg",
    "yieldOil": 38,
    "yieldCake": 60
  },
  {
    "id": "safflower",
    "name": "Safflower",
    "unit": "Kg",
    "yieldOil": 32,
    "yieldCake": 66
  },
  {
    "id": "sesame",
    "name": "Sesame",
    "unit": "Kg",
    "yieldOil": 45,
    "yieldCake": 53
  },
  {
    "id": "mustard",
    "name": "Mustard",
    "unit": "Kg",
    "yieldOil": 35,
    "yieldCake": 63
  },
  {
    "id": "coconut",
    "name": "Coconut (Copra)",
    "unit": "Kg",
    "yieldOil": 62,
    "yieldCake": 36
  },
  {
    "id": "flaxseed",
    "name": "Flaxseed",
    "unit": "Kg",
    "yieldOil": 34,
    "yieldCake": 64
  },
  {
    "id": "almond",
    "name": "Almond",
    "unit": "Kg",
    "yieldOil": 40,
    "yieldCake": 58
  }
];

const CUSTOMER_RATES = {
  "nikhil sultanpure": {
    "Almond Oil (1 ltr)": 2200,
    "Almond Oil (200 ml)": 505,
    "Almond Oil (500 ml)": 1165,
    "Coconut Cake (50 Kg Bag)": 1915,
    "Coconut Cake (Loose)": 39,
    "Coconut Oil (1 ltr)": 450,
    "Coconut Oil (200 ml)": 170,
    "Coconut Oil (5 ltr)": 2120,
    "Coconut Oil (500 ml)": 245,
    "Coconut Oil (Loose)": 415,
    "Groundnut Cake (50 Kg Bag)": 1965,
    "Groundnut Cake (Loose)": 39,
    "Groundnut Oil (1 ltr)": 265,
    "Groundnut Oil (200 ml)": 98,
    "Groundnut Oil (5 ltr)": 1225,
    "Groundnut Oil (500 ml)": 140,
    "Groundnut Oil (Loose)": 235,
    "Mustard Cake (50 Kg Bag)": 1475,
    "Mustard Cake (Loose)": 30,
    "Mustard Oil (1 ltr)": 290,
    "Mustard Oil (200 ml)": 110,
    "Mustard Oil (5 ltr)": 1320,
    "Mustard Oil (500 ml)": 155,
    "Mustard Oil (Loose)": 245,
    "Safflower Cake (50 Kg Bag)": 1275,
    "Safflower Cake (Loose)": 26,
    "Safflower Oil (1 ltr)": 330,
    "Safflower Oil (200 ml)": 125,
    "Safflower Oil (5 ltr)": 1605,
    "Safflower Oil (500 ml)": 180,
    "Safflower Oil (Loose)": 300,
    "Sesame Cake (50 Kg Bag)": 1655,
    "Sesame Cake (Loose)": 34,
    "Sesame Oil (1 ltr)": 350,
    "Sesame Oil (200 ml)": 130,
    "Sesame Oil (5 ltr)": 1700,
    "Sesame Oil (500 ml)": 190,
    "Sesame Oil (Loose)": 330,
    "Sunflower Cake (50 Kg Bag)": 1385,
    "Sunflower Cake (Loose)": 28,
    "Sunflower Oil (1 ltr)": 295,
    "Sunflower Oil (200 ml)": 110,
    "Sunflower Oil (5 ltr)": 1385,
    "Sunflower Oil (500 ml)": 160,
    "Sunflower Oil (Loose)": 265
  },
  "jsbk": {
    "Almond Oil (1 ltr)": 2200,
    "Almond Oil (200 ml)": 505,
    "Almond Oil (500 ml)": 1165,
    "Coconut Cake (50 Kg Bag)": 1850,
    "Coconut Cake (Loose)": 38,
    "Coconut Oil (1 ltr)": 435,
    "Coconut Oil (200 ml)": 165,
    "Coconut Oil (5 ltr)": 2050,
    "Coconut Oil (500 ml)": 235,
    "Coconut Oil (Loose)": 400,
    "Groundnut Cake (50 Kg Bag)": 1925,
    "Groundnut Cake (Loose)": 39,
    "Groundnut Oil (1 ltr)": 260,
    "Groundnut Oil (200 ml)": 96,
    "Groundnut Oil (5 ltr)": 1205,
    "Groundnut Oil (500 ml)": 140,
    "Groundnut Oil (Loose)": 230,
    "Mustard Cake (50 Kg Bag)": 1500,
    "Mustard Cake (Loose)": 31,
    "Mustard Oil (1 ltr)": 295,
    "Mustard Oil (200 ml)": 110,
    "Mustard Oil (5 ltr)": 1345,
    "Mustard Oil (500 ml)": 160,
    "Mustard Oil (Loose)": 250,
    "Safflower Cake (50 Kg Bag)": 1310,
    "Safflower Cake (Loose)": 27,
    "Safflower Oil (1 ltr)": 340,
    "Safflower Oil (200 ml)": 125,
    "Safflower Oil (5 ltr)": 1650,
    "Safflower Oil (500 ml)": 185,
    "Safflower Oil (Loose)": 310,
    "Sesame Cake (50 Kg Bag)": 1630,
    "Sesame Cake (Loose)": 34,
    "Sesame Oil (1 ltr)": 345,
    "Sesame Oil (200 ml)": 130,
    "Sesame Oil (5 ltr)": 1675,
    "Sesame Oil (500 ml)": 185,
    "Sesame Oil (Loose)": 325,
    "Sunflower Cake (50 Kg Bag)": 1405,
    "Sunflower Cake (Loose)": 28,
    "Sunflower Oil (1 ltr)": 300,
    "Sunflower Oil (200 ml)": 115,
    "Sunflower Oil (5 ltr)": 1405,
    "Sunflower Oil (500 ml)": 165,
    "Sunflower Oil (Loose)": 270
  },
  "ram bajaj": {
    "Almond Oil (1 ltr)": 2200,
    "Almond Oil (200 ml)": 505,
    "Almond Oil (500 ml)": 1165,
    "Coconut Cake (50 Kg Bag)": 1850,
    "Coconut Cake (Loose)": 38,
    "Coconut Oil (1 ltr)": 435,
    "Coconut Oil (200 ml)": 165,
    "Coconut Oil (5 ltr)": 2050,
    "Coconut Oil (500 ml)": 235,
    "Coconut Oil (Loose)": 400,
    "Groundnut Cake (50 Kg Bag)": 1925,
    "Groundnut Cake (Loose)": 39,
    "Groundnut Oil (1 ltr)": 260,
    "Groundnut Oil (200 ml)": 96,
    "Groundnut Oil (5 ltr)": 1205,
    "Groundnut Oil (500 ml)": 140,
    "Groundnut Oil (Loose)": 230,
    "Mustard Cake (50 Kg Bag)": 1500,
    "Mustard Cake (Loose)": 31,
    "Mustard Oil (1 ltr)": 295,
    "Mustard Oil (200 ml)": 110,
    "Mustard Oil (5 ltr)": 1345,
    "Mustard Oil (500 ml)": 160,
    "Mustard Oil (Loose)": 250,
    "Safflower Cake (50 Kg Bag)": 1310,
    "Safflower Cake (Loose)": 27,
    "Safflower Oil (1 ltr)": 340,
    "Safflower Oil (200 ml)": 125,
    "Safflower Oil (5 ltr)": 1650,
    "Safflower Oil (500 ml)": 185,
    "Safflower Oil (Loose)": 310,
    "Sesame Cake (50 Kg Bag)": 1630,
    "Sesame Cake (Loose)": 34,
    "Sesame Oil (1 ltr)": 345,
    "Sesame Oil (200 ml)": 130,
    "Sesame Oil (5 ltr)": 1675,
    "Sesame Oil (500 ml)": 185,
    "Sesame Oil (Loose)": 325,
    "Sunflower Cake (50 Kg Bag)": 1405,
    "Sunflower Cake (Loose)": 28,
    "Sunflower Oil (1 ltr)": 300,
    "Sunflower Oil (200 ml)": 115,
    "Sunflower Oil (5 ltr)": 1405,
    "Sunflower Oil (500 ml)": 165,
    "Sunflower Oil (Loose)": 270
  }
};

module.exports = { CATALOG_RATES, PACKAGING_TYPES, SEED_TYPES, CUSTOMER_RATES };
