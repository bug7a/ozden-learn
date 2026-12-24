// Bismillah
// pieces-column.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The left column of an own project: the pieces a page is made of (pieces.js), one of them on its own page, or the handbook.
const PIECE_ROW = 34;
const PLUS = 24;                // the button that puts a piece into the code without opening it
const LOOK = { width: 256, height: 82 };    // the room of the drawings of pieces.js
const TILE = 55;                // a picture in the gallery
const TILES_IN_ROW = 4;
const LONGEST_NAME = 60;        // letters of the name of a project
const PICTURE_FILES = "image/png,image/jpeg,image/gif,image/webp,image/svg+xml,image/avif,image/bmp";

// on: { back(), rename(name), openBook(word), closeBook(), tryExample(word), openPiece(key, or "" for the list), add(key), addPicture(file), choosePicture(name), removePicture(name) }
function drawPiecesColumn({ on }) {
    const column = startBox({ left: 0, top: 0, height: "100%", color: colors.side, css: { borderRight: "1px solid " + colors.line, boxSizing: "border-box" } });
        // BOX: The title bar, beside the buttons of the window
        column.head = dragsWindow(Box({ left: 0, top: 0, width: "100%", height: HEAD_HEIGHT, color: "transparent", css: { borderBottom: "1px solid " + colors.line } }));
        column.place = Box({ left: 0, top: HEAD_HEIGHT, width: "100%", height: "calc(100% - " + HEAD_HEIGHT + "px)", color: "transparent" });
    endBox();
    let area = null;
    let drawnView = "";

    // *** THE NAME OF THE PROJECT: pressed, it is written in its place
    column.showName = name => {
        column.head.children.slice().forEach(child => child.remove());
        createIn(column.head, () => {
            HGroup({ left: WINDOW_LEAF.width, top: 0, width: "calc(100% - " + WINDOW_LEAF.width + "px)", height: "100%", align: "left center", gap: 2, padding: [8, 0], clipContent: 0 });
                iconButton("back", "Projects", on.back);
                HGroup({ width: "100%", height: "auto", align: "left center", shrink: 1, clipContent: 0, css: { minWidth: "0" } });
                    column.lblName = columnTitle(name, { shrink: 1, ellipsis: 1, round: 3, css: { whiteSpace: "pre", minWidth: "0" } });
                endGroup();
                iconButton("book", "Handbook (F1)", () => on.openBook(null));
            endGroup();
        });
        makePressable(column.lblName, () => writeName(name));
        column.lblName.aria = { label: name + ", " + tx("Change the name") };
        column.lblName.tooltip = Tooltip({ target: column.lblName, hintText: tx("Change the name"), hintPosition: "bottom", styleName });
    };

    // INPUT: Enter or a click somewhere else keeps the new name, Escape and an empty one the old
    function writeName(name) {
        let isDone = false;
        column.head.children.slice().forEach(child => child.remove());
        const field = createIn(column.head, () => TextField({
            styleName, left: WINDOW_LEAF.width + 8, top: 8, width: Math.max(80, column.width - WINDOW_LEAF.width - 20), titleText: "", placeholder: tx("Its name"), value: name, maxLength: LONGEST_NAME,
        }));
        const finish = (newName, keepsFocus) => {
            if (isDone) return;
            isDone = true;
            const kept = newName.trim() || name;
            if (kept !== name) on.rename(kept);
            // WHY later: the field is still in the middle of its own event
            column.after(0, () => {
                column.showName(kept);
                if (keepsFocus) column.lblName.elem.focus({ preventScroll: true });
            });
        };
        const input = field.input.inputElement;
        input.setAttribute("aria-label", tx("Its name"));
        input.addEventListener("keydown", event => {
            if (event.key !== "Enter" && event.key !== "Escape" || event.isComposing) return;
            event.preventDefault();
            event.stopPropagation();
            finish(event.key === "Enter" ? field.getValue() : name, true);
        });
        input.addEventListener("blur", () => finish(field.getValue(), false));
        input.focus();
        input.select();
    }

    // *** WHAT IS UNDER IT
    // state: { book, piece, picture, onlyLine(key) }: book: null, "" or a word; piece: the key of the open one, or "".
    // picture: the chosen one
    column.refresh = state => {
        const view = state.book === null ? "piece " + state.piece : "book " + state.book;
        const top = view === drawnView ? area.getScrollTop() : 0;
        const hadFocus = column.place.elem.contains(document.activeElement);
        drawnView = view;
        area?.remove();
        area = createIn(column.place, () => {
            const made = ScrollArea({ styleName, gap: 12, padding: [EDGE, 14] });
                if (state.book !== null) drawBook({ key: state.book, backText: "Back to the pieces", on: { close: on.closeBook, open: on.openBook, tryExample: on.tryExample } });
                else if (state.piece) drawPiecePage(state, on);
                else drawPieceList(state, on);
            endGroup();
            return made;
        });
        area.setScrollTop(top);
        // WHY: the row that was pressed is gone, and the Tab key would start again from the top of the window
        if (hadFocus) column.place.elem.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
    };
    return column;
}

