class FactPanel extends HTMLElement {
    static observedAttributes = ['compact'];
    static COMPACT_LIMIT = 5;

    constructor() {
        super();
        this.facts = undefined;
        this.source = undefined;
        this.status = undefined;
    }

    render() {
        if (this.facts) {
            const detail = this.facts;
            const words = detail.split(' ');
            // Shorten the fact into 5 words
            this.content.textContent = 
                this.hasAttribute('compact') && words.length > FactPanel.COMPACT_LIMIT 
                ? words.splice(0,FactPanel.COMPACT_LIMIT).join(' ') + '...' : detail;
            this.source.hidden = this.hasAttribute('compact');
        }
    }

    async loadFact() {
        try {
            // Prompt loading status
            this.status.textContent = 'Status: Loading...';
            // Disable button to prevent multi-click while loading
            this.button.disabled = true;

            // Make a request
            const url = 'https://uselessfacts.jsph.pl/api/v2/facts/random?language=en';
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                },
            });

            // Handle response
            if (!response.ok) {
                throw new Error('FACTS NOT FOUND!');
            }

            // Obtain json
            const data = await response.json();

            // Type check data
            if (typeof data?.text !== 'string' || typeof data?.source !== 'string') {
                throw new Error('CAN\'T PARSE FACTS IN THE RESPONSE.');
            }

            // Load to fact fields
            this.source.textContent = `Source: ${data.source}`;
            this.facts = data.text;
            
            // Render the fact and source
            this.render();
            this.status.textContent = 'Status: Loaded.';
        } catch (error) {
            this.status.textContent = 'Status: Couldn\'t load a fact. Check your connection and try again.';
            console.error(error);
        } finally {
            this.button.disabled = false;
        }
    }

    connectedCallback() {
        // Create <h1> for header
        const header = document.createElement('h1');
        header.id = 'fact-header';
        header.textContent = 'Useless Facts';

        // Create <p> for content and source
        this.content = document.createElement('p');
        this.content.id = 'fact-content';
        this.source = document.createElement('p');
        this.source.id = 'fact-source';
        
        // Get fact of web api
        this.button = document.createElement('button');
        this.button.id = 'fact-button';
        this.button.textContent = 'Get Fact';
        this.button.addEventListener('click', () => {
            this.loadFact();
        });

        this.status = document.createElement('p');
        this.status.id = 'fact-status';
        this.status.setAttribute('role', 'status');

        // Append those elements into fact-panel's DOM
        const factPanel = document.querySelector('#fact');
        factPanel.appendChild(header);
        factPanel.appendChild(this.content);
        factPanel.appendChild(this.source);
        factPanel.appendChild(this.button);
        factPanel.appendChild(this.status);

        // Load first fact
        this.loadFact();
    }

    attributeChangedCallback(attr) {
        if (attr === 'compact' && this.content) {
            this.render();
        }
    }
}

customElements.define('fact-panel', FactPanel)