const root = document.documentElement
const theme = document.querySelector('#theme')
function syncTheme() {
  const dark = root.dataset.theme === 'dark'
  theme.setAttribute('aria-pressed', dark)
  theme.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon')
}
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem('theme', root.dataset.theme) } catch {}
  syncTheme()
}
syncTheme()

const sections = Array.from(document.querySelectorAll('section'))
const nav = document.querySelectorAll('nav a')
function highlight() {
  const bottom = window.scrollY > 0 && window.scrollY + innerHeight >= root.scrollHeight - 2
  const atPreprints = location.hash === '#preprints' && document.querySelector('#preprints').getBoundingClientRect().top >= 75
  const current = bottom ? sections.at(atPreprints ? -2 : -1) : sections.filter(s => s.getBoundingClientRect().top <= 110).at(-1) || sections[0]
  for (const a of nav) {
    if (a.hash === '#' + current.id) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  }
}
addEventListener('scroll', highlight, { passive:true })
addEventListener('resize', highlight)
addEventListener('hashchange', highlight)
highlight()

const dialog = document.querySelector('dialog')
const copy = dialog.querySelector('#copy')
const pre = dialog.querySelector('pre')
dialog.querySelector('#close').onclick = () => dialog.close()
dialog.onclick = e => { if (e.target === dialog && !dialog.matches(':hover')) dialog.close() }
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(pre.textContent)
    copy.textContent = 'Copied!'
  } catch {
    const selection = window.getSelection()
    selection.selectAllChildren(pre)
    copy.textContent = 'Selected — press Ctrl+C or ⌘C'
  }
}
function citation(article) {
  const { key, arxiv, book, doi, pages, year } = article.dataset
  const title = article.querySelector('h3').textContent.replace('³', '$^3$')
  const author = article.querySelector('.authors').textContent.replaceAll('*','').replaceAll('\u00a0',' ').split(', ').join(' and ')
  const fields = arxiv ? { journal: 'arXiv preprint arXiv:' + arxiv, url:'https://arxiv.org/abs/' + arxiv } :
    { booktitle:book, pages, doi }
  const rows = Object.entries({ title:'{' + title + '}', author, year, ...fields })
    .filter(([,v]) => v).map(([k,v]) => '  '+k+' = {'+v+'}')
  return '@'+(arxiv ? 'article' : 'inproceedings')+'{'+ key + ',\n' + rows.join(',\n') + '\n}'
}
for (const article of document.querySelectorAll('article[data-key]')) {
  const button = document.createElement('button')
  button.textContent = 'BibTeX'
  button.setAttribute('aria-haspopup','dialog')
  button.onclick = () => {
    pre.textContent = citation(article)
    copy.textContent = 'Copy citation'
    dialog.showModal()
  }
  article.querySelector('.links').append(button)
}

const viewer = document.querySelector('#viewer')
const zoom = viewer.querySelector('.canvas button')
const largeImage = zoom.querySelector('img')
viewer.querySelector('.heading button').onclick = () => viewer.close()
viewer.onclick = e => {
  if (e.target === viewer && !viewer.matches(':hover')) viewer.close()
}
for (const link of document.querySelectorAll('.figure')) {
  link.onclick = e => {
    e.preventDefault()
    const figure = link.querySelector('img')
    viewer.querySelector('h2').textContent = figure.alt
    largeImage.src = figure.src
    largeImage.alt = figure.alt
    zoom.setAttribute('aria-pressed','false')
    viewer.showModal()
    viewer.querySelector('.canvas').scrollTo(0,0)
  }
}
zoom.onclick = e => {
  const box = largeImage.getBoundingClientRect()
  const x = e.detail ? (e.clientX - box.left) / box.width : 0.5
  const y = e.detail ? (e.clientY - box.top) / box.height : 0.5
  const area = zoom.parentElement
  zoom.setAttribute('aria-pressed',zoom.getAttribute('aria-pressed') !== 'true')
  area.scrollTo(x * area.scrollWidth - area.clientWidth / 2, y * area.scrollHeight - area.clientHeight / 2)
}
