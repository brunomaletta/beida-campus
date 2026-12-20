# Changping in 3D

Explore Peking University’s two Changping campuses in a browser. Choose [New Yanyuan](https://brunomaletta.github.io/beida-campus/?campus=new) or [Changping No. 200](https://brunomaletta.github.io/beida-campus/?campus=200).

Choose a campus at the upper left, then press **2** or select **Explore**. Start on foot and double-tap **Space** to fly. Walk and flight use the same controls. Click the scene to look around with the mouse. Escape releases the cursor. You can also drag without capturing the mouse.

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

Select a building in Orbit or Map for detail views and **Walk here**. Search accepts Chinese and English. Open the clock to change the sun, season or weather. View settings include label language, graphics quality, shadows, speed, the mini map, full screen and a shareable link. If motion feels slow, try **Light** graphics.

### Gates and lighting

Search for **gate** or **门**, then select **Walk here** to start facing the entrance. In Explore, selecting a gate takes you there directly. New Yanyuan has [South](https://brunomaletta.github.io/beida-campus/?campus=new&gate=south), [East](https://brunomaletta.github.io/beida-campus/?campus=new&gate=east), [North](https://brunomaletta.github.io/beida-campus/?campus=new&gate=north) and [Southwest](https://brunomaletta.github.io/beida-campus/?campus=new&gate=southwest) gates. No. 200 has [North](https://brunomaletta.github.io/beida-campus/?campus=200&gate=north) and [South](https://brunomaletta.github.io/beida-campus/?campus=200&gate=south) gates.

The viewer follows the device clock in Beijing time (Asia/Shanghai), wherever you open it. Seasons start in March, June, September and December. Daylight and shadows use the date and campus coordinates. Weather is manual. Set the hour or season independently in the clock panel, then choose **Use Beijing time & season** to resume both. A shared view keeps manual choices and leaves the other settings live. A manual season uses a representative date for the sunlight.

## Run locally

Open `index.html` in a browser with WebGL 2. The viewer, campus data, font and rendering engine are bundled into that file. No API key, network connection, server or install is required to explore. Link sharing points to the hosted version when running from a local file.

To edit the source, use Node.js 20 or later and run `npm ci`, then `npm test` and `npm run build`. The build replaces `index.html`. Commit the regenerated file with any changes. GitHub Pages serves the root of the `gh-pages` branch. Publish the same build with `git push origin main:gh-pages` after updating `main`.

## What the model represents

This is an independent visualization for exploration. It should not be used for navigation. The two sets of mapped buildings contain 54 and 25 features respectively, including multi-part footprints. Ground-level movement follows gently smoothed terrain. The collision model uses the campus boundary, building outlines and water with exceptions for mapped bridges. Small props and plants are decorative. Interiors are not represented.

Fifteen buildings in New Yanyuan have mapped floor counts, one of which also has a height tag. No. 200 has no mapped floor counts in this extract. Other heights, façades, entrance positions, materials, planting and lighting are approximations. A few unnamed buildings have numbered display names. The map may omit buildings, reflect a different use or show a site under construction. The skyline uses angular profiles from three distance bands. Local elevations are smoothed and leveled near the lake. The outlying scenery is illustrative.

## Sources and credits

- Map and campus data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Campus boundaries [217111712](https://www.openstreetmap.org/way/217111712) and [629215820](https://www.openstreetmap.org/way/629215820). The adapted machine-readable databases [new.json](src/new.json) and [old.json](src/old.json) are available under ODbL 1.0. Local coordinates are in meters east and south of the listed longitude and latitude origin. The files include simplified paths, building rings, surface polygons and English display names.
- Gate locations in [entrances.js](src/entrances.js) use the same ODbL terms. OSM supplies the [east gate](https://www.openstreetmap.org/node/2264189246) and No. 200’s [north](https://www.openstreetmap.org/node/10252328344) and [south](https://www.openstreetmap.org/node/9105575807) gates. Other Changping placements follow road and boundary geometry. [PKU’s gate list](https://bwb.pku.edu.cn/tzgg/94d28fc102854b658370ad2f1a263d28.htm), a [southwest gate notice](https://zwb.pku.edu.cn/zbtb/zbgg/50120zwb390000.htm) and a [south gate photograph](https://www.pkuef.org/info/1020/5569.htm) informed the models. Gate designs are illustrative and do not indicate public access.
- The sunlight model uses [NOAA’s solar position equations](https://gml.noaa.gov/grad/solcalc/solareqns.PDF).
- Meta and World Resources Institute (WRI), 2026. [Version 2 High Resolution Canopy Height Maps (CHMv2)](https://registry.opendata.aws/dataforgood-fb-forestsv2/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source imagery for CHM © 2016 Vantor. Accessed December 20, 2026. The model samples estimated heights and canopy peaks from tiles 1321001030 and 1321001032 and adds illustrative trees along streets and in open areas. Tree lists in the nature JSON files are adapted using the OSM data above and are shared under ODbL 1.0 with attribution to both sources.
- [Copernicus Digital Elevation Model](https://registry.opendata.aws/copernicus-dem/), accessed December 20, 2026. The `h` and `sky` fields in the nature JSON files are adapted from GLO-30 and GLO-90. [Copernicus DEM access and license](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM). Produced using Copernicus WorldDEM™-30 and WorldDEM™-90 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. All rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus DEM.
- Campus references include the [New Yanyuan photo gallery](https://www.cpc.pku.edu.cn/info/1055/1912.htm) and [PKU Computer Science retrospective](https://cs.pku.edu.cn/info/1263/2288.htm). No university photography is bundled.
- The interaction design and data choices were inspired by [Kun Qian’s PKU-3D](https://github.com/sldyns/PKU-3D). This viewer uses its own code and models.
- [Three.js](https://github.com/mrdoob/three.js), MIT, and [Manrope](https://fontsource.org/fonts/manrope), SIL Open Font License 1.1. Both license texts are included in the built HTML.
