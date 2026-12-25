# The components of this copy

Made by `_make-standalone.sh` of js-components from the sources in `_sources.txt`: do not edit it, run the script
again. For each component: its params (a param left out takes its default), the functions of the object it
returns, its style packages (`styleName`) and the functions of the component that its header names. The
examples and the details are in the header of its source (`comp/<name>.js` of js-components).

## ScrollArea

`comp/scroll-area.js` v26.11

Params:

- `key: "0"`: Your name for this object: read it in a callback (self.key)
- `left: 0`: The place on a box (the page). In a group, the group places it.
- `top: 0`
- `width: "100%"`: "100%" in an HGroup: the width the other objects leave.
- `height: "100%"`: "100%" in a VGroup: the height the other objects leave.
- `align: "left top"`: The content, as in a VGroup: "center top", "center center" (in the middle while it fits)...
- `gap: 0`: px between the objects of the content
- `padding: 0`: Around the content, it scrolls with it: 40, [x, y] or [left, top, right, bottom]
- `scrollY: 1`: 1: it scrolls down.
- `scrollX: 0`: 1: it scrolls to the side too.
- `useScrollBar: 1`: 1: the ScrollBar of the kit, when basic/scroll-bar.js is loaded. (Only at create time)
- `onScroll: function (self)`: The content moved. (self.getScrollTop())
- `styleName: "light"`: "light", "dark", "minimal", "minimalDark" or a name added to ScrollArea.styles
- `style: { scrollBar }`: Light style package (default)

Functions: `setAlign(value)`, `setGap(value)`, `setPadding(value)`, `setScrollY(value)`, `setScrollX(value)`, `getScrollTop()`, `setScrollTop(value)`, `scrollToTop()`, `scrollToEnd()`, `scrollToObject(obj)`

Style packages: `light`, `dark`, `minimal`, `minimalDark`

## Tooltip

`comp/tooltip.js` v26.12

Params:

- `target: null`
- `hintText: ""`
- `hintPosition: "top"`: "top", "left", "bottom", "right"
- `lbl_fontSize: 12`
- `lbl_spaceX: 8`
- `lbl_spaceY: 3`
- `lbl_color: "rgba(255, 255, 255, 0.90)"`
- `lbl_textColor: "rgba(0, 0, 0, 0.85)"`
- `lbl_round: 3`
- `lbl_border: 1`
- `lbl_borderColor: "rgba(0, 0, 0, 0.9)"`
- `lbl_arrow: 0`: px: the side of the arrow (0: no arrow)
- `content: null`: function (bubble): its own objects in the bubble, in place of hintText
- `trigger: "hover"`: "hover": it follows the mouse; "click": a popover (it stays, its content can be clicked)
- `look: null`: Tooltip.BUBBLE_LOOK keys over the lbl_ ones (Ex: { shadow, padding: [16, 14], contentGap })
- `styleName: ""`: a look of Tooltip.looks under look ("minimal", "minimalDark"). "": the lbl_ params
- `scale: null`: every size of the bubble multiplied (Ex: 1.5); null: basic.uiScale when the bubble opens
- `visible: 0`

Functions: `setHintText(text)`, `hideHint()`, `setLbl_color(color)`

Of the component: `Tooltip.show(target, text, look, side = "top", content = null)`, `Tooltip.openPopover(target, content, look, side = "bottom", text = "", options = {})`, `Tooltip.closePopover()`

## SmartButton

`comp/smart-button.js` v26.12

Params:

