# Evolutions

Every version of Gratus.CC, what changed and why. The full working record is in [DECISIONS.md](../DECISIONS.md), [BUILD-NOTES.md](../BUILD-NOTES.md) and [LESSONS.md](../LESSONS.md).

## v65 · Counted for a day (2026-12-06)

- **Rooms made are counted for one day.** The limit of five new rooms a day kept one file per day, never deleted, naming every connection by the same salted hash of its full address. Anyone who could read that file could follow one connection from day to day, and a phone on IPv6 could take a new address for every room. Each room made now takes a place written once, under a name made from the day and the network (the /64 on IPv6). The name changes every day, and the first room made on a new day deletes the earlier days' places and the old files. Rooms asked for in the same moment can no longer pass five between them.
- **Every daily limit counts the network, by the day.** Posts in a room, goals, seeds, voice entries and sign-in tries named a connection by the same salted hash of its full address every day. Each now names the network (the /64 on IPv6) with a hash made with the day, so a phone that takes a new address for every call is one connection, and nothing a limit keeps ties one day to another. Counted by address, a phone on IPv6 could try far more than twenty passwords a day. The rule lives in one place, api/_net.js. The voice and sign-in files were never deleted either; earlier days' files now go by the first calls on a later day.
- **When markers go, said exactly.** The privacy page and the guide said a day's markers go with the first call of each new day. A busy day's markers can take a few calls to delete, and nothing runs on a day with no calls, so both now say markers go by the first calls on a later day.
- **Visits are counted by the day.** /trax counted each device once a day by a salted hash of its address that was the same every day, and each day's public file kept those hashes, so anyone who could read the store could see on which days one device came back. Asked whether to keep that hash or count by day only, August answered: "count by day only fam, keep moving". A device's first view of a day now leaves a marker named by a hash of the day and the network, written once, the way the daily limits work, and one empty object. The day's people are those objects counted, the way gifts are, so views landing together cannot lose anyone, and when the object cannot be written the marker is deleted again so the device's next view counts it. The first views of a later day delete the markers. The first read of /trax turns every file from before v65 into a plain count, today's too, with its hashes turned into a number and everything else kept. A file it cannot write waits for the next read, and the reading says how many are left. A build from before v65, after a rollback, starts a list beside that number and takes nobody away. A view whose read of today fails, or whose list has not caught up, is now turned away instead of writing a blank day over the counts, which every build since v28 did. People over 7 days, 30 days, a year or a lifetime are each day's people added up, and /trax says so under the numbers and in what it does not measure. On the day this lands, a device seen before and after the change counts twice. Reading /trax lists the store a page at a time, up to 100,000 objects, reads each day's file from the list's own address, and says its counts are partial when a day cannot be read. A preview counts under gratus/preview/, apart from the live counts.
- **A line sent again keeps no place.** A PAXT record holds 500 lines, and each line takes a numbered place before it is kept. A line sent again a moment after it was kept, while the store's list had not caught up, found itself already there and kept nothing, but the place it took stayed taken, so each such resend left the record one line smaller. That place now goes back with the others. A place stays taken only after a write that failed some other way, since that line may have been kept.
- **An amount is marked again, and read once.** Before anyone signs a PAXT, its text is checked for an amount of money. The check for an amount written with a word read a long run such as 1,1,1 again from every digit, about a tenth of a second on a long text. Since v62 an amount that opens with a point, such as .5 BTC, was not marked at all. Both checks now start only where a run of digits, commas and points starts, so a run is read once and .5 BTC is marked. The engine tests time 19,000 characters of each kind of run and mark .5 BTC and .25 ETH. The clerk, the PAXT room and the signal load under new version stamps, so no phone keeps the old check from its cache.
- **Every refusal ends as a sentence.** Some refusals reached the PAXT room without a full stop, such as "The closing time has already passed" when a device's clock runs slow, and the room showed them as they came. Every refusal the room shows now goes through one rule in the clerk: a capital first, and a full stop when the words came without one. The engine tests hold it.
- **A line that does not answer is asked again.** Reading a PAXT record fetches each of its lines. A line whose read came back with an error was already asked a second time, but when the connection dropped on the way the read gave up at once, and someone who had just signed could be told nothing was recorded, though their line was kept. A dropped connection is now asked again too.
- **The gates.** G54 proves the marker a room leaves, its new name the next day, the deletion of earlier days and of the old files, the IPv6 /64, and twelve rooms asked for at once. G-II and G30 prove that goals, seeds, voice and sign-in tries count one /64 as one connection, each with a second /64 as its control, and that earlier days' voice and sign-in files are deleted. G54 also plants a folder and a file under a swept root whose names are not days, and checks that the sweep leaves both. G53 sends a kept line twice while the list lags behind, and checks that the record holds as many line places after as before, and makes the first read of two new lines fail, once by a dropped connection and once by an error from the store, and checks that both lines are kept and answered. G57 counts visits with the store stub on a fixed clock: many views from one device are one person, one /64 is one person, each person is an empty object, the day's file holds numbers only, a marker is named with the secret and never without it, a device has a new name the next day and the day before's markers go, a week adds its days, the first read turns every file from before v65 into a plain count and says how many it could not, a rollback's list is taken in by the next view or read, a day that cannot be read or is not yet listed is never written over, a refused object takes its marker back, two views at once count one person, a store that answers seven blobs at a time loses no gift, a marker refused for another reason counts the view and not the person, and a preview counts apart. Run on trax.js from before v65, or on the first version of this change, it is red. Taking out any one guard turns it red too, and the two guards that each stop a failed read from writing over the day are caught together.

## v64 · Less (2026-12-06)

v63 goes out inside it, as one release.

