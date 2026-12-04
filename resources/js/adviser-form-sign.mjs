const $ = id => document.getElementById(id);

const pad = $('signature-pad');
const ink = $('pdf-ink');
const pageCanvas = $('pdf-page');

const form = $('sign-form');
const submit = $('sign-submit');
const size = $('signature-size');

let doc;
let page = 1;
let strokes = [];
let active = null;
let location = null;
let rendering = false;
let ready = false;

/* =========================================
   ERROR MESSAGE
   ========================================= */

function message(msg) {

    $('sign-error').textContent = msg;

    $('sign-error').hidden = !msg;
}

/* =========================================
   SIGNATURE COORDINATES
   ========================================= */

function point(canvas, event) {

    const r = canvas.getBoundingClientRect();

    return [

        Math.max(
            0,
            Math.min(
                1,
                (event.clientX - r.left) / r.width
            )
        ),

        Math.max(
            0,
            Math.min(
                1,
                (event.clientY - r.top) / r.height
            )
        )

    ].map(x => +x.toFixed(5));
}

/* =========================================
   DRAW SIGNATURE
   ========================================= */

function draw(ctx, x, y, w, h) {

    ctx.strokeStyle = '#19284a';

    ctx.lineWidth = Math.max(1, w * .006);

    ctx.lineCap = 'round';

    ctx.lineJoin = 'round';

    for (const stroke of strokes) {

        if (stroke.length < 2) continue;

        ctx.beginPath();

        ctx.moveTo(
            x + stroke[0][0] * w,
            y + stroke[0][1] * h
        );

        for (const p of stroke.slice(1)) {

            ctx.lineTo(
                x + p[0] * w,
                y + p[1] * h
            );
        }

        ctx.stroke();
    }
}

/* =========================================
   REFRESH SIGNATURE PREVIEW
   ========================================= */

function refresh() {

    const pctx = pad.getContext('2d');

    pctx.clearRect(
        0,
        0,
        pad.width,
        pad.height
    );

    draw(
        pctx,
        0,
        0,
        pad.width,
        pad.height
    );

    const ctx = ink.getContext('2d');

    ctx.clearRect(
        0,
        0,
        ink.width,
        ink.height
    );

    if (location && location.page === page) {

        const w =
            ink.width * Number(size.value) / 100;

        const h = w / 3;

        location.x = Math.max(
            0,
            Math.min(
                location.x,
                1 - w / ink.width
            )
        );

        location.y = Math.max(
            0,
            Math.min(
                location.y,
                1 - h / ink.height
            )
        );

        ctx.strokeStyle = '#8b81cf';

        ctx.lineWidth = 2;

        ctx.setLineDash([5, 4]);

        ctx.strokeRect(
            location.x * ink.width,
            location.y * ink.height,
            w,
            h
        );

        ctx.setLineDash([]);

        draw(
            ctx,
            location.x * ink.width,
            location.y * ink.height,
            w,
            h
        );
    }

    $('size-label').textContent =
        size.value + '%';

    $('placement-label').textContent =
        location
            ? `Signature positioned on page ${location.page}.`
            : 'Click the PDF to position the signature.';

    submit.disabled = !(
        ready &&
        !rendering &&
        location &&
        location.page === page &&
        strokes.some(s => s.length >= 2)
    );
}

/* =========================================
   SIGNATURE PAD EVENTS
   ========================================= */

pad.addEventListener('pointerdown', e => {

    if (
        active !== null ||
        strokes.length >= 80
    ) return;

    e.preventDefault();

    pad.setPointerCapture(e.pointerId);

    active = e.pointerId;

    strokes.push([
        point(pad, e)
    ]);

    refresh();
});

pad.addEventListener('pointermove', e => {

    if (active !== e.pointerId) return;

    const s = strokes.at(-1);

    if (
        strokes.reduce(
            (n, s) => n + s.length,
            0
        ) >= 3400
    ) return;

    const p = point(pad, e);

    const prev = s.at(-1);

    if (
        Math.hypot(
            p[0] - prev[0],
            p[1] - prev[1]
        ) > .001
    ) {

        s.push(p);

        refresh();
    }
});

