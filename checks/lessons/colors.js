// Bismillah
// lessons/colors.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

module.exports = {
    mistakes: [
        { step: "list", what: "only the last one", from: "lblList.text = lblList.text + colorList[i].turkish", to: "lblList.text = colorList[i].turkish", fails: [0, 1], now: "1" },
        { step: "list", what: "from 1", from: "let i = 0", to: "let i = 1", fails: [0, 1], now: "4" },
        { step: "list", what: "one language", from: ' + " = " + colorList[i].english', to: "", fails: [1] },
        { step: "search", what: "the first one only", from: /(findWord = function[\s\S]*?)i < colorList\.length/, to: (whole, before) => before + "i < 1", fails: [1, 2], now: "" },
        { step: "search", what: "one = in the question", from: "colorList[i].turkish === txtWord.text", to: 'colorList[i].turkish = "siyah"', fails: [0, 2], now: "black" },
        { step: "search", what: "the word itself is written", from: "lblResult.text = colorList[i].english", to: "lblResult.text = colorList[i].turkish", fails: [0, 1, 2], now: "kırmızı" },
        { step: "not-there", what: "in an else", from: /    lblResult\.text = "Listede yok";\n([\s\S]*?)        \}\n/, to: (whole, rest) => rest + '        } else {\n            lblResult.text = "Listede yok";\n        }\n', fails: [1] },
        { step: "not-there", what: "after the search", from: /    lblResult\.text = "Listede yok";\n([\s\S]*?\n    \}\n)/, to: (whole, rest) => rest + '    lblResult.text = "Listede yok";\n', fails: [1] },
        { step: "paint", what: "the Turkish name", from: "boxColor.color = colorList[i].english", to: "boxColor.color = colorList[i].turkish", fails: [1, 2] },
        { step: "paint", what: "the old color stays", from: '    boxColor.color = "white";\n', to: "", fails: [2], now: "still black" },
        { step: "paint", what: "white after the search", from: /    boxColor\.color = "white";\n([\s\S]*?\n    \}\n)/, to: (whole, rest) => rest + '    boxColor.color = "white";\n', fails: [1, 2] },
        { step: "both-ways", what: "&& for ||", from: "||", to: "&&", fails: [0, 1, 2], now: "Listede yok" },
        { step: "both-ways", what: "one name is written", from: 'color.turkish + " = " + color.english', to: "color.english", fails: [1], now: "red" },
    ],
    otherWays: [
        { step: "list", what: "for ... of", from: /for \(let i = 0; i < colorList\.length; i\+\+\) \{\n.*/, to: "for (const item of colorList) {\n        lblList.text += item.english + ' : ' + item.turkish + '<br>';" },
        { step: "search", what: "find()", from: /(findWord = function \(\) \{\n)[\s\S]*?\n    \}\n/, to: (whole, start) => start + "\n    const found = colorList.find(item => item.turkish === txtWord.text);\n    if (found) lblResult.text = found.english;\n" },
        { step: "search", what: "the other way", from: /colorList\[i\]\.turkish === txtWord\.text\) \{\n(.*)colorList\[i\]\.english/, to: (whole, before) => "colorList[i].english === txtWord.text) {\n" + before + "colorList[i].turkish" },
        { step: "paint", what: "the box is hidden", from: /    boxColor\.color = "white";\n([\s\S]*?)( +)boxColor\.color = colorList\[i\]\.english;/, to: (whole, rest, space) => "    boxColor.visible = 0;\n" + rest + space + "boxColor.color = colorList[i].english;\n" + space + "boxColor.visible = 1;" },
        { step: "paint", what: "its first color is one of the list", from: /"white"/g, to: '"red"' },
        { step: "both-ways", what: "two questions", from: /        if \(color\.turkish === txtWord\.text \|\| color\.english === txtWord\.text\) \{([\s\S]*?)\n        \}/, to: (whole, lines) => "        if (color.turkish === txtWord.text) {" + lines + "\n        }\n        if (color.english === txtWord.text) {" + lines + "\n        }" },
    ],
    learners: [
        { what: "changes nothing", change: {} },
        { what: "a color and names of its own", change: {
            list: code => code.replace("];", '    { turkish: "mor", english: "purple" },\n];').replace(/colorList/g, "renkler"),
        } },
        { what: "no comments, other quotes, no semicolons", change: {
            list: code => code.replace(/^\s*\/\/.*\n/gm, "").replace(/"/g, "'").replace(/;$/gm, ""),
        } },
    ],
};
