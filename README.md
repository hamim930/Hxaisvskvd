# Hamim Bhai — Control Panel

Run:  pip install -r requirements.txt && python app.py

- Normal users: open `/` -> Register tab -> sign up with a Gmail address -> Login.
- Admin: open `/` -> Admin tab. Password: hamim8292 (override with env var ADMIN_PASSWORD).
- Logo: put your image link in images.json -> {"logo": "https://..."}

## Online editing (no files/folders needed)
Admin panel -> "Site Editor" (/admin-panel/site): change site name, logo, Telegram/YouTube/Facebook/TikTok links,
banner message, extra buttons, custom CSS and custom HTML/JS. Live instantly for all users.
Users -> set/extend expiry (+30d or calendar button). Expired users cannot log in and are sent to Telegram.
