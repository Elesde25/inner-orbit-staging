import {cards, decks, cardImage, reversalThemes} from './cards.js';
import {interpretSpread} from './reading-details.js';

const spreads = [
 {id:'daily', name:'Daily Compass', description:'One theme to notice as you go through the day.', positions:[
   ['Today’s focus','Consider how this theme might show up in an ordinary moment today.'],
 ]},
 {id:'three', name:'Past · Present · Path', description:'Trace what shaped a situation, where it stands, and a direction you can explore.', positions:[
   ['Past','Look for an influence still shaping your perspective.'],
   ['Present','Notice how the theme describes what you can work with now.'],
   ['Path','Consider a possible direction you could choose or test.'],
 ]},
 {id:'connection', name:'Connection Mirror', description:'Reflect on your part in a relationship and how to communicate with care.', positions:[
   ['What I bring','Notice the attitude or need you bring to this relationship.'],
   ['Our dynamic','Consider a pattern you could discuss or observe directly.'],
   ['What I can offer','Name a gesture, change, or boundary you can choose for yourself.'],
 ]},
 {id:'crossroads', name:'At the Crossroads', description:'Compare two options by looking at what each might ask of you.', positions:[
   ['What matters','Name the value you most want your choice to protect.'],
   ['First option','Consider what you might gain, give, or tend to on the first path.'],
   ['Second option','Consider what you might gain, give, or tend to on the second path.'],
   ['Next step','Look for a small way to test an assumption before committing.'],
 ]},
 {id:'craft', name:'Work & Calling', description:'Look at your strengths, the friction in your work, and one practical next move.', positions:[
   ['Current work','Name the theme present in your work or learning.'],
   ['Strength','Notice a resource or skill you might be underusing.'],
   ['Friction','Look for a constraint you can observe or address.'],
   ['Support','Consider where feedback, help, or time could come from.'],
   ['Next move','Translate the theme into a manageable experiment.'],
 ]},
 {id:'celtic', name:'Celtic Cross', description:'A traditional ten-card spread for a question with many layers.', positions:[
   ['Situation','Look for the central concern as it stands now.'],
   ['Crossing influence','Notice what complicates or strengthens the situation.'],
   ['Foundation','Consider a quieter influence beneath the surface.'],
   ['Recent past','Name an experience that continues to affect the present.'],
   ['Conscious aim','Consider what you are seeking or what occupies your attention.'],
   ['Near-term direction','Look for a plausible shift if current conditions continue.'],
   ['Your stance','Observe what this theme says about your approach.'],
   ['Surroundings','Consider an external condition you can verify or discuss.'],
   ['Hopes and fears','Name what you wish for and what you may be bracing against.'],
   ['Possible outcome','Treat this as a direction to examine in light of the previous cards.'],
 ]},
];
const element = (tag, classes, content) => {
 const node = document.createElement(tag);
 if (classes) node.className = classes;
 if (content !== undefined) node.textContent = content;
 return node;
};
const storageKey = 'inner-orbit.tarot.readings.v1';
const storage = {
 read(key, fallback) {
   try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
   catch { return fallback; }
 },
 write(key, value) {
   try { localStorage.setItem(key, JSON.stringify(value)); return true; }
   catch { return false; }
 },
};
// Saved readings keep their original card identities when older artwork is retired.
const replacementDecks = new Map([['illustrated','classic'],['journey','besancon'],['collins','vieville']]);
const getDeck = id => decks.find(item => item.id === (replacementDecks.get(id) ?? id)) ?? decks[0];
const getSpread = id => spreads.find(item => item.id === id) ?? spreads[1];
const mountedChambers = new WeakSet();

