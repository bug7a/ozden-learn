// Bismillah
// about.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// Who made the app, which version it is, where a newer one is, and the licenses of its parts. It opens from the last row of
// the settings and from the menu of macOS (the design: _designs/ozden-learn-about.htm of OzdenUI).
const About = (function () {

    const CARD = { width: 480, padding: [20, 12], gap: 16, logo: 56 };
    const FOOTER = { padding: [20, 18], buttonHeight: 30 };
    const ROW = { height: 30, title: 124, inset: 8 };     // inset: the plate of a row stands out of the column at both sides
    const MARK_REST = .5;           // the mark at the end of a row the pointer is not over
    const LICENSES = { width: 620, height: 300 };
    const WEBSITE = "https://bug7a.github.io/ozden-learn/";
    // WHY: a page on the web carries no file with them
    const LICENSES_ON_WEB = "https://github.com/bug7a/ozden-learn/blob/main/THIRD-PARTY-NOTICES.txt";

    let card = null;            // the open Dialog
    let licenses = null;        // the one over it

    // What is asked, the answer, where it leads; no url: the licenses, in the window itself.
    // A new address goes into LINKS of src-tauri/src/main.rs too: the desktop app opens no other one
    const rows = () => [
        { title: tx("Made by"), text: "Buğra Özden · bug7a.github.io", url: "https://bug7a.github.io/" },
        { title: tx("Made with"), text: tx("Claude Code, the AI of Anthropic"), url: "https://claude.com/product/claude-code" },
        Backend.isDesktop ? { title: tx("Website"), text: tx("New versions are here"), url: WEBSITE }
            : { title: tx("Desktop app"), text: tx("The same lessons, with no internet"), url: WEBSITE },
        { title: tx("Source code"), text: tx("On GitHub, open to everybody"), url: "https://github.com/bug7a/ozden-learn" },
        { title: "basic.js", text: tx("What you write in the lessons"), url: "https://bug7a.github.io/basic.js/" },
        { title: "OzdenUI", text: tx("The parts of this window"), url: "https://bug7a.github.io/js-components/" },
        { title: tx("Licenses"), text: tx("Apache 2.0, and the parts inside"), url: Backend.isDesktop ? "" : LICENSES_ON_WEB },
    ];

    function open() {
        close();
        card = Dialog({
            styleName, width: CARD.width, scale: textSize.scale, ariaLabel: tx("About Ozden Learn"),
            style: { card: { padding: CARD.padding }, footer: FOOTER },
            content: drawCard,
            buttons: [{ key: "close", type: "primary", text: tx("Close") }],
            onClose: () => { card = null; },
        });
        card.body.css = { paddingBottom: "0px" };
    }

    function close() {
        licenses?.close();
        card?.close();
    }

    // The window has another size of texts or other colors now
    function refresh() {
        if (card) open();
    }

    function drawCard(dialog) {
        VGroup({ width: "100%", height: "auto", align: "left top", gap: sized(CARD.gap), clipContent: 0 });
            drawName();
            VGroup({ width: "100%", height: "auto", align: "left top", gap: 0, clipContent: 0 });
                rows().forEach(row => drawRow(dialog, row));
            endGroup();
            drawPrivacy();
        endGroup();
    }

    // The icon, the name, the version and what the app is for
    function drawName() {
        const version = Backend.isDesktop ? tx("Version {version}", { version: APP_VERSION }) : tx("Version {version}, in the browser", { version: APP_VERSION });
        HGroup({ width: "100%", height: "auto", align: "left center", gap: sized(16), clipContent: 0 });
            // WHY the line around it: the black square is not seen on the dark card
            const logo = Icon({ width: sized(CARD.logo), height: sized(CARD.logo), shrink: 0, round: Math.round(sized(CARD.logo) * .225), boxShadow: "0 0 0 1px " + colors.line });
            logo.load("data:image/svg+xml;utf8," + encodeURIComponent(APP_MARK));
            logo.alt = "";
            VGroup({ width: 1, grow: 1, height: "auto", align: "left top", gap: 2 });
                HGroup({ width: "100%", height: "auto", align: "left center", gap: sized(10), css: { alignItems: "baseline" } });
                    word("Ozden Learn", { ...reading(20, 27), fontFamily: FONT.bold });
                    word(version, { ...reading(13, 18), textColor: colors.soft });
                endGroup();
                sentence(tx("Learn to write code by making small projects."), reading(14, 21));
            endGroup();
        endGroup();
    }

    function drawRow(dialog, { title, text, url }) {
        const inset = sized(ROW.inset);
        const row = HGroup({ width: "calc(100% + " + 2 * inset + "px)", height: sized(ROW.height), align: "left center", gap: sized(12), padding: [inset, 0], round: 4,
            clipContent: 0, css: { marginLeft: -inset + "px" } });
            word(title, { width: sized(ROW.title), ...reading(13, 18), textColor: colors.soft });
            word(text, { width: 1, grow: 1, ...reading(13, 18) });
            const mark = sign(url ? "open" : "next", colors.text, sized(14));
            mark.opacity = MARK_REST;
        endGroup();
        makePressable(row, () => url ? openLink(dialog, url) : openLicenses(dialog), { role: url ? "link" : "button" });
        row.aria = { label: title + ": " + text };
        row.onHoverChange((self, isOver) => {
            row.color = isOver ? colors.selected : "transparent";
            mark.opacity = isOver ? 1 : MARK_REST;
        });
        if (url) row.tooltip = Tooltip({ target: row, hintText: url.replace(/^https:\/\/|\/$/g, ""), hintPosition: "bottom", styleName });
    }

    function drawPrivacy() {
        const sentences = Backend.isDesktop ? [tx("No account, and nothing is sent."), tx("What you write stays on this computer.")]
            : [tx("No account. What you write stays in this browser."), tx("For a copy of it: Settings, “Save all my work as a file”.")];
        HGroup({ width: "100%", height: "auto", align: "left top", gap: sized(10), padding: [sized(12), sized(10)], round: 4, color: colors.side });
            sign("lock", colors.soft, sized(15), { css: { marginTop: sized(2) + "px" } });
            VGroup({ width: 1, grow: 1, height: "auto", align: "left top", gap: 0 });
                sentences.forEach(text => sentence(text, reading(13, 20)));
            endGroup();
        endGroup();
    }

    async function openLink(dialog, url) {
        try {
            await Backend.openLink(url);
        } catch (error) {
            if (dialog === card) dialog.setStatus(tx("The page could not be opened: {reason}", { reason: error.message || error }), "error");
        }
    }

    // *** THE LICENSES come in the place of the card: under the same cover, and the way back is one step
    async function openLicenses(dialog) {
        const text = await Backend.licenses();
        if (dialog !== card || licenses) return;
        showCard(dialog, false);
        licenses = Dialog({
            styleName, width: LICENSES.width, scale: textSize.scale, titleText: tx("Licenses"),
            style: { cover: { color: "transparent" }, card: { padding: CARD.padding }, title: { fontSize: 16 }, footer: FOOTER },
            content: () => drawLicenses(text),
            buttons: [
                { key: "back", type: "secondary", align: "left", text: tx("Back"), iconFile: lineIcon("back", colors.text) },
                { key: "close", type: "primary", text: tx("Close") },
            ],
            onClose: (self, reason, key) => {
                licenses = null;
                if (key === "close") dialog.close();
                else showCard(dialog, true);
            },
        });
        licenses.body.css = { paddingTop: sized(18) + "px", paddingBottom: "0px" };
    }

    // WHY only not seen: the keyboard goes back to the row it came from, and a hidden row can not take it
    function showCard(dialog, isShown) {
        if (RESPECTS_MOTION.matches) dialog.card.dontMotion();
        dialog.card.opacity = isShown ? 1 : 0;
    }

    function drawLicenses(text) {
        const area = ScrollArea({ styleName, width: "100%", height: sized(LICENSES.height), padding: [sized(14), sized(12)], color: colors.side, round: 4 });
            Label({ plainText: text, width: "100%", height: "auto", ...reading(12, 19), fontFamily: FONT.code, textColor: colors.text,
                css: { whiteSpace: "pre-wrap", overflowWrap: "anywhere", userSelect: "text", webkitUserSelect: "text", pointerEvents: "auto" } });
        endGroup();
        area.scrollBox.props({ tabIndex: 0, role: "region", aria: { label: tx("Licenses") } });
        area.scrollBox.setFocusRing(colors.focus);
    }

    return { open, close, refresh, isOpen: () => !!card };

})();
