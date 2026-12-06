// Turns ratings into note names for the rating melody. Nothing here touches the page.

// The five notes of D-flat major pentatonic (the key of Clair de Lune) in three octaves, low to high.
// A five-note scale has no half steps, so its notes sound pleasant in any order.
export const SCALE = [
  'Db3', 'Eb3', 'F3', 'Ab3', 'Bb3',
  'Db4', 'Eb4', 'F4', 'Ab4', 'Bb4',
  'Db5', 'Eb5', 'F5', 'Ab5', 'Bb5',
];

// One note per rating, in the same order. The lowest rating gets the lowest note, the highest
// rating the highest note, and the ratings between them are spread evenly over the scale.
export function ratingToNotes(ratings) {
  const lowest = Math.min(...ratings);
  const highest = Math.max(...ratings);
  const top = SCALE.length - 1;

  return ratings.map((rating) => {
    // With one rating, or all ratings equal, there is no range to spread: use the middle note.
    if (highest === lowest) return SCALE[Math.floor(top / 2)];
    const position = (rating - lowest) / (highest - lowest); // 0 for the lowest, 1 for the highest
    return SCALE[Math.round(position * top)];
  });
}
