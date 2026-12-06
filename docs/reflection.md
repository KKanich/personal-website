# Reflection

I built this site in one day, 6 December 2026, together with an AI coding assistant. This is what I
take from that day.

**What worked.** Starting from a written brief worked. I answered a questionnaire about the purpose
of the site and the facts on it, and every requirement and every sentence on the site points back to
one of my answers. When the assistant drafted a text that said more than my brief, a review found it,
because there was something to compare with. Writing the failing test before the code also paid off
early: a test of the Clair de Lune notes failed on a double flat in bar 2 that the sound code
refused. Without that test the melody would have stopped at its fifth step. Keeping the instructions
for the assistant in `AGENTS.md` and four short skill files, instead of repeating them in every
prompt, kept its work consistent and lets me use another tool later.

**What went wrong.** The plan for the day did not hold. The site was built by 12:51, but the first
check of the public address was at 19:48. That check showed that only the English pages had arrived
on the server. Then a test run, three tests at a time, made the free host take my laptop for a
scanner and refuse it for an hour. Public runs now go one at a time, and one page per language is
looked at by hand first.

Some things I only noticed when I used the site myself. The start page showed its three language
links for a moment and then opened English before I had pressed anything. I changed this late in the
evening: on a first visit the page now waits for a choice. The same evening I changed how the notes
follow scrolling, from elements of the page to the distance scrolled, and I renamed the project.
Late changes are cheap in a small static site with tests, but each one also meant new records,
diagrams and a new upload.

**What I did not finish.** The test with another person did not happen, and the manual checks on my
phone, in Firefox and by ear are recorded as not run. The wireframes were drawn late, after the
prototype, so they document the layout more than they guided it. When I wrote this, the last changes
were on GitHub, but the upload of the final build still had to be repeated, and the automated tests
had run completely only on my laptop, not against the public address.

**Working with the assistant.** It was fast at drafts, tests and records, and it was wrong often
enough that checking stayed my job. Its first plan depended on the folders of one tool. One record
said I had accepted things I had not yet looked at. It explained twice how the start page chose a
language before it understood that I did not want that behaviour at all. A second agent, started
read-only with instructions of its own, produced twelve findings on the built site; I accepted most
of them, corrected one and rejected two, each with a reason.

**Next time** I would upload an empty page in the first hour and test the public address from then
on, give the test with another person a fixed time early in the day, and learn the limits of the
host before the last evening instead of during it.