- `key: "0"`
- `styleName: "ozden"`: the template (SmartButton.styles): "ozden" (the default) ... "ozden4", "pill", "outlined", "ozdenDark" ... "ozden4Dark", "light" (ozden2), "dark" (ozden2Dark), "minimal", "minimalDark", "minimalDanger", "minimalDangerDark"
- `tone: ""`: a color of the kit (SmartButton.tones): "white", "cyan", "orange", "yellow", "green", "blue", "cyanDark"..., "ink" / "inkDark" (minimal). "": the gray of the template. setTone()
- `width: "auto"`: an icon button (labelText: "") is a square
- `height: 44`: "auto": as high as its padding and content (an icon on top of a text is "auto")
- `labelText: "Button"`: "": an icon button
- `allowHtml: 0`: 1: labelText is HTML (only for your own texts)
- `iconFile: ""`: "": no icon (Ex: "../comp/smart-button/alert-black.png")
- `iconPosition: "left"`: "left", "top"
- `enabled: 1`: 0: gray, can not be pressed (set later with setEnabled)
- `ariaLabel: ""`: "": labelText is read. An icon button needs it (Ex: "Delete")
- `waiting: 0`: 1: it waits (set later with setWaiting)
- `waitingType: "clock"`: "clock" (the default wait) or "dots"
- `animated: 1`: 1: pressed it gets smaller and darker (style.press). setAnimated()
- `ripple: 0`: 1: a wave from the pressed point (it works with animated: 0 too). setRipple()
- `ask: ""`: "Click again to delete.": two clicks (the first one asks with an orange button and this text in a bubble). setAsk()
- `onBeforeClick: null`: function (self): false stops the press, with no ask either
- `onClick: function (self)`: Not called while waiting
- `onWaitingEnd: function (self)`: The wait ended (setWaiting(0))
- `style: { layout, icon, label, box, hover, ask, focus, disabled, press, ripple, waiting }`: ozden (the default template)

Functions: `setLabelText(text)`, `setIcon(file)`, `setAnimated(value)`, `setRipple(value)`, `setEnabled(value)`, `cancelAsk()`, `setAsk(text)`, `press()`, `setStyle(style)`, `setTone(toneName)`, `setWaiting(value, delay = 0)`

Style packages: `ozden`, `ozden2`, `ozden3`, `ozden4`, `pill`, `outlined`, `ozdenDark`, `ozden2Dark`, `ozden3Dark`, `ozden4Dark`, `light`, `dark`, `minimal`, `minimalDark`, `minimalDanger`, `minimalDangerDark`

Of the component: `SmartButton.createClockSvg(clockStyle)`

## ContextMenu

`comp/context-menu.js` v26.12

Params:

- `key: "0"`
- `items: []`: [{ text, key, iconFile, enabled, data, onClick }, "-", "Text"]
- `target: null`: An object (or a list of objects). The menu opens on it with the trigger. One object: the menu is removed with it.
- `trigger: "contextmenu"`: "contextmenu": Right click, "click": Left click
- `minWidth: 180`
- `maxWidth: 320`: Long texts are cut with "...". 0: No limit.
- `enabled: 1`
- `ariaLabel: "Menu"`
- `onClick: function (self, item, index)`: self.source: The object that opened the menu.
- `onOpen: function (self)`
- `onClose: function (self)`
- `onSideKey: function (self, direction)`: ArrowRight (1) / ArrowLeft (-1) that no submenu takes (MenuBar: the next menu)
- `parentMenu: null`: (inside) The menu of a submenu: it handles the keys and the clicks outside for it.
- `styleName: "light"`: "light" ("classic": its old name), "dark", "minimal", "minimalDark" or a name added to ContextMenu.styles
- `style: { menu, item, itemHover, confirm, disabled, icon, submenu, shortcut, separator }`: Light style package (default)

Functions: `setItems(items)`, `getItems()`, `getItemByKey(key)`, `setItemEnabled(key, enabled)`, `setItemChecked(key, checked)`, `openAt(x, y, source = null)`, `openWithEvent(event, source = null)`, `openBelow(obj)`, `close()`, `isOpen()`, `clickItem(index)`, `attachTo(obj, trigger)`, `detach(obj)`, `setEnabled(enabled)`, `closeSubmenu()`, `openBeside(rect)`, `hasActive()`, `activateFirst()`

Style packages: `light`, `dark`, `classic`, `minimal`, `minimalDark`

## ItemList

`comp/item-list.js` v26.12

Params:

