(() => {
  const panel = document.querySelector('#directory');
  panel.innerHTML = `
    <input type="search" placeholder="Search tools" aria-label="Search tools">
    <select aria-label="Filter tools">
      <option value="">All tools</option>
      <option value="popular">Popular</option>
      <option value="saved">Favorites</option>
      <option value="recent">Recently opened</option>
    </select>
    <p role="status"></p>`;
  const [search, filter, status] = panel.children;
  const cards = [...document.querySelectorAll('.tool-card')];
  const sections = new Set(cards.map(card => card.parentElement.parentElement));
  const popular = ['Crystal Ball', 'Magic 8-Ball', 'Pendulum', 'Yes No Button', 'Coin Flip'];
  function read(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(value)) return value;
    } catch {}
    return [];
  }
  const saved = new Set(read('favoriteTools'));
  let recent = read('recentTools');
  function save(key, values) {
    try { localStorage.setItem(key, JSON.stringify([...values])); }
    catch { status.textContent = 'Storage unavailable. Changes are temporary.'; }
  }
  for (const section of sections) {
    const title = section.querySelector('h2').textContent.trim();
    filter.add(new Option(title, title));
    section.classList.add('tool-section');
    section.dataset.category = title;
  }
  const aliases = {
    'Coin Flip': 'toss heads tails',
    'Yes No Wheel': 'spin spinner',
    'Magic 8-Ball': '8ball eight ball',
    'Draw Lots': 'random draw raffle',
    'Yes No Button': 'yesno'
  };
  const normalize = value => value.toLowerCase().replace(/[^a-z0-9]/g, '');
  const empty = document.createElement('div');
  empty.className = 'empty-tools';
  empty.innerHTML = '<button type="button">Clear search and filters</button><p>Popular tools</p>';
  panel.after(empty);
  empty.querySelector('button').onclick = () => {
    search.value = filter.value = '';
    update();
    search.focus();
  };
  function render() {
    const query = search.value.trim().toLowerCase();
    const mode = filter.value;
    let count = 0;
    for (const card of cards) {
      const path = card.querySelector('a').pathname;
      const matches = !mode || mode === card.closest('.tool-section').dataset.category ||
        (mode === 'popular' && popular.includes(card.querySelector('h3').textContent.trim())) ||
        (mode === 'saved' && saved.has(path)) || (mode === 'recent' && recent.includes(path));
      card.hidden = !matches || !(card.textContent.toLowerCase().includes(query) ||
        (normalize(query) && card.dataset.terms.includes(normalize(query))));
      if (!card.hidden) count++;
    }
    for (const section of sections) section.hidden = !section.querySelector('.tool-card:not([hidden])');
    empty.hidden = count > 0;
    status.textContent = count ? count + (count === 1 ? ' tool' : ' tools') :
      query ? 'No matches. Try another name or filter.' :
      mode === 'saved' ? 'Select a star in All tools to add favorites.' : 'Open a tool from this page to see it here.';
  }
  for (const card of cards) {
    const link = card.querySelector('a');
    const path = link.pathname;
    const name = card.querySelector('h3').textContent.trim();
    card.dataset.terms = normalize(name) + ' ' + normalize(aliases[name] || '');
    if (popular.includes(name)) {
      const shortcut = document.createElement('a');
      shortcut.href = link.href;
      shortcut.textContent = name;
      shortcut.addEventListener('click', recordOpen);
      empty.append(shortcut);
    }
    const star = document.createElement('button');
    star.setAttribute('aria-label', 'Favorite ' + card.querySelector('h3').textContent.trim());
    function paint() {
      star.textContent = saved.has(path) ? '\u2605' : '\u2606';
      star.setAttribute('aria-pressed', String(saved.has(path)));
    }
    paint();
    card.prepend(star);
    star.onclick = () => {
      if (saved.has(path)) saved.delete(path);
      else saved.add(path);
      paint();
      render();
      if (card.hidden) filter.focus();
      save('favoriteTools', saved);
    };
    link.addEventListener('click', recordOpen);
    function recordOpen() {
      recent = [path, ...recent.filter(item => item !== path)].slice(0, 6);
      save('recentTools', recent);
      window.gtag?.('event', 'tool_click', {tool_path: path});
    }
  }
  function update() {
    render();
    history.replaceState({ ...history.state, directory: [search.value, filter.value] }, '');
  }
  const previous = history.state?.directory;
  if (previous) [search.value, filter.value] = previous;
  search.oninput = filter.onchange = update;
  window.addEventListener('pageshow', render);
  render();
})();
