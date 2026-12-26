// Bismillah
// first-screen.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The first start: one line of code and the page it changes.
const TRY_COLORS = ["gold", "tomato", "skyblue", "mediumseagreen"];
const FIRST_LINE = "page.color = \"gold\";";
const FIRST_PAGE = { width: 600, height: 420 };
const FIRST_WIDTH = 946;        // the line and the page beside it

function drawFirstScreen(root) {
    let cancelRun = null;
    const line = app.firstLine ?? FIRST_LINE;
    dragsWindow(startBox({ left: 0, top: 0, width: "100%", height: HEAD_HEIGHT, color: "transparent" }));
        HGroup({ left: 0, top: 0, width: "100%", height: "100%", align: "right center", gap: 4, padding: [EDGE - 8, 0] });
            for (const [language, name] of [["tr", "Türkçe"], ["en", "English"]]) drawLanguage(language, name);
        endGroup();
    endBox();

    // GROUP: In the middle of the window
    HGroup({ left: 0, top: HEAD_HEIGHT, width: "100%", height: "calc(100% - " + HEAD_HEIGHT + "px)", align: "center center", padding: [EDGE, 0], gap: 86, clipContent: 0 });
        VGroup({ width: 460, height: "auto", align: "left top", gap: 0, shrink: 1, clipContent: 0 });
            Label({ width: "100%", height: "auto", plainText: tx("Write your first line of code."), fontSize: 32, lineHeight: "42px", fontFamily: FONT.bold, textColor: colors.text });
            sentence(tx("Change the color in the line and look at the page."), { fontSize: 16, lineHeight: "26px", textColor: colors.soft, css: { marginTop: "8px", marginBottom: "30px" } });
            // CODE EDITOR: One line
            const editor = CodeEditor({
                ownUndo: 1, styleName, width: "100%", height: 54, language: CODE_LANGUAGE, value: line, showLineNumbers: 0, completeWhileTyping: 0, searchable: 0, ariaLabel: tx("Code"),
                style: { box: { border: 2, borderColor: colors.focus, round: 6, color: colors.side }, text: { fontSize: 18, lineHeight: 26, fontFamily: FONT.code, paddingX: 18, paddingY: 12 }, activeLine: { color: "transparent" } },
                onChange: self => {
                    app.firstLine = self.getValue();
                    cancelRun?.();
                    cancelRun = root.after(TYPING_REST, run);
                },
            });
            HGroup({ width: "100%", height: "auto", align: "left center", gap: 8, wrap: 1, clipContent: 0, css: { marginTop: "12px" } });
                TRY_COLORS.forEach(name => drawTryColor(name, () => editor.setValue("page.color = \"" + name + "\";")));
            endGroup();
            HGroup({ width: "100%", height: "auto", align: "left center", gap: 14, wrap: 1, clipContent: 0, css: { marginTop: "44px" } });
                button("Start with the first project", startLearning, { look: "primary", iconAfter: "right", height: 36 });
                word(Backend.isDesktop ? tx("No account, no internet") : tx("No account. Your code stays in this browser."), { textColor: colors.soft });
            endGroup();
        endGroup();
        // BOX: The page of the line
        const frameBox = startBox({ width: 400, height: 280, position: "relative", shrink: 0, color: "white", round: 6, clipContent: 1 });
            const stage = Box({ left: 0, top: 0, ...FIRST_PAGE, color: "transparent", css: { transformOrigin: "0 0", transform: "scale(" + 400 / FIRST_PAGE.width + ")" } });
            drawPageEdge(6);
        endBox();
    endGroup();
    drawWindowButtons();

    // A line that can not run leaves the page as it was: here nothing is right or wrong yet
    const runner = Runner.create({ stage, source: { lessonKey: PROJECTS[0] } });
    const run = () => runner.run({ code: "const start = function () {\n" + editor.getValue() + "\n};\n", stepIndex: 0, isChecked: false });
    // WHY: it is one line; Enter shows the result at once
    editor.textareaElem.addEventListener("keydown", event => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        event.stopImmediatePropagation();
        run();
    }, true);
    root.whenRemoved = () => runner.close();
    const caret = line === FIRST_LINE ? line.indexOf("gold") + "gold".length : line.length;
    editor.focusEditor();
    editor.textareaElem.setSelectionRange(caret, caret);
    run();
    root.firstEditor = editor;
}

function drawLanguage(language, name) {
    const isChosen = Progress.get("language") === language;
    button("", () => {
        Progress.set({ language });
        draw();
    }, { labelText: name, height: 28, style: { box: { borderColor: "transparent" }, label: { textColor: isChosen ? colors.text : colors.soft, fontFamily: isChosen ? FONT.bold : FONT.normal } } });
}

function drawTryColor(name, onClick) {
    const chip = HGroup({ hug: 1, height: 26, align: "left center", gap: 7, padding: [4, 0], round: 4 });
        Box({ width: 14, height: 14, round: 7, color: name, position: "relative", shrink: 0, border: 1, borderColor: colors.line });
        word(name, { fontFamily: FONT.code, fontSize: 12, textColor: colors.soft });
    endGroup();
    makePressable(chip, onClick);
}

function startLearning() {
    Progress.set({ hasStarted: true });
    openProject(PROJECTS[0]);
}
