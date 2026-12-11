# Portfolio Capstone: Build, Deploy, and Explain

## Run Static Site Generation

1. Check node version. Tested with **Node v22.17.1** (npm 10.9.2); Eleventy 3 requires Node 18 or newer.
```bash
node --version
```

2. Install eleventy:
```bash
npm install
```

3. Build (output goes to the `_site/` folder):
```bash
npx @11ty/eleventy
```

4. Preview, then open:
```bash
npx @11ty/eleventy --serve
```
- Home: http://localhost:8080/
- About Me: http://localhost:8080/about/
- Experiences: http://localhost:8080/experience/
- Projects: http://localhost:8080/project/
- Contact Me: http://localhost:8080/contact/
- Facts: http://localhost:8080/fact/
- Team Builder: http://localhost:8080/team-builder/

5. More info @ [Eleventy](https://www.11ty.dev/docs/)

## Rebuild Checks

Deployed site: https://cse134b-hw6-khoale.netlify.app/

### Part 1: Shared includes
The shared sections are `_includes/header.liquid` (navigation) and `_includes/footer.liquid`, included in every page with `{% include %}`. Editing either one and rebuilding updates all of these pages:
- [Home](https://cse134b-hw6-khoale.netlify.app/)
- [About Me](https://cse134b-hw6-khoale.netlify.app/about/)
- [Experiences](https://cse134b-hw6-khoale.netlify.app/experience/)
- [Projects](https://cse134b-hw6-khoale.netlify.app/project/)
- [Contact Me](https://cse134b-hw6-khoale.netlify.app/contact/)
- [Facts](https://cse134b-hw6-khoale.netlify.app/fact/)

### Part 2: Projects collection
The collection source is the `projects/` folder: one Markdown file per project, with its content in front matter. `_includes/project-list.liquid` builds the index, and `_includes/project-detail.liquid` is the shared detail template. Adding a new `.md` file to `projects/` and rebuilding updates:
- Index: [Projects](https://cse134b-hw6-khoale.netlify.app/project/)
- New detail page (the third entry added): [Portfolio Website](https://cse134b-hw6-khoale.netlify.app/projects/portfolio-site/)
- Other detail pages: [Simple Router](https://cse134b-hw6-khoale.netlify.app/projects/simple-router/), [Sliding Window TCP](https://cse134b-hw6-khoale.netlify.app/projects/sliding-window-tcp/)

## Portfolio Walkthrough

### Question 1 — Visitor Task and Design Decisions
- Who is your site for, and what is one task a visitor comes to do?
    - My portfolio site is for anyone who is interested, including recruiters, friends, and so on. Incoming visitors can figure out who I am, what experiences I have, and what I'm capable of doing. Users can also contact me through email, social media, or LinkedIn, and get some useless facts of the day.

- Starting at your deployed homepage, which links and controls would the visitor use?
    - The navigation bar is your friend after my welcome on the homepage. It links to my about page, my experiences, my projects, my contacts, and useless facts. Additionally, visitors can switch between light and dark themes.

- Why did you place the Web Component where you did? How does it help with that task?
    - I placed my web component on its own page because I want to have a full "canvas" to learn and play around without colliding with my previous works.

- Which files define the shared layout, page content, and component?
    - Any *.liquid files are the shared layout, 
    - *.html and *.md are the page contents, 
    - fact-panel.css, fact.js, fact.html and fact-panel.js are the component of my portfolio.

- What does the generator produce at build time? What happens in the browser when the visitor uses the component?
    - At build time, Eleventy combines each page with the shared header/footer includes and generates every page as static HTML in `_site`, including one detail page per project file and the project list on `/project/`.
    - In the browser, when `<fact-panel>` connects, it immediately fetches a fact from the Useless Facts API and updates its content without reloading. The "Get Fact" button fetches a new one, and the Compact button toggles the `compact` attribute, which the component observes to re-render.

### Question 2 — Testing and Failure Recovery
- Use your Part 3 checks to answer this question. Part 3 grades how the component works on your site. Part 4 grades how you explain that behavior and support it with evidence. On your deployed site, what did the visitor see when the request succeeded, when you blocked it, and when you unblocked it and retried? 
    - Successful requests show "Status: Loaded".
    - Failing requests show "Status: Couldn't load a fact. Check your connection and try again." when I blocked the URL. When I unblocked, requests are able to process and return a new useless fact with "Status: Loaded".

- What could the visitor still read or navigate to with JavaScript disabled? Point to the code or markup that handles those cases.
    - With JavaScript disabled, visitors can still read every page and use the navigation, because all pages are static HTML generated at build time.
    - On the Facts page, the `<noscript>` in `fact.html` shows a message asking visitors to enable JavaScript for live facts, and hides the Compact button.
    - The `<noscript>` in each page's `<head>` hides the theme toggle, since it needs JavaScript to work.

### Question 3 — Technical Explanation
A. Static Rendering
- Choose one of your collection detail pages. When is its HTML generated, and what can a visitor read before JavaScript runs?
    - I chose `/projects/simple-router/`. Its HTML is generated at build time: Eleventy takes `projects/simple-router.md`, fills its front matter into `project-detail.liquid`, and writes the finished page to `_site/projects/simple-router/index.html`. Because the HTML is complete before it reaches the browser, visitors can read the title, overview, features, tech used, and back link without any JavaScript.

### Question 4 — Respond to a Changed Requirement
- A. The API Is Frequently Unavailable. 

- How would you keep the page useful and make clear whether any displayed data is current? How would your component decide what to show when a request fails? 
    - Instead of depending on a live request every time, the component saves the last successful fact in localStorage. On each visit it tries one request. If it succeeds, it shows and saves the new fact. If the API is unavailable, there are 2 cases:
        - If the storage already has the previous data from last time, display it and let user know that the domain is unavailable and this is the last accessible data requesting from the domain.
        - If the storage has nothing, let user know the api is unavailable and come back the next time when we have the data.

- Explain both the design decision and the technical approach. What would change for the visitor or maintainer, and why? Which source files would you change, and what would the code, template, or data do differently? What tradeoff would the change introduce, and how would you test it? 
    - I'll store the last fetched fact in local storage for the next time the user visits so they can see the fact even if the API is unavailable. If the storage is empty to begin with, I can attempt to request once to get a fact to avoid the outage of the api in the future. In the future, if the data is large and complex, I can consider using IndexedDB or CacheAPI with a service worker. I would mainly modify the component JavaScript files to store an extra item which is a fact and a prefetch for the data. The tradeoff is more code, more storage, and more runtime. I can use the technique from Question 2 to block and unblock the API and check each case: if the API is blocked and a fact is saved, it shows the old fact and a message saying this fact may be outdated. With storage cleared (DevTools -> Application -> Local Storage), it should show the "unavailable, come back later" message. After unblocking, retry should load a fresh fact without reloading the page.

### Question 5 — Evaluate an AI Code Review
- Screenshots:
![Screenshot1](./images/p5-screenshot1.png)
![Screenshot2](./images/p5-screenshot2.png)

- What did the AI recommend? Point to the code in your repository that supports or contradicts its reasoning.
    - The AI recommends putting the repeated settings of my collection into a `.json` file to avoid repetition. This is supported by my code: the `tags` and `layout` lines are repeated in each file in `projects/`.

- Would you adopt, revise, or reject the suggestion? Why? What would you test before making the change?
    - I argue against this idea because the number of entries is small, so an extra `.json` file for this is overkill, and the repeated sections make it easier for the next developer to understand and to expect the consistency of the layout. However, a forgotten `layout` line would build a blank page, so I'd revisit this as the collection grows. If I adopted it, I'd rebuild and confirm all three project pages still have the layout and appear on the index.

## Extra Credit

### Pokémon Team Builder (SPA)
- Deployed SPA: https://cse134b-hw6-khoale.netlify.app/team-builder/
- Example shareable result URL: https://cse134b-hw6-khoale.netlify.app/team-builder/?team=Pikachu,Bulbasaur,Pikachu

Visitors pick up to 6 Pokémon and the app checks the team for duplicates. The page has two views, the builder (form) and the result, and JavaScript switches between them without reloading the page.

Files: `team-builder.html`, `scripts/team-builder.js`, `styles/team-builder.css`, `data/pokemon.json` (the Pokémon list, loaded with `fetch()`).

- **Submit handler:** `form.addEventListener('submit', ...)` in [scripts/team-builder.js](scripts/team-builder.js#L142-L180). It calls `event.preventDefault()`, reads the selected Pokémon, checks the app-specific rules (1–6 Pokémon, names from the list), shows "Checking your team...", and disables the button while the request is in flight.
- **What I pass to `fetch()`:** [scripts/team-builder.js](scripts/team-builder.js#L157-L161)
    - Method: `'POST'`
    - Headers: `{ 'Content-Type': 'application/json' }`
    - Body: `JSON.stringify({ inputs: { team } })`, for example `{"inputs":{"team":["Pikachu","Bulbasaur","Pikachu"]}}`
- **Checking the response:** if `response.ok` is false, the `error` message from the JSON is shown in the status area and the button is re-enabled so the visitor can retry. Network failures are caught the same way.
- **Code that updates the result:** on success, the handler takes `data.inputs.team` from the endpoint's response, pushes a shareable `?team=...` URL with `history.pushState`, and calls `showResult()` ([scripts/team-builder.js](scripts/team-builder.js#L56-L77)). `showResult()` hides the builder, lists each Pokémon, and uses `findDuplicates()` to report repeated picks.
- **Shareable URL, refresh, Back/Forward:** `render()` ([scripts/team-builder.js](scripts/team-builder.js#L122-L139)) reads `?team=` from the URL and shows the matching view. It runs on page load and on every `popstate`, so a pasted or refreshed result URL rebuilds the result from the URL without sending the POST again, and Back/Forward switch between the builder and the result. Going Back to the builder restores the previous picks.

**What would happen if I removed `preventDefault()`:** the browser would do a normal form submission. My form has no `action` or `method`, so it would do a GET to the same page with the picks in the query string (`?slot=Pikachu&slot=Bulbasaur...`) and do a full page reload. The page reload would interrupt my `fetch()` before it finishes, so the POST would never complete, the result view would never show, and the reloaded page would show the empty builder with the visitor's picks lost.