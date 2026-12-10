// Convert the photo data into HTML elements in the browser.
function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}
function photoPath(collection, photo) {
    return `images/${collection.id}/${photo.file}`;
}
function addImage(container, collection, photo, zoom = false) {
    const img = element('img');
    const placeholder = element('span', 'placeholder', `Add ${photo.file}`);
    container.append(placeholder);
    img.alt = photo.alt || photo.title;
    img.decoding = 'async';
    img.addEventListener('load', () => { placeholder.remove(); container.append(img); });
    if (zoom) {
        img.tabIndex = 0;
        img.setAttribute('role', 'button');
        img.setAttribute('aria-label', `Enlarge ${photo.title}`);
        const open = () => {
            const dialog = document.querySelector('dialog');
            dialog.querySelector('img').src = img.src;
            dialog.querySelector('img').alt = img.alt;
            dialog.showModal();
        };
        img.addEventListener('click', open);
        img.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    }
    img.src = photoPath(collection, photo);
}
const home = document.querySelector('#collections');
if (home) {
    collections.forEach(collection => {
        const link = element('a', 'collection');
        link.href = `${collection.id}.html`;
        const cover = element('div', 'cover');
        cover.style.setProperty('--swatch', collection.color);
        if (collection.photos.length) addImage(cover, collection, collection.photos[0]);
        const caption = element('div', 'collection-caption');
        caption.append(element('h2', '', collection.name), element('span', 'count', `${String(collection.photos.length).padStart(2, '0')} photographs`));
        link.append(cover, caption);
        home.append(link);
    });
}
const gallery = document.querySelector('#gallery');
if (gallery) {
    const collection = collections.find(c => c.id === gallery.dataset.collection);
    if (collection) {
        document.title = `${collection.name} | M. Photography`;
        document.querySelector('#collection-title').textContent = collection.name;
        document.querySelector('#collection-description').textContent = collection.description;
        collection.photos.forEach((photo, index) => {
            const figure = element('figure', 'photo');
            const media = element('div', 'photo-media');
            addImage(media, collection, photo, true);
            const caption = element('figcaption');
            const title = element('h2', '', photo.title);
            const number = element('span', 'photo-number', String(index + 1).padStart(2, '0'));
            title.prepend(number);
            const metadata = [
                photo.location || 'Location to add',
                photo.date || 'Date to add',
                photo.camera || photo.alt
            ].filter(Boolean);
            caption.append(title, element('div', 'meta', metadata.join(' · ')));
            figure.append(media, caption);
            gallery.append(figure);
        });
    }
    const dialog = document.querySelector('dialog');
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
}
