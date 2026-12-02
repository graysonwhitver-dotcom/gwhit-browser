# gwhit-browser

A dark browser-style dashboard with bookmarks, web search, and an authorized website testing feature.

## Features

- Dark neon cyan interface
- Search and URL navigation
- Custom bookmarks
- Local Express backend
- Restricted HTML preview for authorized domains

## Installation

Requires Node.js 18 or newer.

1. Clone or download the repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set ALLOWED_HOSTS to domains you own or have permission to test.
5. Run `npm start`.
6. Open http://localhost:3000.

## Security

This project is not an unrestricted proxy and does not hide destinations or bypass network restrictions.