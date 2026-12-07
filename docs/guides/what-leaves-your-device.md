---
title: What leaves your device
audience: anyone
time: 3 min
updated: 2026-12-07
verified-against: next/v65, 2026-12-07
---

**Your journal stays on your device.** Entries, photos, recordings, and the time each entry
was written live in your browser's own storage.

These travel, each only because you chose it:

- **A gift.** Everything is inside the link: the emoji, its days, your message, and one
  line from your journal for each phase it passed. You decide who gets it.
- **A seed.** Words written to a project you gave to. Public only if you publish them.
- **A goal.** One line on a public stream. The app says so before you post.
- **A word in a room.** Read by whoever holds the room's code.
- **A PAXT you open or join.** The text and every signed line, with the name you chose (or
  none), readable by anyone with its link. The key that signs stays on your device.
- **An answer to a signal.** One choice per device, kept under a token your device makes for
  that signal alone. The app shows counts and never who chose what, though in a small group
  the final counts can show how someone chose.
- **An account**, if you make one. A copy of your garden, encrypted on your device before
  it is sent. Nobody else can read it, and a lost password cannot be reset.

**What the server keeps.** Seeds, room posts, goals, account records, PAXT records, signal
answers and counters. Counters are keyed by a salted hash, never an address. The visit
counter and every daily limit make that hash from the network and the day, so one network's
name changes every day. Each answer, each PAXT line and each device's first visit of a day
also leaves a marker under that name for the day. A first visit leaves an empty record too,
and the day's people are those records counted. Someone holding the store could match a
marker's or a record's time to what was sent that day, and someone holding both the store
and our secret could work out which network sent it.
Markers from earlier days are deleted by the first calls on a later day.

**Voice** sends one recording at the moment you make it, to be turned into text. It is not
kept there.

**Clearing your browser's storage erases the garden.** Export from the You sheet for a copy
you keep.
