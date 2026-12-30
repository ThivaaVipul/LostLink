<p align="center">
  <img src="docs/readme/banner.svg" alt="LostLink: lost and found, for a university campus. The two halves of the logo slide together" width="100%">
</p>

<p align="center">
  <a href="https://lostlink.vercel.app/"><b>Open LostLink</b></a>
  &nbsp;|&nbsp; React &nbsp;|&nbsp; Node.js and Express &nbsp;|&nbsp; MongoDB
</p>

LostLink is a lost and found site for a university campus. Post what you lost or found with a photo, search what others have posted, and share an item with its own link.

## See it work

**Post something you found**

<img src="docs/readme/post.gif" alt="Filling in the post form for a black umbrella, then seeing it first in the list" width="100%">

**Search, open an item and share its link**

<img src="docs/readme/find.gif" alt="Searching for keys, opening the item and copying its link" width="100%">

**On a phone**

<table>
  <tr>
    <td align="center" valign="top" width="33%">
      <img src="docs/readme/phone-home.png" alt="The home page after logging in" width="230">
      <br><b>Home</b><br>Post or find
    </td>
    <td align="center" valign="top" width="33%">
      <img src="docs/readme/phone-find.png" alt="The list of items with search and a date filter" width="230">
      <br><b>Find</b><br>Search, filter and sort
    </td>
    <td align="center" valign="top" width="33%">
      <img src="docs/readme/phone-item.png" alt="An item with its photo, status and contact buttons" width="230">
      <br><b>Item</b><br>Call, email or share
    </td>
  </tr>
</table>

## Features

- **Posts:** a title, description, photo (up to 5 MB), Lost or Found, and how to reach you.
- **Find:** search titles, descriptions and status, filter by date, and sort by newest.
- **Item links:** every post has its own page, which opens without an account, so it can be sent to anyone. The poster's phone and email show only to people who are logged in. You can also share it to WhatsApp, Facebook and X.
- **Accounts:** sign up and log in to post or browse. Sessions last an hour. A forgotten password is reset through a link sent by email.
- **Limits:** logging in, signing up, resetting a password and posting are limited, so nobody can guess passwords or flood the site.
- **Your posts:** you can edit or delete what you posted, and an admin can delete any post. Deleting a post removes its photo too.

Planned: a notification when a found item matches one you lost.

## Tech stack

| Part | Built with |
| --- | --- |
| Frontend | React 19, Vite, React Router 7, Tailwind CSS, Axios |
| Backend | Node.js, Express 5, Mongoose, Multer |
| Data | MongoDB, with photos on Cloudinary |
| Accounts | JSON Web Tokens, passwords hashed with bcrypt, reset emails with Nodemailer |
| Hosting | Vercel, as two projects |

## Run it yourself

You need Node.js 20 or newer, a MongoDB database and a free [Cloudinary](https://cloudinary.com) account.

**1. The backend**, on port 4000. Create `backend/.env` (git-ignored):

```bash
MONGO_URI=mongodb://localhost:27017/lostlink
JWT_SECRET=a-long-random-string
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# Optional: password reset emails
SMTP_USER=you@gmail.com
SMTP_PASS=a-gmail-app-password
FRONTEND_URL=http://localhost:3000
```

Without `SMTP_USER` and `SMTP_PASS`, everything but the password reset works. They default to Gmail; for another mail service also set `SMTP_HOST`, `SMTP_PORT` and `MAIL_FROM`.

```bash
cd backend
npm install
npm run dev
```

**2. The frontend**, on port 3000, in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

It talks to `http://localhost:4000` through `VITE_API_URL` in `frontend/.env.development`. Without that variable it uses the live API.

To make someone an admin, set `role` to `admin` on their user in MongoDB, then have them log in again.

## Layout

```text
frontend/   React app (Vite)
backend/    Express API, with its models, routes and login check
```

The images above are the real site, run locally with made-up posts and drawn photos.