- **Bigger fields, shorter screens.** From v63: every field follows one rule, 56px tall with 19px type. The writing card fits one screen with Plant My Gratus in view, rooms and Give start under their titles, and the journal shows more days at once.
- **Frames come off.** The writing paper, the Together goal and a Vibe room's sections rest on the scene with no card around them, and Give's four doors share one sheet. No label is set in spaced capitals. Every hero's lines are in the serif, and so are the closing lines under Grow and Give. His words and his art are unchanged.
- **The journal is pages.** A day is one sheet of paper with its entries written down it. Each emoji sits on the paper with no box.
- **A PAXT room reads as signed.** The header lines are small and the promise is in the serif, every character kept. The room keeps two surfaces: what it is, and the Join card. A Vibe room hands on its code from Bring somebody in, so the separate Share the code button is gone.
- **The emoji row lays out only what it shows.** One row of five shows, and the rest are not laid out until Show every emoji opens them. Clipped, they had sat under Plant It and taken keyboard stops nobody could see. The tour's frame on Give It An Emoji takes in Show every emoji, the way it takes in the label above, so its edge no longer runs through those words.
- **The gates.** G41's control finds the tour's label line in its new form. G51's control takes away v63's 28px wash as well as the 72px one, so it can still bring the old line back. G28's front page ceiling is 0.54 MB: the shorter doors bring the garden screenshot close enough that Chrome loads it before anyone scrolls, so a phone fetches it on arrival (0.437 MB on v62, 0.508 now). G42 opens the emoji row before it chooses the eighth emoji, since Show every emoji now keeps it, and the suite prints a browser error's line, so a gate that crashes says why.

## v62 · A PAXT, signed together (2026-11-25)

- **A PAXT is one plain text a group joins.** Each person signs one line with a key made on their own device, and the line names the text by its fingerprint, so a signature can only mean the words that were read. When enough have joined it is in force, and anyone can count it again. Gratus Gives Together opens them: write one, join or leave one, see the names people chose, recount it yourself. A Vibe room can hold its PAXTs. Counts say keys, because one person can hold many. Signatures use the format every PAXT app shares, checked by the shared signature suites, copied in byte for byte.
- **Ask the room** puts a quick question that binds no one, and its counts stay hidden from everyone until it closes.
- **The clerk** reads beside you and marks money, wallet addresses, links to other sites, requests for a recovery phrase, rushing and no way out. It never signs, counts or decides.
- **What the server keeps** is on the privacy page: a PAXT's text and signed lines, for anyone with its link; a signal's answers, under a token made for that signal alone; and markers for the daily limits, under a salted hash that changes every day and is deleted the next.
- **Start over** on this device also deletes the voice recordings and the PAXT keys, as it always said it would.
- **The gates.** G56 walks a Vibe room and its PAXT on a phone. A release review found 28 problems before it shipped, and each was fixed with a check that fails on the old code.

## v61 · The quiet (2026-11-25)

- **The grain holds still.** Since v56 the grain over every painting ran six positions a second, the way film does. It lies on the painting like the grain of the film it was shot on now, and holds still: a grain that crawls is something going on where nothing should be, and the one light on each screen is easier to see in a quiet room. The painting still breathes, once every 48 seconds each way.
- **No halo round the glass.** v49 gave the glass cards, the home header plate, the journal's pages, a goal of one's own and the bar a faint halo of gold (and the bar one of mint) outside their edges. Each was faint; together they were a haze of gold over every screen. They come off. Each surface keeps the light inside its edge, so it is still a soft-edged thing, and light outside an edge is kept for what is lit: a card that is done, the active tab, the button to press. The glow on the home cards and the gold line under the bar are from his drawing and stay.
- **The gate.** G52 reads the grain still while the painting drifts, and its control sets the grain running again and has to see it.

## v60 · A handle leads nowhere (2026-11-25)

- **A handle no longer names the path to its account.** Account records and sealed vaults sit in the store at paths nobody can guess, but the small record that maps a public handle to its account was kept at a path made of the handle itself. Anyone who ever learned the store's address could have walked from a handle to the account record (an unpublished profile, a list of friends) and on to the sealed vault. Nothing the app sends shows that address; this closes the path in case it ever leaks. The path is a keyed hash of the handle now, and the key never leaves the environment. A record left at the old path is written to its new one, and only then is the old one taken away. Only production moves a record: a preview reads the same store, and a move made there would hide the handle from the build still live. A record that has moved cannot be read by v59 or earlier, so going back past v60 would need the move undone first.
- **`npm test` runs the tests again.** It pointed the test runner at the folder, which the current Node answers with one failure and no tests. It names the test files now, as the ship script always did.
- **The gate.** G30 checks that no path in the store is a handle, and that a handle kept the old way still counts as taken and is moved when it is read. Its control puts the handle back in the path and has to find it.

## v59 · Light instead of lines (2026-11-24)

- **A label is lit with the thing it names.** On the tour's second step the frame around the emoji ran its top edge through the label above them, "The emoji you are planting", because the label sat inside the frame's 10px margin. The frame now takes in a label that sits just above what it lights. Found by looking again at the photographs from the night walk.
- **The frame is light, not a line.** It was meant to carry an ice ring and a glow, but the dark around it was painted on top of both, so they showed as a dull grey line round the hole. The glow now sits over the dark, and the light spills softly out of what the step is pointing at.
- **A field answers focus with light.** A text field shows its focus whenever a finger touches it, so the 2px ring meant for keyboards drew a hard line around the writing box on every visit. Every field already glows when it has focus; the ring is gone from fields and stays on buttons and links, where only a keyboard brings it out.
- **The gates.** G41 reads every lit step for a line of the page's words that an edge of the frame crosses, and for a ring drawn round the frame. Its controls leave the label out and put the old ring back, and each has to be found. G51 taps the writing box and reads its focus: light and no ring, with a control that puts the ring back.

