# Your data and privacy

Where Qalam saves your progress, how to back it up, what other HTML files can see, and what goes to Claude. Back to the [README](../README.md).

- [Where your progress is saved](#where-your-progress-is-saved)
- [Back up and restore](#back-up-and-restore)
- [Other files you open in Edge](#other-files-you-open-in-edge)
- [Your Claude key](#your-claude-key)
- [What Qalam sends to Claude](#what-qalam-sends-to-claude)
- [What Qalam keeps from your pages](#what-qalam-keeps-from-your-pages)

## Where your progress is saved

Progress, settings, and the review queue are saved in Edge on this device, not in the install folder. They survive updates and deleting the folder. They are lost if you clear Edge's site data, or if another HTML file changes them (see [Other files you open in Edge](#other-files-you-open-in-edge)).

Your progress lives in one Edge profile. The installer's shortcuts open that profile; [Which Edge profile it opens](install-windows.md#which-edge-profile-it-opens) explains how to check.

Pages opened from disk share one storage area, the `file://` origin. This was measured in Chrome, not yet in Edge on Windows. So moving or replacing the HTML file in another folder keeps your progress in the same Edge profile. Save first anyway when you move it.

## Back up and restore

In Settings, **Save my progress** downloads `qalam-progress-YYYY-MM-DD.json` with your course progress, review queue, settings, XP, streak days, Keep writing counts, and badges. **Load progress** reads it back, says what it will replace, and asks first.

Use it before updating Qalam, switching Edge profiles, clearing browsing data, or moving to another device. If your progress does not show after an update, choose Load progress and pick the file you saved.

This file is version 2. An older copy of Qalam refuses it ("saved by a newer version"), so update every copy of Qalam before you move progress between them. A version 1 file from an older copy still loads; it leaves your XP, badges, daily goal, and Motion setting on this device as they are. A file saved before Check words as I write existed leaves that setting and its pause as they are on this device.

The Claude API key is never written to the file.

## Other files you open in Edge

Every HTML file you open from disk in the same Edge profile shares Qalam's saved data. Such a file can read and change everything Qalam saves there:

- your progress, settings, and review queue
- your XP for each day with its goal and answer counts (which make your streak and level)
- your Keep writing counts and the new words it has shown you
- the badges you have earned and when
- which Course modules are open
- your Claude model, depth, and workspace ID
- from free write: the recurring mistakes, how many pages you have checked, when you checked each of the last 30 and how many mistakes each had, and the letters and words you last chose to practice

A Write about it page that Claude checks is added to that free write record too.

Qalam checks each saved value before it uses it, so a bad one is dropped instead of breaking a screen. Do not open HTML files you do not trust in this Edge profile.

## Your Claude key

Your Claude key is not in that saved data. Qalam keeps it in memory for the open Qalam window only. It does not save it in Edge's storage or in a progress file, so you paste it again each time you open or reload Qalam. Each time Qalam opens, it deletes any key an earlier version saved in Edge's storage.

If you pasted a real key into an earlier version, delete that key in the Console and create a new one. Give the key a low spend limit and an expiry.

The app calls the API straight from the browser with your own key, which is fine for a personal tool. A public release needs a small back end that holds the key and forwards requests, so users never see it.

## What Qalam sends to Claude

Qalam sends your key and a request to api.anthropic.com only when you tap Check with Claude, Try again after a check that did not go through, or Test connection.

- For Check with Claude and Try again in Free write, the request holds a picture of your ink, your optional "meant to write" text, and the short list of recurring patterns.
- In Write about it, the task and its cues take the place of that text.
- For Test connection, it holds a one-line test message.

The pen checks on the writing pad and the sentence line, You wrote included, run on the device and send nothing.

## What Qalam keeps from your pages

On this device Qalam keeps the recurring patterns, how many pages you have checked, when you checked each of the last 30 and how many mistakes each had, and the letters and words you last chose to practice. Apart from those practice words, it does not keep the text of your pages.
