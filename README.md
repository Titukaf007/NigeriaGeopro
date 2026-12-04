# NigeriaGeo Pro

**A free web and mobile tool for converting coordinates and working with map data in Nigeria.**
live demo of prototype:https://nigeria-geo-pro.vercel.app/
Live app download page: https://nigeria-geopropage.vercel.app/

---

## What is this?

In Nigeria, survey and map data is often saved in different coordinate systems. One surveyor may use the old Nigerian system (Minna Datum), while a phone or GPS device uses WGS84. If you mix them up, points can land in the wrong place, sometimes by many metres.

NigeriaGeo Pro fixes this. You enter or upload coordinates, pick the system they are in, pick the system you want, and the tool converts them for you. It also lets you see points on a map, measure distances and areas, and save your results.

It started as a web app built with plain **HTML, CSS and JavaScript**, which runs in any modern web browser with nothing to install. It has since been turned into a **mobile app** too, so you can use it in the field.

## Who is it for?

- Surveyors and survey students
- GIS students and analysts
- Planners, engineers and anyone who works with location data in Nigeria

## What can it do?

- **Convert coordinates** between Nigerian coordinate systems, UTM, WGS84 and Web Mercator
- **Show points on an interactive map**
- **Measure** distances and calculate areas
- **Process many points at once** (batch conversion)
- **Import and export** data as CSV, KML, DXF and PDF
- **Use GPS**, including support for external GNSS/RTK devices

## Plain-English glossary

| Term | What it means |
|---|---|
| **Coordinate** | A pair of numbers that says where something is on the Earth |
| **Datum** | The reference "model" of the Earth that coordinates are measured against. Different datums give different numbers for the same place |
| **Minna Datum** | The older datum used for Nigerian surveys, based on the Clarke 1880 ellipsoid |
| **WGS84** | The datum used by GPS and most web maps |
| **UTM** | A system that cuts the Earth into zones (belts) and gives coordinates in metres |
| **Web Mercator** | The flat-map system used by Google Maps and similar web maps |
| **Batch processing** | Converting a whole file of points in one go |
| **GNSS/RTK** | High-accuracy satellite positioning equipment used in surveying |

## How to use it

1. Open the live demo, or open `index.html` from this project in your browser.
2. Choose the coordinate system your data is **currently in**.
3. Choose the system you want to **convert to**.
4. Type in your coordinates, or upload a CSV file for many points.
5. Click convert, then view the results on the map or export them.

## Mobile app

NigeriaGeo Pro is also available as a mobile app.

- **Platform:** *(Android / iOS: add yours here)*
- **How to get it:** *(add your APK, Play Store or download link here)*

## How to run it on your own computer

You do not need to install anything.

1. Download or clone this project: `git clone https://github.com/Ajigu777/<repository-name>.git`
2. Open the project folder.
3. Double-click `index.html`. It opens in your browser.

*(Replace `<repository-name>` with the name of this repository on GitHub.)*

## Project structure

*Adjust this section so it matches your actual folders and files.*

```
nigeriageo-pro/
├── index.html      The main page (what you see in the browser)
├── css/            Styling: colours, layout, fonts
├── js/             The logic: conversions, mapping, import/export
├── assets/         Images and icons
└── README.md       This file
```

## Built with

- **HTML**: the structure of the pages
- **Mobile app**: the same tool packaged to run on phones
- **CSS**: the look and layout
- **JavaScript**: the conversion calculations, map and file handling
- **Vercel**: hosting for the live demo

## Please note

Results are for general surveying, mapping and learning use. For legal or boundary surveys, always check your results against official survey control and follow the rules of the relevant authority.

## Planned improvements

These are ideas I want to build next. They are **not** in the tool yet.

- **Datum and zone detection:** upload coordinates with no stated system and let the tool work out the most likely datum and UTM zone
- **Smart data checks:** automatically flag points that look wrong, such as points in the wrong UTM belt or outside Nigeria
- **Further GeoAI features**, such as satellite image analysis and change detection

## About the developer

**Ajiguabom Titus Kafewo**, founder of Kafecodes Technology Studio, Zaria, Kaduna State, Nigeria.
BSc in Surveying and Geoinformatics, Federal University of Technology, Minna.

- Portfolio: https://kafecode.vercel.app/
- GitHub: https://github.com/Ajigu777
- LinkedIn: https://www.linkedin.com/in/kafewo-ajiguabom-titus-9294b2334
- Email: ajiguabomkafewo@gmail.com
- Phone: 09027110285

## Licence

*Add your licence here (for example MIT), or state "All rights reserved" if you do not want others to reuse the code.*
