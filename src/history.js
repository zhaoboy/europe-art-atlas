import { yearLabel } from './dates.js';
// Each stop takes its city and date from the work. The order compares
// historical settings without implying a route travelled by an artist.
export const chapters=[
  ['礼拜堂与市政厅','谁坐在壁画对面？','从帕多瓦的礼拜堂走到锡耶纳的议事厅，再看看广场和城郊。走进不同的门，画面要说服的人也变了。'],
  ['行会、工坊与宫廷','谁把工作交给艺术家？','行会在街上争取一席之地，宫廷把家族搬上墙面。跟着工匠和画家，看看一间工坊如何接上更远的委托。'],
  ['广场与教廷','一件作品能代表谁？','从公爵的家族计划到佛罗伦萨的公共广场，再进入教皇的书房。委托人的意图和观众的理解，有时会分开。'],
  ['教堂、食堂与别墅','建筑如何安排观看？','同时代的教堂、修院和住宅各有一套观看方式。抬头、落座、转身，身体的动作也是作品的一部分。']
];

// Work, transition, heading, context, source, URL.
export const events=[
  [1,"从家族礼拜堂出发","一转身，故事才结束","恩里科·斯克罗威尼委托建造这座礼拜堂，乔托把故事铺满内壁。沿着两侧墙上的画面走向祭坛，再转身望向出口。把《最后的审判》留在这个位置，来客走出门前会想到什么？","斯克罗威尼礼拜堂","https://www.cappelladegliscrovegni.it/index.php/it/la-cappella-di-giotto"],
  [3,"从礼拜堂到主祭坛","许多人共同的圣母","1308 年，锡耶纳主教座堂的营造机构把祭坛画交给杜乔。画作曾立在主祭坛上，前后两面都有故事。试想你只能从远处看见一面，圣母的尺度和金色背景帮了什么忙？","锡耶纳主教座堂档案","https://archivi.operaduomo.siena.it/opere/scheda/?id=167"],
  [2,"同一题材，不同教堂","宝座前站得下谁？","乔托这幅画为佛罗伦萨万圣教堂而作。它曾放在侧祭坛上，还是放在会众与修士之间的隔断上？乌菲齐保留了两种可能。试着从正面与斜侧分别看宝座的台阶，想想两种位置会怎样改变观看。","乌菲齐美术馆","https://www.uffizi.it/en/artworks/virgin-and-child-enthroned-surrounded-by-angels-and-saints-ognissanti-maesta"],
  [123,"从室内走到广场","谁能等到这面墙完工？","约 1310 年，来自锡耶纳的洛伦佐·迈塔尼开始建造奥尔维耶托主教座堂正面。直到 1532 年，建筑部分才大体告成。先看三座尖顶，再看门边的浮雕。不同世代的工匠把作品留在了同一面墙上。","奥尔维耶托主教座堂","https://duomodiorvieto.it/duomo-di-orvieto/la-facciata"],
  [4,"回到锡耶纳的侧祭坛","两位画家在金地上留名","在锡耶纳主教座堂，杜乔的大画立在主祭坛上，《天使报喜》则为横厅的圣安萨诺祭坛而作。画面下方留下两位画家的名字和年份。看一眼侧边站立的圣人，宾客怎么知道自己走到了哪座祭坛前？","乌菲齐美术馆","https://www.uffizi.it/en/artworks/annunciation-with-st-margaret-and-st-ansanus"],
  [5,"从祭坛到议事厅","执政者每天面对的街道","换一扇门，走进锡耶纳市政厅的九人厅。洛伦泽蒂把治理的后果画成街道、田地和人的日常。坐在这里议事的人，抬头就能看见自己的决策可能带来怎样的城市。","锡耶纳市旅游局","https://www.visitsiena.it/en/buon-governo"],
  [116,"把守护者的名字写进广场","一座没有披完石衣的教堂","1390 年，博洛尼亚在大广场上动工兴建一座献给城市主保圣人的大殿。看看门周围的石材，再看上方裸露的砖墙。如果只读已经装饰好的部分，会错过怎样一段漫长的建造史？","博洛尼亚城市导览","https://www.bolognawelcome.com/en/places/religious-buildings/basilica-of-san-petronio-eng"],
  [118,"城外的家族计划","公爵亲手放下第一块石头","1396 年，米兰公爵吉安·加莱亚佐·维斯孔蒂为帕维亚附近的修道院奠基。他还计划把教堂用作家族陵寝。日后，奠基这件事也被雕在立面上。谁希望自己永远留在建筑的故事里？","帕维亚修道院","https://www.certosadipavia.it/history/"],
  [131,"从王朝到一个人","谁请雕刻家留下她？","卢卡领主保罗·圭尼吉为去世的妻子伊拉里亚委托雅各布·德拉·奎尔恰制作墓碑。先看枕上的脸，再移到脚边那只仰头的小狗。墓碑可以记下身份，雕刻家用什么让人想起她生前的样子？","卢卡主教座堂博物馆","https://www.museocattedralelucca.it/ilaria-del-carretto/"],
  [57,"从墓室走上街头","铠甲匠为何选中圣乔治？","佛罗伦萨的铠甲与制剑工匠行会委托多纳泰罗雕刻圣乔治，安放在奥尔圣米凯莱教堂外墙的壁龛里。盾牌朝向路人。这里的守护圣人，也展示了委托人赖以谋生的手艺。","意大利文化部","https://dati.cultura.gov.it/lodview-arco/resource/HistoricOrArtisticProperty/0900287010.html"],
  [42,"另一家行会的门面","丝绸商为什么要建育婴堂？","商人弗朗切斯科·达蒂尼的遗赠加上其他商人的出资，使育婴堂在丝绸行会的支持下于 1419 年动工。布鲁内莱斯基让一列拱廊朝广场敞开。照护孩子这件事，在街上有了一副怎样的面孔？","佛罗伦萨育婴堂","https://www.istitutodeglinnocenti.it/it/chi-siamo/storia"],
  [41,"从广场到天际线","一座历时十六年的屋顶","布鲁内莱斯基为佛罗伦萨主教座堂设计的穹顶，建造从 1420 年持续到 1436 年。刚才要走到柱廊前才能感到的尺度，在这里隔着整座城也看得见。想象自己每天望向工地，哪条线能告诉你工程的进度？","佛罗伦萨主教座堂","https://duomo.firenze.it/it/scopri/cupola-di-brunelleschi"],
  [93,"银行家的一座家族礼拜堂","金子从哪里来，又献给谁？","银行家帕拉·斯特罗齐为佛罗伦萨圣三一教堂里的家族礼拜堂订画。画中的三王捧来贵重礼物，画家也在画框和衣饰上铺陈金色。看完前景的跪拜者，再向后看，整支队伍像不像一场盛大的捐赠？","乌菲齐美术馆","https://www.uffizi.it/en/artworks/adoration-of-the-magi"],
  [7,"商人请来两位画家","一枚银币引出的故事","商人费利切·布兰卡奇请马索利诺和马萨乔绘制关于圣彼得的壁画。《纳税银》中，彼得在中央听话，又在水边取钱，最后走到右边付款。在这间家族礼拜堂里，一面墙就能让同一个人走过三个时刻。","佛罗伦萨市立博物馆","https://musefirenze.it/musei/cappella-brancacci/"],
  [56,"经文走到户外","为什么再请同一个人？","吉贝尔蒂完成一套洗礼堂铜门后，卡利马拉布商行会又把最后一套门交给了他。新门从 1425 年做到 1452 年。试着在同一块铜板里找出远近不同的场景，行人能在进门前读到几段故事？","佛罗伦萨主教座堂","https://duomo.firenze.it/it/scopri/museo-dell-opera-del-duomo/le-sale/sala-del-paradiso/8622/lorenzo-ghiberti-porta-del-paradiso"],
  [46,"从行会到家族宅邸","让同行抬头，也要让同行放心","1444 年，老科西莫·德·美第奇委托米开罗佐设计家宅。宫殿博物馆讲述他对过分招摇的顾虑。站在街面先看最厚重的底层，再把视线往上移。哪一层显得最克制？","美第奇里卡尔迪宫","https://www.palazzomediciriccardi.it/en/the-palace/"],
  [59,"私人纪念走进广场","谁让战马停在帕多瓦？","将领加塔梅拉塔去世后，家人委托多纳泰罗为他铸造纪念像。想想前一章的家族陵寝。这里的骑手被高高托起，朝向经过广场的陌生人。私人追思到了街上，又会被读成什么？","帕多瓦市旅游局","https://www.turismopadova.it/en/places/monumento-al-gattamelata/"],
  [82,"一座礼拜堂等了半个世纪","两次动笔，相隔五十二年","1447 年，奥尔维耶托主教座堂的营造机构与安杰利科修士订约。他只画完穹顶的一部分便离开。1499 年，西尼奥雷利接手，次年又签下绘制墙面的合同。仰头看同一片天顶，你能想象两位画家之间隔着几代观众吗？","奥尔维耶托主教座堂","https://duomodiorvieto.it/duomo-di-orvieto/la-cappella-di-san-brizio"],
  [114,"以古罗马的形式纪念当下","新外墙，旧教堂","西吉斯蒙多·潘多尔福·马拉泰斯塔请阿尔伯蒂改造里米尼的圣方济各教堂。大理石外层包住旧建筑，拱门又让人想起城里的奥古斯都凯旋门。当地居民比初来的访客更容易读懂哪一层意思？","意大利国家旅游局","https://www.italia.it/it/emilia-romagna/rimini/tempio-malatestiano"],
  [11,"把家乡画进经文","约旦河畔长着故乡的草","皮耶罗为故乡圣塞波尔克罗的修道院礼拜堂绘制《基督受洗》。伦敦国家美术馆指出，河岸植物带有当地特征。对走进这间礼拜堂的人，遥远的故事也有熟悉的风景。","伦敦国家美术馆","https://www.nationalgallery.org.uk/paintings/piero-della-francesca-the-baptism-of-christ"],
  [12,"同一位画家的两份工作","从一幅画到几面墙","再看皮耶罗在阿雷佐圣方济各教堂巴奇礼拜堂里的工作。《真十字架传奇》讲述一块木头漫长的经历。刚才可以站定细读一条河，现在得抬头、转身，把相隔很远的场景连成一个故事。","意大利文化部","https://cultura.gov.it/luogo/basilica-di-san-francesco?page=1"],
  [120,"把历史刻在城堡入口","国王的队伍永远在进城","为了纪念自己凯旋进入那不勒斯，阿方索下令在新堡两座塔楼之间建一座凯旋门。石头上的队伍横向行进，来客则从队伍下方穿过。谁能在出入城堡时避开这次胜利？","Napoli da Vivere","https://www.napolidavivere.it/2019/09/04/maschio-angioino-castel-nuovo-storia-leggende-e-orari-di-visita/"],
  [111,"从城堡到公爵宫","一座宫殿能容下多少种手艺？","乌尔比诺领主费德里科·达·蒙特费尔特罗请来多地的建筑师，参与者有来自佛罗伦萨的马索、达尔马提亚的劳拉纳和锡耶纳的弗朗切斯科。把目光从两座塔移到中间敞开的廊道，试着分辨防御和迎宾的姿态。","意大利国家旅游局","https://www.italia.it/en/marche/pesaro-urbino/ducal-palace-urbino"],
  [122,"从宫廷走向讲道的草地","声音停下后，浮雕留下来","贝尔纳迪诺曾在佩鲁贾的圣方济各教堂前向人群讲道。为了纪念他，人们在旁边建起祈祷堂。阿戈斯蒂诺·迪·杜乔在 1457 至 1461 年雕刻立面。站远看颜色，走近看起伏的衣角，哪一种更能留住路人？","翁布里亚大区旅游局","https://www.umbriatourism.it/it/w/oratorio-di-san-bernardino"],
  [48,"赞助人把名字留在高处","谁的名字挂在屋顶下？","新圣母大殿正面上方有一行拉丁字母，记下出资人乔瓦尼·鲁切莱和 1470 年这个年份。教堂的说明指出，实际开工时间没有那么确定。先找铭文，再看圆窗。人站在广场哪一头，能把两者一起看全？","新圣母大殿","https://www.smn.it/it/opere/la-facciata/"],
  [112,"从一面墙到一座城","教皇重画了故乡的中心","庇护二世请贝尔纳多·罗塞利诺改造故乡。1459 年起，主教座堂、家族宫殿与主教宫围绕同一座广场展开。试着想象站在中间转一圈。教皇的家世与职务，各占了广场的哪一面？","联合国教科文组织","https://whc.unesco.org/document/154276#page=2"],
  [13,"把宫廷画进宫廷","谁能走进贡扎加家的房间？","路多维科·贡扎加请曼特尼亚用壁画讲述自己的家族。今天人们常先看天顶的圆窗。把视线放低，墙上那些与来客共享一室的人，才是这座宫廷想让客人认识的面孔。","意大利国家旅游局","https://www.italia.it/it/lombardia/mantova/cosa-fare/itinerario-mantova-in-2-giorni"],
  [17,"从宫廷回到工坊","一幅画，几双手","佛罗伦萨圣萨尔维修院的《基督受洗》出自韦罗基奥的工坊。年轻的达·芬奇参与其中。先看左边转头的天使，再看远景。工坊让年轻人有机会在同一件作品里和老师共同作画。","乌菲齐美术馆","https://www.uffizi.it/en/artworks/verrocchio-leonardo-baptism-of-christ"],
  [88,"佛罗伦萨的另一场三王来拜","认出画中名人之后，再找出资者","乌菲齐指出，右边穿浅蓝衣服、用手指着自己的白发男子，正是出资人加斯帕雷·德尔·拉马。画里一些显赫人物可能属于美第奇家族。辨认委托人，不能只挑队伍里最出名的一位。","乌菲齐美术馆","https://www.uffizi.it/en/artworks/boticelli-adoration-lami"],
  [117,"回到将领的纪念像","另一匹战马在礼拜堂里","还记得帕多瓦广场上的骑手吗？贝加莫的科莱奥尼礼拜堂里，另一尊骑马像高踞将领的墓碑上方。试着先看花纹繁密的外墙，再想象进入室内。向路人展示的声望与留给家人的纪念，在哪里相遇？","贝加莫旅游局","https://www.visitbergamo.net/en/oggetto/colleoni-chapel/"],
  [74,"另一位穿甲的领主","跪在画里的人就是订画人吗？","乌尔比诺领主费德里科身披铠甲，跪在圣母一旁。布雷拉美术馆推测，这份委托可能与继承人出生、妻子去世有关。画面能让人认出他，也能让人想到家族的延续。究竟是哪件事促成了订单，证据还不够。","布雷拉美术馆","https://pinacotecabrera.org/en/collezioni/collezione-on-line/madonna-and-child-with-saints-angels-and-federico-da-montefeltro-san-bernardino-altarpiece/"],
  [121,"市民议事的地方","一座议会凉廊能代表多少权力？","维罗纳的地方要人让人在广场上修建市议会的会址。当地当时处在威尼斯统治下，议会能够实际决定的事情有限。看着整齐排列的拱门，想想建筑传达出的权威和城里真正能行使的权力相差多远。","维罗纳城市导览","https://www.visitverona.it/it/luoghi/loggia-del-consiglio"],
  [15,"走进一户私人住宅","画框下面还有一件家具","乌菲齐记载，十五世纪末，《春》挂在美第奇家族一处住宅的带背箱座上方。想象有人就坐在花丛下。今天在展厅里独自占据视野的九个人物，当时还要和房间里的主人、客人共享空间。","乌菲齐美术馆","https://www.uffizi.it/en/artworks/botticelli-spring"],
  [18,"一份没能交付的订单","谁在等这幅画完成？","1481 年的文书记载，佛罗伦萨城外的奥古斯丁会修士请达·芬奇为主祭坛作画。画面上有些人物已有明暗，有些还停在线稿。我们今天把它当成研究画法的机会，等着安放祭坛画的人又会怎样看？","乌菲齐美术馆","https://www.uffizi.it/en/artworks/leonardo-adoration-of-the-magi"],
  [19,"达·芬奇在米兰的新委托","一项委托，两幅岩间圣母","1483 年，米兰圣母无原罪兄弟会为圣方济各教堂的祭坛订画。第一幅后来到了巴黎。经过争议，达·芬奇又着手绘制今天藏在伦敦的版本。这里展示的是巴黎一幅。你会在哪里找兄弟会要求的宗教线索？","伦敦国家美术馆","https://www.nationalgallery.org.uk/paintings/learn-about-art/paintings-in-depth/mysterious-virgin?viewPage=3"],
  [16,"有合同，也有推测","我们知道是谁订画的吗？","另一幅画却没有这样清楚的开头。1550 年，瓦萨里在美第奇家族的卡斯泰洛别墅记述了《维纳斯的诞生》。乌菲齐认为家族成员很可能委托了它。知道后来挂在哪间屋子，离知道最初谁付钱还差什么证据？","乌菲齐美术馆","https://www.uffizi.it/en/artworks/birth-of-venus"],
  [125,"从别墅走到旧监狱","为何在这里盖教堂？","普拉托流传着一个故事。1484 年，一个孩子称自己看见旧监狱墙上的圣母像动了起来。当地的敬礼逐渐兴盛，洛伦佐·德·美第奇请朱利亚诺·达·桑加洛在这里建堂。试想一幅小小的墙画怎样改变一片街区。","普拉托旅游局","https://www.pratoturismo.it/it/cosa/luoghi-da-vedere/luoghi-di-culto/basilica-di-santa-maria-delle-carceri/"],
  [115,"把宫殿放在城市的新中心","钻石宫的主人和扩城的公爵","1493 年，比亚焦·罗塞蒂开始为西吉斯蒙多·德斯特建造钻石宫。他的兄长埃尔科莱一世公爵正大力扩建费拉拉。沿石块的棱角看向街道拐角。一座私人宫殿，如何在新城区替行人标出方位？","费拉拉钻石宫","https://www.palazzodiamanti.it/en/about-us/"],
  [20,"从城市规划到家族纪念","公爵的计划，修士的餐桌","在米兰，卢多维科·斯福尔扎打算把恩宠圣母院建成纪念家族的场所。他委托达·芬奇为修院食堂画《最后的晚餐》。每天坐在这面墙前吃饭的，却是修士。试着把他们的餐桌接到画里。","最后的晚餐博物馆","https://cenacolovinciano.org/en/museum/history/"],
  [64,"纪念一位远道而来的主顾","大理石原本安放在哪里？","法国枢机让·德·比莱尔请年轻的米开朗基罗为自己的墓葬制作《圣殇》。原来安放它的礼拜堂后来消失了。再看圣母低下的头，想想站在一座墓前与站在展品前有何不同。","圣彼得大殿","https://www.basilicasanpietro.va/en/san-pietro/the-pieta-of-saint-peter-s"],
  [65,"从个人墓葬到公共广场","一尊巨像改变了地址","1501 年，佛罗伦萨主教座堂的营造人员把《大卫》交给米开朗基罗。三年后，一批艺术家共同讨论，决定把少年放到市政宫门口。原来计划置于高处的形象，到了广场上便有了守护共和国的意味。","佛罗伦萨学院美术馆","https://www.galleriaaccademiafirenze.it/opere/david-michelangelo/"],
  [51,"把目光移回罗马","奠基时，还没有眼前这座教堂","1506 年 4 月 18 日，教皇尤利乌斯二世为新圣彼得大殿奠基。从布拉曼特的最初构想到今天广场上所见的建筑，隔着几代建筑师的工作。请把时间轴上的年份理解为开端。","圣彼得大殿","https://www.basilicasanpietro.va/en/san-pietro/the-basilica"],
  [24,"同一位教皇的另一处房间","谁把哲学家请进了梵蒂冈？","尤利乌斯二世把今天的签字厅用作藏书室与书房。拉斐尔在墙上安排哲学家，又在另一面墙上画神学。试着从书桌旁望过去，《雅典学院》就像一架可以走进去的书架。","梵蒂冈博物馆","https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/stanze-di-raffaello/stanza-della-segnatura/stanza-della-segnatura.html"],
  [22,"同一座宫殿的天顶","谁能改动教皇的计划？","1508 年，米开朗基罗签下的西斯廷礼拜堂天顶合同原拟画十二使徒等内容。经过画家争取，尤利乌斯二世给了他更大的构思自由。抬头看《创造亚当》的两只手，想想今天最熟悉的形象怎样走出了最初的约定。","梵蒂冈博物馆","https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/cappella-sistina/volta.html"],
  [26,"从教皇居所到私人别墅","拉斐尔为另一位主人画什么？","阿戈斯蒂诺·基吉委托建造和装饰的别墅里，拉斐尔让海上神话来到柱廊。还记得他在教皇书房里画的哲学家吗？同一位画家把人群的重心从两位交谈者换成了转身的伽拉忒亚。","法尔内西纳别墅","https://www.villafarnesina.it/en/percorso-di-visita/raphael-at-the-villa-farnesina-galatea-and-psyche/"],
  [102,"从罗马柱廊到费拉拉书斋","付尾款的人就是最初的主顾吗？","费拉拉公爵阿方索一世在 1514 年向贝利尼支付尾款。《诸神的盛宴》后来挂在公爵的雪花石膏室。美国国家美术馆也保留了另一种可能，最初订画的人或许是公爵的姐姐伊莎贝拉。","美国国家美术馆","https://www.nga.gov/artworks/1138-feast-gods"],
  [27,"一幅未能启程的祭坛画","为什么没有送到法国？","朱利奥·德·美第奇枢机为法国纳博讷主教座堂订制了《基督显圣容》。拉斐尔去世后，枢机把它留下，后来捐给罗马的一座教堂。地图上的罗马和合同里的纳博讷，分别讲了这幅画的哪一段经历？","梵蒂冈博物馆","https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/la-pinacoteca/sala-viii---secolo-xvi/raffaello-sanzio--trasfigurazione.html"],
  [30,"隔着中殿看祭坛","远处的祭坛如何留住目光？","走进威尼斯荣耀圣母圣殿，唱诗席的石屏中央有一道拱口，恰好框住主祭坛上提香的《圣母升天》。想象站在入口，连面孔都分辨不清时，红衣和向上伸出的手还能把你带到哪里？","拯救威尼斯基金会","https://www.savevenice.org/project/assumption-of-the-virgin"],
  [31,"同一座教堂的另一座祭坛","一家人也进入了画面","1518 年，雅各布·佩萨罗购得一处供家族礼拜和安葬的祭坛，又请提香绘制祭坛画。把目光从高处的圣母移向一侧跪着的家人。谁在画里祈祷，谁又在画外？","拯救威尼斯基金会","https://www.savevenice.org/project/madonna-of-ca-pesaro"],
  [103,"回到费拉拉的神话房间","把一间房拆散之后","提香为阿方索一世的雪花石膏室画下酒神跃向阿里阿德涅的瞬间。同一组画今天分藏各处。一边是贝利尼笔下坐定的诸神，一边是提香笔下飞起的披风。想象只需转身就能同时见到两场宴游。","伦敦国家美术馆","https://www.nationalgallery.org.uk/paintings/titian-bacchus-and-ariadne"],
  [53,"从家族祭坛到家族藏书","一千部抄本要住在哪里？","朱利奥·德·美第奇，也就是教皇克莱孟七世，请米开朗基罗为家族收藏的大约一千部抄本设计图书馆。回想签字厅墙上的学者，再看看这座图书馆。真正要坐下读书的人需要怎样的空间？","劳伦齐亚纳图书馆","https://www.bmlonline.it/visita-in-breve/"],
  [39,"从藏书室到家族礼拜堂","侧室里的两段相遇","走进佛罗伦萨圣费利奇塔教堂，右手边的卡波尼礼拜堂里既有蓬托尔莫的《卸下圣体》，也有他的《天使报喜》。把一个故事的开端和结尾放回同一间屋子。看完眼前这群人，你会朝哪一面墙转身？","佛罗伦萨市旅游局","https://www.feelflorence.it/es/lugares-de-interes/chiesa-di-santa-felicita"],
  [52,"回到贡扎加家族","贡扎加家族的另一处住处","费德里科二世·贡扎加委托朱利奥·罗马诺营造得特宫。这里的园地、敞廊、壁画，甚至壁炉都纳入设计。回想曼特尼亚画满家人的那间屋子，这一代主人又想款待怎样的客人？","得特宫","https://www.centropalazzote.it/en/the-history/"],
  [37,"同一题材，两种高度","走到圣母脚下","在帕尔马主教座堂，科雷焦把圣母升天画在穹顶内侧。和威尼斯的祭坛画相比，这一次观众得走到画面下方。四周的身体沿云层旋转，教堂的屋顶仿佛也跟着打开了。","帕尔马主教座堂","https://www.piazzaduomoparma.com/en/the-square/cathedral/"],
  [38,"另一份帕尔马的约定","五个月的合同，六年后仍未完成","1534 年，埃莱娜·巴亚尔迪·塔利亚费里为帕尔马的教堂订画。合同约定五个月完工。直到帕尔米贾尼诺 1540 年去世，画仍没有完成。看右侧的细柱与小人物，你能把画家的刻意夸张和未完成的部分分开吗？","乌菲齐美术馆","https://www.uffizi.it/opere/parmigianino-madonna-collo-lungo"],
  [23,"工程比委托人更长久","一面墙，两任教皇","1533 年末，克莱孟七世把西斯廷礼拜堂祭坛墙的《最后的审判》交给米开朗基罗。画家在保禄三世任内动笔，1541 年完成。回想第一站乔托的礼拜堂。相同的审判场景在出口与祭坛，分别面对怎样的人群？","梵蒂冈博物馆","https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/cappella-sistina/storia-cappella-sistina.html"],
  [35,"另一群共同观看的人","一间议事厅为什么要画奇迹？","丁托列托为威尼斯圣马可大兄弟会的会议厅画了这幅大画。圣马可从高处俯冲，围观者沿地面展开。想象兄弟会成员也在画前围坐，画内外的两群人怎样围住了同一件事？","威尼斯学院美术馆","https://www.gallerieaccademia.it/opera/san-marco-libera-uno-schiavo/"],
  [33,"从会议厅到食堂","修院的墙外又多了一场宴席","委罗内塞为威尼斯圣乔治马焦雷修院的本笃会修士绘制《迦拿的婚礼》。还记得米兰修士面对的那张长桌吗？这里挤进成群宾客、乐手和侍从。相似的用餐场所，留给观看者的安静却不同。","卢浮宫","https://collections.louvre.fr/ark%3A/53355/cl010064382"],
  [119,"从水城到另一座港口","宫殿的名字会记住谁？","热那亚的图尔西宫从 1565 年开始为银行家尼科洛·格里马尔迪建造。后来拥有它的人把另一个名字留给了这座宅邸。下次读到以家族命名的建筑，先问问名字属于出资者，还是后来的主人。","热那亚市立博物馆","https://www.museidigenova.it/en/palazzo-tursi-1"],
  [54,"从城市宅邸走向郊外","把四面的风景请进家里","保罗·阿尔梅里科委托帕拉第奥在维琴察近郊设计别墅。四面门廊把不同方向的风景带进同一座住宅。回想帕多瓦那座家宅旁的礼拜堂。两位私人委托人，想让来客看见的世界有多不同？","圆厅别墅","https://www.villalarotonda.it/almerico/"],
  [34,"又一间修院食堂","原先墙上有一幅谁的画？","威尼斯圣若望及保禄修院食堂原有一幅提香的宴席画。火灾烧毁画作后，委罗内塞画了这幅巨大的替代品。曾经用餐的人会记得前一张画。今天我们回看他的《迦拿的婚礼》，又会拿哪一群宾客作比较？","威尼斯学院美术馆","https://www.gallerieaccademia.it/en/opera/convito-in-casa-di-levi/"],
  [40,"最后，把目光收回一只杯子","这杯酒是递给谁的？","卡拉瓦乔在罗马受到德尔·蒙特枢机的庇护。乌菲齐记载，这幅画后来由枢机赠给费迪南多一世·德·美第奇。画里的少年把酒杯递向画外。回望一路走过的祭坛与广场，这一次，你和收礼的人站在同一个位置。","乌菲齐美术馆","https://www.uffizi.it/en/artworks/caravaggio-bacchus"]
];