## v58 · No line under any edge (2026-11-24)

- **The last drawn lines are gone.** Since v49 a border has width and no colour. A gradient behind it still started at the padding edge, so under the border it started again, and its first colour showed as a one-pixel line along the bottom of the bar, the journal's pages, the writing box and every primary button: thirteen kinds of surface. No check for borders could see it. A background starts at the border's outer edge now. Photographed with and without the rule in the same loaded page on six views, only those edge rows change, and the garden's two hairline dividers move by a pixel.
- **The tour's card is solid.** v55 took the blur off the tour's lit steps so each shows what it points at. Without the blur the step's card, at 92%, let the page's words show through it. Found by walking a first visit at night on the new build.
- **The gates.** G51 walks every view for a background that starts again under a border, and G41 reads the lit step's card, each with a control.

## v57 · The front page shows the night (2026-11-24)

- **The front page's photographs are of the app as it is now.** Its three photographs of the app (the writing screen, the journal and the garden) were taken before v56, in the green of the old look. They are retaken at night, the world of his mockups: the writing screen under an arc of light, the journal's pages over the night, and the garden's five plants on their island under a crescent moon. They are lighter too: 277 KB together before, 193 KB now.

## v56 · The light of your day (2026-11-24)

- **The world follows the light of your day.** Every room used to put a different painting behind itself on each open (glades, golden arches, waterfalls, galaxies), with no thread between them, and August said "it still all looks kinda ai generated". Three worlds follow the phone's own clock now. Night, from 8 pm to 5 am, is the world of his mockups: a night sky, the Earth, one thing lit. Golden is the first and last light: the arches, the ring of the sun, the rivers of light, the moon over the clouds. Day is the gardens. Each room keeps its symbol in each world (the island and its sprout on Grow, the heart on Give, the galaxy in the Galaxy), and within a world the scenes still turn with each open.
- **One finish over every scene.** A little less saturation, deeper shadows, a vignette and a fine grain lie over every painting and film, so the scenes read as one series. The grain is drawn by the browser from a file of a few hundred bytes. Each world carries its own light for the accent words: ice at night, pearl at the golden hours, mint by day. Gold keeps meaning giving in all three.
- **A gift always opens in the night of his drawing.** His gift journey mockup is eight pages of night sky, the Earth, and a heart in a sphere with a bow. The gift's pages follow it in every world: the sphere and its bow, the petals opening, the heart, a quiet sky for the timeline, the Earth's horizon for the graph, the ring, and the island with its sprout for Keep Growing. Three of the pages used to put a film behind themselves, 27 MB in all if each played through on the phone of the person receiving it; the eight pages are six paintings now, 0.7 MB.
- **Your sky.** The lights over every room were seventy points scattered at random. They are the days you have kept now: one light for each, always in the same place, the newest the brightest and today's the largest. A garden with no day yet has no light of its own, and the first day lights the first. Each world lights them in its own colour.
- **The days rise.** When the ceremony for a planted day ends, the seeds in its ring leave for the sky: each light starts where its seed stood and flies to its own place. It shows, without a word, that the lights over every room are the days kept. A first day sends up the first light.
- **The world is alive.** A painting drifts as slowly as a camera at rest, and the grain runs a few frames a second, the way film does. Both move six times a second in steps too small to see, so the glass over a scene is not blurred again on every frame. Under reduced motion the world is still, and on a desk the painting stays centred while it drifts.
- **The gates.** G52 reads the worlds from the app's own table, walks every room in every world, turns the clock through the day, counts the sky against the journal, plants a first day and watches it rise, and reads the finish, the grain and the drift, with six controls. G28 holds each room with the heaviest painting any world can put behind it. Its old ceilings held one place in a rotation: the heaviest home was 0.50 MB under a ceiling of 0.35. With v56's lists the heaviest home is 0.40, the heaviest Give 0.44 against 0.53 and the heaviest journal 0.36 against 0.44, and night shows no film at all. An automated browser sees Day unless a world is named, so every other gate reads the same page whatever the hour.

## v55 · Figures set like letters (2026-11-23)

- **A hyphen closes up, and eleven reads as eleven.** Every figure in the app was set at one fixed width so that columns of numbers would line up. The face's fixed-width set gives the hyphen and the brackets a digit's width too, so "real-world" read as "real - world" and "Zero-fee" as "Zero - fee" on the Galaxy, the World and Heal Places, and 11 read as 1 1 in every date and count. Figures are set like the letters around them now. The time log, whose times and minutes stand in columns, and the Giveth figures that count up keep one width per figure.
- **A kicker never ends or starts a line on its dot.** "People · Projects · A Brighter Planet" broke after its second dot on a phone, and a line that ends on a dot reads as a list cut short. Each dot now holds to the word before it, and wherever a kicker's line breaks at a dot, the dot gives way to the break, at any width. His words are unchanged. G37 reads the two kickers that wrap at five widths and counts a dot at either end of a line, with a control that puts the dot back. The first try moved the dot to the front of the next line, and a check that only asked about line ends passed it; the check fails that try now. The front page does the same for its kicker, which also stops splitting "A Brighter Planet" across two lines, and for the links at its foot.
- **The tour shows what it points at.** Walked as a first visit on a fresh phone, every lit step of the tour blurred the very thing it was pointing at: the writing box, the emoji, the Plant button. The blur meant for the opening card stayed on while each step lit its target. A lit step carries its own dark and has no blur now, and G41 checks it with a control.

## v54 · The gates stand on their own (2026-11-23)

