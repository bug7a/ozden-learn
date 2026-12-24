// Bismillah
// own-screen.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// A project of the person's own that is open: the pieces at the left, and under the page what stands on it. Nothing is
// right or wrong here. The code, its page and the handbook are in workplace.js.
const OWN_PAGE = { width: 600, height: 420 };
const ownSource = () => ({ size: OWN_PAGE, folder: "handbook", pictures: Pictures.addresses });

function drawOwnScreen(root, id) {
    let piece = "";             // the key of the piece that is open, "": the list
    let picture = Pieces.FIRST_PICTURE;
    let pictureFault = "";
    let rows = [];              // what is on the page: page-side.js, and what the code says of it
    let overRow = null;         // the row under the mouse
    let newPlaces = [];         // of the pieces that are in the code and not on the page yet
    let list = null;
    let savedName = "";
    let saveFault = "";

    const place = createWorkplace(root, {
        code: Progress.ownOf(id).code, source: { ...ownSource(), tellsObjects: true },
        drawLeft: made => drawPiecesColumn({ on: {
            back: closeLesson, openBook: made.openBook, closeBook: made.closeBook, tryExample: made.tryExample, goToLine: line => place.codeColumn.goToLine(line),
            rename: name => Progress.setOwn(id, { name }),
            openPiece(key) {
                piece = key;
                pictureFault = "";
                refreshPieces();
            },
            add: addPiece,
            choosePicture(name) {
                picture = name;
                pictureFault = "";
                refreshPieces();
            },
            addPicture, removePicture,
        } }),
        drawUnder,
        on: {
            change() {
                Progress.setOwn(id, { code: place.code });
                savedName = saveFault = "";
            },
            shown() {
                newPlaces = [];
                overRow = null;
                if (piece && Pieces.get(piece).onlyOnce) refreshPieces();
            },
            objects: takeObjects,
            overObject: object => list?.showOver(object ? object.line : 0),
            refreshLeft: refreshPieces,
        },
    });
    const { codeColumn, leftColumn, resultColumn } = place;

    // *** THE PIECES
    function refreshPieces() {
        leftColumn.refresh({ book: place.book, piece, picture, pictureFault, onlyLine: key => Pieces.lineOfOnly(key, place.code), isPictureUsed });
    }

    function addPiece(key) {
        const line = Pieces.lineOfOnly(key, place.code);
        if (line) {
            codeColumn.goToLine(line);
            return;
        }
        place.leaveExample({ runs: true });
        const { size } = Pieces.get(key);
        const free = size ? FreePlace.find([...rows.flatMap(row => row.places), ...newPlaces], OWN_PAGE, size) : { left: 0, top: 0 };
        if (size) newPlaces.push({ ...free, ...size });
        const parts = Pieces.make(key, { code: place.code, place: free, picture });
        codeColumn.addPiece({ ...CodeInsert.add(place.code, parts, codeColumn.editor.cursorLine), name: parts.name });
        if (piece) refreshPieces();
    }

    async function addPicture(file) {
        try {
            picture = await Pictures.add(file);
            pictureFault = "";
        } catch (error) {
            pictureFault = tx("The picture could not be added: {reason}", { reason: String(error.message || error) });
        }
        if (root.isRemoved != 1) refreshPieces();
    }

    async function removePicture(name) {
        try {
            await Pictures.remove(name);
            picture = Pieces.FIRST_PICTURE;
            pictureFault = "";
        } catch (error) {
            pictureFault = tx("The picture could not be deleted: {reason}", { reason: String(error.message || error) });
        }
        if (root.isRemoved == 1) return;
        refreshPieces();
        place.run();
    }

    // *** WHAT IS ON THE PAGE
    function takeObjects(newRows) {
        if (place.example) return;
        const calls = CodeNumbers.find(place.code);
        rows = newRows.map(row => {
            const call = calls.find(({ line, endLine }) => row.line >= line && row.line <= endLine);
            return { ...row, name: call?.name || "", says: call ? call.values.map(({ prop }) => prop) : [] };
        });
        if (place.stop) return;
        // The first object brings the button that saves the page
        if (!list || list.hasObjects !== rows.length > 0) place.refreshUnder();
        else list.show(rows);
        const stillOver = overRow && rows.find(({ line }) => line === overRow.line);
        if (stillOver) place.showObjects(stillOver.places, stillOver.line);
    }

    // A row of the list on the page and in the code; null: none
    function showRow(row) {
        overRow = row;
        if (row) place.showObjects(row.places, row.line);
        else place.hideObjects();
    }

    function drawUnder() {
        return drawUnderParts({
            gap: 0,
            words() {
                list = drawObjectsList({ size: OWN_PAGE, room: resultColumn.under.width, on: {
                    over: showRow,
                    open: row => codeColumn.goToLine(row.line),
                } });
                list.hasObjects = rows.length > 0;
                list.room = resultColumn.under.width;
                list.show(rows);
            },
            note: savedName || saveFault ? drawSavedNote : null,
            left() {
                button("Save as a file", saveAsFile, { icon: "save", enabled: rows.length ? 1 : 0 });
                if (savedName && Backend.isDesktop) button("Show in the folder", showSavedFile, { icon: "folder" });
            },
        });
    }

    // GROUP: The name of the file, or why there is none
    function drawSavedNote(where) {
        HGroup({ ...where, align: "left center", gap: 8, role: "status" });
            sign(savedName ? "check" : "warning", savedName ? colors.green : colors.amber, 15);
            if (savedName) word(savedName, { fontFamily: FONT.code, ...reading(12, 18), shrink: 1, ellipsis: 1, css: { whiteSpace: "pre", minWidth: "0" } });
            word(savedName ? tx("is saved: it opens in every browser") : saveFault, { ...reading(12, 18), textColor: colors.soft, shrink: savedName ? 0 : 1, ellipsis: 1 });
        endGroup();
    }

    async function saveAsFile() {
        const result = await saveOwnProject(id);
        if (root.isRemoved == 1 || !result) return;
        savedName = result.name || "";
        saveFault = result.fault || "";
        place.refreshUnder();
    }

    async function showSavedFile() {
        try {
            await Backend.showSavedPage();
        } catch {
            if (root.isRemoved == 1) return;
            savedName = "";
            saveFault = tx("The file is not there any more");
            place.refreshUnder();
        }
    }

    // The list takes the sizes of its texts from its room
    root.onPageResize(() => { if (list && list.room !== resultColumn.under.width) place.refreshUnder(); });
    leftColumn.showName(Progress.ownOf(id).name);
    refreshPieces();
    place.refreshUnder();
    if (place.code === EMPTY_PAGE) codeColumn.placeCaret(...EMPTY_PAGE_CARET);
    else codeColumn.placeCaret(1, 1);
    place.run();
    // WHY not `own`: every object of basic.js has a function with that name
    root.ownProject = { codeColumn, piecesColumn: leftColumn, resultColumn, rows: () => rows, over: showRow };
}

// A project shows this picture of the person
const isPictureUsed = name => Progress.ownIds().some(id => Object.hasOwn(Pictures.usedIn(Progress.ownOf(id).code), name));

// { name }, { fault }, or null when the person gave it up
async function saveOwnProject(id) {
    await Progress.saveNow();
    const { name, code } = Progress.ownOf(id);
    try {
        const file = await PageFile.save({ name, code, pictures: Pictures.usedIn(code) });
        return file ? { name: file } : null;
    } catch (error) {
        return { fault: tx("The file could not be saved: {reason}", { reason: String(error.message || error) }) };
    }
}
