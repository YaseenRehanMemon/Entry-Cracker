# Book Data Export/Import System

This directory contains scripts to export and import book data from/to the PostgreSQL database.

## Export Books

Export all books from the database to organized JSON files:

```bash
npm run export:books
```

This will create:
- `mcq_exports/` - Main export directory
- `mcq_exports/[book-slug]/book.json` - Complete book data
- `mcq_exports/[book-slug]/[chapter-slug].json` - Individual chapter files
- `mcq_exports/export-summary.json` - Summary of all exported data

### Export Structure

Each book folder contains:
- `book.json` - Full book with all chapters and questions
- `[chapter-slug].json` - Individual chapter files for easier editing

Example export structure:
```
mcq_exports/
├── kips-mdcat-biology/
│   ├── book.json (3.9MB - full book)
│   ├── ch01-post-prep-test.json
│   ├── ch02-topic-10-prokaryotes.json
│   └── ...
├── dogar-ecat-chemistry/
│   ├── book.json
│   └── ...
└── export-summary.json
```

## Import Books

Import book data from JSON files back into the database:

```bash
# Import all books from mcq_exports/
npm run import:books

# Import a specific book
npm run import:books -- kips-mdcat-biology
```

**WARNING:** Importing will DELETE existing book data before importing to avoid duplicates!

## Use Cases

### Backup Your Data
```bash
# Export all data as backup
npm run export:books

# The mcq_exports/ folder is your backup
# Commit it to git or copy to external storage
```

### Transfer Data to Another Environment
```bash
# On source environment
npm run export:books

# Copy mcq_exports/ to target environment
# On target environment
npm run import:books
```

### Recover Lost Source Files
If you lost your original MCQ extraction files, you can recover them from the database:
```bash
npm run export:books
# Your data is now in mcq_exports/ organized by book
```

### Edit Book Data
1. Export: `npm run export:books`
2. Edit the JSON files in `mcq_exports/[book-slug]/`
3. Import: `npm run import:books -- [book-slug]`

## Environment Variables

Optional: Set custom export directory
```bash
EXPORT_DIR=/path/to/backup npx tsx scripts/export-books.ts
```

## Data Format

Each question in the export includes:
- `sourceId` - Unique identifier
- `questionText` - The question
- `explanation1`, `explanation2` - Optional explanations
- `difficulty` - EASY, MEDIUM, or HARD
- `options` - Array of answer choices
- `tags` - Topic tags
- `examHistory` - Past paper appearances

## Current Stats

As of the last export:
- **17 books** exported
- **229 chapters** total
- **16,110 questions** total

Books include:
- KIPS MDCAT series (Biology, Chemistry, Physics, English)
- Dogar ECAT series (Chemistry, English, Mathematics, Physics)
- Dogar MDCAT series (Biology, Chemistry, Computer Science, Physics)
- OETP NET series (Chemistry, English, Intelligence, Mathematics, Physics)