- **The gates keep their fonts.** The app's two web fonts come from Google. On 2026-11-23 a slow moment there held a page past a gate's twenty seconds, twice, at different checks, and stopped a ship. The first gate to ask for a font now fetches it once and keeps it, and every gate after that is served the kept copy. Nothing changes for a person using the site.
- **G28 counts every picture a phone downloads, each once.** It counted what had arrived 3.5 seconds after a page loaded, so a picture asked for a moment later was counted on some runs and left out on others, and some ceilings had been set on counts that left one out. It now waits until the page has finished fetching on its own and counts each file once (the site keeps a picture for a day, so a phone fetches it once). Films stay with G8. Every room of the app came out where v53 measured it. The front page weighs 0.44 MB: the old count never reached the picture behind its scene, 135 KB, which arrives after the doorway. Its ceiling is 0.47.
- **A page that loads slowly on a busy machine is opened once more** before G51 reads it, so a slow moment is never taken for a missing page.

## v53 · The weight a phone carries (2026-11-23)

- **G28 weighs what a phone downloads.** Its ceilings counted raw bytes, while the host sends every text file compressed: galaxy.js is 269 KB on disk and 80 KB on the wire. Code and comments weighed three to four times what a phone receives, and v52 had to trim comments to fit. Each HTML, CSS, JS, JSON or SVG file now counts at its gzip size (setting 6, within about 1% of what the site sends), each picture and film at its own bytes. The ceilings were measured again on v52 and set 5% above each route, and a control adds 120 KB of text that will not compress and must be seen.
- **The front page shows the app as it is today.** Its three photographs were retaken from the current app. The script that takes them dated its garden by the UTC calendar while the app reads the local one, so a photograph taken on an American evening put the newest entry on tomorrow, above Today. It keeps the local calendar now.

## v52 · A room arrives (2026-11-21)

- **A room arrives.** A room used to appear all at once while its world crossfaded in behind it, so the page landed in two ways at the same moment. Its first blocks rise into place now, a few hundredths of a second apart, and can be touched from the first frame. A repaint a moment later never plays it twice, and under reduced motion nothing moves.
- **The name fits between the buttons.** The mark and the name on the home page were a fixed size, wider than the room between the two buttons on a small phone: at 360 they ran nine pixels under each one. They scale with the screen now and reach their full size at 412. G37 measures them at six widths, with a control that puts the fixed sizes back.
- **His Give heading in his serif.** "Choose how to give:" was set as small capitals in mint; his mockup draws it as a serif heading in white, and it is one now. The words are his and unchanged.

## v51 · The weight comes back (2026-11-21)

- Since v49 one rule makes every border colour transparent, so the 75 border colours written above it could never be seen. They are gone (2 KB), every width and style stays where it was, and eight rules left with nothing in them went with them. Every element on 61 screens at three widths was checked to compute the same style without them.
- The Giveth room weighs 0.799 MB again, so its ceiling in G28 is back at 0.80, where it stood before v48 added the draft and the journal's paging.

## v50 · A field reads as a field (2026-11-21)

- After v49 the search box and the other text fields were soft dark wells whose edge was hard to find. Their rim of light is brighter now, and they are lit along the top like every other surface, still without a line.

## v49 · Feathered edges (2026-11-21)

- **Nothing is drawn with a line.** Every surface ended in a one-pixel line: glass, cards, the Give options, the menu rows, fields, chips, the round buttons, the calendar and the bar. Measured across every view, there were 111 kinds. A surface ends where its light ends now: brightest at the rim, fading inward into the glass and outward into the night, and a little brighter along the top. The cards on the home page keep their gold and mint as light inside the edge, laid over the picture. The paper's margin is a warm light along its left edge, and dividers fade at both ends. Every border keeps its width, so nothing moved by a pixel, and a phone in forced colours draws them again.
- **The line under every room's picture is gone.** The wash that darkens a room's picture ended at full strength exactly where the page began, so the scene showed again just below it and drew a line across the screen on Give, Grow, the journal and every other room. The wash lets go over the last 72 pixels, where the page's own darkening takes over. At a desk the page column's sides and end fade into the scene as well.
- **Keyboard focus keeps a button's shape.** The focus rule set every focused button's corners to 6 pixels, so a round pill turned into a rectangle the moment a keyboard reached it. The ring follows the button's own shape now.
- **A touch that answers.** What a finger presses gives a little under it and springs back when it lets go: round buttons most, chips and pills less, whole cards least. Under reduced motion a press changes nothing. With a pointer, the light at an edge rises as the pointer reaches it.
- **The light that travels round the mark in the bar** is a soft band, brightest just inside its edge.
- **One pair of quotation marks.** Each line on the gift's journey page wore two pairs: the page wrote its own and the browser added a second.
- **Lighter than before.** The stylesheet carried 381 declarations that a later rule with the very same selector always overrode. They are gone, and every element on 61 screens at three widths was checked to compute the same style without them. With the new edges in, every page weighs less than it did in v48.
- **The gate.** G51 walks every view for a border or an outline a person can see at rest, checks the wash, the focus ring and the press, and puts each old line back as a control.

## v48 · The words are kept (2026-11-21)

- **Restore takes back what export writes.** Export saves the journal at the version it is (5); restore accepted version 1 only and answered "That file is not a Gratus export." to every export made since. The guides tell people to export before changing phones. Restore now accepts any Gratus export and runs it through the same upgrade a stored journal gets, so a file from the first version comes back as this one.
- **Half an entry survives the phone ending the page.** The words being written lived in memory only, and a phone ends a page left in the background whenever it wants the memory. The words, the emoji and the tags are kept on the device as they are written, are there again when the page opens, and are cleared the moment the entry is planted. A photo and a recording stay in memory.
- **A journal kept for years opens at once.** It drew every entry on opening and drew the whole page again for each letter typed in search: at four years (1,500 entries) that was 13,000 elements, 6.8 seconds to open and up to 2.7 seconds a letter on a phone-speed CPU. It draws the newest days first, whole days up to forty entries, with Show earlier entries under them; search draws only the list and still reaches every entry; the journal is sorted once each time it changes. Side by side on a loaded machine: about a second to open where it took ten to sixteen, and about a quarter of a second a letter where it took up to eleven.
- **The gates.** G49 writes half an entry and ends the page, exports a month and restores it into an empty phone, and restores a first-version file. G50 opens four years of journal and searches it for the oldest entry. Each has controls.

