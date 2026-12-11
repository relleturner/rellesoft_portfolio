---
title: Trading Cards For Change
summary: An event-reservation and e-commerce platform for charities, built so people trying to change the world don't pay the fees of the big reservation services. Cart, event listings, user accounts and a full admin panel.
status: shipped
year: 2024
stack: [React, Vite, Tailwind CSS, Redux Toolkit, Motion, Express, Node.js, MongoDB]
links:
  - label: Live
    href: https://tradingcardsforchange-frontend.onrender.com/
  - label: Source
    href: https://github.com/relleturner/TradingCardsForChange
order: 40
plate:
  motif: card
---

<script>
	import SystemDiagram from '#lib/ui/diagram/SystemDiagram.svelte';
	import { tc4c } from '../diagrams/tc4c.ts';
</script>

TC4C began as a response to a real local charity's need for a platform without the stinging fees
of the most prominent event services. That charity's plans changed, but the idea stayed: people
trying to change the world for the better shouldn't pay more than they have to. It started from
the project in Traversy Media's "MERN Stack From Scratch" course, written with Create React App and
Bootstrap, then was rebuilt from scratch on Vite and Tailwind and stretched to cover the edge cases
a working business would bring.

## What it does

- Sign-up, login and session handling, with application state in Redux Toolkit and RTK Query
- Event and product listings with a shopping cart for reservations
- An admin dashboard for orders, events and users
- A responsive layout built for desktop and mobile

## From the cart to a verified order

The browser never sets a price. Pages read and write through Redux Toolkit, whose RTK Query layer
calls the Express API with an HTTP-only JWT cookie, and protected routes pass through middleware
that loads the user and checks the admin flag. When an order is created the server looks every item
up in MongoDB and recomputes the totals; when it is marked paid, the server asks PayPal to confirm
the transaction, checks the amount, and refuses a transaction it has already recorded.

<SystemDiagram diagram={tc4c} />

## Events that repeat

An event is a product with a start, an end, a location and a seat capacity, and it may repeat
daily, weekly, monthly, yearly or on a custom pattern such as the second and fourth Saturday of the
month. Before an event is saved, the server turns its pattern into an iCalendar `RRULE` string
with the `rrule` library. The browser expands that rule into a year of occurrences for the
homepage calendar, built on `react-big-calendar`. For each occurrence the page reads the seats
already reserved, totalled by a MongoDB aggregation, and caps the quantity picker at the seats that
are left. After checkout, the order page offers each reservation as an `.ics` file for the
visitor's own calendar.

## What it taught

Scope creep, state that has to stay consistent across authentication, cart and admin privileges,
and the long tail of user stories that appear once a real organisation starts asking questions.
