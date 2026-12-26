# Osoblyva: a diary for beauty masters

Date: 2026-12-26. Status: approved by the owner on 2026-12-26.

Mockup: [2026-12-26-diary-mockup.html](2026-12-26-diary-mockup.html) (open it in a browser, the screens work). Where the mockup and this document differ, the document wins.

**[my decision]** marks a proposal by Claude, not the owner's words.

Interface texts are quoted in Ukrainian, as the app shows them, with a translation in brackets.

## Why

Many masters keep their clients' appointments in a paper diary. It's simple, and that simplicity is what has to move to the phone. The app must not turn into a CRM.

**Who it's for:** a master who works alone (nails, brows, hair and so on). They write appointments down themselves, often on the phone and between clients.

## Goals

- The first screen shows the whole week at once: who is coming and when.
- A regular client is written down in a few taps: day, time, the first letters of the name, a suggestion, "Записати" (Write down).
- The phone number, the note and a call are one tap on the day away.
- Mobile first, but comfortable on a computer too.

## Not in the first version

Online booking for clients, reminders to clients, services, prices, durations, statistics, stock, salon teams, a client card with history, search, working offline, sign-in with Google, emails (address confirmation and password reset), a dark theme, other languages, publishing in the App Store and Google Play.

## A failure even if everything works

- Writing a client down takes longer than with a pen on paper.
- Something has to be set up before the first appointment.
- A master sees someone else's appointments.

## How we chose

| Question                  | Options                                                                                                                                                                                                              | Chosen and why                                                                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Working offline           | 1) online only: the simplest, but it won't open without a connection; 2) viewing works offline: data has to be stored safely on the phone; 3) everything works offline: the closest to paper, but syncing is complex | **1**, the owner's choice. Option 2 can be added later                                                                                   |
| What an appointment holds | one line of text; a few fields; a full form with services                                                                                                                                                            | **A few fields**, only the time and the name are required                                                                                |
| First screen              | a feed of days; a week spread; a month and a day                                                                                                                                                                     | **The week spread**, in the "cornflower" colour                                                                                          |
| Day details on the phone  | a sheet from the bottom (B1); the cell expands (B2)                                                                                                                                                                  | **The sheet from the bottom**                                                                                                            |
| Sign-in                   | Google; email and password                                                                                                                                                                                           | **Email and password**. Google possibly later                                                                                            |
| Emails                    | address confirmation and password reset through Resend; no emails                                                                                                                                                    | **No emails**, the owner's choice. There are few masters at first, and the owner knows them. To be added once strangers start signing up |
| Foundation                | Next.js from the `peppernode/dev-standards` template; React + Vite with a separate server                                                                                                                            | **Next.js**, the owner's choice. The server and the database are in one project                                                          |

## Screens

### Week (`/`)

**Phone.** A 2 × 4 grid over the full height: Mon–Thu on the left, Fri–Sun and the month tile on the right. The week starts on Monday.

- A day's cell: the number, the weekday (or "сьогодні" (today)), "time name" lines ordered by time. A long name is cut off.
- If the appointments don't fit, the last line says "ще 2" (2 more). A cell is at least 112 px high; on a low screen the page scrolls. **[my decision]**
- At the top, the range of dates ("11–17 січня" (11–17 January)), arrows for the weeks and "Сьогодні" (Today) if another week is open. A sideways swipe also turns the weeks. **[my decision]**
- At the bottom, a big "Записати" (Write down) button. It opens the form for today, or for the Monday of another week.
- A day with appointments opens the day sheet, a free day opens the form right away.

**Month tile.** Days are shown as "nails": empty for 0 appointments, then filled to 30, 48, 64, 80 and 100% (5 and more). The current week is highlighted. The month shown is the one the open week's Thursday falls in. On the phone, a tap on the tile opens a sheet with a big calendar and arrows for the months; a day in it leads to its week. **[my decision]**

**Computer (from 1024 px).** A 4 × 2 grid. The phone number and the note are visible right in the cell, and a long list scrolls inside it. A click on an appointment opens the form in a centred dialog, the plus in a cell creates an appointment on that day. Days in the month calendar are clickable. Below 1024 px the phone layout is shown. **[my decision: the 1024 px boundary]**

### Day sheet (phone)

- The title "Вівторок, 12 січня" (Tuesday, 12 January), arrows to the neighbouring days. Going past the end of the week turns the week too.
- An appointment: the time, the name, the full note, the phone number. If there is a phone number, a call button (`tel:`) is next to it.
- A tap on an appointment opens its form. After saving or closing, we return to the sheet.
- The button "Записати на 12 січня" (Write down for 12 January). The sheet is closed by a tap outside it, the handle at the top, Escape and the "Back" button.

### Appointment form

| Field | Rules                                                                                                                       |
| ----- | --------------------------------------------------------------------------------------------------------------------------- |
| Day   | Seven nails of the week, one tap. The arrows next to them switch the week, to move an appointment further **[my decision]** |
| Time  | Required. Numeric keyboard, `1430` becomes `14:30`, `9` becomes `09:00`                                                     |
| Name  | Required, up to 80 characters                                                                                               |
| Phone | Optional, up to 30 characters. Stored as typed, without checking the format **[my decision]**                               |
| Note  | Optional, up to 1000 characters, the field grows with the text                                                              |

