class DogWidget extends HTMLElement {
  static get observedAttributes() {
    return ['mode', 'refresh'];
  }

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });

    this._mode = 'basic';
    this._refreshInterval = 10000;
    this._timer = null;

    this.render();
    this.fetchFact();
  }

  // attributeChangedCallback(name, oldValue, newValue) {
  //   if (oldValue === newValue) return;

  //   if (name === 'mode') {
  //     this._mode = newValue === 'auto' ? 'auto' : 'basic';
  //   } else if (name === 'refresh') {
  //     const val = parseInt(newValue);
  //     this._refreshInterval = isNaN(val) || val < 1 ? 10000 : val * 1000;
  //   }

  //   this.updateModeAndTimer();
  // }

  connectedCallback() {

    this.updateModeAndTimer();
  }

  disconnectedCallback() {
    this.clearTimer();
  }

  updateModeAndTimer() {
    this.clearTimer();

    if (this._mode === 'auto') {
      this.hideButton();
      this.startAutoRefresh();
    } else {
      this.showButton();
    }

    this.renderButton();
  }

  clearTimer() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  startAutoRefresh() {
    this._timer = setInterval(() => {
      this.fetchFact();
    }, this._refreshInterval);
  }

  async fetchFact() {
    try {
      this.showLoading();
      const response = await fetch('https://dogapi.dog/api/v2/facts?limit=1');
      const data = await response.json();
      const fact = data.data[0].attributes.body;
      this.displayFact(fact);
    } catch (err) {
      this.displayFact('Не удалось загрузить факт о собачках &#10060;');
      console.error(err);
    }
  }

  showLoading() {
    this.shadow.querySelector('.fact').textContent = 'Загрузка...';
  }

  displayFact(text) {
    console.log('fact: ' + text);
    const factEl = this.shadow.querySelector('.fact');
    factEl.textContent = text;

    factEl.style.opacity = '0';
    factEl.style.transition = 'opacity 0.5s';
    requestAnimationFrame(() => {
      factEl.style.opacity = '1';
    });
  }

  handleRefreshClick = () => {
    console.log('Click button');
    this.fetchFact();
  };

  showButton() {
    const btn = this.shadow.querySelector('button');
    if (btn) btn.style.display = 'block';
  }

  hideButton() {
    const btn = this.shadow.querySelector('button');
    if (btn) btn.style.display = 'none';
  }

  renderButton() {
    console.log('render button');
    let button = this.shadow.querySelector('button');
    if (this._mode === 'basic') {
      if (!button) {
        button = document.createElement('button');
        button.textContent = 'Новый факт о собачках!';
        button.addEventListener('click', this.handleRefreshClick);
        this.shadow.appendChild(button);
      } else {
        button.style.display = 'block';
      }
    } else if (button) {
      button.style.display = 'none';
    }
  }

  render() {
    this.shadow.innerHTML = `
      <style>
        :host {
          --bg-color: #fffbe6;
          --text-color: #333;
          --font-size: 1.1rem;
          --border-radius: 16px;
          --padding: 24px;
          --accent-color: #ff6b6b;

          display: block;
          font-family: 'Segoe UI', sans-serif;
          max-width: 500px;
          margin: 2rem auto;
        }

        .card {
          background: var(--bg-color);
          color: var(--text-color);
          font-size: var(--font-size);
          padding: var(--padding);
          border-radius: var(--border-radius);
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          text-align: center;
          position: relative;
          overflow: hidden;
        }

        .card::before {
          content: "";
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(255,107,107,0.1) 0%, transparent 70%);
          pointer-events: none;
        }

        .fact {
          margin: 0;
          line-height: 1.6;
          opacity: 1;
          transition: opacity 0.5s ease;
        }

        button {
          margin-top: 20px;
          padding: 12px 24px;
          font-size: 1rem;
          background: var(--accent-color);
          color: white;
          border: none;
          border-radius: 50px;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 15px rgba(255,107,107,0.4);
        }

        button:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(255,107,107,0.6);
          background: #ff5252;
        }

        .paw {
          position: absolute;
          font-size: 3rem;
          opacity: 0.1;
          pointer-events: none;
        }

        .paw-left {
          bottom: 10px;
          left: 20px;
          transform: rotate(-30deg);
        }

        .paw-right {
          top: 10px;
          right: 30px;
          transform: rotate(20deg);
        }
      </style>

      <div class="card">
        <div class="paw paw-left">🐾</div>
        <div class="paw paw-right">🐾</div>
        <p class="fact">Загрузка...</p>
        <button style="display: none;">Новый факт о собачках</button>
      </div>
    `;

    if (this._mode === 'basic') {
      const btn = this.shadow.querySelector('button');
      btn.addEventListener('click', this.handleRefreshClick);
      btn.style.display = 'block';
    }
  }
}

customElements.define('dog-widget', DogWidget);