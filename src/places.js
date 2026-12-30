// Approximate town centres, independent of the site of any one monument.
export const places={
  米兰:[45.464,9.19,'Milano'],曼托瓦:[45.157,10.79,'Mantova'],帕尔马:[44.802,10.327,'Parma'],
  帕多瓦:[45.407,11.876,'Padova'],威尼斯:[45.437,12.335,'Venezia'],维琴察:[45.548,11.546,'Vicenza'],
  佛罗伦萨:[43.77,11.255,'Firenze'],锡耶纳:[43.319,11.33,'Siena'],罗马:[41.9,12.47,'Roma'],
  阿雷佐:[43.464,11.88,'Arezzo'],圣塞波尔克罗:[43.57,12.14,'Sansepolcro'],
  乌尔比诺:[43.725,12.637,'Urbino'],皮恩扎:[43.077,11.679,'Pienza'],里米尼:[44.06,12.568,'Rimini'],
  费拉拉:[44.836,11.62,'Ferrara'],博洛尼亚:[44.494,11.343,'Bologna'],贝加莫:[45.694,9.67,'Bergamo'],
  帕维亚:[45.186,9.155,'Pavia'],热那亚:[44.408,8.934,'Genova'],那不勒斯:[40.852,14.268,'Napoli'],
  维罗纳:[45.439,10.993,'Verona'],佩鲁贾:[43.112,12.389,'Perugia'],奥尔维耶托:[42.718,12.108,'Orvieto'],
  卢卡:[43.842,10.503,'Lucca'],普拉托:[43.881,11.097,'Prato']
};
export const names=Object.fromEntries(Object.entries(places).map(([city,p])=>[city,p[2]]));
export const cities=Object.fromEntries(Object.entries(places).map(([city,p])=>[city,p.slice(0,2)]));