export function mountTarot(root) {
 if (mountedChambers.has(root)) return;
 mountedChambers.add(root);
 const byId = id => root.querySelector(`#${id}`);
 let deck = getDeck(storage.read('inner-orbit.tarot.deck.v1', decks[0].id));
 const displayName = (deckId,index) => getDeck(deckId).variants?.[index] ?? cards[index].name;
 let spread = spreads[1];
 let reading = null;
 let atlasLimit = 18;
 let detailTrigger = null;
 let entries = storage.read(storageKey, []);
 if (!Array.isArray(entries)) entries = [];

 function art(deckId, index, classes = '') {
  const img = element('img', classes);
  img.src = cardImage(deckId, index);
  img.alt = displayName(deckId,index);
  img.decoding = 'async';
  return img;
 }

 function radio(name, value, title, description, selected, image, onChange) {
  const label = element('label', 'choice');
  const input = element('input');
  input.type = 'radio';
  input.name = name;
  input.value = value;
  input.checked = selected;
  input.addEventListener('change', onChange);
  const content = element('span', 'choice-content');
  if (image) content.append(image);
  const copy = element('span', 'choice-copy');
  copy.append(element('strong','',title), element('small','',description));
  content.append(copy);
  label.append(input, content);
  return label;
 }

 for (const item of decks) {
  const preview = art(item.id, item.preview);
  preview.alt = '';
  byId('deck-options').append(radio('deck', item.id, item.name, item.description, deck === item, preview, () => {
    deck = item;
    storage.write('inner-orbit.tarot.deck.v1', deck.id);
    renderTable(reading ? `Next draw will use ${deck.name}.` : undefined);
    atlasLimit = 18;
    renderAtlas();
  }));
 }
 for (const item of spreads) {
  byId('spread-options').append(radio('spread', item.id, item.name,
    `${item.positions.length} ${item.positions.length === 1 ? 'card' : 'cards'} · ${item.description}`, spread === item, null, () => {
    spread = item;
    renderTable(reading ? `Next draw will use ${spread.name}.` : undefined);
  }));
 }

 function draw(count, allowReversed) {
  const pool = cards.map((_, i) => i);
  const sample = new Uint32Array(1);
  function randomBelow(limit) {
    const upper = Math.floor(2 ** 32 / limit) * limit;
    do { crypto.getRandomValues(sample); } while (sample[0] >= upper);
    return sample[0] % limit;
  }
  return Array.from({length:count}, () => {
    const [index] = pool.splice(randomBelow(pool.length), 1);
    return {index, reversed:allowReversed && randomBelow(2) === 1, revealed:false};
  });
 }

 function cardBack(deckId) {
  if (getDeck(deckId).back) {
    const img = element('img','deck-back');
    img.src = cardImage(deckId, 'back');
    img.alt = '';
    return img;
  }
  const back = element('span','card-back','✦');
  back.setAttribute('aria-hidden','true');
  return back;
 }

 function renderTable(note) {
  const heldSpread = reading ? getSpread(reading.spread) : spread;
  const heldDeck = reading ? getDeck(reading.deck) : deck;
  const ready = reading?.drawn.every(item => item.revealed) ?? false;
  const drawnCount = reading?.drawn.length ?? 0;
  const turned = reading?.drawn.filter(item => item.revealed).length ?? 0;
  byId('table-title').textContent = heldSpread.name;
  byId('table-deck').textContent = heldDeck.name;
  byId('table-description').textContent = heldSpread.description;
  byId('draw').textContent = reading ? 'Draw a new spread' : 'Draw cards';
  byId('reveal-all').hidden = !reading || ready;
  byId('clear').hidden = !reading;
  byId('status').textContent = note ?? (reading
    ? `${turned} of ${drawnCount} revealed.${turned === 0 ? ' Select a card to turn it over.' : ''}`
    : 'Shuffle and draw when you’re ready.');
  const container = byId('spread');
  container.className = `card-slots cards-${heldSpread.positions.length}`;
  container.replaceChildren();
  heldSpread.positions.forEach(([label, lens], position) => {
    const slot = element('article','slot');
    const pick = reading?.drawn[position];
    const heading = element('h4','slot-label',label);
    slot.append(heading);
    if (!pick) {
      const ghost = element('span','blank-card','✧');
      ghost.setAttribute('aria-hidden','true');
      slot.append(ghost);
    } else if (!pick.revealed) {
      const button = element('button','turn-card');
      button.type = 'button';
      button.dataset.turn = position;
      button.setAttribute('aria-label',`Reveal card for ${label}`);
      button.append(cardBack(heldDeck.id));
      button.addEventListener('click', () => {
        pick.revealed = true;
        renderTable();
        byId(`card-position-${position}`).focus({preventScroll:true});
      });
      slot.append(button);
    } else {
      const card = cards[pick.index];
      const name = displayName(heldDeck.id,pick.index);
      const button = element('button','face-button');
      button.id = `card-position-${position}`;
      button.type = 'button';
      button.setAttribute('aria-label',`View ${name}, ${pick.reversed ? 'reversed' : 'upright'}`);
      const img = art(heldDeck.id, pick.index, pick.reversed && heldDeck.id !== 'study' ? 'reversed' : '');
      button.append(img);
      button.addEventListener('click', () => openCard(heldDeck.id, pick.index, button));
      const copy = element('div','slot-copy');
      copy.append(element('h5','card-name',name),
        element('p','orientation',pick.reversed ? 'Reversed' : 'Upright'),
        element('p','card-meaning',pick.reversed ? card.reversed : card.upright),
        element('p','reading-lens',lens),
        element('p','card-prompt',card.prompt));
      slot.classList.add('is-revealed');
      slot.append(button, copy);
    }
    container.append(slot);
  });
  byId('interpretation').hidden = !ready;
  if (ready) renderInterpretation(heldSpread, heldDeck);
 }

 function renderInterpretation(heldSpread, heldDeck) {
  const selectedCards = reading.drawn.map(pick => ({
    ...cards[pick.index], ...pick, name:displayName(heldDeck.id,pick.index),
    theme:pick.reversed ? reversalThemes[pick.index] : cards[pick.index].theme,
  }));
  const interpretation = interpretSpread(heldSpread.id,selectedCards);
  byId('synthesis').textContent = interpretation.overview;
  byId('suit-pattern').hidden = !interpretation.pattern;
  byId('suit-pattern').textContent = interpretation.pattern;
  byId('reading-question').hidden = !reading.question;
  byId('reading-question').textContent = reading.question ? `Your question · ${reading.question}` : '';
  byId('reading-next-step').textContent = interpretation.nextStep;
  const detailItems = interpretation.details.map((detail,index) => {
    const item = element('li','card-reading');
    item.append(
      element('p','eyebrow',heldSpread.positions[index][0]),
      element('h5','',detail.name),
      element('p','orientation',detail.reversed ? 'Reversed' : 'Upright'),
      element('p','',detail.inPosition),
      element('p','',detail.close),
    );
    return item;
  });
  byId('card-readings').replaceChildren(...detailItems);
 }

 byId('draw').addEventListener('click', () => {
  reading = {
    id:crypto.randomUUID(), timestamp:Date.now(), deck:deck.id, spread:spread.id,
    question:byId('question').value.trim(), drawn:draw(spread.positions.length,byId('reversals').checked), reflection:'',
  };
  byId('reflection').value = '';
  byId('save-status').textContent = '';
  renderTable();
  byId('spread').querySelector('button').focus();
 });
 byId('reveal-all').addEventListener('click', () => {
  for (const item of reading.drawn) item.revealed = true;
  renderTable();
  byId('card-position-0').focus();
 });
 byId('clear').addEventListener('click', () => {
  reading = null;
  byId('reflection').value = '';
  byId('save-status').textContent = '';
  renderTable('Spread cleared.');
  byId('draw').focus();
 });
 byId('save').addEventListener('click', () => {
  const entry = {...reading, reflection:byId('reflection').value.trim()};
  const next = [entry,...entries.filter(item => item.id !== entry.id)].slice(0,100);
  if (!storage.write(storageKey,next)) {
    byId('save-status').textContent = 'This browser could not save the reading.';
    return;
  }
  entries = next;
  byId('save-status').textContent = 'Reading saved.';
  renderJournal();
  window.dispatchEvent(new CustomEvent('inner-orbit-activity', {detail:{activity:'tarot'}}));
 });

 function renderJournal() {
  byId('journal-count').textContent = entries.length;
  const list = byId('journal-entries');
  list.replaceChildren();
  if (!entries.length) list.append(element('p','','Saved readings will appear here.'));
  for (const entry of entries) {
    const item = element('article','journal-entry');
    const name = getSpread(entry.spread).name;
    const timestamp = new Date(entry.timestamp).toLocaleDateString(undefined,{dateStyle:'medium'});
    const open = element('button','text-button',`Open ${name}`);
    const remove = element('button','text-button','Delete');
    remove.setAttribute('aria-label',`Delete saved ${name} reading from ${timestamp}`);
    open.addEventListener('click', () => {
      reading = structuredClone(entry);
      byId('question').value = entry.question;
      byId('reflection').value = entry.reflection;
      byId('save-status').textContent = '';
      renderTable(replacementDecks.has(entry.deck)
        ? 'Saved reading opened with replacement deck artwork.'
        : 'Saved reading opened.');
      byId('table-title').focus();
    });
    remove.addEventListener('click', () => {
      const next = entries.filter(saved => saved.id !== entry.id);
      if (!storage.write(storageKey,next)) return;
      entries = next;
      renderJournal();
      byId('journal').querySelector('summary').focus();
    });
    const date = element('p','',`${timestamp} · ${getDeck(entry.deck).name}`);
    item.append(date,open,remove);
    list.append(item);
  }
 }

 function renderAtlas() {
  const query = byId('atlas-search').value.trim().toLocaleLowerCase();
  const group = byId('atlas-group').value;
  const matches = cards.map((card,index) => ({...card,index})).filter(card =>
    (!group || card.group === group) && `${card.name} ${displayName(deck.id,card.index)} ${card.theme}`.toLocaleLowerCase().includes(query));
  const grid = byId('atlas-grid');
  grid.replaceChildren();
  byId('atlas-count').textContent = `${matches.length} ${matches.length === 1 ? 'card' : 'cards'} · ${deck.name}`;
  matches.slice(0,atlasLimit).forEach(card => {
    const button = element('button','atlas-card');
    const img = art(deck.id,card.index);
    img.loading = 'lazy';
    img.alt = '';
    button.append(img,element('strong','',displayName(deck.id,card.index)),element('small','',card.theme));
    button.addEventListener('click',() => openCard(deck.id,card.index,button));
    grid.append(button);
  });
  byId('more').hidden = matches.length <= atlasLimit;
 }
 for (const name of ['atlas-search','atlas-group']) {
  byId(name).addEventListener(name === 'atlas-search' ? 'input' : 'change',() => {
    atlasLimit = 18;
    renderAtlas();
  });
 }
 byId('more').addEventListener('click', () => {
  const previous = atlasLimit;
  atlasLimit += 18;
  renderAtlas();
  byId('atlas-grid').children[previous]?.focus();
 });

 const dialog = byId('card-detail');
 function openCard(deckId,index,trigger) {
  const card = cards[index];
  const text = element('div','detail-copy');
  const name = displayName(deckId,index);
  const title = element('h3','',name);
  title.id = 'detail-title';
  text.append(element('p','eyebrow',card.group),title,element('p','detail-theme',name === card.name ? card.theme : `${card.name} counterpart · ${card.theme}`),
    element('h4','','Upright'),element('p','',card.upright),element('h4','','Reversed'),
    element('p','',card.reversed),element('h4','','Reflect'),element('p','',card.prompt));
  byId('detail-body').replaceChildren(art(deckId,index),text);
  detailTrigger = trigger;
  dialog.showModal();
 }
 byId('detail-close').addEventListener('click',() => dialog.close());
 dialog.addEventListener('close', () => detailTrigger?.focus({preventScroll:true}));

 renderTable();
 renderAtlas();
 renderJournal();
}
