# Pilot Certificates and Ratings

An educational website about the FAA pilot certificates and ratings a pilot earns on the way to an airline job, from the Student Pilot Certificate to the Airline Transport Pilot (ATP).

## What's on the site

- **Overview:** the route of certificates, and a to-scale chart of the flight hours each one requires
- **Certificates:** one page each for SPC, PPL, Instrument Rating, Commercial, Multi-Engine, CFI and ATP, with requirement checklists and hour tables
- **Career:** seven steps to becoming an airline or charter pilot
- **Colleges:** Embry-Riddle, Purdue, Auburn and North Dakota compared on fleet, cost, admissions, scholarships and airline partners
- **Quiz** and **Glossary**

## Running it

It's a static site with no build step. Open `index.html` in a browser, or serve the folder with any static web server.

Each section has its own link: `index.html#ppl`, `#career`, `#colleges` and so on.

## Files

| File | What it does |
| --- | --- |
| `index.html` | All the content; the address hash picks which section shows |
| `styles.css` | Layout and the light aviation theme |
| `images/takeoff.jpg` | Home page photo (public domain, Alf van Beem via Wikimedia Commons) |
| `images/certs/` | One photo per certificate page; each page credits its photographer and license |
| `images/colleges/` | University logos for the Colleges page (trademarks of each school, via Wikimedia Commons) |
| `app.js` | Switching sections, checklists (saved in the browser), quiz |
| `fonts.js` | Loads the Google Fonts without delaying the first paint |

## Disclaimer

Built from personal study notes. Rules change, so check every requirement against [14 CFR Part 61](https://www.ecfr.gov/current/title-14/chapter-I/subchapter-D/part-61) and [faa.gov](https://www.faa.gov/pilots), and confirm college figures with each school.
