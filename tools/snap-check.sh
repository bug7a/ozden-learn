#!/bin/bash
# Bismillah
#
# snap-check.sh - Ozden Learn
# The steps of .github/workflows/snap.yml on an Ubuntu runner: the snap of snap/snapcraft.yaml installed as the store
# would give it (its GNOME runtime from the store) and tried on a virtual screen.
#
#     ./tools/snap-check.sh install FILE.snap   installs it (--dangerous: not from the store)
#     ./tools/snap-check.sh session             a virtual screen, a session bus (their variables go into $GITHUB_ENV,
#                                               for the next steps)
#     ./tools/snap-check.sh start               it must still run after 20 s; a second start must end by itself and call
#                                               the open window; what it keeps is in the common folder of the snap
#                                               (app.log, screen.png)
#     ./tools/snap-check.sh window-check        the snap built with --features window-check: it must print
#                                               WINDOW CHECK: ALL PASS (check.log)
#     ./tools/snap-check.sh denials             the denials of AppArmor for the snap
#
# Started Date: December 2026
# Webpage: https://bug7a.github.io/
#
# Copyright 2026 Bugra Ozden <bugra.ozden@gmail.com> (https://bug7a.github.io/)
# Licensed under the Apache License, Version 2.0
# SPDX-License-Identifier: Apache-2.0

set -euo pipefail

SNAP_NAME="ozden-learn"
KEPT="$HOME/snap/$SNAP_NAME/common/io.github.bug7a.ozden-learn"
SCREEN=":99"
WAIT_SECONDS=20
WINDOW_CHECK_SECONDS=900
INSTALL_TRIES=3
INSTALL_RETRY_SECONDS=20

# NAME VALUE: for this step, and for the next steps of the job
remember() {
    export "$1=$2"
    if [ -n "${GITHUB_ENV:-}" ]; then echo "$1=$2" >> "$GITHUB_ENV"; fi
}

fail() {
    echo "::error::$1"
    exit 1
}

install_snap() {
    # WHY tries: the store, which gives the GNOME runtime, sometimes does not answer in time (HTTP 408)
    local try
    for try in $(seq "$INSTALL_TRIES"); do
        if sudo snap install --dangerous "$1"; then break; fi
        if [ "$try" = "$INSTALL_TRIES" ]; then exit 1; fi
        echo "The install failed ($try of $INSTALL_TRIES); again in $INSTALL_RETRY_SECONDS s"
        sleep "$INSTALL_RETRY_SECONDS"
    done
    snap connections "$SNAP_NAME"
}

start_session() {
    local runtime
    runtime="/run/user/$(id -u)"
    if [ ! -d "$runtime" ]; then
        sudo install -d -m 700 -o "$(id -u)" -g "$(id -g)" "$runtime"
    fi
    remember XDG_RUNTIME_DIR "$runtime"
    # WHY this path: a snap reaches the session bus at /run/user/<uid>/bus (its /tmp is its own)
    if [ ! -S "$runtime/bus" ]; then
        dbus-daemon --session --address="unix:path=$runtime/bus" --fork
    fi
    remember DBUS_SESSION_BUS_ADDRESS "unix:path=$runtime/bus"
    # WHY no key file (-auth): the snap could not read one in /tmp
    setsid Xvfb "$SCREEN" -screen 0 1280x800x24 -nolisten tcp > /dev/null 2>&1 &
    sleep 2
    remember DISPLAY "$SCREEN"
}

save_screen() {
    xwd -root -silent -display "$DISPLAY" | convert xwd:- screen.png || echo "No picture of the screen"
}

start_app() {
    snap run "$SNAP_NAME" > app.log 2>&1 &
    sleep "$WAIT_SECONDS"
    echo "--- app.log"
    cat app.log
    pgrep -x "$SNAP_NAME" > /dev/null || fail "The app is not running after $WAIT_SECONDS s"
    save_screen

    timeout "$WAIT_SECONDS" snap run "$SNAP_NAME" || fail "The second start did not end by itself"
    sleep 2
    ls -la "$KEPT"
    [ "$(pgrep -xc "$SNAP_NAME")" = 1 ] || fail "Not one app runs after the second start"
    [ ! -e "$KEPT/come-forward" ] || fail "The open window did not take the call of the second start"
    echo "STARTED: the app runs, and a second start gives way to the open window"
}

window_check() {
    timeout "$WINDOW_CHECK_SECONDS" snap run "$SNAP_NAME" 2>&1 | tee check.log
    grep -q "WINDOW CHECK: ALL PASS" check.log
}

denials() {
    local found
    found="$(sudo journalctl -k --no-pager | grep 'apparmor="DENIED"' | grep "snap\.$SNAP_NAME\." || true)"
    if [ -z "$found" ]; then
        echo "No denial of AppArmor for the snap"
        return
    fi
    echo "$found"
}

case "${1:-}" in
    install)      install_snap "$2" ;;
    session)      start_session ;;
    start)        start_app ;;
    window-check) window_check ;;
    denials)      denials ;;
    *)            echo "Use: $0 install FILE.snap | session | start | window-check | denials" >&2; exit 1 ;;
esac
