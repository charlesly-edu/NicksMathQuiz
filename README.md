# Nick's Awsome Math Quiz!

This is a simple, single-page static web app for quick division practice. It generates division problems where the divisor is between 1 and 9 and the quotient is an integer. Each question must be answered within 5 seconds.

How to run

1. Open `index.html` in any modern web browser (Chrome, Safari, Firefox). No server required.

What it does

- Choose number of questions and press "Start Quiz".
- Each question shows a division problem like "12 ÷ 3 = ?".
- You have 5 seconds to answer each question.
- Score is shown live; high score is saved in localStorage.
 - You can answer by tapping a large button (1–9) or typing and pressing Submit/Enter.

Notes / assumptions

- Divisors are 1..9. Quotients are randomly chosen 1..12, so dividends are multiples of the chosen divisor.
- This app is designed for quick practice and works offline as a static page.

Files

- `index.html` — main page and UI
- `style.css` — styling
- `app.js` — quiz logic

Enjoy! Try to beat your high score 🙂
