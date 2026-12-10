const assert = require('node:assert/strict');

function desdeISO(iso) {
    assert.match(iso, /^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener formato YYYY-MM-DD');
    const [y, m, d] = iso.split('-').map(Number);
    const date = new Date(y, m - 1, d, 12);
    assert.equal(aISO(date), iso, 'La fecha no existe en el calendario');
    return date;
}
function aISO(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function mostrar(iso) { return iso.split('-').reverse().join('/'); }
module.exports = { desdeISO, aISO, mostrar };
