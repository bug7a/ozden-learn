// Bismillah
// lessons/hello.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "text-box", what: "another place", from: "top: 50", to: "top: 100", fails: [1], now: "50, 100" },
        { step: "button", what: "the button over the text box", from: "top: 110", to: "top: 60", fails: [1] },
        { step: "button", what: "nothing on the button", from: /\n\s+text: "Yaz",/, to: "", fails: [2], now: "Button" },
        { step: "work", what: "nothing calls the function", from: "    btnWrite.on(\"click\", writeMessage);\n", to: "", fails: [1] },
        { step: "work", what: "the function runs at once", from: "btnWrite.on(\"click\", writeMessage);", to: "writeMessage();", fails: [0, 1], now: "Merhaba dünya" },
        { step: "clear", what: "one on the other", from: "left: 190", to: "left: 50", fails: [1] },
        { step: "clear", what: "the second button writes too", from: "btnClear.on(\"click\", clearMessage);", to: "btnClear.on(\"click\", writeMessage);", fails: [2], now: "Merhaba dünya" },
    ],
    otherWays: [
        { step: "work", what: "words of its own", from: "Merhaba dünya", to: "Selam!" },
        { step: "work", what: "a function with no name", from: "btnWrite.on(\"click\", writeMessage);", to: "btnWrite.on(\"click\", () => { txtMessage.text = \"Selam\"; });" },
        { step: "clear", what: "the second button under the first", from: /left: 190,\n\s+top: 110/, to: "left: 50,\n        top: 170" },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "other names, one line for each object", change: {
            "text-box": code => code.replace(/txtMessage/g, "kutu").replace(/Input\(\{\s+left: 50,\s+top: 50,\s+\}\)/, "Input({ left: 50, top: 50, width: 300 })"),
            work: code => code.replace("txtMessage.text", "kutu.text"),
            clear: code => code.replace("txtMessage.text = \"\"", "kutu.text = \"\""),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            button: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
