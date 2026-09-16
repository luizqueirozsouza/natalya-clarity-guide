const form = document.querySelector('#filtros');
const catalog = document.querySelector('#catalogo');
if (form && catalog) {
  const cards = [...catalog.querySelectorAll('.property-card')];
  const controls = [...form.querySelectorAll('select')];
  form.hidden = false;
  const result = document.querySelector('#resultado');
  const empty = document.querySelector('#sem-resultados');
  const priceMatch = (value, range) => {
    if (!range) return true;
    if (range === 'consulta') return value === '';
    if (value === '') return false;
    const price = Number(value);
    if (range === 'ate-500') return price <= 500000;
    if (range === '500-1000') return price > 500000 && price <= 1000000;
    return price > 1000000;
  };
  function update(syncUrl = true) {
    const filters = Object.fromEntries(new FormData(form));
    const ordered = [...cards].sort((a, b) => {
      if (filters.ordem === 'area') return Number(b.dataset.area) - Number(a.dataset.area);
      if (['menor', 'maior'].includes(filters.ordem)) {
        if (a.dataset.preco === '') return b.dataset.preco === '' ? 0 : 1;
        if (b.dataset.preco === '') return -1;
        return (Number(a.dataset.preco) - Number(b.dataset.preco)) * (filters.ordem === 'menor' ? 1 : -1);
      }
      return cards.indexOf(a) - cards.indexOf(b);
    });
    let count = 0;
    ordered.forEach(card => {
      const data = card.dataset;
      const visible = (!filters.tipo || data.tipo === filters.tipo)
        && (!filters.bairro || data.bairro === filters.bairro)
        && (!filters.quartos || Number(data.quartos) >= Number(filters.quartos))
        && priceMatch(data.preco, filters.preco);
      card.hidden = !visible;
      if (visible) count++;
      catalog.append(card);
    });
    result.textContent = `${count} ${count === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}`;
    empty.hidden = count > 0;
    if (syncUrl) {
      const url = new URL(location.href);
      controls.forEach(control => {
        if (control.value && control.value !== 'destaques') url.searchParams.set(control.name, control.value);
        else url.searchParams.delete(control.name);
      });
      history.replaceState(null, '', url);
    }
  }
  function fromUrl() {
    const params = new URLSearchParams(location.search);
    controls.forEach(control => {
      const value = params.get(control.name);
      control.value = [...control.options].some(option => option.value === value) ? value : control.options[0].value;
    });
    update(false);
  }
  form.addEventListener('change', () => update());
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', () => { setTimeout(() => update(), 0); });
  window.addEventListener('popstate', fromUrl);
  fromUrl();
}