## v47 · The gift turns back (2026-11-21)

- **A gift's pages turn back with the phone's back.** A gift link is how most people first meet Gratus, and its eight pages turned with buttons only, so back on page five left the gift. A page a tap turns is a step now. The unwrapping turns by itself and takes no step, so back from the gift goes to its first page. From the first page, back leaves, the way a link does. Done and close take the journey's steps with them.
- **A gift reloaded mid-way opens on the same page.** Phones reload a tab that sat in the background; the page it was on is kept in the step.
- **The shared pages ship with the app they carry.** `/gift`, `/p/:slug`, `/passage` and `/guided` are struck from `app.html`, but only `app.html` was stamped at each ship, so the gift page loaded the app under a stamp from September and a returning visitor could be handed an older build from the offline cache. The ship script strikes them again after stamping and refuses one that kept an old stamp. G18 checks the four load what `app.html` loads, with a control.
- **Time in the app is counted only while the app is on the screen.** The counter's two-minute report started its clock again whether or not the page could be seen, so a tab or an installed app left in the background counted all day: the public `/trax` page said 494 hours this month from ten opens by three people. The clock now runs only while the page is visible, and a page leaving the screen sends what it counted. The hours already stored stay as they were counted. G48 runs the app on a faked clock, hidden for half an hour, with a control.
- **Links to the public repository point at the branch it publishes to.** They went to `master` and reached `main` through GitHub's redirect.
- **The gates.** G47 walks the gift page by page, the arrow on the page and the phone's back agreeing, Done leaving no steps, and a reload mid-way, with a control.

## v46 · The journal is the home (2026-11-20)

- **One card answers a day.** A seed for every day the journal holds, set on a spiral, with what was planted at its centre and the count under it. It used to be three cards behind a film for every entry. The film opens now on the day a plant crosses into a phase, and a crossing is told once.
- **Each entry keeps its time.** The hour it was written and how long it took, counted while the page is being written and left out while it is not. The Time Log shows a month at a time: the calendar, and under it every entry with its hour and its length. All of it stays on the device.
- **The journal opens on the words.** Search and one Filter button stand above the entries. The question card, the calendar and three rows of chips used to stand there.
- **Every room has an address.** `/app/book`, `/app/log`, `/app/marks` and `/app/growth`.
- **The phone's back gesture walks rooms.** Every move inside the app used to change one step of the phone's history, so back left Gratus from any room. A room is a step now, and back returns to the room before it, with the page where it was left. The three doors and the journal's tabs add no step. The arrow in the corner takes the same step.
- **Back closes what is open.** A sheet, a held moment, the laws or a Passage takes a step when a touch opens it, so back closes it and the room under it stays, on the home page as well. Closed by hand, it takes its step with it. G47 walks all of it, with two controls, and counts any step added while the phone is stepping back, which browsers punish.
- **Taken out.** The pathways, which were written here and presented as walks people had made. The lines written over each emoji's arc and each recipe. The card at the top of Grow that said what a word would do. The second composer. The glyph card, the phase legend and the entry list in the garden. The explanations in Gratus Guides. The tour is three lit steps, and it was eight.
- **The writing page is 136 KB lighter.** It no longer carries the goals stream or its picture. The stream is in the room behind Gratus Gives Together.
- **The home page is two screens.** His header and hero, the three doors, and the door to Gratus Gives Together. Gratus Goals, Gratus Vibes, your people and the Gratus Galaxy are in the room behind that door, at `/app/goals`.
- **The menu is eight rows,** one for each room. Your account is behind the person in the corner.
- **The front page is six acts.** His lines, the app as it looks, the gift, the Galaxy, the phone and the price. The Giveth figure and the Emotional TRACE acts came out, and the page asks the network nothing.
- **Taken out in the second pass.** The second picture inside the Gratus Goals card, and the first sentence on the Give with Giveth door.
- **Put back the same day.** The second cut also took out tags, Support a Project, Give to the World, and the Galaxy's door and its act on the front page. They are his, and they returned as they were. The Galaxy's door stands with Gratus Vibes and your people.
- **The privacy and terms pages say what the app does.** They still described the app from before accounts, rooms and the counters.
- **The gates.** G44 writes days in a browser and proves the card, the time and the log against planted faults. G10 judges whole pages; it used to judge the first screen of each. G46 walks the room behind the door: the stream arriving while a goal is half typed, the goal posted, the doors inside and the way back. G44 also makes a folder and watches its mark light, and walks Give, Give to the World and the Vault to a wish somebody wrote. `.env.example` is in the repository.
- **The list of private names is kept outside the tree,** because everything in the tree is deployed. Publishing stops without the list. The ship script refuses a private file before a deploy and asks the live site for four of them after one.
- **The ship script no longer pulls production secrets into a temp file.** A step meant to copy two of them to the preview environment ran on every ship, wrote the whole production environment to a file in /tmp, and never landed the copy. Previews answer without it.

## v34 · The act is on the screen (2026-09-19)

- **The writing box was below the fold on the tab whose only job is writing.** A first visit from the landing page goes straight to Grow, and on arrival you saw a painting and a question while the box sat 124 pixels under the edge of the screen, with the card explaining what to do four fifths hidden behind it. Give had the same shape: its first door was under the fold too.
- **The hero on those two tabs is 52svh instead of 82svh.** Still half the screen and still a painting. The box and the doors are now on it. Home and the rooms keep the heights they had.
- **The standing carries one line, so it stands one line tall.** Its third line said what the label under it already said, and it was what pushed the box off the screen.
- **A gift says it can return.** The Return shipped in v32 and nothing told the person sending a gift that it existed. The share sheet says so now, at the moment it matters.

