# Peking University in 3D

Explore three sites in Beijing in one browser viewer.

| Campus | Area | Mapped buildings | Recorded floors | Recorded heights |
| --- | --- | ---: | ---: | ---: |
| [Yanyuan · 燕园](https://brunomaletta.github.io/beida-campus/?campus=yanyuan) | Haidian, main campus | 237 | 199 | 67 |
| [Xinyanyuan · 新燕园](https://brunomaletta.github.io/beida-campus/?campus=new) | Machikou, Changping | 54 | 19 | 4 |
| [Changping No. 200 · 昌平校区](https://brunomaletta.github.io/beida-campus/?campus=200) | Shisanling, Changping | 25 | 1 | 1 |

[Walk up to Yanyuan Library](https://brunomaletta.github.io/beida-campus/?campus=yanyuan&place=library&season=Autumn&hour=9.3) or [inspect its roof and wings](https://brunomaletta.github.io/beida-campus/?campus=yanyuan&building=3249649&season=Autumn&hour=9.3). The [building register](BUILDINGS.md) opens all 316 buildings individually and marks estimates. Counts include dimensions recorded for individual sections and in published project documents.

[Visit Jingyuan Courtyard No. 1](https://brunomaletta.github.io/beida-campus/?campus=yanyuan&building=272364819&season=Autumn&hour=15) and choose **Walk here** to pass through the gate. [See Beigong Hall](https://brunomaletta.github.io/beida-campus/?campus=yanyuan&building=240832216&season=Summer&hour=15) from the west or select **Top** to compare the three roof sections.

Yanyuan and Xinyanyuan open on foot at the East Gate, facing into campus. No. 200 has north and south gates and keeps its central walking start. Saved views and direct links to buildings, landmarks and gates take precedence. You can also start at [Yanyuan’s West Gate](https://brunomaletta.github.io/beida-campus/?campus=yanyuan&gate=west) or [Xinyanyuan’s South Gate](https://brunomaletta.github.io/beida-campus/?campus=new&gate=south).

## Controls

Choose a campus at the upper left. In **Explore**, double-tap **Space** to fly. Walk and flight use the same controls. Click the scene to look around with the mouse. Escape releases the cursor. You can also drag without capturing the mouse.

| Action | Desktop |
| --- | --- |
| Orbit / Explore | 1 / 2 |
| Move forward, strafe left, move back, strafe right | W, A, S, D or arrows |
| Jump | Space |
| Toggle flight | Double-tap Space or press F |
| Fly up / fly down | Space / Shift |
| Land | Descend to the ground or a roof, or turn off flight |
| Sprint | Hold R or double-tap W |
| Sneak on the ground | Hold Shift |
| Orbit / look around | Left-drag |
| Pan in Orbit | Right-drag or Shift + left-drag |
| Zoom or move forward / backward | Wheel or + / − |
| Map / previous view | M |
| Campus overview / face north | H / N |
| Search / help | / and ? |

Hold **R** to move faster while walking or flying. Avoid Ctrl+W, which closes the browser tab.

On touchscreens, drag with one finger, pan with two fingers, and pinch to zoom. In Explore, use the joystick to move, drag to look, and double-tap the up arrow to fly. Hold the up or down arrow to change altitude. The flight button also switches between walking and flying.

Press **M** for the [Yanyuan map](https://brunomaletta.github.io/beida-campus/?campus=yanyuan&view=map) or [Xinyanyuan map](https://brunomaletta.github.io/beida-campus/?campus=new&view=map). Press **M** again to return. The map starts at campus scale near the starting position. Farther along a walk, it centers on your position. Drag to pan and scroll or pinch for more detail. Streets use their mapped local names. Place labels follow the language setting. The north arrow and scale bar stay fixed as the view changes. The full map redraws vector geometry at each zoom. The small locator uses a cached image.

Select a building in Orbit or Map for detail views and **Walk here**. Search accepts Chinese and English. Open the clock to change the sun, season or weather. View settings include label language, graphics quality, shadows, speed, the mini map, full screen and a shareable link. If motion feels slow, try **Light** graphics.

### Gates and lighting

Search for **gate** or **门**, then select **Walk here** to start facing the entrance. In Explore, selecting a gate takes you there directly. Yanyuan includes the West, East, South, Southeast, West Side and East Side gates. Xinyanyuan has [South](https://brunomaletta.github.io/beida-campus/?campus=new&gate=south), [East](https://brunomaletta.github.io/beida-campus/?campus=new&gate=east), [North](https://brunomaletta.github.io/beida-campus/?campus=new&gate=north) and [Southwest](https://brunomaletta.github.io/beida-campus/?campus=new&gate=southwest) gates. No. 200 has [North](https://brunomaletta.github.io/beida-campus/?campus=200&gate=north) and [South](https://brunomaletta.github.io/beida-campus/?campus=200&gate=south) gates.

The viewer follows the device clock in Beijing time (Asia/Shanghai), wherever you open it. Seasons start in March, June, September and December. Daylight and shadows use the date and campus coordinates. Weather is manual. Set the hour or season independently in the clock panel, then choose **Use Beijing time & season** to resume both. A shared view keeps manual choices and leaves the other settings live. A manual season uses a representative date for the sunlight.

### Winter

In winter the viewer gives deciduous trees bare branches, puts snow on rooftops, grass and evergreens, and freezes the lakes. Walk onto the simulated ice at Weiming Lake or Jing Lake. Changing seasons while on the ice moves you back to shore. The ice and snow cover are artistic choices and give no information about real conditions or access.

Select **Snow** under **Weather** in the clock panel to start falling snow. This works independently of the season. [Preview a snowy winter afternoon at West Gate](https://brunomaletta.github.io/beida-campus/?campus=yanyuan&gate=west&weather=Snow&season=Winter&hour=13).

## Run locally

Open `index.html` in a browser with WebGL 2. The viewer, campus data, font and rendering engine are bundled into that file. No API key, network connection, server or install is required to explore. Link sharing points to the hosted version when running from a local file.

To edit the source, use Node.js 20 or later and run `npm ci`, then `npm test` and `npm run build`. The build regenerates `index.html` and the building register. Run `node audit.mjs` to update just the register. Commit the regenerated file with any changes. GitHub Pages serves the root of the `gh-pages` branch. Publish the same build with `git push origin main:gh-pages` after updating `main`.

## What the model represents

This is an independent visualization for exploration. It should not be used for navigation. Building counts include multi-part footprints. Yanyuan covers the main university boundary and includes Weiming Lake, Boya Tower, the library and the Jingyuan courtyards. Ground-level movement follows gently smoothed terrain. The collision model uses the campus boundary, building outlines and water with exceptions for mapped bridges. Small props and plants are decorative. Interiors are not represented.

The Yanyuan dataset includes 112 mapped sections on 34 outlines. The model keeps separate walls, roof heights and courtyards where specified. For example, the library combines a 20 m base with six overlapping upper sections. The east entrance has a custom façade and walkable steps. The pitch, ornament and window details are visual reconstructions. The west wing is less detailed.

The roof models use [procedural tile and skylight textures](src/roof-materials.js) with raised ridges, eaves and trim. [Intersecting roof planes](src/roof-planes.js) follow irregular outlines, including courtyard openings. Flat roofs on all three sites have expansion joints and stepped parapets. The [reconstructed wings](src/compounds.js) are based on the building outlines and public descriptions. The register counts separately mapped parts only.

The [register](BUILDINGS.md) distinguishes published or mapped values from estimates. Recorded dimensions are not a survey. Mapped heights may conflict with construction notices or have changed since publication. The model uses the highest section for each building. Missing heights are estimated from the floor count, building use and roof type. The No. 200 map extract lacks heights and floor counts. A separate project notice supplies the figures for Residence 1. A roof shape alone does not determine ridge direction, eave depth or exact slope. Most buildings use repeated window patterns. Where a mapped footpath ends on a straight wall at a shared map vertex, the viewer infers a possible doorway. These details are illustrative and do not indicate real entrances or public access. Small features, gate designs, materials, planting and lighting are approximations. A few unnamed buildings have numbered display names. The map may omit buildings, reflect a different use or show a site under construction. The skyline uses angular profiles from three distance bands. Local elevations are smoothed and leveled near the lake. The outlying scenery is illustrative.

### Comparing Yanyuan buildings

Select a building and choose **Compare in PKU-3D** to see the corresponding location in [Kun Qian’s public viewer](https://sldyns.github.io/PKU-3D/?view=campus). This opens a separate tab. The app loads no third-party models or textures. The [building register](BUILDINGS.md) has the same links. The comparison covers Yanyuan. The Changping sites use their own records.

The [link list](src/comparison.js) covers 221 of the 237 outlines in this map snapshot. The links refer to the public directory in PKU-3D 2.1.0 and may change with later releases.

| Match | Outlines | How to interpret the link |
| --- | ---: | --- |
| Footprint | 212 | The two maps use the same OpenStreetMap ID or the same outer way. Names can differ. |
| Landmark | 1 | The Ciji Temple gate has a distinctive name in both viewers. |
| Wing | 4 | Each outline groups three mapped sections that the other viewer lists separately. |
| Complex | 4 | A mapped block is contained in the linked building. |
| Unmatched | 16 | The directory gave no reliable correspondence. These outlines retain their own map records. |

A shared footprint confirms a location. Both projects use OpenStreetMap, so agreement alone does not establish a building’s dimensions. For example, Yannan Garden house numbers differ for ways 866277604 and 866277605. This project keeps the existing map labels and PKU heritage descriptions. The [library comparison](https://sldyns.github.io/PKU-3D/?view=campus&place=1) describes 32.5 m as a visual estimate. This model keeps the mapped 40 m peak.

The [exterior profiles](src/yanyuan-buildings.js) adjust roofs, materials, window patterns, balconies or dimensions on 213 outlines. Many use a common architectural treatment. Some neighboring garden buildings use the same roof style by inference. The individual map records remain in [yan.json](src/yan.json). The register marks estimates and figures known only through a secondhand report with an asterisk. The recorded totals count the figures used in this model, so the totals can fall when a visual estimate replaces a map value.

- [Residences 19–24](https://sldyns.github.io/PKU-3D/?view=campus&place=10) use the reported three 3.2 m storeys and approximate 13 m overall height. [Shaoyuan 8](https://sldyns.github.io/PKU-3D/?view=campus&place=126) and [Residence 45B](https://sldyns.github.io/PKU-3D/?view=campus&place=140) use the heights quoted in the directory. The roughly 20 m heights for [46](https://sldyns.github.io/PKU-3D/?view=campus&place=315), [47](https://sldyns.github.io/PKU-3D/?view=campus&place=316) and [48](https://sldyns.github.io/PKU-3D/?view=campus&place=317) reflect project proposals.
- [North Chemistry](https://sldyns.github.io/PKU-3D/?view=campus&place=55) uses the two above-ground levels described in the directory. [South Chemistry](https://sldyns.github.io/PKU-3D/?view=campus&place=56) retains three mapped levels because the evidence for a change is ambiguous.
- The [north pavilion](https://sldyns.github.io/PKU-3D/?view=campus&place=152) and [south pavilion](https://sldyns.github.io/PKU-3D/?view=campus&place=153) have two tiers of eaves. [Campus Scenery Pavilion](https://sldyns.github.io/PKU-3D/?view=campus&place=390) and five bicycle shelters have open sides. The [island pavilion](https://sldyns.github.io/PKU-3D/?view=campus&place=144) follows the eight corners of the map footprint. Pitches, colours and post spacings are illustrative.

### Architectural references and limitations

- **Jingyuan** follows [PKU’s account of the six courtyards](https://www.pku.org.cn/info/1210/5437.htm). Each has a two-storey main hall, two gabled wings, a low perimeter wall and a red gatehouse. The [public view of Courtyard No. 1](https://sldyns.github.io/PKU-3D/?view=campus&place=165) informed the lower, single-storey wings. Their heights, the window lattice and gate dimensions are estimates. The entrances line up with mapped footpaths.
- **Beigong Hall** follows [PKU’s description of its two floors and three roof sections](https://news.pku.edu.cn/info/2901/817231.htm). The [outer outline](https://www.openstreetmap.org/way/240832216) supplies the 20.5 m height for the side wings. The [central block](https://www.openstreetmap.org/way/1086578218) has a separate 24 m record. Both outlines appear in the register. The assignment of heights and roof types to the wings is a reconstruction.
- **Teaching Building No. 1, Democracy Building and Old Chemistry** use roof forms described in [PKU’s illustrated guide](https://m.thepaper.cn/newsDetail_forward_3147193). A [PKU account of Gymnasium No. 1](https://pkunews.pku.edu.cn/info/3021/1296441.htm) describes a large grey-tiled hip-and-gable roof. The heights of the smaller roofs and decorative details are estimates.
- **Yanyuan Library** uses the [building outline](https://www.openstreetmap.org/relation/3249649) and its [40 m roof](https://www.openstreetmap.org/way/1573219395). The [Architectural Society of China’s account of the east wing](https://www.chinaasc.org.cn/news/127792.html), [PKU’s renovation report](https://lib.pku.edu.cn/2xxzzfw/26xwgg/261xwlb/bd5645.htm) and [Kent Wang’s façade photograph](https://commons.wikimedia.org/wiki/File:PekingUniversityPic5.jpg) informed the entrance, canopy, upper gallery and eaves.
- **Boya Tower** uses the [PKU heritage record](https://fdcb.pku.edu.cn/yyww/wwxx/0322a24e16a748928a26e260ff721b76.htm) and mapped tower section for its 37 m height. The surrounding 31 m outline understates the tip. [PKU’s historical and contemporary photographs](https://www.pku.org.cn/info/1210/5036.htm), especially figures 9 and 16–18, guided the nearly straight octagonal profile, thirteen lifted eaves and curved roof. The [base and alternating openings](https://m.thepaper.cn/newsDetail_forward_15989146) are simplified. Tier widths are visual estimates. [See the tower on foot](https://brunomaletta.github.io/beida-campus/?campus=yanyuan&place=boya&season=Autumn&hour=15).
- **The Olympic gymnasium** follows the [Beijing construction record](https://zjw.beijing.gov.cn/bjjs/kjcxytg/jzyxjsyysfgc/ysgs/743807816/index.shtml) for its four above-ground floors and 21.9 m eaves, and a [construction description](https://ziliao.co188.com/p63296327.html) for the 33.3 m structural peak. The [dual curved ridges](https://news.pku.edu.cn/info/7191/805281.htm) and [24 m wide, 7 m high skylight](https://www.bit.edu.cn/xww/mtlg/a157648.htm) use an approximate radial mesh.
- **Yannan Garden** uses [PKU’s house descriptions](https://fdcb.pku.edu.cn/yyww/wwxx/6b647accaf9a47c789793d785785200c.htm) for the two-storey houses at 51–54, 60 and 61, and the single-storey house at 62. Some houses lack distinct map outlines. The register describes a recessed plan at No. 62 but the map shows a rectangle. The model retains the mapped outline pending a dimensioned plan.
- **Lee Shau Kee Humanities Center** has [three above-ground floors across the project](https://jjgcb.pku.edu.cn/gcjs/jgxmly/42040.htm). The [entrance hall](https://sldyns.github.io/PKU-3D/?view=campus&place=312) and [south hall](https://sldyns.github.io/PKU-3D/?view=campus&place=397) appear single-storey. The [central court](https://sldyns.github.io/PKU-3D/?view=campus&place=311) uses two visible storeys. These counts are estimates. The [roof profiles](https://m.thepaper.cn/newsDetail_forward_3147193) are simplified.
- **Xinyanyuan** uses PKU notices for its [library](https://jjgcb.pku.edu.cn/docs/20240627180112952216.pdf) and [Jiande Sports Center](https://jjgcb.pku.edu.cn/docs/2026-03/969debff9eda40b5a292fd3cfbf45fef.pdf). The library has seven above-ground floors with nine in part. The model shows the 34.7 m overall envelope and seven main levels. The location of the extra levels remains unverified. [Xinyuan Dining Hall](https://www.cpc.pku.edu.cn/info/1043/1077.htm) has two dining levels. The entrance orientation and height are estimated.
- **Xinyanyuan’s East Gate, Computer Science, Teaching Hall, Xinyuan Dining Hall and Residences 4–6** follow [PKU’s September 2021 photographs and site plan](https://jjgcb.pku.edu.cn/sylm/bmdt/1059jjgcb130722.htm). The plan identifies Computer Science as Teaching Building 2. The [design notice](https://jjgcb.pku.edu.cn/docs/20201026132428982509.pdf) gives five floors and 22.8 m. The two similarly shaped blocks south of it use that height as an estimate. The gate’s stone pillars and steelwork, the dining hall skylight and the projecting window screens on the residences are visual approximations.
- **Materials Science** uses an estimated 27.7 m and five floors. The [Materials project listing](https://www.coopaa.com/project-1522302.html) and [Beijing’s Teaching Building 6 notice](https://ggzyfw.beijing.gov.cn/jyxxggjtbyqs/20230609/4100787.html) both specify 13,186.98 m² at Machikou. The identity is inferred from this match. The figures are excluded from recorded totals.
- **Changping No. 200, Residence 1** uses the [Beijing renovation notice](https://ggzyfw.beijing.gov.cn/jyxxgcjszbjh/20261106/5777714.html) for five above-ground floors and 19.3 m. The notice separately lists four Xinyanyuan dormitories. Their numbers have no verified match in the map extract.

## Sources and credits

- Map and campus data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Campus boundaries [1330709889](https://www.openstreetmap.org/way/1330709889), [217111712](https://www.openstreetmap.org/way/217111712) and [629215820](https://www.openstreetmap.org/way/629215820). The adapted map data, including the map IDs in [the comparison list](src/comparison.js), the exterior data in [yanyuan-buildings.js](src/yanyuan-buildings.js) and the machine-readable databases [yan.json](src/yan.json), [new.json](src/new.json) and [old.json](src/old.json) are available under ODbL 1.0. Local coordinates are in meters east and south of the listed longitude and latitude origin. The files include simplified paths, building rings, surface polygons and English display names.
- Gate locations in [entrances.js](src/entrances.js) use the same ODbL terms. OSM supplies the Yanyuan entrance nodes, Xinyanyuan’s [east gate](https://www.openstreetmap.org/node/2264189246) and No. 200’s [north](https://www.openstreetmap.org/node/10252328344) and [south](https://www.openstreetmap.org/node/9105575807) gates. Other Changping placements follow road and boundary geometry. [PKU’s gate list](https://bwb.pku.edu.cn/tzgg/94d28fc102854b658370ad2f1a263d28.htm), a [southwest gate notice](https://zwb.pku.edu.cn/zbtb/zbgg/50120zwb390000.htm) and a [south gate photograph](https://www.pkuef.org/info/1020/5569.htm) informed the models. Gate designs are illustrative and do not indicate public access.
- The sunlight model uses [NOAA’s solar position equations](https://gml.noaa.gov/grad/solcalc/solareqns.PDF).
- Meta and World Resources Institute (WRI), 2026. [Version 2 High Resolution Canopy Height Maps (CHMv2)](https://registry.opendata.aws/dataforgood-fb-forestsv2/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source imagery for CHM © 2016 Vantor. Accessed December 20, 2026. The model samples estimated heights and canopy peaks from tiles 1321001030 and 1321001032 and adds illustrative trees along streets and in open areas. Tree lists in the nature JSON files are adapted using the OSM data above and are shared under ODbL 1.0 with attribution to both sources.
- [Copernicus Digital Elevation Model](https://registry.opendata.aws/copernicus-dem/), accessed December 20, 2026. The `h` and `sky` fields in the nature JSON files are adapted from GLO-30 and GLO-90. [Copernicus DEM access and license](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM). Produced using Copernicus WorldDEM™-30 and WorldDEM™-90 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. All rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus DEM.
- Yanyuan references include [PKU’s main campus map](https://www.sis.pku.edu.cn/docs/20191217084601713648.pdf), [the West Gate](https://fdcb.pku.edu.cn/yyww/wwxx/045978a02a80498bb9748de2b67c8425.htm) and [PKU’s campus landmarks](https://www.pku.edu.cn/visit.html). PKU also describes [Xinyanyuan](https://www.cpc.pku.edu.cn/dwgk/xyyxqjj.htm) and [No. 200](https://www.cpc.pku.edu.cn/info/1088/1801.htm) separately.
- Changping references include the [New Yanyuan photo gallery](https://www.cpc.pku.edu.cn/info/1055/1912.htm) and [PKU Computer Science retrospective](https://cs.pku.edu.cn/info/1263/2288.htm). No university photography is bundled.
- The interaction design and data choices were inspired by [Kun Qian’s PKU-3D](https://github.com/sldyns/PKU-3D). This viewer uses its own code and models.
- [Three.js](https://github.com/mrdoob/three.js), MIT, and [Manrope](https://fontsource.org/fonts/manrope), SIL Open Font License 1.1. Both license texts are included in the built HTML.
