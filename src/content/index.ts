
// Types-----------------------------------------------------------------------------
// Packages -------------------------------------------------------------------------
// Data -----------------------------------------------------------------------------
import { DEBUG, DETECTOR_MILLISECONDS, PROJECT_KEY, PROJECT_NAME } from "@/data/config";
// Components -----------------------------------------------------------------------
// Other ----------------------------------------------------------------------------
import { sleep } from "@/utils";



//______________________________________________________________________________________
// ===== File State =====


//______________________________________________________________________________________
// ===== Constants =====

const MAX_WIDTH = 380;



//______________________________________________________________________________________
// ===== Functions =====

const removeElementById = (id: string) => {
    const element = document.getElementById(id);
    if(!element) return;
    element.remove();
}

const injectCustomCSS_watch = async (from: string) => {
    const id = `${PROJECT_KEY}-watch`;

    if(DEBUG) console.log({ trace: `${PROJECT_NAME} > content/index.ts > injectCustomCSS_watch > ${from}` });

    removeElementById(id);
    await sleep(DETECTOR_MILLISECONDS);
    
    const pathname = window.location.pathname;
    if(pathname !== "/watch") return;

    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
        :root{
            --foreground: oklch(0.984 0.003 247.858); 
            --card: oklch(0.208 0.042 265.755);
            --card-foreground: oklch(0.984 0.003 247.858);
            --tw-ring-offset-shadow: 0 0 #0000;
            --tw-ring-shadow: 0 0 #0000;
            --tw-ring-color: oklch(0.984 0.003 247.858);
        }

        #secondary {
            max-width: ${MAX_WIDTH}px !important;
            position: relative !important;
        }

        #secondary-inner {
            max-width: ${MAX_WIDTH}px !important;
            position: fixed !important;
            top: 60px !important;
            z-index: 9999 !important;
        }

        #related {
        }

        div#contents.style-scope.ytd-item-section-renderer.style-scope.ytd-item-section-renderer{
            max-height: 85dvh !important;
            overflow: auto !important;
        }

        /* Card */
        yt-lockup-view-model.ytd-item-section-renderer.lockup.yt-lockup-view-model--wrapper {
            /* spacing */
            padding: 1rem;

            /* colors */
            background-color: var(--card) !important;
            color: var(--card-foreground) !important;

            /* border + ring */
            border-radius: 0.75rem;
            box-shadow:
                var(--tw-ring-offset-shadow),
                var(--tw-ring-shadow),
                inset 0 0 0 1px var(--tw-ring-color) !important;
        }

        /* group/card */
        yt-lockup-view-model.ytd-item-section-renderer.lockup.yt-lockup-view-model--wrapper {
            position: relative;
        }

        /* has card footer → remove bottom padding */
        yt-lockup-view-model.ytd-item-section-renderer.lockup.yt-lockup-view-model--wrapper:has([data-slot="card-footer"]) {
            padding-bottom: 0;
        }

        /* first child image → remove top padding */
        yt-lockup-view-model.ytd-item-section-renderer.lockup.yt-lockup-view-model--wrapper:has(> img:first-child) {
            padding-top: 0;
        }

        /* size=sm variants */
        yt-lockup-view-model.ytd-item-section-renderer.lockup.yt-lockup-view-model--wrapper[data-size="sm"] {
            gap: 0.75rem;
            padding-top: 0.75rem;
            padding-bottom: 0.75rem;
        }

        yt-lockup-view-model.ytd-item-section-renderer.lockup.yt-lockup-view-model--wrapper[data-size="sm"]:has([data-slot="card-footer"]) {
            padding-bottom: 0;
        }

        /* image rounding */
        yt-lockup-view-model.ytd-item-section-renderer.lockup.yt-lockup-view-model--wrapper * img:first-child {
            border-top-left-radius: 0.75rem;
            border-top-right-radius: 0.75rem;
        }

        yt-lockup-view-model.ytd-item-section-renderer.lockup.yt-lockup-view-model--wrapper * img:last-child {
            border-bottom-left-radius: 0.75rem;
            border-bottom-right-radius: 0.75rem;
        }

        /* Card Content */
        .yt-lockup-view-model--horizontal {
            flex-direction: column !important;
        }

        /* Thumbnail */
        .yt-lockup-view-model__content-image {
            width: 100%  !important;
        }

        /* Youtuber Name, Views, and time since posted */
        yt-content-metadata-view-model.yt-content-metadata-view-model {
            display: flex;
            flex-direction: row;
            place-content: space-between;
        }

        /* "New" Tag */
        .yt-content-metadata-view-model__metadata-row.yt-content-metadata-view-model__metadata-row--metadata-row-wrap {
            display: none;
        }
    `;
    document.head.appendChild(style);

    await sleep(DETECTOR_MILLISECONDS);
}



//______________________________________________________________________________________
// ===== On Load =====

window.onload = () => {
    if(DEBUG) console.log({ trace: `${PROJECT_NAME} > content/index.ts > onload` });
    injectCustomCSS_watch("onload");
};

window.navigation.addEventListener('navigate', () => {
    if(DEBUG) console.log({ trace: `${PROJECT_NAME} > content/index.ts > navigate` });
    injectCustomCSS_watch("navigate");
});

