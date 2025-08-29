# Copilot Instructions for Veda Jewelry E-commerce

## Architecture Overview

This is a **Next.js 15 App Router** e-commerce site for luxury jewelry, powered by **Contentstack CMS** with live preview capabilities. The site uses a **unified content model** where products, categories, and product lines are separate content types with reference relationships.

### Core Content Types & URL Structure

- **Pages**: `app/[[...slug]]/page.tsx` - Catch-all dynamic routes for CMS pages
- **Categories**: `/category/[category]` - Jewelry categories (earrings, necklaces, etc.)
- **Product Lines**: `/products/[line]` - Collection groupings (luxury, casual, etc.)
- **Products**: `/products/[line]/[slug]` - Individual jewelry items

## Key Patterns

### 1. Unified Data Fetching (`lib/page-utils.ts`)

All content types use the same pattern with **cached functions** and **unified metadata generation**:

```typescript
// Use cached functions to avoid duplicate API calls
const content = await getPageCached(path);
const header = await getHeaderCached();
```

### 2. Component Architecture (`components/ComponentsRenderer.tsx`)

Pages use a **component mapping system** where CMS content references component names:

```typescript
const componentMap = {
  hero: HeroComponent,
  list: ListComponent,
  // Map CMS component names to React components
} as const;
```

### 3. Contentstack Integration (`lib/contentstack.ts`)

- **Environment-driven configuration** using `NEXT_PUBLIC_CONTENTSTACK_*` env vars
- **Preview mode detection** via `isPreview` boolean
- **Reference field querying** uses `containedIn('field.uid', values)` pattern
- **Taxonomy filtering** uses `containedIn('taxonomies.term_uid', terms)`

### 4. Live Preview System (`components/Pages/Preview.tsx`)

Preview mode is **client-side only** with real-time content updates:

- Uses `ContentstackLivePreview.onEntryChange()` for live updates
- Switches between preview and static rendering based on `isPreview` flag

### 5. CSLP Field Mapping Pattern

All content types include `$` field mapping for live preview editing:

```typescript
// In component props, fields are mapped for visual editing
title?: CSLPFieldMapping;
description?: CSLPFieldMapping;
// Usage in components:
<h1 {...content.$?.title}>Title</h1>
```

### 6. TypeScript Content Mapping

Types in `lib/types.ts` mirror Contentstack field structure:

```typescript
// Contentstack reference fields become typed arrays
category?: Category[];
product_line?: ProductLine[];
// Taxonomy fields include term_uid for filtering
taxonomies?: Taxonomy[];
```

## Development Workflows

### Environment Setup

1. **Contentstack Stack Creation**: Use `csdx cm:stacks:seed --repo "contentstack/kickstart-veda-seed"`
2. **Required Environment Variables**:
   ```
   NEXT_PUBLIC_CONTENTSTACK_API_KEY=<api_key>
   NEXT_PUBLIC_CONTENTSTACK_DELIVERY_TOKEN=<delivery_token>
   NEXT_PUBLIC_CONTENTSTACK_PREVIEW_TOKEN=<preview_token>
   NEXT_PUBLIC_CONTENTSTACK_REGION=EU
   NEXT_PUBLIC_CONTENTSTACK_ENVIRONMENT=preview
   NEXT_PUBLIC_CONTENTSTACK_PREVIEW=true
   ```

### Adding New Content Types

1. Create fetcher function in `lib/contentstack.ts` following existing patterns
2. Add route in `app/` directory with `generateMetadata` and `revalidate = 60`
3. Add cached function and metadata generator in `lib/page-utils.ts`
4. Create corresponding page component in `components/Pages/`

### Product Filtering

Use the `getAllProducts()` function with filters:

```typescript
// Material taxonomy, category reference, and product line reference filtering
const products = await getAllProducts({
  materialTaxonomy: ["gold_uid", "silver_uid"],
  categoryUid: "earrings_uid",
  productLineUid: "luxury_line_uid",
});
```

## Critical Dependencies

- **@contentstack/delivery-sdk**: Core CMS integration
- **@contentstack/live-preview-utils**: Real-time preview functionality
- **@timbenniks/contentstack-endpoints**: Region-specific endpoint resolution

## File Naming Conventions

- Page components: `components/Pages/PageName.tsx`
- Content components: `components/ComponentName.tsx`
- Utility functions: `lib/kebab-case.ts`
- Types: Centralized in `lib/types.ts` with Contentstack field mappings

## Performance Considerations

- **ISR with 60s revalidation** on all content pages
- **React cache()** for deduplicating CMS calls within request lifecycle
- **Next.js Image optimization** configured for Contentstack CDN domains