- `key: "0"`: Your name for this object: read it in a callback (self.key)
- `width: 600`
- `height: 400`: "auto": grows with the rows (no scrolling)
- `items: []`: Strings or { key, text, description, iconFile, searchText, enabled }. A title row: { type: "section", text: "VIEWS" }
- `layout: "vertical"`: "vertical", "horizontal", "grid"
- `selection: "single"`: "single", "multiple", "none"
- `selectedKeys: []`: The keys selected at create time
- `scrollToSelected: 1`: 1: the list scrolls to the selected item at create time and after setSelected() / select()
- `createItemView: null`: function (item, row, self) { ... } Objects created here go into the row (instead of the icon and texts). Not called for a section.
- `createSectionView: null`: function (item, row, self) { ... } Your own section row (instead of its title)
- `animated: 0`: 1: addItem / removeItem move the rows (a new row fades in, a removed one fades out). setAnimated(0/1)
- `showSearch: 0`: 1: a search box over the list (comp/search-input.js SearchInput must be loaded)
- `searchParams: {}`: More params of the SearchInput. Ex: { placeholder: "Ara", searchIconFile: "../comp/search-input/search.svg" }
- `itemFilter: null`: function (item) { return true; } Only the items it accepts are shown (with the search). setItemFilter()
- `emptyText: "No items"`
- `noResultText: "No results"`
- `enabled: 1`
- `useScrollBar: 1`: basic/scroll-bar.js. 0: the scrollbar of the browser.
- `ariaLabel: "List"`
- `onItemClick: function (self, item, index, event)`
- `onChange: function (self, selectedItems)`: Not at create time, not by setItems(), not with silent: 1
- `styleName: "ozden"`: "ozden", "ozdenDark", "light", "dark", "gallery", "galleryDark", "minimal", "minimalDark" or a name added to ItemList.styles
- `style: { box, list, row, tile, section, hover, pressed, selected, disabled, focus, icon, title, desc, check, empty, search, scrollBar }`: The ozden style package (default)

Functions: `setItems(items)`, `getItems()`, `getItem(key)`, `getRow(key)`, `addItem(item, index = -1)`, `removeItem(key, silent = 0)`, `updateItem(key, changes = {})`, `getSelectedKeys()`, `getSelected()`, `setSelected(keys, silent = 0)`, `select(key, silent = 0)`, `unselect(key, silent = 0)`, `clearSelection(silent = 0)`, `search(text)`, `setItemFilter(fn)`, `setLayout(layout)`, `setSelection(selection)`, `setEnabled(enabled)`, `setAnimated(value)`, `scrollToItem(key)`, `focusItem(key)`, `forEach(func)`, `refresh()`, `setActiveKey(key)`

Style packages: `ozden`, `classic`, `ozdenDark`, `light`, `dark`, `gallery`, `galleryDark`, `minimal`, `minimalDark`

## CodeEditor

`comp/code-editor.js` v26.12

Params:

- `key: "0"`: Your name for this object: read it in a callback (self.key)
- `left: 0`
- `top: 0`
- `width: "100%"`
- `height: 320`
- `value: ""`: The text
- `language: "text"`: A name of CodeEditor.languages
- `tabSize: 4`: The spaces of one level
- `readOnly: 0`
- `showLineNumbers: 1`
- `wrapLines: 0`: 1: a long line goes on in the next row (0: the view scrolls sideways)
- `placeholder: ""`
- `ownUndo: 0`: 1: the editor keeps its own undo (for a page that opens and closes iframes: WebKit forgets the undo then)
- `changeDelay: 0`: ms: onChange waits for the typing to rest
- `ariaLabel: "Code"`
- `completionItems: []`: Code completion: [{ text, insertText, kind, description, parent }] (Ex: the tables and the columns of a database)
- `completeKeywords: 1`: The keywords of the language are in the list too, after the items
- `completeWhileTyping: 1`: The list opens by itself while typing. 0: only with Ctrl + Space
- `minCompletionLetters: 2`: The letters of a word that open it while typing
- `searchable: 1`: Ctrl (macOS: Cmd) + F opens the bar of find and replace. 0: the key is left to the page
- `findTexts: { find, replace, matchCase, wholeWord, previous,… }`: The texts of the bar of find and replace
- `onChange: function (self)`: self.value changed. (Not at create time, not with silent: 1)
- `onCursorChange: function (self)`: self.cursorLine, self.cursorColumn (from 1)
- `styleName: "light"`: "light", "dark", "minimal", "minimalDark" or a name added to CodeEditor.styles
- `style: { box, text, gutter, activeLine, selection, placeholder, scrollBar, completionList, completionRow, completionActive, completionMatch, completionNote, findBar, findField, findButton, findCount, found, renameMark, kinds }`: Light style package (default)

