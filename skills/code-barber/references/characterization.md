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

- **Remove nondeterminism first**: freeze time, seed random generators, sort unordered collections, strip generated ids, hashes of build artifacts and timestamps. Otherwise every comparison fails and the captures get ignored.
- **Normalize only what is truly irrelevant**, and write down what you normalized. Whitespace inside HTML text nodes or attribute order may matter to the user; class name order usually does not, but check how styling is applied before assuming.
- **Prove the capture is stable**: run it twice on unchanged code and get identical results before trusting a difference. Use placeholders that cannot occur in real output when you normalize paths.
- **Compare byte for byte** after normalization. "Looks the same" is not a check.

## Techniques

- **UI**: with a test renderer (`@testing-library`, `react-test-renderer`, Vue Test Utils) render the component with fixed props and save `container.innerHTML`. For whole pages, drive a browser (Playwright, Puppeteer) against a local build with a mocked API, wait for the state, and save the `outerHTML` of the region under change. Capture every mode the code has (select mode, editing mode, mobile width…) because a consolidation often breaks exactly one of them.
- **APIs**: record responses from a running local server with fixed seed data, or call the handler directly in a test.
- **Functions**: write a throwaway script that imports the function, runs the input table, and prints JSON.
- **Visual regressions**: HTML equality does not cover CSS. For any change to markup, class names or styles, also save each element's computed style (`getComputedStyle`, all properties) and full-page screenshots per state and viewport, and compare pixels after disabling animations and loading fonts. Run the capture twice on unchanged code first: browsers jitter anti-aliasing by a level or two, so measure that noise and allow only that, never a looser threshold. Include hover and focus states and the accessibility tree (`locator.ariaSnapshot()`).
- **Tooling**: if the project has no test runner or browser, install what the harness needs in a scratch folder outside the repo rather than adding dependencies to the project.

## Keep or throw away

Captures are scaffolding for the session. Store them outside the repo or in a git-ignored folder. At the end, offer to turn the valuable ones into real tests; adding tests is a separate change the user should choose.