function end(e) {

    if (active !== e.pointerId) return;

    active = null;

    if (strokes.at(-1)?.length < 2) {

        strokes.pop();
    }

    refresh();
}

pad.addEventListener('pointerup', end);

pad.addEventListener('pointercancel', end);

pad.addEventListener('lostpointercapture', end);

/* =========================================
   CLEAR AND RESIZE SIGNATURE
   ========================================= */

$('clear').addEventListener('click', () => {

    strokes = [];

    active = null;

    refresh();
});

$('clear-location').addEventListener('click', () => {

    location = null;

    refresh();
});

size.addEventListener('input', refresh);

/* =========================================
   PLACE SIGNATURE ON PDF
   ========================================= */

ink.addEventListener('pointerdown', e => {

    if (!ready || rendering) return;

    const [x, y] = point(ink, e);

    location = {
        page,
        x,
        y
    };

    refresh();
});

/* =========================================
   PDF PAGE RENDERING
   ========================================= */

async function render(n) {

    if (!doc || rendering) return;

    rendering = true;

    ready = false;

    refresh();

    $('previous').disabled = true;

    $('next').disabled = true;

    try {

        const pdfPage = await doc.getPage(n);

        const base = pdfPage.getViewport({
            scale: 1
        });

        const view = pdfPage.getViewport({

            scale: Math.min(
                2,
                1200 / base.width
            )

        });

        pageCanvas.width = ink.width =
            Math.ceil(view.width);

        pageCanvas.height = ink.height =
            Math.ceil(view.height);

        await pdfPage.render({

            canvas: pageCanvas,

            canvasContext:
                pageCanvas.getContext('2d'),

            viewport: view

        }).promise;

        page = n;

        ready = true;

        $('page-label').textContent =
            `Page ${page} of ${doc.numPages}`;

        message('');

    } catch (e) {

        message(
            'Unable to preview this PDF: ' +
            e.message
        );

    } finally {

        rendering = false;

        $('previous').disabled = page <= 1;

        $('next').disabled =
            page >= doc.numPages;

        refresh();
    }
}

/* =========================================
   PDF PAGE NAVIGATION
   ========================================= */

$('previous').addEventListener(
    'click',
    () => render(page - 1)
);

$('next').addEventListener(
    'click',
    () => render(page + 1)
);

/* =========================================
   SUBMIT SIGNED PDF
   ========================================= */

form.addEventListener('submit', e => {

    if (
        submit.disabled ||
        !location ||
        !strokes.some(s => s.length >= 2)
    ) {

        e.preventDefault();

        return;
    }

    if (
        !confirm(
            'Sign this PDF and accept the adviser request?'
        )
    ) {

        e.preventDefault();

        return;
    }

    form.elements.page.value =
        location.page;

    form.elements.x.value =
        location.x;

    form.elements.y.value =
        location.y;

    form.elements.width.value =
        Number(size.value) / 100;

    form.elements.strokes.value =
        JSON.stringify(
            strokes.filter(s => s.length >= 2)
        );

    submit.disabled = true;

    submit.textContent = 'Signing PDF…';
});

/* =========================================
   INITIALIZE PDF.JS
   ========================================= */

try {

    const root = new URL(
        '../vendor/pdfjs/',
        import.meta.url
    );

    const pdfjs = await import(
        new URL(
            'build/pdf.mjs',
            root
        )
    );

    pdfjs.GlobalWorkerOptions.workerSrc =
        new URL(
            'build/pdf.worker.mjs',
            root
        ).href;

    doc = await pdfjs.getDocument({

        url: $('pdf-stage').dataset.url,

        isEvalSupported: false,

        enableXfa: false,

        cMapUrl: new URL(
            'cmaps/',
            root
        ).href,

        cMapPacked: true,

        standardFontDataUrl: new URL(
            'standard_fonts/',
            root
        ).href,

        wasmUrl: new URL(
            'wasm/',
            root
        ).href

    }).promise;

    await render(1);

} catch (e) {

    message(
        'Unable to load the PDF preview. ' +
        'Check the PDF.js installation and try again. ' +
        e.message
    );

    $('page-label').textContent =
        'Preview unavailable';
}
