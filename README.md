# Changping in 3D

Explore Peking University’s two Changping campuses in a browser. Choose [New Yanyuan](https://brunomaletta.github.io/beida-campus/?campus=new) or [Changping No. 200](https://brunomaletta.github.io/beida-campus/?campus=200).

The campus selector is at the upper left. Press **2** to fly or **3** to walk. Drag to look around, or double-click in Fly or Walk to capture the mouse. Press Escape to release it. Select a building in Orbit or Map for detail views and **Walk here**. Search accepts Chinese and English.

| Action | Desktop |
| --- | --- |
| Switch between Orbit, Fly and Walk | 1, 2, 3 |
| Move horizontally | W A S D or arrow keys |
| Gain / lose altitude in Fly | E / Q or Space / C |
| Move faster | Hold Shift |
| Orbit / look around | Drag the left mouse button |
| Pan in Orbit | Right-drag or Shift + left-drag |
| Zoom or move forward / backward | Wheel or + / − |
| Map / previous view | M |
| Campus overview / face north | H / N |
| Search / help | / and ? |

On touchscreens, drag with one finger, pan with two fingers, and pinch to zoom. Fly and Walk have a virtual joystick. In Fly, the arrow buttons control height. Open the clock to change the sun, season or weather. View settings include label language, shadows, speed, the mini map, full screen and a link to the current view.

## Run locally

Open `index.html` in a browser with WebGL 2. The viewer, campus data, font and rendering engine are bundled into that file. No API key, network connection, server or install is required to explore. Link sharing points to the hosted version when running from a local file.

To edit the source, use Node.js 20 or later and run `npm ci`, then `npm run build`. The build replaces `index.html`. Commit the regenerated file with any changes. The pages site can serve the repository root directly.

## What the model represents

This is an independent visualization for exploration. It should not be used for navigation. The two sets of mapped buildings contain 54 and 25 features respectively, including multi-part footprints. Ground-level movement follows gently smoothed terrain. The collision model uses the campus boundary, building outlines and water with exceptions for mapped bridges. Small props and plants are decorative. Interiors are not represented.

Fifteen buildings in New Yanyuan have mapped floor counts, one of which also has a height tag. No. 200 has no mapped floor counts in this extract. Other heights, façades, entrance positions, materials, planting and lighting are approximations. A few unnamed buildings have numbered display names. The map may omit buildings, reflect a different use or show a site under construction. The skyline uses angular profiles from three distance bands. Local elevations are smoothed and leveled near the lake. The outlying scenery is illustrative.

## Sources and credits

- Map and campus data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Campus boundaries [217111712](https://www.openstreetmap.org/way/217111712) and [629215820](https://www.openstreetmap.org/way/629215820). The adapted machine-readable databases [new.json](src/new.json) and [old.json](src/old.json) are available under ODbL 1.0. Local coordinates are in meters east and south of the listed longitude and latitude origin. The files include simplified paths, building rings, surface polygons and English display names.
- Meta and World Resources Institute (WRI), 2026. [Version 2 High Resolution Canopy Height Maps (CHMv2)](https://registry.opendata.aws/dataforgood-fb-forestsv2/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source imagery for CHM © 2016 Vantor. Accessed December 20, 2026. The model samples estimated heights and canopy peaks from tiles 1321001030 and 1321001032 and adds illustrative trees along streets and in open areas. Tree lists in the nature JSON files are adapted using the OSM data above and are shared under ODbL 1.0 with attribution to both sources.
- [Copernicus Digital Elevation Model](https://registry.opendata.aws/copernicus-dem/), accessed December 20, 2026. The `h` and `sky` fields in the nature JSON files are adapted from GLO-30 and GLO-90. [Copernicus DEM access and license](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM). Produced using Copernicus WorldDEM™-30 and WorldDEM™-90 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. All rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus DEM.
- Campus references include the [New Yanyuan photo gallery](https://www.cpc.pku.edu.cn/info/1055/1912.htm) and [PKU Computer Science retrospective](https://cs.pku.edu.cn/info/1263/2288.htm). No university photography is bundled.
- The interaction design and data choices were inspired by [Kun Qian’s PKU-3D](https://github.com/sldyns/PKU-3D). This viewer uses its own code and models.
- [Three.js](https://github.com/mrdoob/three.js), MIT, and [Manrope](https://fontsource.org/fonts/manrope), SIL Open Font License 1.1. Both license texts are included in the built HTML.
