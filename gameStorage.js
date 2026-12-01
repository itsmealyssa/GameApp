// ngadi naman an pag Import AsyncStorage to save and retrieve game data locally.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initialGames, normalizeGames } from './data';

export const COLLECTION_STORAGE_KEY = 'gamevault.collection.v1';
const LEGACY_STORAGE_KEY = 'gamevault.games';
const STORAGE_VERSION = 1;

export async function loadGames() {
  const storedValue = await AsyncStorage.getItem(
    COLLECTION_STORAGE_KEY
  );

  const legacyValue = await AsyncStorage.getItem(
    LEGACY_STORAGE_KEY
  );

  if (storedValue !== null) {
    const games = parseCollection(storedValue);

    // Save the cleaned collection permanently.
    await saveGames(games);

    if (legacyValue !== null) {
      await AsyncStorage.removeItem(LEGACY_STORAGE_KEY);
    }

    return games;
  }
// ddi if only old saved data exists, migrate it to the new storage key.
  if (legacyValue !== null) {
    const games = parseCollection(legacyValue);

    // Migrate the old collection to the current storage key.
    await saveGames(games);
    await AsyncStorage.removeItem(LEGACY_STORAGE_KEY);

    return games;
  }

  return initialGames;
}
//ddi an sa pag stored san value or sa data san game if may ada if wara then Saved game data could not be read.
function parseCollection(storedValue) {
  let parsed;

  try {
    parsed = JSON.parse(storedValue);
  } catch {
    throw new Error('Saved game data could not be read.');
  }
// Support both the old array format and the current object format.
  const games = Array.isArray(parsed)
    ? parsed
    : parsed?.games;

  if (!Array.isArray(games)) {
    throw new Error('Saved game data has an unsupported format.');
  }

  return normalizeGames(games);
}

export async function saveGames(games) {
    // Prepare the collection with its version number and cleaned game data.
  const collection = {     
    version: STORAGE_VERSION,
    games: normalizeGames(games),
  };
// Convert the collection into JSON and save it in AsyncStorage.
  await AsyncStorage.setItem(
    COLLECTION_STORAGE_KEY,
    JSON.stringify(collection)
  );
}

export async function clearSavedGames() {
    // Remove both current and legacy game data from local storage.
  await AsyncStorage.multiRemove([
    COLLECTION_STORAGE_KEY,
    LEGACY_STORAGE_KEY,
  ]);
}
