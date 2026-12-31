-- The file store takes only the types a course can hold (TYPES in src/model.ts). Files already there stay, whatever their type.
update storage.buckets set allowed_mime_types = array[
  'text/markdown', 'text/html', 'application/json', 'text/css', 'text/javascript',
  'image/svg+xml', 'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf'
] where id = 'courses';
