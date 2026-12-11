const ENDPOINT = 'https://api.oq-134b.site/validate-inputs';
const MAX_TEAM_SIZE = 6;

// Views
const builderView = document.getElementById('builder-view');
const resultView = document.getElementById('result-view');

// Builder elements
const form = document.getElementById('team-form');
const selects = form.querySelectorAll('select[name="slot"]');
const submitButton = document.getElementById('submit-button');
const statusMessage = document.getElementById('status');

// Result elements
const teamList = document.getElementById('team-list');
const resultMessage = document.getElementById('result-message');
const editButton = document.getElementById('edit-button');

// Pokémon name -> type, filled in by loadPokemon()
const pokemonTypes = new Map();

// Load /data/pokemon.json and add an <option> for each Pokémon to every select
async function loadPokemon() {
    const response = await fetch('/data/pokemon.json');
    if (!response.ok) {
        throw new Error(`Could not load Pokémon list (HTTP ${response.status}).`);
    }

    const pokemonList = await response.json();

    for (const pokemon of pokemonList) {
        pokemonTypes.set(pokemon.name, pokemon.type);
    }

    for (const select of selects) {
        for (const pokemon of pokemonList) {
            const option = document.createElement('option');
            option.value = pokemon.name;
            option.textContent = pokemon.name;
            select.append(option);
        }
    }
}

// Show builder view, hide result view, refill selects from team
function showBuilder(team = []) {
    resultView.hidden = true;
    builderView.hidden = false;

    selects.forEach((select, i) => {
        select.value = team[i] ?? '';
    });
}

// Show result view, hide builder view, list team, report duplicates
function showResult(team) {
    builderView.hidden = true;
    resultView.hidden = false;

    teamList.replaceChildren();
    for (const name of team) {
        const item = document.createElement('li');
        const type = pokemonTypes.get(name);
        item.textContent = type ? `${name} (${type})` : name;
        teamList.append(item);
    }

    const duplicates = findDuplicates(team);
    if (duplicates.length === 0) {
        resultMessage.textContent = 'No duplicates. Your team is good to go!';
    } else {
        const details = duplicates
            .map(({ name, count }) => `${name} appears ${count} times`)
            .join(', ');
        resultMessage.textContent = `Duplicates found: ${details}.`;
    }
}

// Return the names that appear more than once, with how many times
function findDuplicates(team) {
    const counts = {};
    for (const name of team) {
        counts[name] = (counts[name] ?? 0) + 1;
    }

    return Object.entries(counts)
        .filter(([, count]) => count > 1)
        .map(([name, count]) => ({ name, count }));
}

// Turn a ?team=A,B,C query string into ['A', 'B', 'C']
function teamFromURL() {
    const params = new URLSearchParams(location.search);
    const value = params.get('team');
    if (!value) {
        return [];
    }
    return value.split(',').map((name) => name.trim()).filter(Boolean);
}

// Turn ['A', 'B', 'C'] into a ?team=A,B,C URL
function urlForTeam(team) {
    return `${location.pathname}?team=${team.map(encodeURIComponent).join(',')}`;
}

// App-specific rules the endpoint doesn't check. Returns an error message or ''.
function checkTeam(team) {
    if (team.length === 0) {
        return 'Pick at least one Pokémon.';
    }
    if (team.length > MAX_TEAM_SIZE) {
        return `A team can have at most ${MAX_TEAM_SIZE} Pokémon.`;
    }
    const unknown = team.filter((name) => !pokemonTypes.has(name));
    if (unknown.length > 0) {
        return `Unknown Pokémon: ${unknown.join(', ')}.`;
    }
    return '';
}

// Read the URL (and history state) and show the matching view
function render() {
    statusMessage.textContent = '';
    const team = teamFromURL();

    if (team.length === 0) {
        showBuilder(history.state?.team ?? []);
        return;
    }

    const error = checkTeam(team);
    if (error) {
        showBuilder(team);
        statusMessage.textContent = error;
        return;
    }

    showResult(team);
}

// Form submit handler
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const team = Array.from(selects, (select) => select.value).filter(Boolean);

    const error = checkTeam(team);
    if (error) {
        statusMessage.textContent = error;
        return;
    }

    statusMessage.textContent = 'Checking your team...';
    submitButton.disabled = true;

    try {
        const response = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ inputs: { team } }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error ?? `Request failed (HTTP ${response.status}).`);
        }

        const validatedTeam = data.inputs.team;

        history.replaceState({ team: validatedTeam }, '');
        history.pushState(null, '', urlForTeam(validatedTeam));

        statusMessage.textContent = '';
        showResult(validatedTeam);
    } catch (error) {
        statusMessage.textContent = `Something went wrong: ${error.message} Please try again.`;
    } finally {
        submitButton.disabled = false;
    }
});

// Edit button: go back to the builder with the current team filled in
editButton.addEventListener('click', () => {
    const team = teamFromURL();
    history.pushState({ team }, '', location.pathname);
    statusMessage.textContent = '';
    showBuilder(team);
});

// Back/Forward: redraw the view for the new URL
window.addEventListener('popstate', render);

// Page load: fill the selects first, then show the view the URL asks for
loadPokemon()
    .then(render)
    .catch((err) => {
        showBuilder();
        statusMessage.textContent = err.message;
        submitButton.disabled = true;
    });
