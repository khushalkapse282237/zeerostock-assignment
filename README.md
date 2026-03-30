# Zeerostock Inventory Search

A full-stack inventory search and management system built with Next.js 14, TypeScript, Tailwind CSS, and PostgreSQL.

Demo Link - https://drive.google.com/drive/folders/1gE7WopW9RYzqy5m-NZuShNO0QQ3EML73?usp=sharing

## Part A — Inventory Search

### How to Run

1. Clone the repo
2. Install dependencies: `npm install`
3. Add your database URL in `.env` (see below)
4. Run: `npm run dev`
5. Open: `http://localhost:3000`

### Search Logic

The search API is available at `GET /api/search` and supports the following query parameters:

- `q` — partial, case-insensitive match on product name
- `category` — exact category match (Electronics, Furniture, etc.)
- `minPrice` — filters items with price >= value
- `maxPrice` — filters items with price <= value

All filters are optional and can be combined freely. If no filters are provided, all inventory items are returned.

The filter logic lives in `src/lib/filter.ts` as a pure function, keeping it separate from the API layer and easy to test.

### Edge Cases Handled

- Empty search query → returns all results
- Invalid price range (min > max) → returns 400 error
- Negative prices → rejected on both client and server
- No matches → returns empty array with "No results found" UI state

### Performance Improvement for Large Datasets

For large datasets, I would move from in-memory filtering to **PostgreSQL full-text search using `tsvector` and `tsquery`**. This allows the database to handle search efficiently using indexes rather than scanning every row in memory.

Example:
```sql
ALTER TABLE inventory ADD COLUMN search_vector tsvector;
UPDATE inventory SET search_vector = to_tsvector('english', product_name);
CREATE INDEX idx_search_vector ON inventory USING GIN(search_vector);
```

This approach scales to millions of records with fast query times, and pairs well with the existing PostgreSQL + Prisma setup.

---

## Part B — Inventory Database

### Database Schema

Two tables are used:

**Supplier**
- `id` — auto-incremented primary key
- `name` — supplier company name
- `city` — supplier location
- `createdAt` — timestamp

**Inventory**
- `id` — auto-incremented primary key
- `supplierId` — foreign key referencing Supplier
- `productName` — name of the product
- `quantity` — stock quantity (must be >= 0)
- `price` — price per unit (must be > 0)
- `createdAt` — timestamp

One supplier can have many inventory items (one-to-many relationship).

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/supplier` | Create a new supplier |
| POST | `/api/inventory` | Add inventory item to a supplier |
| GET | `/api/inventory` | Get all inventory grouped by supplier |

### Validation Rules

- Inventory must reference a valid existing supplier
- `quantity` must be >= 0
- `price` must be > 0
- All required fields must be present

### Grouped Inventory Query

`GET /api/inventory` returns all suppliers with their inventory items, sorted by total inventory value (quantity × price) in descending order. This helps buyers quickly identify suppliers with the highest value stock.

### Why SQL over NoSQL

I chose PostgreSQL because:

- The data has a clear relational structure (suppliers → inventory)
- Foreign key constraints enforce data integrity at the database level
- Aggregation queries (grouping, sorting by value) are natural in SQL
- It fits the existing Supabase + Prisma stack used in production

### Indexing Suggestion

Add an index on `supplierId` in the Inventory table to speed up joins and lookups when fetching inventory per supplier:
```sql
CREATE INDEX idx_inventory_supplier ON "Inventory"("supplierId");
```

As the dataset grows, also consider a composite index on `(supplierId, price)` for value-based sorting queries.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **Database:** PostgreSQL (Supabase)
- **ORM:** Prisma
- **Deployment:** Vercel + Supabase

## Environment Variables

Create a `.env` file in the root:
```env
DATABASE_URL="postgresql://..."
```