## v33 · What the Return keeps (2026-09-19)

- A Return document is kept until someone removes it and nothing removes one. There is no harm in a kept one, because it holds a phase against a random number, and a store that only grows is written into the architecture rather than left in nobody's head.

## v32 · The Return (2026-09-19)

- **A gift can return.** Giving has always been one way here. A gift travels inside its own link, grows in someone else's garden, and the person who gave it never finds out. The Return is the other half.
- **It is offered, never taken.** Every gift link carries a random sixteen character number made on the giver's device. When the person who received the gift chooses to, one tap sends back that it landed, or that the plant reached a phase. Saying no is silent and final for that event, and nothing is ever sent on its own.
- **What goes back is a phase and an emoji.** No name, no words, nothing from a journal, and the day rather than the clock. The giver's own note of who they gave it to never leaves their device, so the sentence they read is assembled out of one thing the server knows and one thing only their phone knows.
- **The giver hears it.** A return arrives as a held screen and the chord as far as the phase it reached. You hear a chord that someone else's care completed, for a plant that is no longer yours.
- Voice recordings are capped at two megabytes, down from six. The daily allowance bounds how often; this bounds how much each one costs.

## v31 · The sound reaches the last two rooms (2026-09-19)

- **A Vibe sounds when your words land in it.** Saying a true thing out loud in a room is a keeping, so it sounds like one: the root alone. It was the only room in the app with nothing to hear.
- **A Passage sounds like what grew.** Opening one plays the chord as far as the furthest plant in the garden it is showing. Opened from a tap inside the app it plays. Opened cold from a shared link the browser has had no gesture yet and it stays silent, which is the right way to arrive somewhere you were invited.

## v30 · The slop gate (2026-09-19)

- **A fifth gate, and the first one that judges writing.** It refuses the mechanical habits of machine prose across the repository: a dash standing in for a decision about how two clauses relate, a contrast with nothing on the other side of it, a word that sounds expert and carries nothing, a run-up that announces a point instead of making it.
- **It knows whose words it is reading.** `config/his-words.json` holds August's lines, every value under `locked` in `config/copy.json` is his as well, and any line containing one is skipped whole. The decoy run proves both directions before every ship: each rule still catches a planted violation, and his lines still come through untouched.
- **One hundred and twenty-eight hits on the first run, and zero now.** Four of them were not writing at all. They were a dash standing where the interface had never decided what to show, and removing them meant choosing the word: `not yet` for an answer that has not come, `$0` for a project that has raised nothing.
- **[docs/REFINEMENT.md](REFINEMENT.md)** carries the ladder, the strategy prompt, what a gate cannot catch, and the next moves in order.
- The first thing the gate did after being wired into the ship was fail the build on the heading style these notes had used for thirty versions, and on a sentence quoting one of the words it hunts. Both were fair.

## v29 · An audit that cries wolf (2026-09-19)

- The overflow audit stopped reporting elements inside a parent that clips, because nothing in one can widen the document.

## v28 · The standing, before anything is standing (2026-09-19)

- **Grow says what a first word does.** The standing showed nothing at all when the garden was empty, which hid it from the one person most likely to need it: someone opening the tab for the first time, with no reason to know that a word is a day of care on something rather than a note in a list.
- The record of v27 was corrected. Setting the scroll position from a debugger in that browser pane dispatches no scroll event and drives no observation, so the observer it blamed was very likely fine. The replacement stands because its behaviour can be driven and read from outside.

## v27 · An effect you can prove is running (2026-09-19)

- **Depth changed hands.** It watched a one pixel mark at the hero's end with an IntersectionObserver, and that observer was never once seen to deliver. It now reads the scroll position and compares it with a boolean, doing nothing at all when the boolean has not changed, which is almost every event. The effect is the same and it can be watched from outside.

## v26 · Depth (2026-09-19)

- **The scene steps back when you start reading.** Past the hero the background fades toward the ground colour and drifts very slightly wider, the way a background falls out of focus when you look at something nearer. It is opacity and transform on the scene layer, never a blur, because a blur across a full screen fixed layer is paid for on every frame it is composited and this one is there for the whole session.
- **A room's three actions fit.** The two that share sit side by side and leaving sits apart and quiet, because it is a different kind of act.

## v25 · Five is a list of five (2026-09-19)

- **A crossing is no longer followed by "Kept."** When a plant crossed a phase and its emoji happened not to change, the run of conditions fell through to the last one and told the person their word had merely been kept, a second after telling them it had crossed into Deepened. The plain card is now only for a word with no plant behind it.
- **The five notes are written down the page, one row each.** As chips they wrapped two, two and one, leaving Ready to Give alone on its own line.

## v24 · The sound made learnable, and a room with a face (2026-09-19)

- **The Gratus Sound has a page.** Guides now says what the five notes mean and lets you hear the chord as far as any phase, so the grammar can be learned rather than only felt.
- **A crossing no longer repeats itself.** The held card said the phase and then an ordinary card said it again, which made the moment ordinary. The crossing now replaces that card instead of preceding it. The first phase of a new plant says it begins, because nothing has been crossed yet.
- **A room has a face.** A Vibe shows the emojis people used in it, most said first. It is a tally of what was said, never a ranking of who said it.
- **A room can be shown without being opened.** A Vibe's Passage carries its shape: how many said something, how many voices, and what it grew. It carries no code, so it cannot let anyone in, and not one word of what was said. Letting someone in stays a separate thing you do on purpose.

