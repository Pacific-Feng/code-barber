# Pinning behavior where the tests are thin

A characterization capture records what the code does now, so you can prove a consolidation did not change it. It does not judge whether the behavior is right; that is the point. Capture before the batch, compare after.

## Choose the narrowest observable output

Capture at the closest boundary that covers the code you will change:

| Code being changed | Capture |
|--------------------|---------|
| Pure function / helper | Its return value for a table of inputs, including empty, null, zero, negative, very large, unicode, locale-sensitive values |
| UI component | Rendered HTML (or DOM serialization) in each relevant state: empty, loading, normal, error, every mode or variant, narrow and wide viewport if the layout differs |
| HTTP endpoint | Status code, headers that matter, and the JSON body for representative requests, including error cases |
| CLI / script | stdout, stderr and exit code for representative arguments |
| Database-facing code | The rows written (or the SQL issued) for representative calls, against a disposable test database |
| Build output | The bundle or artifact listing, or a hash of output files that should not change |

## Edge inputs to include

Empty and null input, `"0"`, wrong root types, names special to the language (`__proto__`, `constructor`), float rounding and summation order, non-ASCII text, paths with spaces, invalid arguments, missing files, failing subcommands and every error path. For UI also hover, focus, keyboard order and the accessibility tree.

## Making captures comparable

- **Smoke a new harness** on one case, twice, and fix it before running the full set. It runs many times, so aim for under a minute: start servers and browsers once, run independent cases concurrently, and add no case that reaches nothing new. Give every run a timeout of a few times its normal length, so a hang costs seconds.
- **Remove nondeterminism first**: freeze time, seed random generators, sort unordered collections, strip generated ids, hashes of build artifacts and timestamps. Otherwise every comparison fails and the captures get ignored.
- **Delete a run's old output first**, so a crash cannot be read as the previous result.
- **Normalize only what is truly irrelevant**, and write down what you normalized. Whitespace inside HTML text nodes or attribute order may matter to the user; class name order usually does not, but check how styling is applied before assuming.
- **Prove the capture is stable**: run it twice on unchanged code and get identical results before trusting a difference. Use placeholders that cannot occur in real output when you normalize paths.
- **Restore a canary from a backup copy** kept outside the repo, never by checking out `HEAD`, which also discards uncommitted work in progress.
- **Compare byte for byte** after normalization. "Looks the same" is not a check.

## Techniques

- **UI**: with a test renderer (`@testing-library`, `react-test-renderer`, Vue Test Utils) render the component with fixed props and save `container.innerHTML`. For whole pages, drive one browser instance (Playwright, Puppeteer) against a local build with a mocked API, a fresh context per state (independent states may run concurrently, output sorted by state), wait for each state by selector, never a fixed sleep, and save the `outerHTML` of the region under change. Capture every mode the code has (select mode, editing mode, mobile width…) because a consolidation often breaks exactly one of them.
- **Logged-in pages without credentials** (pages that fetch data in the browser): intercept every API request by origin and path, not just one prefix (e.g. Playwright `page.route`), and answer from fixed fixture responses (JSON, empty or binary as the API does), the session or current-user response included; set any stored token the app reads at startup before the page loads. Let the app's own built assets load and block every other request. Fail the capture on any unanswered API request or uncaught page error, and assert each page shows its key content signed in, so two equally broken builds cannot match. Derive fixtures from the API client and its types, rich enough that every component has content. For writes, record and compare each request's method, URL, body and the headers that carry meaning (content type, auth). Pages that check the session on the server (SSR, HttpOnly cookies) need the server side mocked or a test environment instead; say what a real backend would still need to verify.
- **APIs**: record responses from a running local server with fixed seed data, or call the handler directly in a test.
- **Functions**: write a throwaway script that imports the function, runs the input table, and prints JSON.
- **Visual regressions**: HTML equality does not cover CSS. For any change to markup, class names or styles, also save each element's computed style (`getComputedStyle`, all properties, `::before` and `::after` included) and full-page screenshots per state and viewport, and compare pixels, never file hashes, after disabling animations and loading fonts. Run the capture twice on unchanged code first: browsers jitter anti-aliasing by a level or two, so measure that noise and allow only that, never a looser threshold. Include hover and focus states and the accessibility tree (`locator.ariaSnapshot()`).
- **Tooling**: if the project has no test runner or browser, use one already installed outside the repo, or one the approved setup plan downloaded into a scratch folder outside the repo; never download one later or outside the approved plan, and never add it to the project's dependencies. Without one, the target stays out of scope for Tiers 2 and 3 and goes under Decisions for you.

## Keep or throw away

Captures are scaffolding for the session. Store them outside the repo in a new folder with a unique name (`mktemp -d`), so that no other session shares it. At the end, offer to turn the valuable ones into real tests; adding tests is a separate change the user should choose.
