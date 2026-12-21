// PKU and Beijing construction notices and campus service guides. Keep these independent
// of the map snapshot so estimates and university records remain distinct.
const yannan='https://fdcb.pku.edu.cn/yyww/wwxx/6b647accaf9a47c789793d785785200c.htm'
const villa={levels:2,roof:'hipped',wallColor:'#9a9386',url:yannan}
const humanities={levels:3,roof:'gabled',url:'https://jjgcb.pku.edu.cn/gcjs/jgxmly/42040.htm',complex:true}
// PKU's completion plan locates residences 4–6, Teaching Building 2
// (Computer Science), the stepped lecture hall and Xinyuan Dining Hall.
const machikou='https://jjgcb.pku.edu.cn/sylm/bmdt/1059jjgcb130722.htm'
const residence={url:machikou,facade:'apartment',wallColor:'#e3e6e5',screens:true}
const teaching='https://jjgcb.pku.edu.cn/docs/20201026132428982509.pdf'
// The two comparable C-shaped buildings south of Computer Science share
// the same proportions. Neither has a confirmed number in the map.
const similarHall={height:22.8,inferred:true,url:teaching,source:'Estimated from similar teaching halls'}
const jingyuan={levels:2,roof:'gabled',wallColor:'#dfd5c3',
 url:'https://www.pku.org.cn/info/1210/5437.htm'}
const typology='https://m.thepaper.cn/newsDetail_forward_3147193'
export const records={
 272364819:jingyuan,272364820:jingyuan,272364821:jingyuan,
 272364822:jingyuan,272364823:jingyuan,272364824:jingyuan,
 240832216:{levels:2,roof:'hipped',rise:8,source:'Mapped outer height',url:'https://news.pku.edu.cn/info/2901/817231.htm'},
 1086578218:{levels:2,roof:'hipped-and-gabled',url:'https://news.pku.edu.cn/info/2901/817231.htm'},
 240832226:{roof:'hipped-and-gabled',url:'https://pkunews.pku.edu.cn/info/3021/1296441.htm'},
 226702307:{roof:'hipped',url:typology},240832218:{roof:'hipped',url:typology},
 445012604:{roof:'hipped-and-gabled',url:typology},
 629215832:{height:19.3,levels:5,source:'Beijing project notice',url:'https://ggzyfw.beijing.gov.cn/jyxxgcjszbjh/20261106/5777714.html'},
 1013065601:residence,1013065600:residence,1013065598:residence,
 1013065605:{url:'https://www.cpc.pku.edu.cn/info/1042/1076.htm',photos:machikou,facade:'light',wallColor:'#e0e3df',roofColor:'#d8d9d6',piers:true},
 1013065616:{height:22.8,levels:5,url:teaching,photos:machikou,facade:'brick',wallColor:'#949497',piers:true},
 1013065632:similarHall,1013065656:similarHall,
 // Same reported floor area (13,186.98 m²), but an inferred identity.
 1013065643:{height:27.7,levels:5,inferred:true,source:'Estimated from Teaching Building 6',url:'https://ggzyfw.beijing.gov.cn/jyxxggjtbyqs/20230609/4100787.html',match:'https://www.coopaa.com/project-1522302.html'},
 866277593:villa,866277594:villa,866277598:villa,866277599:villa,
 866277595:villa,866277605:villa,
 866277604:{levels:1,roof:'gabled',wallColor:'grey',url:yannan},
 986745064:humanities,986745065:humanities,986745066:humanities,1075644751:humanities,
 33457546:{height:33.3,rise:11.4,levels:4,roof:'arena',url:'https://ziliao.co188.com/p63296327.html',levelUrl:'https://zjw.beijing.gov.cn/bjjs/kjcxytg/jzyxjsyysfgc/ysgs/743807816/index.shtml'},
 1013065606:{height:34.7,levels:7,url:'https://jjgcb.pku.edu.cn/docs/20240627180112952216.pdf'},
 1013065647:{height:20.4,levels:5,url:'https://jjgcb.pku.edu.cn/docs/2026-03/969debff9eda40b5a292fd3cfbf45fef.pdf'},
 1013065599:{levels:2,photos:machikou,facade:'glass',roofColor:'#b5b7ba',url:'https://www.cpc.pku.edu.cn/info/1043/1077.htm'},
 240825562:{url:'https://fdcb.pku.edu.cn/yyww/wwxx/0322a24e16a748928a26e260ff721b76.htm'}
}
// These houses are described as courtyard houses in the register. Their
// individual floor counts and exact ridge lines are not given.
export const courtyards=new Set([866277600,866277597,11823278])