## v23 · The Gratus Sound, the crossing, and the frame (2026-09-19)

- **A picture is shown at its own shape.** Sixty real Giveth images were measured first: none portrait, a tenth square, nearly half between 1.35 and 2.6, a third near 3, a few as wide as 7 to 1. No single band could serve them, which is why cropping cut the subject out and fitting left a black moat. The band now takes each picture's own shape, clamped to what a card can hold, and fills it. Between 1.2 and 3.2 that is an exact fit: nothing cropped, nothing empty.
- **The Gratus Sound.** Five phases, five notes of one chord. Planted is the root, Nurtured the fifth, Deepened the octave, Bloomed the third above it, Ready to Give the fifth above it. Crossing into a phase sounds its note and everything underneath, so the chord is built by the growing. Giving plays the chord and lets it fall back to the root alone: what remains after you give. None of it is a recording; it is synthesised, so it costs nothing to carry and can never fail to load.
- **The crossing.** A plant changing phase is the app's held moment: the screen stops, the name of the phase stands alone, and its note sounds. It happens only when the day's word actually moved something.
- **The standing**, at the top of Grow: which plant is nearest its next crossing, its ring, and what one word today would do to it.

## v22 · The room says what arrived (2026-09-19)

- **The first room opens by itself when you arrive**, which marked it read before the mark on it could ever be seen. So the room says it instead: a line above the feed counting the words that arrived since your last look. The mark on a room's chip still stands for the rooms you are not in.
- The first time you walk into a room, nothing in it is new. It is simply the room.

## v21 · Fourteen pixels, and a room that answers (2026-09-19)

- **The landing page was 389 pixels wide inside a 375 pixel window.** Not a card: the fixed star layer, which is one viewport width, and a viewport width includes the scrollbar gutter. The document now clips its horizontal axis.
- **A project's frame is never an empty black band** while its picture travels from IPFS. The project's own bloom sits on a soft ground until the image paints over it.
- **A Vibe tells you it holds words you have not read.** A mark on the room, and a line above the rooms. It is the other half of the loop: until now a room could only be spoken into, never returned to.
- The overflow audit is committed at `scripts/audit/overflow.js`, so the reading is repeatable rather than remembered.

## v20 · The refining pass (2026-09-19)

- **A digit reads as a digit.** The display face ships oldstyle figures, so `1` drew as a small capital I and `0` as an O. The garden said "I plant · O ready to give" and the journal said "I day · I entry". Lining, tabular figures everywhere.
- **Counts carry separators**: 16,846 donors, not 16846.
- **A chip is never cut mid-word.** The sideways rows fade over the last 26 pixels instead of a wide wash, and the variant that dropped the fade entirely, which hard-clipped "Newest" to "Newe", no longer exists.
- **The phase legend is one row.** It used to wrap two, two and one, leaving an orphan alone on its own line.
- **The project card puts the money on its own line**, so the chips stop wrapping to two rows.
- **The voice function has an allowance**: forty recordings per device per day, six hundred across everyone, reserved before the call to ElevenLabs. It had no ceiling of any kind before today.
- Headlines balance, so no line ends with one word alone. A day that has not happened yet is quiet rather than unreadable. An example room is shown before you are in one.

## v19 · Guides, Vibes, and a card that shows the picture (2026-09-19)

- **The project card is a media banner.** A 104-pixel tile with `cover` was cropping logos into nonsense and floating when a title wrapped. Now the image sits full width at its own aspect with `contain`, on a blurred wash of itself, under a scrim.
- **Gratus Guides**: the mission, the vision, the loop, the phases and the promises.
- **Gratus Vibes**: the small rooms. A name, a mark, a code, and a feed of short gratitudes.

## v18 · The Passage, the answer, and two rooms rebuilt (2026-09-19)

- **The Gratus Passage**: a link that shows what grew, with not one word of the journal in it. The first thing Gratus makes that lives outside the app.
- **A project's own Gratus page** at `/p/<slug>`, shareable by a steward.
- **The answer**: a seed carries a thread, not a receipt. Either side can keep speaking.
- **Your words, your choice**: seeds are private to the project by default; only their author can publish them. This also closed a real gap, where anyone who knew a slug could read every seed written to it.
- **The journal writes where you stand**: a composer sheet, the month summed up, hold a day to open it, and starred entries.
- **The garden gets views and order**: field or list, three orderings, and a Today card.

## v17 · Deeper, and it fits the phone (2026-09-19)

- **Nothing runs off the page.** A grid or flex child that would not shrink was pushing the app wider than the phone; the calendar grid, the goals stream and the emoji palette each did it differently. Every page now measures exactly 375 at 375.
- **The journal is a month you can see.** A real calendar, walk back through the months, tap a day to open it, and filter by emoji, tag or folder.
- **The garden is a field.** A horizon, every plant sized by phase with a ring filling toward the next one, a diamond on the ones growing for a project, four lanes and the phase legend.
- **A project, in depth.** Raised, donors, updates, where it works, its organisation, the chains it accepts, all its contact links, its recent updates, the gifts that just arrived, how it answers, and what else is like it.
- **The directory.** Giveth's own categories, and Show more through the whole catalogue.
- **Grow a Gratus Gift for a Giveth project.** Dedicate an emoji, grow it with your days, give it when it is ready.

## v16 · All six loops (2026-09-19)

- **I see you**: a project's first-ever seed blooms into 🫶 and the ceremony says so.
- **Responsiveness**: seeds received, share watered and days to answer, on the project sheet and in the project's own console. It orders nobody against anybody.
- **Harmonic alchemy**: twelve marks in `config/alchemy.json`, each needing both a gift and inner work, each showing its own progress.
- **The circular flow**: a steward can pass it on to a project they are grateful for; the donor continues the flow, or sees others like the one they gave to.
- **Sunlight**: a public Giveth address read for GIVpower boosting, gifts and likes, feeding the alchemy.
- **Giveth confirms it**: a transaction hash checked against that project's recent gifts.
- Rate limits on planting; the big milestones now arrive through the Gate's light instead of a toast.

