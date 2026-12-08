# Winter Light

AppADay 215. Live: https://augustineiacopelli.github.io/appaday-215-winter-light/

Winter Light follows the darkest weeks of the year from your own spot on the map. It shows exactly how much daylight you have today, how many seconds a day it is growing (or shrinking) compared with yesterday, a countdown to the winter solstice and then the daylight gained since, the brightest stretch of today, an outdoor light habit with timers and a streak, and a mood and energy check-in charted against day length. It needs no sign-in and no AI.

## Cards

1. Today's daylight: length of day, sunrise, solar noon, sunset, and the change from yesterday to the second. Polar night and polar day get a plain line.
2. The solstice: days and hours to the shortest day (within 60 days of it), then minutes of daylight gained since, with the next equinox. A hand-drawn SVG year curve marks today, the shortest day, and the next equinox.
3. Best light window: the stretch when the sun is above 15 degrees (10 or 20 in Settings), with time left or time until it starts. On very low sun days it shows the 3 hours around solar noon.
4. Light goal: outdoor minutes against a daily goal (default 20), an outdoor timer that survives reload and is capped at 4 hours, +5, +10, +15 and Undo, a separate light box timer that is logged apart from the outdoor goal, a morning light badge, a streak, and a seven-segment weekly ring.
5. Check-in: mood and energy from 1 to 5 plus an optional note, and after 3 check-ins a 30-day chart of day length, outdoor minutes, mood and energy.

## How the sun is calculated

The NOAA solar equations (the Meeus-based spreadsheet formulas): Julian day, equation of center, apparent longitude, obliquity, declination and equation of time. Sunrise and sunset use a zenith of 90.833 degrees, which includes 0.833 degrees for refraction and the sun's radius, and each is refined once by recomputing the sun's position at the first estimate. Results agree with PyEphem to about a minute (test.js checks Wichita, New York, the equinox and the polar cases against PyEphem). If the hour angle does not exist, the day is polar night (0 minutes) or polar day (1440 minutes). The light window scans solar altitude every 5 minutes. Solstice and equinox instants for 2025 to 2030 are hardcoded (checked against PyEphem) and other years are computed. Southern hemisphere locations treat June as the darkest day.

## Light habit

The streak counts consecutive days ending today (or yesterday while today is not yet met) with outdoor minutes at or above the goal. Light box minutes never count. The morning badge appears when outdoor time today began within 3 hours after your wake time. The outdoor timer keeps its start time in the browser, so closing the page does not lose it, and a timer found past 4 hours is stopped and logged at the 240 minute cap.

## Not medical advice

Winter Light is not medical advice. If low mood lasts for weeks or affects daily life, talk with a doctor; seasonal depression is common and treatable. In a crisis in the US, call or text 988. Ask a doctor before starting light therapy, especially if you have eye conditions or take light-sensitizing medication.

## Privacy

Everything is stored in this browser (localStorage key appaday-215-winterlight). Your coordinates never leave the device. Only a ZIP code you type is sent, to Zippopotam.us, to look up its coordinates. Use my location asks the browser once and saves the result. Backup and restore use a JSON file you control.

## Location messages

All AppADay apps share one web address, so a location block set in any of them applies to all. Winter Light tells a blocked site apart from a device with location services off, and a ZIP lookup is always available beside the message.

## Run the tests

    node test.js

test.js extracts the calculation region of index.html (between the CALC-START and CALC-END markers) and runs it in Node with assert.

## Stack

One index.html with inline CSS and vanilla JavaScript, hand-drawn SVG charts, no build step.
