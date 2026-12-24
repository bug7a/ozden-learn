<!-- Bismillah
Ozden Learn · v0.1.0
Started Date: December 2026
Webpage: https://bug7a.github.io/
Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
Licensed under the Apache License, Version 2.0
SPDX-License-Identifier: Apache-2.0
-->

# Privacy

Ozden Learn has no account and no telemetry, and it connects to nothing. Nobody but you sees what you write.

**What is kept, on your computer only.** The code of your lessons and of your own projects, how far you are, and your
settings (language, theme, size of the texts) are in `progress.json`. The pictures you add are copied into the folder
`pictures` beside it. Both are in the folder of the app:

| System | Folder |
|---|---|
| macOS | `~/Library/Application Support/io.github.bug7a.ozden-learn` |
| Windows | `%APPDATA%\io.github.bug7a.ozden-learn` |
| Linux | `~/.config/io.github.bug7a.ozden-learn` |

Delete that folder, and nothing of it is left. Uninstalling the app may leave it there, so your code is not lost.

**What it reads and writes besides.** A picture, only when you choose it. A finished page, only where you save it. "Show in
folder" opens the folder of that page.

**The page you make** runs in a closed frame of the window. Its code can not reach your files, what the app keeps, or the
network. A page you save as a file is an ordinary web page: opened in a browser, it can do what any web page can.

The web view of the system may keep its own caches, as in every app that shows its window with it.
