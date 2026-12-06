(() => {
    const form = document.querySelector('.navbar-search');
    const input = document.getElementById('navbar-search-input');
    const dropdown = document.getElementById('search-suggestions');
    if (!form || !input || !dropdown) return;

    const suggestUrl = form.dataset.suggestUrl;
    const DEBOUNCE_MS = 300;
    const MIN_LENGTH = 2;

    let debounceTimer = null;
    let controller = null;
    let lastQuery = '';

    const hideDropdown = () => {
        dropdown.hidden = true;
        dropdown.innerHTML = '';
    };

    const renderResults = (results) => {
        dropdown.innerHTML = '';

        if (!results.length) {
            const empty = document.createElement('div');
            empty.className = 'search-suggestion-empty';
            empty.textContent = 'Ничего не найдено';
            dropdown.appendChild(empty);
            dropdown.hidden = false;
            return;
        }

        const fragment = document.createDocumentFragment();
        for (const item of results) {
            const link = document.createElement('a');
            link.className = 'search-suggestion-item';
            link.href = item.url;

            const title = document.createElement('div');
            title.className = 'search-suggestion-title';
            title.textContent = item.title;

            const snippet = document.createElement('div');
            snippet.className = 'search-suggestion-snippet';
            snippet.textContent = item.snippet;

            link.appendChild(title);
            link.appendChild(snippet);
            fragment.appendChild(link);
        }

        dropdown.appendChild(fragment);
        dropdown.hidden = false;
    };

    const fetchSuggestions = async (query) => {
        if (controller) {
            controller.abort();
        }
        controller = new AbortController();

        try {
            const url = `${suggestUrl}?q=${encodeURIComponent(query)}`;
            const response = await fetch(url, {
                headers: { Accept: 'application/json' },
                signal: controller.signal,
            });
            if (!response.ok) return;

            const data = await response.json();
            if (input.value.trim() === query) {
                renderResults(data.results || []);
            }
        } catch (err) {
            if (err.name !== 'AbortError') {
                hideDropdown();
            }
        }
    };

    input.addEventListener('input', () => {
        const query = input.value.trim();
        clearTimeout(debounceTimer);

        if (query.length < MIN_LENGTH) {
            if (controller) controller.abort();
            lastQuery = '';
            hideDropdown();
            return;
        }

        if (query === lastQuery) return;

        debounceTimer = setTimeout(() => {
            lastQuery = query;
            fetchSuggestions(query);
        }, DEBOUNCE_MS);
    });

    document.addEventListener('click', (event) => {
        if (!form.contains(event.target)) {
            hideDropdown();
        }
    });

    input.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            hideDropdown();
        }
    });
})();