// Bismillah
// _safari.js · Ozden Learn v0.1
// Started Date: December 2026
// Webpage: https://bug7a.github.io/
// Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
// Licensed under the Apache License, Version 2.0
// SPDX-License-Identifier: Apache-2.0

// The Safari of this Mac for the checks (--browser safari), with the few functions of Puppeteer that they use.
// WHY not safaridriver: it needs a setting of Safari ("Allow remote automation") that is not ours to change. Here an ordinary
// tab is opened with `open`; the pages come through a server of this file, which puts a small agent into them. The agent asks
// for the next line to run and sends its answer. The address has a new port each time, so nothing of the person's is there.
//
// Safari comes to the front, its tabs open and close by themselves. A tab that can not close says so.

"use strict";

const http = require("http");
const { execFile } = require("child_process");

const AGENT = "/__agent/";
const LONGEST_WAIT = 20000;     // ms: a page that opens, an answer
const CLOSE_WAIT = 700;         // ms: a tab that closes says no more after it
const IDLE_PAGE = "<!DOCTYPE html><meta charset=utf-8><title>Ozden Learn</title><body style='font:16px system-ui;padding:40px'>The check of Ozden Learn is done here: this tab can be closed.</body>";

// Runs in the page, before its scripts
function agent(AGENT) {
    if (window !== window.top) return;
    const address = new URL(location.href);
    const given = address.searchParams.get("__tab");
    if (given) {
        sessionStorage.setItem("__tab", given);
        address.searchParams.delete("__tab");
        history.replaceState(null, "", address.href);
    }
    const tab = sessionStorage.getItem("__tab");
    // WHY keepalive: an answer still goes when its line has led to another page. It takes only 64 KB
    const send = (what, value = {}) => {
        const body = JSON.stringify({ tab, href: location.href, ...value });
        return fetch(AGENT + what, { method: "POST", body, keepalive: what === "answer" && body.length < 20000 }).then(answer => answer.json());
    };
    window.__agentCall = (name, args) => send("call", { name, args });
    const request = new XMLHttpRequest();
    request.open("GET", AGENT + "init?tab=" + tab, false);
    request.send();
    (0, eval)(request.responseText);
    const work = async () => {
        for (;;) {
            const { id, code, isOver } = await send("next");
            if (isOver) return;
            if (!id) continue;
            // WHY not awaited: a line that waits for something must not hold the next one
            Promise.resolve().then(() => (0, eval)(code)).then(value => ({ value }), error => ({ error: String(error?.message || error) })).then(answer => send("answer", { id, ...answer }));
        }
    };
    window.addEventListener("load", () => send("loaded").then(work));
}

