# Keyflow
**Project 06 · Completed**

Practice English typing for 15, 30 or 60 seconds. The first printable character starts the timer. Match the spaces too. Green shows a match, red marks an error, and the orange caret shows the next character. Restarting or switching duration discards the current attempt.

## Setup
Open index.html with app.js beside it. For consistent browser storage, run `python -m http.server 8000` from this folder and open http://localhost:8000. The app uses plain HTML, CSS and JavaScript with an inline SVG landscape.

## Scoring and sample data
- WPM equals correct characters remaining, including spaces, divided by five and then by elapsed minutes. Live speed uses a one-second minimum.
- Accuracy equals matching keystrokes divided by all character attempts. Backspace removes a character but preserves the original attempt in accuracy.
- Every run starts with “the morning light falls across” for comparison. Random words from the same bank extend long runs.
- History starts empty. Each completed run stores its timestamp, duration, WPM and accuracy. Personal best covers the latest 50 saved tests across durations.

## Screenshots
![Practice in progress](typing.png)
![Completed test with history](results.png)

## Verification
Chromium passed the checks in test.py. Typing 30 correct characters with one corrected mistake in 15 seconds produced 24 WPM and 97% accuracy. Checks also covered idle timing, initial Backspace, reload persistence, long incorrect input, scrolling, restart, history deletion, corrupt storage and 360px layout width.

To rerun and refresh screenshots, install Python and run the following from this folder.

```sh
python -m pip install playwright
python -m playwright install chromium
python test.py
```

## Limitations
History is local to one browser and origin. File URLs and private browsing may limit persistence. Storage failures show a warning. Use a physical English keyboard for best results. Paste is disabled and predictive or composition keyboards may behave differently. Other browsers and physical mobile devices were not tested.