## v15 · Giveth, and the Emotional TRACE (2026-09-19)

- **The Emotional TRACE**: Begin (plant a Gratus Seed with a donation), Become (the project reads it in its own console), Bridge (they water it), Bloom (it opens in the donor's garden with their reply inside). `api/trace.js` and the trace constellation.
- **Give with Giveth**: a live room reading Giveth's public API, with four lanes including one for projects nobody has given to yet, and an onboarding sheet for what they built.
- The landing page rebuilt in the new look: one statement per act, his card art, gold pills, the same scene and ritual as the app.
- Docs: [GIVETH.md](GIVETH.md) and [EMOTIONAL-TRACE.md](EMOTIONAL-TRACE.md), with the pitch, the building blocks, the data model and the six loops.

## v14 · His new look: the home text for text, the bar as drawn, the tab intros (2026-09-19)

- The home rebuilt from his mockup, text for text: the brand row (menu, logo, Gratus.CC, his two lines), Today's Gratitude with Write Today, the three doors (Gratitude Journal, Grow Your Gratus Garden!, Give Gratus Gifts with Send a Gift), Gratus Gives Together with Set Your Gratus Goals and the goals stream. The card art is cropped from his mockup.
- The bar as drawn: Give · Gratus · Grow, the logo in a gold ring rising from the bar, gold labels, a gold line beneath.
- Entering Give plays his plant video until the light fills the screen, holds the white, and the page fades in; entering Grow plays his ring of light the same way. Tap to enter early.
- Every primary action is a pale gold pill with dark words, readable on any scene. Glass carries a gold-mint hairline.
- Eight new paintings lead the scenes (the star over the lake, the island sprout, the heart sphere, the orbs, the galaxy, the ring of light, the golden river); the garden moved to its own room.

## v13 · The logo is the core; voice; the journal's rooms; the desktop painting; MIT (2026-09-19)

- The bar's centre is his logo itself, sitting in the bar, with the swaying arcs, a rising aura ring, the embers and the spill of light around it, nothing plated and nothing cut.
- Voice entries: a real recording kept on the device, its words through ElevenLabs speech to text (`api/voice.js`); hear it back in the composer and in the entry.
- The journal has four rooms: Entries, Threads, Folders, Milestones. Continue a thread from any entry; file entries into folders; eighteen milestones light on your own road.
- On a desktop the scene is a painting at its own size on a wall of its own blurred light; the boomerang loops re-encoded at the source width.
- MIT license for everything; the colophon signs as @BuiltByAugust with the link.

## v12.1 · Restore, and the empty garden reads (2026-09-19)

- Restore from a file beside Export everything in the profile sheet; the file is checked before anything is replaced.
- The empty garden's words stand on a dark pool inside the scene.
- The docs corrected: photo and voice entries already exist.

## v12 · The core in the bar, every word on a plate, open source (2026-09-19)

- The bar's logo sits half in the bar in a 68px squircle, with two swaying arcs of light, five rising embers, and a glow that spills onto the bar.
- Every content column stands on dark glass; heroes carry a stronger scrim band where the words sit; the landing's sections sit on plates.
- The open-source gate (`scripts/gates/open-source.mjs`) with fifteen taught rules and a decoy test; `scripts/publish-open.sh` mirrors a clean export to the public repository and gates the clone; `ship.sh` runs both.
- README rewritten; pitch, architecture, features, guides and this file added; the roadmap opened in `Gratus-Next-Moves.MD`.
- Scripts no longer carry personal paths or a personal email.

## v11 · Readable (2026-09-19)

- All ink white and solid; mint and gold brighter. Base type up one size; nothing under 14px.
- A kicker that ends a sentence reads as a sentence (tagged at render).
- Fields and segments on dark glass; buttons on dark glass; shadows for words on scenes; the landing nav pinned to the top.
- A computed-style audit over every page returned zero small, dim or alpha text.

## v10 · The scene is the screen (2026-09-19)

- One fixed scene layer behind every page, still or video, filling phone and desktop with no ground showing; 1.4s crossfade on page change.
- The bar's centre became a squircle holding the logo.
- The opening ritual on every open: the doorway plays until the light consumes the screen, the white holds, the app fades in.
- The landing rebuilt on the same scene and ritual.

## v9 · The Gate (2026-09-19)

- Every video a boomerang loop that never cuts; the doorway holds the splash and leads the home; its light opens every ceremony.
- His logo in the bar; his song on open with a mute.
- Gratus Goals with a shared stream through one Blob function.
- The Growth Book became the journal: question, thirty-day band, search, entries by day.

## v8 · His scenes (2026-09-19)

- All 28 of his graphics and the first videos as rotating, feathered scenes; his logo as the mark; the risen star bar; the video splash.

## v7 · His mockups (2026-09-19)

- The app rebuilt to his six mockups: tabs Grow, Gratus, Give; the emoji garden; the Growth Book with phases, arcs and recipes; the complete eight-page gift journey inside the link; a working mobile PWA, front end first.

## v6 · A relay draft (2026-09-18)

- A different direction drafted and set aside when his brief and mockups arrived. Kept as a tag.

## v5 · Keep subtracting (2026-09)

- Three doors Ground, Grow, Give on the Quiet Light system; the sixty recipes; the twelve laws one line per screen; the arrival ceremony; installable.

## v4 · Quiet Light (2026-09)

- Dark ground, one hue, one light; the statement-per-screen structure; emoji recipes became Gratus Models.
