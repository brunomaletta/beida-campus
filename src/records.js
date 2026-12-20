// PKU construction notices and campus service guide. Keep these independent
// of the map snapshot so estimates and university records remain distinct.
const yannan='https://fdcb.pku.edu.cn/yyww/wwxx/6b647accaf9a47c789793d785785200c.htm'
const villa={levels:2,roof:'hipped',wallColor:'#9a9386',url:yannan}
const humanities={levels:3,roof:'gabled',url:'https://jjgcb.pku.edu.cn/gcjs/jgxmly/42040.htm',complex:true}
export const records={
 866277593:villa,866277594:villa,866277598:villa,866277599:villa,
 866277595:villa,866277605:villa,
 866277604:{levels:1,roof:'gabled',wallColor:'grey',url:yannan},
 986745064:humanities,986745065:humanities,986745066:humanities,1075644751:humanities,
 33457546:{height:33.3,rise:11.4,levels:4,roof:'arena',url:'https://ziliao.co188.com/p63296327.html',levelUrl:'https://zjw.beijing.gov.cn/bjjs/kjcxytg/jzyxjsyysfgc/ysgs/743807816/index.shtml'},
 1013065606:{height:34.7,levels:7,url:'https://jjgcb.pku.edu.cn/docs/20240627180112952216.pdf'},
 1013065647:{height:20.4,levels:5,url:'https://jjgcb.pku.edu.cn/docs/2026-03/969debff9eda40b5a292fd3cfbf45fef.pdf'},
 1013065599:{levels:2,url:'https://www.cpc.pku.edu.cn/info/1043/1077.htm'},
 240825562:{url:'https://fdcb.pku.edu.cn/yyww/wwxx/0322a24e16a748928a26e260ff721b76.htm'}
}
// These houses are described as courtyard houses in the register. Their
// individual floor counts and exact ridge lines are not given.
export const courtyards=new Set([866277600,866277597,11823278])
