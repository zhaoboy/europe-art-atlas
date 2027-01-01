// Ordered choices for the overview. A filter may remove the preferred work.
const highlights={
  greece:[571,599,572,527,548,576,531,569],
  rome:[625,616,635,607,628,636,646,655],
  byzantium:[709,741,711,735,736,723,722],
  romanesque:[814,836,801,815,806,804,837,816],
  gothic:[943,906,937,922,925,917,921,940],
  italy:[16,22,19,1,28,73,54,3],
  north:[152,151,191,216,231,243,196,234],
  romantic:[1011,1002,1005,1009,1007,1014,1015,1008],
  impression:[1107,1115,1121,1145,1143,1153,1134,1167,1196,1148,1146,1200,1113,1101,1103,1161,1179,1139,1137,1135,1141,1168,1192,1195],
  avant:[1402,1406,1411,1403,1410,1423,1426,1462,1436,1427,1469,1455,1429,1468,1471,1444,1466],
  postwar:[1502,1505,1508,1511,1512,1503,1501,1507,1528,1537,1529,1548,1539,1518,1521,1542,1543,1538,1568,1532],
  contemporary:[1607,1605,1601,1608,1611,1619,1641,1654,1649,1620,1633,1651,1647,1645,1648,1650,1637,1646,1632,1660,1626,1681,1636],
  modern:[1201,1225,1239,1240,1257,1205,1212,1231,1252,1248,1233,1222,1229,1259,1258,1221,1207,1208,1211,1220],
  baroque:[301,391,362,374,379,420,342,322]
};

// Percentages locate the subject along the cropped axis of the square frame.
const positions={
  1:'50% 38%',2:'50% 28%',3:'50% 30%',16:'48% 50%',19:'50% 30%',22:'49% 50%',
  152:'50% 29%',196:'64% 50%',216:'50% 40%',231:'50% 26%',234:'50% 23%',
  301:'38% 48%',362:'53% 50%',374:'50% 16%',391:'50% 47%',418:'50% 33%',
  501:'50% 35%',517:'50% 12%',519:'50% 15%',530:'50% 26%',531:'50% 16%',
  535:'50% 12%',551:'50% 24%',560:'50% 13%',571:'50% 30%',572:'50% 11%',
  605:'50% 12%',607:'22% 50%',614:'50% 15%',646:'50% 22%',
  711:'50% 19%',734:'50% 32%',750:'46% 28%',814:'50% 26%',816:'50% 17%',
  836:'50% 18%',906:'50% 35%',922:'50% 21%',937:'50% 22%',943:'50% 42%'
};
export function mapPlate(edition,city,items,current){
  const preferred=highlights[edition.id]||[];
  const rank=preferred.findIndex(id=>items.some(w=>w.id===id));
  const id=rank<0?edition.places?.[city]?.[3]:preferred[rank];
  const work=current.city===city?current:items.find(w=>w.id===id)||items[0];
  const fallback=work.kind==='雕塑'?'50% 22%':'center';
  return {work,position:positions[work.id]||fallback,priority:rank<0?0:preferred.length-rank};
}

export function plateScale(width,height,zoom){
  const progress=Math.min(1,Math.max(0,zoom/3));
  const active=Math.round(Math.min(55,width*.084,height*.1));
  const secondary=Math.round(Math.min(40,width*.054,height*.06)*(1+.16*progress));
  const limit=Math.min(7,Math.ceil(width*height/110000)+1)+Math.round(2*progress);
  return {active,secondary,limit};
}
