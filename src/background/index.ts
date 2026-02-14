
export default chrome.runtime.onInstalled.addListener(() => {
    console.log({ trace: "background/index.ts: onInstalled" });
});