function drawPieceList(state, on) {
    Pieces.groups().forEach(({ name, keys }, index) => {
        VGroup({ width: "calc(100% + " + 2 * EDGE + "px)", height: "auto", align: "left top", gap: 0, clipContent: 0, css: { marginLeft: -EDGE + "px", marginTop: index ? "8px" : "0" } });
            word(textOf(name), { ...reading(13, 18), fontFamily: FONT.bold, textColor: colors.soft, css: { whiteSpace: "pre", margin: "0 0 6px " + EDGE + "px" } });
            keys.forEach(key => drawPieceRow(key, state, on, EDGE));
        endGroup();
    });
}

// Under the mouse a plus takes the place of the word: it puts the piece into the code without opening it.
// WHY the plus is not in the row: a button in a button is no button for a screen reader
function drawPieceRow(key, state, on, edge) {
    const { icon, word: codeWord, name } = Pieces.get(key);
    const height = sized(PIECE_ROW);
    const box = startBox({ width: "100%", height, position: "relative", shrink: 0, color: "transparent", clickable: 1, clipContent: 0, round: edge ? 0 : 4 });
        const row = HGroup({ left: 0, top: 0, width: "100%", height, align: "left center", gap: 12, padding: [edge, 0] });
            sign(icon, colors.soft, 18);
            Label({ width: "100%", height: "auto", shrink: 1, plainText: textOf(name), ...reading(14, 20), fontFamily: FONT.normal, textColor: colors.text, ellipsis: 1 });
            const lblWord = word(codeWord, { fontFamily: FONT.code, ...reading(12, 18), textColor: colors.soft });
        endGroup();
        const btnPlus = iconButton("plus", "Put it into my code", () => on.add(key), { width: PLUS, height: PLUS, style: {
            box: { color: colors.ground, borderColor: colors.line }, icon: { width: 14, height: 14, filter: "none", opacity: 1 },
        } });
    endBox();
    btnPlus.props({ left: "auto", right: edge ? edge - 4 : 0, top: (height - PLUS) / 2, opacity: 0 });
    btnPlus.elem.setAttribute("aria-label", tx("Put it into my code") + ": " + textOf(name));
    makePressable(row, () => on.openPiece(key));
    const paint = () => {
        const isAwake = box.isOver || btnPlus.elem.matches(":focus-visible");
        box.color = box.isOver ? colors.selected : "transparent";
        btnPlus.opacity = Number(isAwake);
        lblWord.opacity = Number(!isAwake);
    };
    box.onHoverChange((self, isOver) => {
        box.isOver = !!isOver;
        paint();
    });
    for (const type of ["focus", "blur"]) btnPlus.on(type, () => box.after(0, paint));
    return box;
}

// *** A PIECE THAT IS OPENED
function drawPiecePage(state, on) {
    const key = state.piece;
    const { icon, word: codeWord, name, next } = Pieces.get(key);
    const back = HGroup({ hug: 1, align: "left center", gap: 5, round: 3, clipContent: 0 });
        sign("back", colors.soft, 13);
        word(tx("Pieces"), { ...reading(13, 18), textColor: colors.soft });
    endGroup();
    makePressable(back, () => on.openPiece(""));
    HGroup({ width: "100%", height: "auto", align: "left center", gap: 9 });
        sign(icon, colors.text, 20);
        Label({ width: "100%", height: "auto", shrink: 1, plainText: textOf(name), ...reading(19, 26), fontFamily: FONT.bold, textColor: colors.text });
        word(codeWord, { fontFamily: FONT.code, ...reading(12, 18), textColor: colors.soft });
    endGroup();
    if (key === "picture") drawPictureChoice(state, on);
    else drawPieceTexts(key, on);
    drawPieceButtons(key, state, on);
    VGroup({ width: "100%", height: "auto", align: "left top", gap: 4, clipContent: 0, css: { marginTop: "10px" } });
        word(tx("What comes next"), { ...reading(13, 18), fontFamily: FONT.bold, textColor: colors.soft });
        drawPieceRow(next, state, on, 0);
    endGroup();
}

function drawPieceTexts(key, on) {
    const { about, look } = Pieces.get(key);
    about.forEach(text => sentence(textOf(text), { onWord: on.openBook }));
    // BOX: As it looks on the page, in its own size. It is only looked at
    const box = startBox({ width: "100%", height: LOOK.height, position: "relative", shrink: 0, round: 4, color: "whitesmoke", border: 1, borderColor: colors.line });
        startBox({ left: "calc(50% - " + LOOK.width / 2 + "px)", top: 0, ...LOOK, color: "transparent" });
            look(inLanguage);
        endBox();
    endBox();
    box.elem.inert = true;
    box.aria = { hidden: true };
    const { start, functions = [] } = Pieces.make(key, { code: "", place: { left: 40, top: 40 } });
    drawPieceCode([...start.slice(start[0].startsWith("//") ? 1 : 0), ...(functions.length ? [""] : []), ...functions.slice(1)]);
}

