// Shared input rules for the public forms

// Letters of any alphabet (Romanian ă/ș/ț, Hebrew, …), spaces, apostrophes,
// dots and hyphens: "Ștefan", "Mărgărit-Pop", "O'Neil"
export const PERSON_NAME = /^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u;

// The same for optional name fields, which forms may send as "" (empty)
export const OPTIONAL_PERSON_NAME = /^(?:[\p{L}\p{M}][\p{L}\p{M}' .-]*)?$/u;

// Local or international: "0712345678", "+40 712 345 678", "(072) 123-4567"
export const PHONE = /^\+?[\d\s().-]{7,20}$/;

// Free text: anything except HTML angle brackets
export const SAFE_TEXT = /^[^<>]*$/;

// Lowercase ISO country code / URL slug, as used in site URLs
export const COUNTRY_CODE = /^[a-zA-Z]{2}$/;
export const SLUG = /^[a-zA-Z0-9-]{1,60}$/;
