# After School Classes - Front-end

Vue.js front-end for the After School Classes coursework (CST3144). Vue 3 is loaded from a CDN, so there is no build step.

## Links

- Front-end repo (this one): https://github.com/Unnais/after-school-app
- Front-end live site (GitHub Pages): https://unnais.github.io/after-school-app/
- Back-end repo (Express + MongoDB): https://github.com/Unnais/after-school-api
- Back-end live API (Render): https://m01102301-after-school.onrender.com/lessons

Note: the back-end is on Render's free tier, so the first load after a period of inactivity can take a while while the server wakes up.

## Features

- Lessons are fetched from the API with `fetch` and shown with `v-for`, with their images.
- Sort the lessons by an attribute in ascending or descending order.
- Search as you type, handled by the back-end `/search` route.
- Filter lessons by teacher, using the back-end `/teachers/:id/lessons` route.
- Add lessons to a cart; the remaining spaces update as items are added or removed, and the Add button is disabled when a lesson is full.
- Checkout needs a valid name (letters only) and phone number (digits only), checked with regular expressions.
- Submitting an order sends a POST to `/orders`, then a PUT to `/lessons/:id` for each lesson to update its spaces.

## Files

- `index.html` is the page layout and Vue template.
- `app.js` is the Vue app (data, computed properties and methods).

## Running locally

Open `index.html` in a browser. It calls the live API on Render.