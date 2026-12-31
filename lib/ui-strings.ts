// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  playFailure:"Playback failed. Try playing the MP4 again.", replyAddress:"Reply email", messageText:"Message",sendMessage:"Send message",sendingNow:"Sending…",sentMessage:"Your message was saved for support.",sendFailed:"Message not saved. Check your email and connection and try again.",pausedSales:"Paid plans are not available right now.",supportLink:"Contact support",skipMain:"Skip to content", siteMenu:"Menu", siteCredit:"Made with ShipSite.ai", commonQuestions:"Frequently asked questions",
  sampleTitle:"Sample: speech over music", sampleCredit:"John F. Kennedy’s inaugural address (public domain), with an original backing track.",trySample:"Try sample",sampleError:"Could not load the sample. Check your connection and retry.",chooseVideo:"Choose video", dropMP4:"or drop an MP4 here", freeHint:"Free on this device. Export up to 60 seconds.", noAudio:"Choose a video with an audio track.", badVideo:"Choose an MP4 with H.264 video and AAC audio.", invalidRange:"Choose up to 60 seconds within your video. Set the end after the start.", loadError:"The separation engine or model could not load. Check your connection and retry.", processError:"Could not separate this audio. Try another passage.", encoding:"Preparing MP4", encoderLoad:"The AAC encoder could not load. Check your connection and retry export.", exportError:"Could not create the MP4. Your mix is still here. Try again.", replaceVideo:"Replace video", startTime:"Start (seconds)", endTime:"End (seconds)", markEnd:"Set end here", markStart:"Set start here", separateNow:"Remove background music", moreMix:"Adjust mix", dialogueLevel:"Dialogue", musicLevel:"Music", effectsLevel:"Effects", suppress:"Remove music", restore:"Restore all", downloadMP4:"Download MP4", exportMP4:"Export MP4", exportQueued:"Your adjusted MP4 will download after separation.", changeRange:"Choose another passage", cancelJob:"Cancel",
  play:"Play", pause:"Pause", position:"Video position", original:"Original", adjusted:"Adjusted mix", adjustedPending:"Adjusted mix selected. Play it when separation finishes, or switch to Original now.", removed:"Removed audio", reading:"Reading audio", loading:"Loading separation model", splitting:"Separating dialogue, music and effects",
  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
