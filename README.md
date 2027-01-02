# Appointment Request Page

A free booking page for a **salon, clinic, garage or tutor**. Customers pick a service, a day and a free time, and the request opens in **WhatsApp** (or email) ready to send. English and Arabic, no server, no monthly fee.

**Live demo:** https://itsmefaijas.github.io/appointment-request-page/ (sample salon, fake number)

## Set up

1. Fork or use this repo as a template.
2. Edit `config.js`: business name, WhatsApp number (international, no `+`), address and map link, staff names, opening hours per weekday (several blocks a day for a break, for example 09:00–13:00 and 16:00–21:00), closed dates, slot step, lead time, services with duration and price.
3. Turn on GitHub Pages.

## Features

- Pick **more than one service**: total time and price are added up and only times that fit the whole visit are shown
- **Choose who** (optional staff list) and the name goes into the request
- **Open now** or when the business opens next, with address and a directions link
- **Add to my calendar**: the customer downloads an .ics file for the requested time
- Remembers the customer's name and phone on their own device

## How it works

`slots.js` lists start times where the whole service fits inside an opening block, hides times too soon to prepare for, skips closed dates and days with no hours. The page does not know about other bookings: it sends a **request**, and you confirm it in WhatsApp.

## Tests

```bash
node --test
```

## License

MIT © Faijas · AutoTechServe
