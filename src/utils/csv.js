/**
 * CSV Export Utility
 * Export caught Pokémon data to CSV format
 *
 * @module utils/csv
 */

/**
 * Export caught Pokémon list to CSV file
 *
 * @param {Array<Object>} caughtPokemonList - List of caught Pokémon to export
 */
export function exportCaughtPokemonToCSV(caughtPokemonList) {
  const header = ['ID', 'Name', 'Caught At', 'Notes'];
  const rows = caughtPokemonList.map(({ id, name, caughtAt, notes }) => [
    id,
    name,
    caughtAt,
    (notes || '').replace(/"/g, '""')
  ]);
  const csvContent = [header, ...rows]
    .map(row => row.map(field => `"${field}"`).join(','))
    .join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.setAttribute('href', url);
  link.setAttribute('download', `my-pokedex-${Date.now()}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
