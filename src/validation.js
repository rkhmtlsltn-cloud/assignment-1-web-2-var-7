const FIELDS = ['title', 'artist', 'genre', 'durationSec'];
const REQUIRED_FIELDS = ['title', 'artist'];

function validateSong(input, { partial = false } = {}) {
  const errors = [];
  const keys = Object.keys(input);
  for (const key of keys) {
    if (!FIELDS.includes(key)) errors.push(`Unknown field: ${key}`);
  }
  const fieldsToCheck = partial ? keys.filter((key) => FIELDS.includes(key)) : FIELDS;
  if (!partial) {
    for (const field of REQUIRED_FIELDS) {
      if (!Object.hasOwn(input, field)) errors.push(`${field} is required`);
    }
  } else if (fieldsToCheck.length === 0) {
    errors.push('At least one song field must be provided');
  }

  for (const field of fieldsToCheck) {
    if (field === 'durationSec') {
      if (!Number.isInteger(input[field]) || input[field] <= 0) errors.push('durationSec must be a positive integer');
    } else if (typeof input[field] !== 'string' || input[field].trim().length === 0) {
      errors.push(`${field} must be a non-empty string`);
    }
  }
  return errors;
}

function pickSongFields(input) {
  return Object.fromEntries(FIELDS.filter((field) => Object.hasOwn(input, field)).map((field) => [field, input[field]]));
}

module.exports = { FIELDS, REQUIRED_FIELDS, validateSong, pickSongFields };
