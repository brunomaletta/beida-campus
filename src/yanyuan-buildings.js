// Independent exterior interpretations informed by the public building
// cards linked in comparison.js. Keep each inference separate from OSM and
// from the primary records in records.js. Dimensions are in metres.
const plans=new Map()
function group(ids,values){
 for(const id of ids)plans.set(id,{...plans.get(id),...values})
}

// The 2021 completion account quoted for 19–24 gives three 3.2 m storeys
// and about 13 m overall. The old map's six-metre roof was too tall.
group([12815350,12815351,12815352,12815353,12815354,12815355],
 {height:13,rise:3.4,roof:'gabled',facade:'brick',reported:true})
group([240832238],{levels:5,height:16.8,reported:true,facade:'light'})
group([272303338],{height:19.9,reported:true})
group([986745069,986745070,986745071],{height:20,reported:true})
group([444894330],{levels:6,facade:'brick',dorm:true})
group([240825543,240825544],{roof:'hipped',rise:3.4})
group([240832247,240832245,240832246,240832244,240825546,240825545,
 240825539,240825542,240825543,240825544,986745070,986745071],
 {balcony:true,facade:'brick'})
group([240832237,13059309,11975583,11975584,163926083],{facade:'light'})
group([444894328,240832239,445016203],{facade:'red'})

// Visible window rows and recorded floors can differ. Only change counts
// where the public comparison has specific evidence for this building.
group([226702307,445012603,372944573],{levels:3,facade:'brick'})
group([226702307],{height:17,rise:6})
group([240832221,240832224],{levels:2,height:12,rise:4.6,facade:'colonnade'})
group([226704221],{levels:2,height:15.5,rise:6.5})
group([226704221,226704234,240832219,240832220,240832222,240832223],
 {facade:'colonnade'})
group([240832215,240832216,240832218,226704254,226704412,226703041,
 240832226,272361848,272362583,656386276,445012604,628032101,
 240825555,240825556,240825557,13059307,14962081,11975585,13059308,
 11823277,1086578217,1086578218,444991872,372945805,446944417],
 {facade:'brick'})
group([272364819,272364820,272364821,272364822,272364823,272364824],{facade:'court'})
group([3249764],{levels:6,height:25,rise:4,facade:'brick'})
group([628032103],{levels:2,roof:'hipped',rise:2,facade:'light'})
group([866277585],{levels:5,height:23,rise:3,facade:'brick'})
group([679485570,679485572,679485574],{roof:'hipped-and-gabled',rise:3,facade:'colonnade'})
group([866277589],{roof:'hipped',rise:4,facade:'brick'})
group([1063568534],{levels:3,facade:'light'})
group([1009052001],{levels:2,facade:'light'})

// Humanities Center. The three-floor project figure describes the complex
// as a whole. It is a poor fit for a gatehouse or a connecting gallery.
group([939378516,939378517,939378518,939378519,986745060,986745061,
 986745062,986745063,986745064,986745065,986745066,986745067,
 986745068,1075644751],{facade:'gallery'})
group([939378516,939378517,939378518,986745063,986745064,986745065],
 {levels:2,roof:'gabled',rise:4})
group([939378516,939378517],{rise:6})
group([986745066,1075644751],{levels:1,roof:'gabled',rise:3.5,height:8.5})
group([986745067],{levels:1,roof:'gabled',rise:3})
group([986745068],{levels:2,roof:'gabled',rise:2.8})
group([1075644753],{levels:2,roof:'gabled',rise:4,facade:'brick'})
group([1075644759,866277596,866277606],{levels:1,roof:'gabled',facade:'brick'})

// Langrun Garden has curved continuous ridges. Apply the same roof family
// to the newer subdivided outlines in the same courts. Keep mapped rises.
group([1009052008,1009052009,1009052010,1009052012,1009052013,1009052014,
 1009052029,1009052034,1009052035,1009052036,1009052039,1009052040,
 1009052041,1009052043,1573163492,1573163493,1573163498,1573163502,
 1573163509,1573163510,1573163514,1573163518,1573163529,1573163530,
 1573163531,1573174910,1573174911,21816110,21816163],
 {curved:true,facade:'gallery'})
group([880624095,880624096,880624097,568727714,1086578221],
 {curved:true,facade:'brick'})
group([1009051999],{roof:'hipped',facade:'colonnade'})
group([1009051997,1009052000,1009051998,1573362349],{facade:'colonnade'})
group([272353673,272353674],{roof:'tiered',height:14,rise:6,facade:'colonnade'})
group([1056350630],{roof:'tiered',open:true,name:'Campus Scenery Pavilion'})
group([1075644736,1075644738],{roof:'glass',rise:1.6,height:5,facade:'glass'})
group([1101754967,1101754968,1101754969,1101754970,1101754971],
 {roof:'canopy',open:true,rise:1.2,height:4})
group([1092504034],{roof:'arch',levels:3,rise:4.5})
group([1091239428],{levels:1})

// Other identifiable groups retain the mapped floor count and envelope
// unless there is stronger evidence for a particular wing.
group([873446760,873446761,873446762,873446763,873446764,873446769],
 {facade:'apartment',balcony:true})
group([240832229,240832231,240832236,445016205,445016206],{facade:'red'})
group([445016207],{facade:'red',balcony:true})
group([272303337,272303338,272303341,240825551,988601892],{facade:'apartment'})
group([240825566,240825567,104345641,188712163,445016209,240832249,
 240832250,240832251,240832252,240832253,240832243,21822650,
 1075644760,1075644761,444894329],{facade:'light'})
group([445012606],{facade:'warm'})
group([1009052052],{levels:4,facade:'light'})
group([1086578215],{roof:'hipped',facade:'brick'})
group([1086578216],{facade:'brick'})
group([876428136,445016204,13281267],{facade:'colonnade'})
group([272353675,445014559,568832327,1075644754,1075644756,14320161,
 21822651,1009052006,272349096,445012607,13259482,13068022],
 {facade:'gallery'})
group([866277593,866277594,866277595,866277598,866277599,866277605,
 866277597,866277600,866277604,11823278,13259483],{facade:'brick'})
group([1075644757],{levels:2,roof:'hipped',facade:'gallery'})
group([1086578219],{roof:'hipped',facade:'gallery'})

// Descriptive search labels distinguish wings that share a single map name.
// Retain the map name and original building number as search aliases.
group([986745064],{name:'Humanities Center · North Link'})
group([986745065],{name:'Humanities Center · Central Court'})
group([986745066],{name:'Humanities Center · Entrance Hall'})
group([1075644751],{name:'Humanities Center · South Hall'})
group([939378516],{name:'Humanities Center · Building 4'})
group([939378518],{name:'Humanities Center · South Wing'})
group([986745060],{name:'Humanities Center · North Wing'})
group([986745063],{name:'Humanities Center · South Gallery'})
group([1075644736,1075644738],{label:'Greenhouse',zh:'温室'})
group([1101754967,1101754968,1101754969,1101754970,1101754971],
 {label:'Bicycle Shelter',zh:'自行车棚'})
group([1573163493,1573163531,1573174910],{label:'Langrun Garden Court',zh:'朗润园院落'})
group([1573362349],{name:'West of the Mathematics Center'})
group([14962080],{name:'Science Complex · Connecting Wing'})
group([1086578215],{name:'International Studies · North Wing'})
group([1086578216],{name:'International Studies · South Wing'})
group([1086578217],{name:'Research Center 1 · Main Block'})
group([1086578218],{name:'Beigong Hall · Central Block'})

export function exterior(id){return plans.get(id)}
