// Bismillah
// measures.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

"use strict";

// The numbers of the code on the page of the learner: lines with their number, in the color of the number in the code.
// They are drawn on a box over the page (overlay); scale is how small the page is shown. The page has light colors in
// both themes, so the measures take the ones of the light look.
const Measures = (function () {

    const INK = LOOKS.minimal.measure;
    const SPACE = 13;           // from the object to the line of its size
    const TICK = 9;
    const PLATE = 16;

    // objects: all that one line of the code has made. One of them shows its measures, many show what is different in each
    function draw(overlay, scale, objects, props, name) {
        if (objects.length === 1) drawObject(overlay, scale, objects[0], props, name);
        else drawMany(overlay, scale, objects);
    }

    // object: what page-side.js measured. props: the ones to show. name: its variable, or ""
    function drawObject(overlay, scale, object, props, name) {
        const [left, top, width, height, startLeft, startTop] = ["left", "top", "width", "height", "startLeft", "startTop"].map(key => object[key] * scale);
        const isLow = top + height + SPACE + PLATE > overlay.height;
        const across = isLow ? top - SPACE : top + height + SPACE;
        createIn(overlay, () => {
            Box({ left: left - 2, top: top - 2, width: width + 4, height: height + 4, color: "transparent", border: 2, borderColor: LOOKS.minimal.focus, round: 4 });
            if (props.includes("left")) drawAcross(startLeft, left, across, numberText(object.left - object.startLeft), INK.left);
            if (props.includes("top")) drawDown(left + width / 2, startTop, top - 3, numberText(object.top - object.startTop), INK.top);
            if (props.includes("width")) drawAcross(left, left + width, across, numberText(object.width), INK.size);
            if (props.includes("height")) drawDown(left + width + SPACE, top, top + height, numberText(object.height), INK.size);
            if (name && !isLow) Label({ left: left + width / 2, top: across + PLATE / 2 + 5, width: "auto", height: "auto", plainText: name, fontFamily: FONT.code, fontSize: 11, lineHeight: "15px", textColor: Black(.8),
                color: White(.88), round: 2, css: { transform: "translateX(-50%)", padding: "0 4px", whiteSpace: "pre" } });
        });
    }

    const numberText = value => String(Math.round(value * 100) / 100);

    function drawAcross(from, to, top, text, color) {
        const [first, last] = [Math.min(from, to), Math.max(from, to)];
        Box({ left: first, top, width: last - first, height: 1, color });
        Box({ left: first, top: top - 4, width: 1, height: TICK, color });
        Box({ left: Math.max(first, last - 1), top: top - 4, width: 1, height: TICK, color });
        drawText((first + last) / 2, top, text, color);
    }

    function drawDown(left, from, to, text, color) {
        const [first, last] = [Math.min(from, to), Math.max(from, to)];
        Box({ left, top: first, width: 1, height: last - first, color });
        Box({ left: left - 4, top: first, width: TICK, height: 1, color });
        Box({ left: left - 4, top: Math.max(first, last - 1), width: TICK, height: 1, color });
        drawText(left, (first + last) / 2, text, color);
    }

    function drawText(centerX, centerY, text, color, edge = 5) {
        Label({ left: centerX, top: centerY, width: "auto", height: PLATE, plainText: text, fontFamily: FONT.code, fontSize: 11, lineHeight: PLATE + "px",
            textColor: "#FFFFFF", color, round: 3, css: { transform: "translate(-50%, -50%)", padding: "0 " + edge + "px", whiteSpace: "pre" } });
    }

    // What a loop has made: a line around each; under it the number the loop gave to its left (beside it: to its top), and
    // from the edge of the page to the first one what all of them have in common
    function drawMany(overlay, scale, objects) {
        const first = objects[0];
        const differs = prop => objects.some(object => Math.abs(object[prop] - first[prop]) > .5);
        const isRow = differs("left") && !differs("top");
        const isStack = differs("top") && !differs("left");
        let lastEnd = -Infinity;
        createIn(overlay, () => {
            for (const object of objects) {
                const [left, top, width, height] = ["left", "top", "width", "height"].map(key => object[key] * scale);
                Box({ left: left - 2, top: top - 2, width: width + 4, height: height + 4, color: "transparent", border: 2, borderColor: LOOKS.minimal.focus, round: 4 });
                const text = numberText(isRow ? object.left - object.startLeft : object.top - object.startTop);
                const isAcross = isRow ? left + width / 2 - lastEnd > text.length * 7 : top + height / 2 - lastEnd > PLATE;
                if (!(isRow || isStack) || !isAcross) continue;
                if (isRow) drawText(left + width / 2, top + height + SPACE, text, INK.left, 2);
                else drawText(left + width + SPACE + 8, top + height / 2, text, INK.top, 2);
                lastEnd = isRow ? left + width / 2 : top + height / 2;
            }
            const [left, top, width, height, startLeft, startTop] = ["left", "top", "width", "height", "startLeft", "startTop"].map(key => first[key] * scale);
            if (!isRow) drawAcross(startLeft, left, top + height / 2, numberText(first.left - first.startLeft), INK.left);
            if (!isStack) drawDown(left + width / 2, startTop, top - 3, numberText(first.top - first.startTop), INK.top);
        });
    }

    // The room between two objects, under them: what a check has seen. gap: { from, to, top, text }
    function drawGap(overlay, scale, { from, to, top, text }) {
        createIn(overlay, () => {
            const line = top * scale + 6;
            Box({ left: from * scale, top: line, width: 1, height: 16, color: INK.left });
            if (to !== from) Box({ left: to * scale, top: line, width: 1, height: 16, color: INK.left });
            drawText((from + to) / 2 * scale, line + 24, text, INK.left);
        });
    }

    // Where the thing of the step will stand
    function drawGoal(overlay, scale, goal) {
        const [left, top, width, height] = ["left", "top", "width", "height"].map(key => goal[key] * scale);
        // WHY two: the dark dashes are seen on a light page, the light line between them on a dark one
        const frame = border => Box({ left, top, width, height, color: "transparent", round: 6, css: { border } });
        createIn(overlay, () => {
            frame("1.5px solid rgba(255,255,255,.6)");
            frame("1.5px dashed rgba(0,0,0,.42)");
        });
    }

    return { draw, drawGap, drawGoal };

})();