- **Name suggestion:** after the first letter, up to 3 matches among this master's earlier appointments, newest first. Choosing one fills in the name and the phone number. The same name with different phone numbers is shown separately. There is no separate list of clients.
- **Errors** under the field: "Впиши ім'я" (Enter a name), "Вкажи час, наприклад 10:00" (Enter a time, for example 10:00).
- **After saving:** "Записано: Оля, вт 12 січня, 10:00" (Written down: Olia, Tue 12 January, 10:00).
- **Deleting:** without an extra question, but with a "Повернути" (Bring back) button for 5 seconds.
- **Closing with changes:** we ask "Закрити без збереження?" (Close without saving?), and while saving, "Зміни ще зберігаються. Закрити?" (The changes are still being saved. Close?). **[my decision]**
- Two appointments at the same time and appointments on past days are allowed, as on paper. **[my decision]**

### Sign-in

- Pages: sign-in and sign-up.
- Signing up needs only an email and a password of at least 8 characters. We don't ask for a name. **[my decision]**
- After signing up, the sign-in page opens; there is no automatic sign-in (`autoSignIn: false`). The response is the same whether or not such an account already exists.
- The sign-in page has a hint: "Не пам'ятаєш пароль? Напиши тому, хто дав тобі доступ" (Forgot your password? Write to the person who gave you access).
- The owner replaces a forgotten password with a command in the terminal: it asks for the email and the new password, doesn't show it and ends all of the master's open sessions.
- A sign-in lasts 90 days and is extended while the app is being used: a diary has to open at once. **[my decision]**
- Without a sign-in, every page leads to the sign-in page. There is no landing page.

### Account **[my decision]**

A simple page behind an icon in the top bar: the email, "Вийти" (Sign out), "Видалити акаунт" (Delete account). Deleting asks for the password and erases all appointments forever.

### States

- **Empty week:** the ordinary grid, no tutorial screens.
- **Loading:** the grid with the day numbers is visible at once, the appointments appear in it.
- **No connection:** a "Немає інтернету" (No internet) strip. If saving fails, the form stays open with all its text and offers to try again. Trying again doesn't create a second appointment. If the form has already been closed, a message tells about the failure.
- **Two devices:** the data is refreshed on returning to the app. If the same appointment was changed twice, the last save stays. **[my decision]**

## Look

- Colours: text `#171B3D`, secondary text `#585D7E`, lines `#E0E3F0`, empty nail `#EEF0F8`, primary `#3245BE`, nail fill `#B5C0F8`, today's background `#EFF1FE`, paper `#FFFFFF`, error `#B01D17`.
- The Onest font (400–700) with Cyrillic, loaded through `next/font`.
- The nail is the only decoration. The rest is calm: lines instead of cards, no gradients.
- Touch targets from 44 px, WCAG AA contrast, visible focus, respect for `prefers-reduced-motion`.
- Texts in Ukrainian, addressing the master informally. The name Osoblyva comes from the folder's name. **[my decision]**
- The app can be added to the home screen: a manifest and an icon, no offline mode.

## Data

Better Auth creates the sign-in tables. We have two of our own.

`appointment`: `id` (uuidv7), `user_id` (the owner of the appointment, which is deleted together with them), `date` (a date), `time` (a time without a time zone), `client_name`, `phone`, `note`, `created_at`, `updated_at`. An index on the user, date and time.

`audit_log`: the security log the template requires. Who, the action (sign-in, failed sign-in, password replaced by the command, account deletion), the IP, the time. Append-only, without emails, names or the contents of appointments. After an account is deleted, its rows stay until the end of their term: 90 days, then a daily job erases them. **[my decision]**

- **Deviation from the template:** an appointment's time is stored as `date` + `time`, not `timestamptz`. "10:00" in the diary has to stay 10:00 after a move or a clock change. Record this deviation as the template's `USAGE.md` requires: in `docs/decisions/` and as a line in `.claude/rules/deviations.md`.
- "Today" is set by the device's clock, not the server's.
- The open week and day are kept in the address (`?week=2027-01-11`, `?day=2027-01-12`), so that the "Back" button works. Without parameters the current week opens; an invalid value leads to the current one too.

## Security and privacy

- Appointments hold other people's personal data: names, phone numbers, sometimes allergies. They must not be written to logs or monitoring.
- Every read and every change checks that the appointment belongs to the person who is signed in. Tests cover this.
- The limit on sign-in and sign-up attempts is stored in the database.

## Technologies

- The `peppernode/dev-standards` template, the `nextjs` stack, by its rules: Next.js 16, Tailwind, shadcn/ui on Base UI, Drizzle, Better Auth, React Hook Form, Zod, next-safe-action.
- Database: Postgres 18. Docker locally and in tests, Neon in a European region on the server. Hosting on Vercel.
- The `create` command needs an empty folder. `docs/` has to be moved out before it and brought back afterwards.
- The `create` command itself makes one first commit in the local repository (author: the owner, no mention of Claude). The owner agreed to it on 2026-12-26.
- We make no other commits or pushes unless the owner directly asks.

## Where the first stage ends **[my decision]**

The first stage ends with an app that works on the developer's computer and passes the tests. The launch on the internet is a separate stage with its own plan.

## Done when

These flows pass automated tests at the phone and the computer size:

1. Sign up, sign in, sign out. Sign in with a new password after the command has replaced it.
2. Write a new client down, then the same one through the name suggestion.
3. Open a day and see the phone number and the note.
4. Change an appointment and move it to another week.
5. Delete an appointment and bring it back.
6. Another master neither sees nor can change someone else's appointment.

## Second stage: the launch for masters

Part of it is up to the owner:

- Vercel and Neon accounts;
- deciding whether emails are needed by then: if so, also Resend and a domain of our own;
- a privacy page, since we store clients' data;
- database backups, and Sentry without personal data;
- exporting a master's data at their request and how long it is kept, as in the template's `production.md`.

## Left to the implementer

The structure of folders and components within the template's rules, how suggestions are loaded, animations, exact spacing, the look of the sign-in and account pages in the mockup's style, the order of work.
