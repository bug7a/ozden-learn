// Bismillah
// objects-list.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// What is on the page of an own project: a row for each line of the code that makes something, its numbers in the colors
// they have in the code and on the page.
// WHY not DataTable: a row must tell when the mouse comes over it and when it leaves, for the page and the code beside it.
const NUMBER_WIDTHS = { left: 56, top: 48, width: 50, height: 52 };
const OBJECT_ROW = 28;
const OBJECT_EDGE = 8;
const NAME_ROOM = 80;           // of a name of ten letters

// The sizes in the list. WHY not sized(): with large texts in a narrow column the numbers would leave no room for the names
function listSizes(room) {
    const least = Object.values(NUMBER_WIDTHS).reduce((sum, width) => sum + width, 2 * OBJECT_EDGE + NAME_ROOM);
    const scale = Math.max(1, Math.min(textSize.scale, room / least));
    const inList = value => Math.round(value * scale);
    return { inList, text: (fontSize, lineHeight) => ({ fontSize: inList(fontSize), lineHeight: inList(lineHeight) + "px" }) };
}

// size: of the page. room: how wide the list is. on: { over(row or null), open(row) }. The answer has show(rows, isOn): rows: what page-side.js tells
// with { name, says } added: says: the measures the code gives itself
function drawObjectsList({ size, room, on }) {
    const sizes = listSizes(room);
    const list = VGroup({ width: "100%", height: "auto", align: "left top", gap: 0, clipContent: 0 });
        HGroup({ width: "100%", height: "auto", align: "left center" });
            word(tx("On the page"), { ...reading(15, 20), fontFamily: FONT.bold, css: { whiteSpace: "pre", flexGrow: 1 } });
            word(tx("page {width} × {height}", size), { ...reading(12, 18), textColor: colors.soft });
        endGroup();
        list.table = VGroup({ width: "100%", height: "auto", align: "left top", gap: 0, clipContent: 0, css: { marginTop: "6px" } });
        endGroup();
    endGroup();
    let drawn = "";
    let rowObjects = [];

    list.show = rows => {
        const shape = rows.map(({ line, kind, name }) => [line, kind, name].join(" ")).join("\n");
        if (shape !== drawn || !rows.length) {
            drawn = shape;
            list.table.children.slice().forEach(child => child.remove());
            rowObjects = createIn(list.table, () => drawRows(rows));
        }
        rowObjects.forEach((object, index) => object.showRow(rows[index]));
    };
    // The object that is under the mouse on the page
    list.showOver = line => rowObjects.forEach(object => object.showOver(object.row.line === line));

    function drawRows(rows) {
        if (!rows.length) {
            sentence(tx("Nothing yet. Take a piece from the left, or write your own code."), { textColor: colors.soft });
            return [];
        }
        HGroup({ width: "100%", height: sizes.inList(24), align: "left center", padding: [OBJECT_EDGE, 0], css: { borderBottom: "1px solid " + colors.grid } });
            word("", { css: { flexGrow: 1 } });
            for (const [prop, width] of Object.entries(NUMBER_WIDTHS)) word(prop, { width: sizes.inList(width), textAlign: "right", fontFamily: FONT.code, ...sizes.text(11, 16), textColor: measureColor(prop) });
        endGroup();
        return rows.map(row => drawObjectRow(row, sizes, on));
    }

    return list;
}

const measureColor = prop => colors.measure[prop] || colors.measure.size;

function drawObjectRow(row, sizes, on) {
    const box = HGroup({ width: "100%", height: sizes.inList(OBJECT_ROW), align: "left center", padding: [OBJECT_EDGE, 0], round: 4, clipContent: 0 });
        const lblName = word("", { fontFamily: FONT.code, ...sizes.text(12, 18), shrink: 1, ellipsis: 1, css: { whiteSpace: "pre", minWidth: "0" } });
        const lblMore = word("", { ...sizes.text(12, 18), textColor: colors.soft });
        Box({ width: 0, height: 1, color: "transparent", position: "relative", css: { flexGrow: 1 } });
        const numbers = Object.entries(NUMBER_WIDTHS).map(([prop, width]) => drawObjectNumber(prop, sizes.inList(width), sizes));
    endGroup();
    box.row = row;
    const paint = isOver => {
        box.color = isOver ? colors.selected : "transparent";
        numbers.forEach(number => number.paint(box.row, isOver));
    };
    box.showRow = newRow => {
        box.row = newRow;
        const { name, kind, count, isMissing } = newRow;
        lblName.plainText = name || (kind === "startBox" ? "Box" : kind);
        lblMore.plainText = isMissing ? "  " + tx("no picture") : count > 1 ? "  × " + count : "";
        lblMore.textColor = isMissing ? colors.amber : colors.soft;
        paint(box.isOver);
    };
    box.showOver = isOver => {
        box.isOver = isOver;
        paint(isOver);
    };
    const setOver = isOver => {
        box.showOver(isOver);
        on.over(isOver ? box.row : null);
    };
    makePressable(box, () => on.open(box.row));
    box.onHoverChange((self, isOver) => setOver(!!isOver));
    box.on("focus", () => { if (box.elem.matches(":focus-visible")) setOver(true); });
    box.on("blur", () => setOver(false));
    return box;
}

// A number the code does not say (the size of a text) is soft: basic.js has measured it
function drawObjectNumber(prop, width, sizes) {
    HGroup({ width, height: sizes.inList(18), align: "right center", shrink: 0, clipContent: 0 });
        const label = word("", { fontFamily: FONT.code, ...sizes.text(12, 16), round: 2, css: { whiteSpace: "pre", padding: "0 3px", marginRight: "-3px" } });
    endGroup();
    label.paint = ({ least, most, says }, isOver) => {
        const isInCode = says.includes(prop);
        const hasPlate = isOver && isInCode;
        const [from, to] = [least, most].map(place => Math.round(place[prop]));
        label.props({ plainText: from === to ? String(from) : from + "…" + to, color: hasPlate ? measureColor(prop) : "transparent", textColor: hasPlate ? colors.onInk : isInCode ? colors.text : colors.faint });
    };
    return label;
}