function drawPieceCode(lines) {
    Label({ width: "100%", height: "auto", text: CodeEditor.colorHtml(lines.join("\n"), CODE_LANGUAGE, styleName), fontFamily: FONT.code, ...reading(12, 19), textColor: colors.text, color: colors.ground,
        border: 1, borderColor: colors.grid, round: 4, padding: [11, 8], css: { whiteSpace: "pre-wrap", overflowWrap: "anywhere", boxSizing: "border-box" } });
}

function drawPieceButtons(key, state, on) {
    const line = state.onlyLine(key);
    if (line) {
        sentence(tx("Your code has it already. One is enough."), { ...reading(13, 20), textColor: colors.soft });
        button("Go to the line", () => on.goToLine(line));
        return;
    }
    HGroup({ width: "100%", height: "auto", align: "left center", gap: 8, wrap: 1, clipContent: 0 });
        button("Put it into my code", () => on.add(key), { icon: "plus", look: "primary" });
        if (key === "picture" && Pictures.isOwn(state.picture)) button("Delete", () => on.removePicture(state.picture), {
            icon: "trash", ask: state.isPictureUsed(state.picture) ? tx("A project shows this picture. Click again.") : tx("The picture is deleted. Click again."),
        });
    endGroup();
}

// *** THE GALLERY
function drawPictureChoice(state, on) {
    word(tx("Ready to use"), { ...reading(13, 18), fontFamily: FONT.bold, textColor: colors.soft });
    drawGallery(tx("Ready to use"), () => Pictures.shown().forEach(name => drawPictureTile(name, state, on)));
    word(tx("Yours"), { ...reading(13, 18), fontFamily: FONT.bold, textColor: colors.soft, css: { whiteSpace: "pre", marginTop: "6px" } });
    drawGallery(tx("Yours"), () => {
        Pictures.own().forEach(name => drawPictureTile(name, state, on));
        drawAddTile(on);
    });
    if (state.pictureFault) sentence(state.pictureFault, { ...reading(13, 20), textColor: colors.amber, role: "alert" });
    drawPieceCode(["imgName.load(\"" + state.picture + "\");"]);
}

function drawGallery(name, drawTiles) {
    const box = HGroup({ width: "100%", height: "auto", align: "left top", gap: 11, wrap: 1, clipContent: 0, role: "group", aria: { label: name } });
        drawTiles();
    endGroup();
    return box;
}

// The pictures are made for a light page, so their ground is light in the dark window too
function drawPictureTile(name, state, on) {
    const isChosen = name === state.picture;
    const box = startBox({ width: TILE, height: TILE, position: "relative", shrink: 0, round: 4, color: "whitesmoke", border: 1, borderColor: colors.line,
        boxShadow: isChosen ? "0 0 0 2px " + colors.side + ", 0 0 0 4px " + colors.focus : "none" });
        const icon = Icon({ left: 7, top: 7, width: TILE - 16, height: TILE - 16, css: { objectFit: "contain" } });
    endBox();
    icon.alt = "";
    Pictures.sourceOf(name).then(source => { if (icon.isRemoved != 1) icon.load(source); });
    makePressable(box, () => on.choosePicture(name));
    box.aria = { label: name.replace("images/", ""), pressed: isChosen };
    return box;
}

// INPUT: The files of the person. WHY hidden: the system draws it, and a picture can also be dropped on the tile
function drawAddTile(on) {
    const input = document.createElement("input");
    Object.assign(input, { type: "file", accept: PICTURE_FILES, tabIndex: -1 });
    input.setAttribute("aria-hidden", "true");
    input.style.display = "none";
    const take = files => { if (files?.length) on.addPicture(files[0]); };
    input.addEventListener("change", () => take(input.files));
    const box = HGroup({ width: 2 * TILE + 11, height: TILE, align: "center center", gap: 7, round: 4, shrink: 0, css: { border: "1px dashed " + colors.soft, boxSizing: "border-box" } });
        sign("plus", colors.text, 14);
        word(tx("Add yours"), { textColor: colors.text });
    endGroup();
    box.elem.append(input);
    makePressable(box, () => input.click());
    input.addEventListener("click", event => event.stopPropagation());
    box.on("dragover", (self, event) => event.preventDefault());
    box.on("drop", (self, event) => {
        event.preventDefault();
        take(event.dataTransfer?.files);
    });
    return box;
}