Functions: `getPlaceOf(lineNumber, column = 1)`, `getPositionAt(clientX, clientY)`, `createOverCode(makeObjects)`, `setValue(value, silent = 0)`, `getValue()`, `flushChange()`, `insertText(text)`, `undo()`, `redo()`, `startRename(places, length, onEnd = null)`, `endRename()`, `isRenaming()`, `getSelectedText()`, `setLanguage(language)`, `setReadOnly(value)`, `setShowLineNumbers(value)`, `setWrapLines(value)`, `getTopLine()`, `scrollToLine(lineNumber)`, `getReadingPlace()`, `setTabSize(size)`, `goToLine(lineNumber)`, `focusEditor()`, `setTheme(styleName)`, `setTextSize(fontSize, lineHeight = Math.round(fontSize * LINE_HEIGHT_OF_FONT)`, `setCompletionItems(items)`, `openCompletion()`, `closeCompletion()`, `isCompletionOpen()`, `openFind(withReplace = 0)`, `closeFind()`, `isFindOpen()`, `setFindText(text)`, `findNext()`, `findPrevious()`, `replaceFound(text = null)`, `replaceAllFound(text = null)`, `setSearchable(value)`

Style packages: `light`, `dark`, `minimal`, `minimalDark`

Of the component: `CodeEditor.colorHtml(text, language = "text", styleName = "light")`

## Tabs

`comp/tabs.js` v26.12

Params:

- `key: "0"`: Your name for this object: read it in a callback (self.key)
- `width: "auto"`
- `height: "auto"`
- `tabs: []`: [{ key, text, iconFile, count, badge, disabled, closable, selectedColor, selectedTextColor, selectedIconFile }] or ["A", "B"]
- `value: null`: Key of the active tab. null: the first enabled tab.
- `variant: "underline"`: "underline", "pill" (Only at create time)
- `vertical: 0`: 1: Tabs are stacked. (Only at create time)
- `fullWidth: 0`: 1: Tabs share the bar width equally. (Only at create time)
- `closable: 0`: 1: Every tab has a close (x) button. (A tab can also set its own "closable".)
- `addButton: 0`: 1: "+" button at the end of the bar.
- `showArrows: "auto"`: "auto": Arrow buttons when the tabs do not fit. 0: Never.
- `panels: 0`: 1: A content Box for every tab. (Only at create time)
- `panelHeight: "auto"`: Height of the panels area. Ex: 300 or "auto" (grows with the content)
- `useScrollBar: 1`: panelHeight a number: basic/scroll-bar.js on a taller panel (when it is loaded before). 0: no bar.
- `barWidth: 200`: vertical + panels: Width of the tab bar. (The panels take the rest.)
- `scale: null`: Multiplies every size. null: basic.uiScale (1, or 1 / page.zoom on a fitted page). (Only at create time)
- `enabled: 1`
- `ariaLabel: "Tabs"`
- `onChange: function (self)`: self.value, self.previousValue, self.getActiveTab()
- `onReselect: function (self)`: A click (or Enter / Space) on the active tab: self.value
- `onClose: function (self, tab)`: Return false to keep the tab.
- `onAdd: function (self)`
- `styleName: "light"`: "light" ("classic": its old name), "modern", "dark", "minimal", "minimalDark" or a name added to Tabs.styles
- `style: { bar, pillBar, tab, tabHover, tabActive, pillActive, tabDisabled, indicator, pillIndicator, icon, count, badge, close, addButton, arrow, focus, panel, scrollBar, disabled }`: Light style package (default)

