# Confusion Button — Classroom Feedback System

A responsive web application for the **Confusion Button** Design Thinking project, built with HTML, CSS (Tailwind CSS), and JavaScript.

## Views Included
1. **Student Interface (`#student`)** — Distraction-free, 100% anonymous 3-button feedback screen (*Got it*, *A little confused*, *Completely confused*) with tactile press feedback, keyboard shortcuts (`1`, `2`, `3`), and temporary click confirmation.
2. **Live Teacher Dashboard (`#teacher`)** — Real-time counters (`Got it: 22 | Unsure: 8 | Confused: 5`), High Confusion Alert Banner (`HIGH CONFUSION: Topic: Tools for design thinking`), interactive SVG **Confusion Timeline** (Line/Bar toggle, series filters, hover tooltips, clickable spike markers), **Post-Class Analytics Card** (`Tools for design thinking`, `10:21 AM`, `63%`), CSV export, live class simulation, and a **fully functional Subject/Class Switcher** (switch, add, edit, and delete subjects & topics).
3. **Project Portfolio (`#portfolio`)** — Complete Design Thinking documentation including the Abstract, Introduction & Functionality, Prior Art comparison, interactive Software Flow Diagram and Hardware Block Diagram, Software/Hardware specifications & ESP32 pinout, and a responsive 4-member Team Roles grid.

## How to Run
- **Option 1 (Direct):** Double-click `index.html` in any modern browser.
- **Option 2 (Local Server):**
  ```bash
  python -m http.server 8000
  ```
  Then open `http://localhost:8000`.