export function chronology(works,periods,stops=events){
  const byId=new Map(works.map(w=>[w.id,w]));
  return stops.map(([id,connection,title,text,source,url],index)=>{
      const work=byId.get(id);
      if(!work)throw Error('城市史话引用了不存在的作品 '+id);
      const era=periods.findIndex(([,a,b])=>work.year>=a&&work.year<=b);
      return {work,era,index,connection,title,text,source:source||'作品资料',url:url||work.source};
    });
}

export function nearbyStory(entries,current){
  return entries.find(e=>e.work.id===current.id)||
    entries.filter(e=>e.work.city===current.city)
      .sort((a,b)=>Math.abs(a.work.year-current.year)-Math.abs(b.work.year-current.year))[0];
}

export function openHistory(panel,entries,current,enter,edition){
  const chapterList=edition?.chapters||chapters;
  const closest=nearbyStory(entries,current);
  const groups=chapterList.map((_,i)=>entries.filter(e=>e.era===i));
  const keywords=entries.map(({work,era,connection,title,text,source})=>
    [work.city,work.artist,work.title,work.date,yearLabel(work.year),chapterList[era][0],connection,title,text,source].join(' ').toLowerCase());
  panel(`<small>${edition?edition.region+'　/　'+edition.years:'ITALIA　/　1300 — 1600'}</small>
    <h2 id="history-title">${edition?.question||'谁为艺术出钱，<wbr>作品给谁看？'}</h2>
    <p>从任一站进入，用时间轴或左右键继续。虚线连接相邻两站，方便对读作品。${edition?.id==='greece'?'“前”表示公元前。摹本依希腊原型分期，标点也可能表示出土地或海域。':edition?.id==='rome'?'“前”表示公元前。地点可指出土地或旧址，建筑按相关阶段的起始年排列。':'年份取作品起始年，部分为约数。'}</p>
    <div class="history-controls">
      <div>
        <input type="search" aria-label="搜索城市史话" placeholder="搜城市、人物、作品或年份">
        <output aria-live="polite"></output>
      </div>
      <nav aria-label="按章节筛选城市史话">
        <button aria-pressed="true">全部</button>
        ${chapterList.map(([name],i)=>`<button aria-pressed="false"><span>0${i+1}　</span>${name}</button>`).join('')}
      </nav>
    </div>
    ${closest?`<button class="history-local"><strong>从${closest.work.city}出发　·　${yearLabel(closest.work.year)}</strong>　${closest.title} →</button>`:''}
    <div class="eras">${chapterList.map(([name,question,intro],i)=>`
      <section><small>0${i+1}　/　${name}</small><h3>${question}</h3><p>${intro}</p>
      <div class="history-entries">${groups[i].map(e=>`<button data-entry="${e.index}" aria-current="${e===closest}">
        <time>${yearLabel(e.work.year,true)}</time><b>${e.work.city}</b><span>${e.title}</span> ›</button>`).join('')}</div>
      </section>`).join('')}</div>
    <button class="history-clear" hidden>没有符合条件的史话，清空筛选</button>`,'history-index');
  const host=document.getElementById('panel');
  host.setAttribute('aria-labelledby','history-title');
  const local=host.querySelector('.history-local');
  if(local)local.onclick=()=>enter(closest.work);
  const input=host.querySelector('.history-controls input');
  const counter=host.querySelector('.history-controls output');
  const tabs=host.querySelectorAll('.history-controls nav button');
  const sections=host.querySelectorAll('.eras section');
  const clear=host.querySelector('.history-clear');
  const rows=host.querySelectorAll('[data-entry]');
  rows.forEach(b=>b.onclick=()=>enter(entries[b.dataset.entry].work));
  let active=-1;
  function filter(){
    const words=input.value.toLowerCase().trim().split(/\s+/);
    const cities=new Set();
    let count=0;
    rows.forEach(b=>{
      const i=Number(b.dataset.entry);
      const e=entries[i];
      b.hidden=(active>=0&&e.era!==active)||!words.every(word=>keywords[i].includes(word));
      if(!b.hidden){
        count++;
        cities.add(e.work.city);
      }
    });
    sections.forEach(s=>s.hidden=!s.querySelector('[data-entry]:not([hidden])'));
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i-1===active));
    if(local)local.hidden=active>=0||!!input.value.trim();
    counter.textContent=cities.size+(edition?.periods[0][1]<1300?' 处 · ':' 城 · ')+count+' 站';
    clear.hidden=!!count;
  }
  tabs.forEach((b,i)=>b.onclick=()=>{active=i-1;filter()});
  input.oninput=filter;
  clear.onclick=()=>{active=-1;input.value='';filter();input.focus()};
  filter();
}