Functions: `setValue(value, silent = 0)`, `getValue()`, `getActiveTab()`, `getTab(key)`, `getTabs()`, `getIndex(key = box.value)`, `setTabs(tabs, silent = 1)`, `addTab(tab, index = -1, silent = 1)`, `removeTab(key, silent = 0)`, `updateTab(key, changes)`, `setCount(key, count)`, `setBadge(key, badge = 1)`, `setTabEnabled(key, enabled)`, `setEnabled(enabled)`, `getPanel(key = box.value)`, `startPanel(key)`, `endPanel()`, `setPanelContent(key, createContent)`, `refresh()`, `focus()`

Style packages: `light`, `modern`, `dark`, `classic`, `minimal`, `minimalDark`

## TextField

`comp/text-field.js` v26.12

Params:

- `key: "0"`
- `styleName: "light"`: "light", "dark", "modern" ("classic": its old name), "modernDark", "ozden", "ozdenDark", "minimal", "minimalDark" or a name added to TextField.styles
- `type: "text"`
- `width: 350`
- `height: "auto"`
- `leftPadding: 20`
- `rightPadding: 60`
- `titleFontSize: 16`: THE SIZES (the minimal packages make them small)
- `inputFontSize: 20`
- `inputHeight: 40`: px: the row of the text
- `fieldPadding: 14`: px: over and under the title and the text (titlePosition "inside")
- `descriptionFontSize: 14`
- `titlePosition: "inside"`: "inside": the title in the field, over the text. "above": the title over the field (the field is only the row of the text). (Only at create time)
- `titleGap: 4`: px between the title and the field (titlePosition "above")
- `titleText: "INPUT NAME"`
- `placeholder: "input value"`
- `value: ""`
- `maxLength: 30`: 0: no limit (as TextAreaField)
- `showDescription: 0`
- `descriptionText: ""`
- `allowHtml: 0`: 1: titleText, descriptionText and unitText are HTML (only for your own texts)
- `backgroundColor: "#F6F6F6"`
- `focusBackgroundColor: "#F3F4E0"`
- `hoverBackgroundColor: ""`: the field under the mouse (not while it is selected). "": no change
- `lineColor: "#373836"`
- `focusLineColor: "#3D7A6B"`: the accent of the kit (#65A293 was 2.7 : 1 on the field)
- `backBorderColor: Black(0)`
- `focusBackBorderColor: Black(0)`
- `focusBackBorderWidth: 1`: px of the edge while the field is selected: 1 only the edge, 2 the edge and a 1 px line inside it
- `hoverBackBorderColor: ""`: the edge under the mouse (not while it is selected). "": no change
- `backBorderTopRound: 2`
- `backBorderBottomRound: 0`
- `titleTextColor: "#555555"`
- `titleBold: 0`: 1: the title in bold (opensans-bold)
- `titleLetterSpacing: ""`: "": normal. Ex: "0.06em"
- `inputTextColor: "#373836"`
- `inputColorScheme: ""`: "": the page's. "dark": the autofill colors of the browser stay dark (on a dark field)
- `placeholderColor: ""`: "": the color of the browser
- `descriptionTextColor: "#999999"`
- `warningBallBorderColor: "#373836"`
- `required: 0`
- `requiredText: "Required"`
- `requiredColor: "white"`
- `warningText: "Invalid value format"`
- `warningColor: "#E5885E"`
- `animatedWarningBall: 1`
- `warningBallType: "color"`: "color": colored ball, "icon": icon image
- `warningBallSize: 16`: px: the colored ball (warningBallType "color")
- `warningBallBorder: 2`: px: the edge of the colored ball (warningBallBorderColor)
- `warningBorderColor: ""`: the edge of the field while it shows a warning (not while typing). "": no change
- `warningIconSize: 20`
- `requiredIconFile: ""`: image path or data URI. "": built-in icon
- `warningIconFile: ""`: image path or data URI. "": built-in icon
- `requiredIconColor: "#373836"`: built-in required icon color (built-in warning icon uses warningColor)
- `tooltipStyle: { color, hintColor, textColor, border, borderColo… }`: The tooltip of the warning ball (required / warning text), and of the buttons of the field (the show password button of PasswordField)
- `selectStyle: { color, round, spacing, invertIconColor, listBac… }`: The select inside the field (the protocol of UrlField, a TinySelect) and its open list WHY a ground a little darker than the field (in every package but minimal): it shows that there is something to choose, and the space at the start of the select sits right on it (with no ground it looked pushed in).
- `showLeftBox: 0`
- `showRightBox: 0`
- `showUnit: 0`
- `createInput: 1`
- `unitText: ""`
- `unitStyle: { padding, color, textColor, round, fontSize }`
- `onFocus: function (self)`
- `onBlur: function (self)`
- `onChange: function (self)`: the user changed the text (not at create time, not by setValue())

Functions: `applyFormattedValueToInput(value)`, `checkIfInputIsRequiredAndEmpty()`, `isValid()`, `checkInputValue()`, `showWarningIfNotValid(isValid)`, `setTitleText(titleText)`, `setDescriptionText(descriptionText)`, `setMaxLength(count)`, `setPlaceholder(text)`, `setValue(value)`, `getValue()`, `paintFocus(isFocused)`, `applyTextColors(fieldElement)`, `setBackgroundColor(color)`, `setFocusBackgroundColor(color)`, `setLineColor(color)`, `setFocusLineColor(color)`, `setRequired(isRequired)`, `setRequiredText(text)`, `setWarningText(text)`, `setWarningColor(color)`, `setRequiredIcon(path)`, `setWarningIcon(path)`, `setUnitText(text)`, `focusFunc()`, `blurFunc()`, `inputFunc()`

Style packages: `light`, `dark`, `modern`, `modernDark`, `ozden`, `ozdenDark`, `classic`, `minimal`, `minimalDark`

## Dialog

`comp/dialog.js` v26.12

Params:

- `key: "0"`
- `width: 460`: the card (a number); a small screen: as wide as the screen
- `titleText: ""`
- `messageText: ""`
- `allowHtml: 0`: 1: the title and the message are HTML (only for your own texts)
- `fields: []`: [{ key, titleText, placeholder, value, required, maxLength, validate }]
- `content: null`: function (dialog) {}: objects in the body
- `buttons: []`: [{ text, type, key, iconFile, align, ask, ariaLabel, onClick }]
- `closeOnCover: 1`: a click on the cover closes it
- `closeOnEscape: 1`
- `autoOpen: 1`
- `removeOnClose: 1`: 0: close() only hides it; open() shows it again
- `useScrollBar: 1`: basic/scroll-bar.js on a long body (when it is loaded before). 0: no bar (basic.css hides the bar of the browser).
- `ariaLabel: ""`: when there is no title
- `variant: ""`: "": the buttons in a row at the bottom; "centered": the texts in the middle, the buttons one under the other
- `topIconFile: ""`: "centered": the icon at the top (a file, or an "<svg" text drawn with currentColor or LIGHT / STRONG)
- `topIconTone: ""`: "centered": "cyan", "orange", "yellow", "green", "blue": the circle and the icon in its tones; "": gray
- `scale: null`: every size multiplied (Ex: 1.5). null: basic.uiScale (1 / page.zoom on a page fitted with page.fit())
- `onOpen: function (self)`
- `onClose: function (self, reason, buttonKey)`: reason: "button", "escape", "cover", "api"
- `styleName: "ozden"`: "ozden", "ozdenDark", "light", "dark", "minimal", "minimalDark" or a name added to Dialog.styles
- `style: { cover, card, title, message, status, footer, fieldStyleName, centered, buttons, scrollBar }`: The ozden style package (default): the first dialog of smart-button-3-ozden.htm

Functions: `open()`, `close(reason = "api", buttonKey = "")`, `isOpen()`, `setBusy(busy, buttonKey = "")`, `isBusy()`, `setStatus(text, type = "info")`, `setTitleText(text)`, `setMessageText(text)`, `getValues()`, `getButton(key)`

Style packages: `ozden`, `ozdenDark`, `light`, `dark`, `minimal`, `minimalDark`

Of the component: `Dialog.confirm(params = {})`, `Dialog.alert(params = {})`, `Dialog.prompt(params = {})`