async function launch() {
    const tabs = new Map();
    const requestListeners = new Set();
    let target = "";
    let numbers = 0;

    const server = http.createServer((request, response) => {
        const address = new URL(request.url, "http://" + request.headers.host);
        if (address.pathname.startsWith(AGENT)) {
            // A page that goes on breaks off what it was saying
            answerAgent(request, response, address).catch(error => { if (error.code !== "ECONNRESET") throw error; });
            return;
        }
        for (const listener of requestListeners) listener({ url: () => address.href });
        pass(request, response);
    });
    await new Promise(done => server.listen(0, "127.0.0.1", done));
    const origin = "http://127.0.0.1:" + server.address().port;

    // The page as the server of the check gives it, with the agent in it
    function pass(request, response) {
        const { hostname, port } = new URL(target);
        // WHY agent: false: a kept connection may be closed by the server just as it is used again (on a busy Mac), and a script
        // of the page did not come: the app stood without one of its lessons
        http.get({ hostname, port, path: request.url, agent: false }, answer => {
            const isPage = (answer.headers["content-type"] || "").startsWith("text/html");
            if (!isPage) {
                response.writeHead(answer.statusCode, answer.headers);
                answer.pipe(response);
                return;
            }
            const parts = [];
            answer.on("data", part => parts.push(part));
            answer.on("end", () => {
                const headers = { ...answer.headers };
                delete headers["content-length"];
                response.writeHead(answer.statusCode, headers);
                response.end(Buffer.concat(parts).toString("utf8").replace("<head>", "<head><script>(" + agent + ")(" + JSON.stringify(AGENT) + ")</script>"));
            });
        }).on("error", error => {
            console.log("Safari: a file did not come: " + request.url + " (" + error.message + ")");
            response.writeHead(502).end();
        });
    }

    async function answerAgent(request, response, address) {
        const reply = (value, type = "application/json") => {
            response.writeHead(200, { "Content-Type": type + "; charset=utf-8", "Cache-Control": "no-store" });
            response.end(value);
        };
        const what = address.pathname.slice(AGENT.length);
        if (what === "idle") return reply(IDLE_PAGE, "text/html");
        if (what === "init") return reply((tabs.get(address.searchParams.get("tab"))?.init || []).join("\n"), "text/javascript");
        let text = "";
        for await (const part of request) text += part;
        const { tab: key, href, ...message } = JSON.parse(text);
        const tab = tabs.get(key);
        if (!tab) return reply('{"isOver":true}');
        tab.href = href;
        if (what === "call") return reply(JSON.stringify(await tab.functions[message.name](...message.args) ?? null));
        if (what === "loaded") {
            tab.forget("the page has gone on");
            tab.waitsForLoad.splice(0).forEach(done => done());
        }
        if (what === "answer") tab.take(message);
        if (what !== "next") return reply("{}");
        tab.giveNext(reply, response);
    }

    const inTime = (promise, what, time = LONGEST_WAIT) => {
        let timer = 0;
        return Promise.race([promise, new Promise((done, fail) => { timer = setTimeout(() => fail(new Error("Safari: no " + what)), time); })]).finally(() => clearTimeout(timer));
    };

    function newPage() {
        const key = String(++numbers);
        const waiting = [];                 // the lines the page has not asked for yet
        const asked = new Map();            // the ones it has not answered yet
        let next = null;
        let isClosed = false;
        const tab = {
            href: "", init: [], functions: {}, waitsForLoad: [],
            forget(why) {
                for (const { fail, code } of asked.values()) fail(new Error(why + ", no answer to: " + code.replace(/\s+/g, " ").slice(0, 120)));
                asked.clear();
                next = null;
            },
            take({ id, value, error }) {
                const question = asked.get(id);
                asked.delete(id);
                if (error !== undefined) question?.fail(new Error(error));
                else question?.done(value);
            },
            giveNext(reply, response) {
                next = reply;
                response.on("close", () => { if (next === reply) next = null; });
                give();
            },
        };
        tabs.set(key, tab);
        const give = () => {
            if (!next || !waiting.length) return;
            const reply = next;
            next = null;
            reply(JSON.stringify(waiting.shift()));
        };
        const lineOf = (code, args) => typeof code === "string" ? code : "(" + code + ")(" + args.map(value => value === undefined ? "undefined" : JSON.stringify(value)).join(", ") + ")";
        const evaluate = (code, ...args) => {
            const id = String(++numbers);
            const line = lineOf(code, args);
            const answer = new Promise((done, fail) => asked.set(id, { done, fail, code: line }));
            waiting.push({ id, code: line });
            give();
            return answer;
        };
        const loaded = () => new Promise(done => tab.waitsForLoad.push(done));
        return {
            setViewport: async () => {},
            screenshot: async () => {},
            exposeFunction: async (name, run) => {
                tab.functions[name] = run;
                tab.init.push("window[" + JSON.stringify(name) + "] = (...args) => __agentCall(" + JSON.stringify(name) + ", args);");
            },
            evaluateOnNewDocument: async (code, ...args) => { tab.init.push(lineOf(code, args) + ";"); },
            async goto(url) {
                const address = new URL(url);
                target = address.origin;
                address.searchParams.set("__tab", key);
                const isLoaded = loaded();
                await new Promise((done, fail) => execFile("open", ["-a", "Safari", origin + address.pathname + address.search], error => error ? fail(error) : done()));
                await inTime(isLoaded, "page: " + url);
            },
            evaluate,
            addScriptTag: ({ content }) => evaluate("(0, eval)(" + JSON.stringify(content) + "); null"),
            async waitForFunction(code, { timeout = LONGEST_WAIT, polling = 50 } = {}, ...args) {
                const until = Date.now() + timeout;
                for (;;) {
                    if (await evaluate(code, ...args).then(value => !!value, () => false)) return;
                    if (Date.now() > until) throw new Error("Safari: it did not come in time");
                    await new Promise(done => setTimeout(done, polling));
                }
            },
            waitForNavigation: () => inTime(loaded(), "new page"),
            waitForRequest: (isIt, { timeout = LONGEST_WAIT } = {}) => {
                let listener = null;
                return inTime(new Promise(done => requestListeners.add(listener = request => { if (isIt(request)) done(request); })), "such request", timeout).finally(() => requestListeners.delete(listener));
            },
            url: () => tab.href,
            isClosed: () => isClosed,
            async close() {
                isClosed = true;
                // A tab with more than one page behind it can not close itself: it shows the last page of the check
                evaluate("setTimeout(() => { window.close(); setTimeout(() => location.replace(" + JSON.stringify(AGENT + "idle") + "), 400); }); null").catch(() => {});
                await new Promise(done => setTimeout(done, CLOSE_WAIT));
                tab.forget("the tab is closed");
                tabs.delete(key);
            },
        };
    }

    return {
        newPage: async () => newPage(),
        async close() {
            server.close();
            server.closeAllConnections();
        },
    };
}

module.exports = { launch };
