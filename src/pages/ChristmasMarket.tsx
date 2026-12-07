import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search, Snowflake } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ProductCard } from '@/components/product';
import { WomenStockNotice } from '@/components/WomenStockNotice';
import { getProductById } from '@/data/products';
import { getActiveChristmasExclusives } from '@/data/christmasExclusives';
import { CHRISTMAS_DISCOUNT, WINTER_FRAGRANCE_IDS } from '@/config/seasonal';
import type { Product } from '@/types/product';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'men', label: 'For Him' },
  { id: 'women', label: 'For Her' },
  { id: 'unisex', label: 'Unisex' },
] as const;

type FilterId = (typeof FILTERS)[number]['id'];

const winterProducts = WINTER_FRAGRANCE_IDS
  .map((id) => getProductById(id))
  .filter((p): p is Product => Boolean(p));

const exclusiveProducts = getActiveChristmasExclusives();

const ChristmasMarket = () => {
  const [filter, setFilter] = useState<FilterId>('all');
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return winterProducts.filter((p) => {
      if (filter !== 'all' && p.category !== filter) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
    });
  }, [filter, query]);

  return (
    <div className="min-h-screen bg-background">
      <section className="festive-hero relative overflow-hidden py-14 md:py-20">
        <div className="container relative z-10 flex flex-col items-center text-center">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-festive-foreground/70 hover:text-festive-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
          <p className="flex items-center gap-2 text-[10px] md:text-xs uppercase tracking-[0.3em] text-festive-gold">
            <Snowflake className="h-4 w-4" aria-hidden="true" />
            Winter Collection
            <Snowflake className="h-4 w-4" aria-hidden="true" />
          </p>
          <h1 className="mt-3 font-display text-4xl md:text-6xl text-festive-foreground text-balance">
            Christmas Market
          </h1>
          <p className="mt-4 max-w-xl text-sm md:text-base leading-relaxed text-festive-foreground/80 text-pretty">
            Warm, spicy, sweet and smoky scents meant for cold nights, and winter in particular.
            {' '}
            {winterProducts.length} fragrances hand-picked for winter. Limited stock, get them while they last.
          </p>
          <p className="mt-6 inline-flex items-center gap-3 border border-festive-gold/60 px-5 py-2 text-xs md:text-sm uppercase tracking-[0.25em] text-festive-gold">
            {Math.round(CHRISTMAS_DISCOUNT * 100)}% off the whole collection
          </p>
        </div>
      </section>

      {exclusiveProducts.length > 0 && (
        <section aria-labelledby="exclusives-heading" className="container pt-8 md:pt-12">
  <div className="border border-festive-gold/50 px-4 py-6 md:px-8 md:py-8">
  <div className="mx-auto mb-6 flex max-w-xl flex-col items-center gap-2 text-center md:mb-7">
  <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-festive-gold">
  <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
  Only here, only this season
  <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
  </p>
  <h2 id="exclusives-heading" className="font-display text-2xl md:text-3xl text-foreground text-balance">
  Christmas Market Exclusives
  </h2>
  <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
  These four fragrances are not available outside of the Christmas Market and will leave when the market closes.
  </p>
  </div>
<div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-auto md:grid md:max-w-4xl md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0 md:pb-0">
{exclusiveProducts.map((product) => (
<div key={product.id} className="w-[44%] shrink-0 snap-start md:w-auto">
<ProductCard product={product} />
</div>
))}
</div>
          </div>
        </section>
      )}

      <section className="container py-8 md:py-12">
        <h2 className="mb-6 font-display text-2xl md:text-3xl text-foreground">The Winter Collection</h2>
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`h-9 px-4 text-[11px] uppercase tracking-[0.15em] border transition-colors ${
                  filter === f.id
                    ? 'bg-festive text-festive-foreground border-festive'
                    : 'bg-background text-foreground border-border hover:border-festive'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              type="search"
              aria-label="Search the Christmas Market"
              placeholder="Search winter scents..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 rounded-none pl-10 text-sm"
            />
          </div>
        </div>

        {filter === 'women' && <WomenStockNotice className="mb-6" />}

        {visible.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 md:gap-5 lg:grid-cols-5">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-muted-foreground">No winter fragrances match your search.</p>
        )}
      </section>
    </div>
  );
};

export default ChristmasMarket;
