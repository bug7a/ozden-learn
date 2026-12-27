<!-- Bismillah
Ozden Learn · v0.1.6
Started Date: December 2026
Webpage: https://bug7a.github.io/
Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
Licensed under the Apache License, Version 2.0
SPDX-License-Identifier: Apache-2.0
-->

# Privacy

Ozden Learn has no account and no telemetry. Nobody but you sees what you write.

## The desktop app

It connects to nothing. A row of **About** opens its page in your browser, only when you press it.

**What is kept, on your computer only.** The code of your lessons and of your own projects, how far you are, and your
settings (language, theme, size of the texts) are in `progress.json`. The pictures you add are copied into the folder
`pictures` beside it. Both are in the folder of the app:

| System | Folder |
|---|---|
| macOS | `~/Library/Application Support/io.github.bug7a.ozden-learn` |
| Windows | `%APPDATA%\io.github.bug7a.ozden-learn` |
| Linux | `~/.config/io.github.bug7a.ozden-learn` |
| Linux, from the Snap Store | `~/snap/ozden-learn/common/io.github.bug7a.ozden-learn` |

Delete that folder, and nothing of it is left. Uninstalling the app may leave it there, so your code is not lost.

**An app from a store takes its folder with it.** When you remove the app of the Snap Store or of the Microsoft Store (there Windows
keeps the folder inside the app), what you made goes too. **Settings → Save all my work as a file** keeps a copy.

**What it reads and writes besides.** A picture, only when you choose it. A finished page, only where you save it. "Show in
folder" opens the folder of that page.

**The page you make** runs in a closed frame of the window. Its code can not reach your files, what the app keeps, or the
network. A page you save as a file is an ordinary web page: opened in a browser, it can do what any web page can.

The web view of the system may keep its own caches, as in every app that shows its window with it.

## In the browser

**What is kept, in this browser only.** Your code, how far you are and your settings are in the local storage of the site, the
pictures you add in its database (IndexedDB), both under the name `ozden-learn`. Nothing of it is sent. "Clear the data of this
site" in your browser deletes all of it. Safari may delete it by itself after a week without a visit.

**What is loaded.** The page and its files come from GitHub Pages. GitHub sees that visit, with its IP address, as every web server
does: [the privacy statement of GitHub](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement). The app sets no cookie.

**The page you make** runs in a closed frame there too: its code can not reach what the browser keeps for the app, or the network.

## A file with your work

"Save all my work as a file" writes your code, your projects and your pictures into one file, only where you save it. Who has the
file can read them.
