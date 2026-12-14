"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

type Product = {
  id: number;
  name: string;
  category: string;
  age: string;
  price: number;
  image: string;
  color: string;
  badge?: string;
  description: string;
};

type CartLine = {
  productId: number;
  quantity: number;
};

const products: Product[] = [
  {
    id: 1,
    name: "Meadow Rainbow Stacker",
    category: "Wooden toys",
    age: "12m+",
    price: 1299,
    image:
      "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=900&q=85",
    color: "sage",
    badge: "Bestseller",
    description:
      "A little stack of big possibilities. This smooth, hand-finished rainbow invites open-ended play, color sorting, and imaginative worlds.",
  },
  {
    id: 2,
    name: "Cuddle Cloud Bunny",
    category: "Soft friends",
    age: "0m+",
    price: 999,
    image:
      "https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=900&q=85",
    color: "rose",
    description:
      "A gentle, pocket-sized friend made for story time, sleepy cuddles, and every little adventure in between.",
  },
  {
    id: 3,
    name: "Little Gardener Set",
    category: "Pretend play",
    age: "3y+",
    price: 1499,
    image:
      "https://images.unsplash.com/photo-1560961911-ba7ef651a56c?auto=format&fit=crop&w=900&q=85",
    color: "butter",
    badge: "New",
    description:
      "A charming first garden kit for tiny hands and growing imaginations. The perfect invitation to make-believe and explore.",
  },
  {
    id: 4,
    name: "Woodland Shape Puzzle",
    category: "Wooden toys",
    age: "18m+",
    price: 899,
    image:
      "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?auto=format&fit=crop&w=900&q=85",
    color: "blue",
    description:
      "Friendly forest shapes turn first puzzles into a joyful little challenge that grows with your child.",
  },
  {
    id: 5,
    name: "Daisy Daydream Doll",
    category: "Soft friends",
    age: "2y+",
    price: 1099,
    image:
      "https://images.unsplash.com/photo-1563901935883-cb6a9cdb6e12?auto=format&fit=crop&w=900&q=85",
    color: "rose",
    description:
      "A soft, sweet companion with a tiny floral outfit and a big spot in every make-believe story.",
  },
  {
    id: 6,
    name: "Mini Market Basket",
    category: "Pretend play",
    age: "3y+",
    price: 1199,
    image:
      "https://images.unsplash.com/photo-1599623560574-39d485900c95?auto=format&fit=crop&w=900&q=85",
    color: "sage",
    description:
      "Ready for a trip to the pretend farmers market, this little basket makes everyday role play extra lovely.",
  },
];

const categories = ["All toys", "Wooden toys", "Soft friends", "Pretend play"];
const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function Icon({
  name,
  size = 20,
}: {
  name: "bag" | "search" | "close" | "plus" | "minus" | "arrow" | "leaf";
  size?: number;
}) {
  const shared = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  if (name === "bag")
    return (
      <svg {...shared}>
        <path d="M5 8h14l1 13H4L5 8Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
      </svg>
    );
  if (name === "search")
    return (
      <svg {...shared}>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.5 4.5" />
      </svg>
    );
  if (name === "close")
    return (
      <svg {...shared}>
        <path d="m18 6-12 12M6 6l12 12" />
      </svg>
    );
  if (name === "plus")
    return (
      <svg {...shared}>
        <path d="M12 5v14M5 12h14" />
      </svg>
    );
  if (name === "minus")
    return (
      <svg {...shared}>
        <path d="M5 12h14" />
      </svg>
    );
  if (name === "leaf")
    return (
      <svg {...shared}>
        <path d="M20 4c-8 0-14 3.5-14 10a6 6 0 0 0 6 6c6.5 0 8-8 8-16Z" />
        <path d="M4 21c3-5 7-8 12-11" />
      </svg>
    );
  return (
    <svg {...shared}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function readSavedCart(): CartLine[] {
  const saved = window.localStorage.getItem("littleoak-cart");
  if (!saved) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(saved);
  } catch (error) {
    console.error("Could not read the saved LittleOak cart because its data is invalid.", error);
    return [];
  }

  if (!Array.isArray(parsed)) {
    console.error("Could not read the saved LittleOak cart because its data is not a list.");
    return [];
  }

  const validLines = parsed.filter(
    (line): line is CartLine =>
      typeof line === "object" &&
      line !== null &&
      "productId" in line &&
      "quantity" in line &&
      typeof line.productId === "number" &&
      typeof line.quantity === "number" &&
      Number.isInteger(line.quantity) &&
      products.some((product) => product.id === line.productId) &&
      line.quantity > 0,
  );
  if (validLines.length !== parsed.length) {
    console.error("Some invalid items in the saved LittleOak cart were skipped.");
  }
  return validLines;
}

export default function Home() {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [shippingCost, setShippingCost] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All toys");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    setCart(readSavedCart());
    setCartLoaded(true);
  }, []);

  useEffect(() => {
    if (!cartLoaded) return;
    try {
      window.localStorage.setItem("littleoak-cart", JSON.stringify(cart));
    } catch (error) {
      console.error("Could not save the LittleOak cart in this browser.", error);
    }
  }, [cart, cartLoaded]);

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory =
        activeCategory === "All toys" || product.category === activeCategory;
      const matchesSearch =
        !normalizedQuery ||
        `${product.name} ${product.category} ${product.age}`
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesCategory && matchesSearch;
    });

    switch (sort) {
      case "price-low":
        return [...filtered].sort((a, b) => a.price - b.price);
      case "price-high":
        return [...filtered].sort((a, b) => b.price - a.price);
      case "name-asc":
        return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
      case "name-desc":
        return [...filtered].sort((a, b) => b.name.localeCompare(a.name));
      default:
        return filtered;
    }
  }, [activeCategory, query, sort]);

  function searchProducts(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  }

  const cartCount = cart.reduce((total, line) => total + line.quantity, 0);
  const subtotal = cart.reduce((total, line) => {
    const product = products.find((item) => item.id === line.productId);
    return total + (product?.price ?? 0) * line.quantity;
  }, 0);

  function addToCart(product: Product) {
    setCart((current) => {
      const existing = current.find((line) => line.productId === product.id);
      if (existing) {
        return current.map((line) =>
          line.productId === product.id
            ? { ...line, quantity: line.quantity + 1 }
            : line,
        );
      }
      return [...current, { productId: product.id, quantity: 1 }];
    });
    setSelectedProduct(null);
    setCartOpen(true);
  }

  function updateQuantity(productId: number, change: number) {
    setCart((current) =>
      current
        .map((line) =>
          line.productId === productId
            ? { ...line, quantity: line.quantity + change }
            : line,
        )
        .filter((line) => line.quantity > 0),
    );
  }

  function sendOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const address = String(formData.get("address") ?? "").trim();
    const city = String(formData.get("city") ?? "").trim();
    const state = String(formData.get("state") ?? "").trim();
    const pinCode = String(formData.get("pinCode") ?? "").trim();
    const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");

    if (!number) {
      window.alert(
        "WhatsApp ordering is not configured yet. Add NEXT_PUBLIC_WHATSAPP_NUMBER to your deployment environment and rebuild the site.",
      );
      return;
    }

    const itemLines = cart
      .map((line) => {
        const product = products.find((item) => item.id === line.productId);
        return product
          ? `• ${product.name} × ${line.quantity} — ${money.format(product.price * line.quantity)}`
          : null;
      })
      .filter((line): line is string => Boolean(line));
    const message = [
      "Hello LittleOak! I'd like to place an order:",
      "",
      ...itemLines,
      "",
      `Subtotal: ${money.format(subtotal)}`,
      `Delivery: ${shippingCost === 0 ? "Free standard delivery" : `Priority delivery — ${money.format(shippingCost)}`}`,
      `Estimated total: ${money.format(subtotal + shippingCost)}`,
      "",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Address: ${address}`,
      `City: ${city}`,
      `State: ${state}`,
      `PIN code: ${pinCode}`,
      "",
      "Please confirm availability, delivery, and payment details. Thank you!",
    ].join("\n");

    window.open(
      `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <main>
      <div className="announcement">
        <Icon name="leaf" size={15} />
        <span>Thoughtful toys for little ones · Pan-India delivery</span>
      </div>

      <header className="site-header">
        <a className="brand" href="#" aria-label="LittleOak home">
          <span className="brand-mark">
            <Icon name="leaf" size={22} />
          </span>
          <span>littleoak<span className="brand-period">.</span></span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#shop">Shop all</a>
          <a href="#story">Our story</a>
          <a href="#promise">Our promise</a>
        </nav>
        <div className="header-actions">
          <form className="header-search" role="search" onSubmit={searchProducts}>
            <input
              type="search"
              aria-label="Search toys"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a little something"
            />
            <button type="submit" aria-label="Search products">
              <Icon name="search" size={18} />
            </button>
          </form>
          <button
            className="bag-button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open shopping bag, ${cartCount} items`}
          >
            <Icon name="bag" size={21} />
            <span className="bag-label">Bag</span>
            <span className="bag-count">{cartCount}</span>
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span /> PLAY WELL, GROW WILD</span>
          <h1>Little things.<br /><em>Big wonder.</em></h1>
          <p>
            Thoughtful toys for curious minds, made for the magic in everyday
            moments.
          </p>
          <a className="button button-dark" href="#shop">
            Find their next favorite <Icon name="arrow" size={18} />
          </a>
          <div className="hero-note">
            <span className="avatar-stack" aria-hidden="true">
              <span>✿</span><span>☺</span><span>♡</span>
            </span>
            <span>Loved by little hands everywhere</span>
          </div>
        </div>
        <div className="hero-art">
          <div className="hero-image" role="img" aria-label="Colorful wooden toys in a sunlit playroom" />
          <div className="hero-sticker"><span>made for</span><strong>little<br />wonderers</strong><i>✳</i></div>
          <div className="hero-caption">GROWING UP, ONE GOOD PLAY AT A TIME</div>
        </div>
        <div className="hero-scribble" aria-hidden="true">✳</div>
      </section>

      <section className="promise-strip" id="promise">
        <div><span className="promise-icon">✿</span><p><strong>Made to be loved</strong><small>Thoughtful, lasting playthings</small></p></div>
        <div><span className="promise-icon">♧</span><p><strong>Gentle by nature</strong><small>Kind materials, kind choices</small></p></div>
        <div><span className="promise-icon">♡</span><p><strong>Play with purpose</strong><small>Room to imagine and grow</small></p></div>
      </section>

      <section className="shop-section" id="shop">
        <div className="shop-heading">
          <div>
            <span className="eyebrow">A LITTLE SOMETHING FOR EVERY DAY</span>
            <h2>Playtime favorites<span>.</span></h2>
            <p>Good things for growing minds and busy little hands.</p>
          </div>
          <label className="sort-control">
            <span>Sort by</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
            </select>
          </label>
        </div>
        <div className="category-row" role="group" aria-label="Filter by category">
          {categories.map((category) => (
            <button
              key={category}
              className={`category-pill ${activeCategory === category ? "active" : ""}`}
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
            >
              {category}
            </button>
          ))}
          <span className="product-total" aria-live="polite">
            {visibleProducts.length} {visibleProducts.length === 1 ? "little treasure" : "little treasures"}
          </span>
        </div>
        {visibleProducts.length > 0 ? (
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <button
                  className={`product-image ${product.color}`}
                  onClick={() => setSelectedProduct(product)}
                  aria-label={`View ${product.name}`}
                >
                  {product.badge && <span className="product-badge">{product.badge}</span>}
                  <img src={product.image} alt={product.name} />
                  <span className="quick-view">A closer look <Icon name="arrow" size={15} /></span>
                </button>
                <div className="product-info">
                  <div className="product-meta"><span>{product.category}</span><span>{product.age}</span></div>
                  <div className="product-name-line">
                    <button className="product-name" onClick={() => setSelectedProduct(product)}>{product.name}</button>
                    <span className="product-price">{money.format(product.price)}</span>
                  </div>
                  <button className="add-button" onClick={() => addToCart(product)}>
                    <Icon name="plus" size={16} /> Add to bag
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-results">
            <span>✿</span>
            <h3>No little treasures found</h3>
            <p>Try a different search or category.</p>
            <button className="text-button" onClick={() => { setQuery(""); setActiveCategory("All toys"); }}>Show all toys</button>
          </div>
        )}
      </section>

      <section className="story-section" id="story">
        <div className="story-image" role="img" aria-label="A cozy, natural play space" />
        <div className="story-copy">
          <span className="eyebrow">A SLOWER KIND OF PLAY</span>
          <h2>More wonder.<br /><em>Less worry.</em></h2>
          <p>
            We believe childhood deserves room to wander. So we look for
            beautiful, well-made things that leave space for the best part:
            your little one&apos;s imagination.
          </p>
          <a href="#promise" className="story-link">A little more about us <Icon name="arrow" size={17} /></a>
          <span className="story-doodle" aria-hidden="true">✳</span>
        </div>
      </section>

      <section className="newsletter">
        <span className="newsletter-flower" aria-hidden="true">✿</span>
        <span className="eyebrow">A LITTLE MORE WONDER</span>
        <h2>Make room for play.</h2>
        <p>Thoughtful finds, kind materials, and a little more room to imagine.</p>
        <a className="button button-dark" href="#shop">Explore all the toys <Icon name="arrow" size={17} /></a>
      </section>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#">
          <span className="brand-mark"><Icon name="leaf" size={20} /></span>
          <span>littleoak<span className="brand-period">.</span></span>
        </a>
        <span>Thoughtful toys for little wonderers.</span>
        <span>LittleOak. Made with care.</span>
      </footer>

      {cartOpen && (
        <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
          <aside className="side-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <div className="panel-heading">
              <div><span className="eyebrow">GOOD CHOICE</span><h2 id="cart-title">Your little bag <span>({cartCount})</span></h2></div>
              <button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close bag"><Icon name="close" /></button>
            </div>
            {cart.length === 0 ? (
              <div className="cart-empty"><span>♡</span><h3>Your bag is taking a nap.</h3><p>Let&apos;s find something lovely for playtime.</p><button className="button button-dark" onClick={() => setCartOpen(false)}>Explore the toys</button></div>
            ) : (
              <>
                <div className="cart-lines">
                  {cart.map((line) => {
                    const product = products.find((item) => item.id === line.productId);
                    if (!product) return null;
                    return (
                      <div className="cart-line" key={line.productId}>
                        <div className={`cart-thumb ${product.color}`}><img src={product.image} alt="" /></div>
                        <div className="cart-line-info">
                          <strong>{product.name}</strong><span>{money.format(product.price)}</span>
                          <div className="quantity-control">
                            <button onClick={() => updateQuantity(product.id, -1)} aria-label={`Remove one ${product.name}`}><Icon name="minus" size={14} /></button>
                            <span>{line.quantity}</span>
                            <button onClick={() => updateQuantity(product.id, 1)} aria-label={`Add one ${product.name}`}><Icon name="plus" size={14} /></button>
                          </div>
                        </div>
                        <strong className="line-total">{money.format(product.price * line.quantity)}</strong>
                      </div>
                    );
                  })}
                </div>
                <div className="cart-bottom">
                  <div className="subtotal-line"><span>Subtotal</span><strong>{money.format(subtotal)}</strong></div>
                  <p>Delivery serviceability and timelines are confirmed for your PIN code on WhatsApp.</p>
                  <button className="button button-dark checkout-button" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>Continue to checkout <Icon name="arrow" size={18} /></button>
                  <span className="checkout-note">No account needed · Order securely via WhatsApp</span>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCheckoutOpen(false); }}>
          <section className="checkout-panel" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
            <div className="panel-heading">
              <div><span className="eyebrow">JUST A FEW DETAILS</span><h2 id="checkout-title">Guest checkout</h2></div>
              <button className="icon-button" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout"><Icon name="close" /></button>
            </div>
            <p className="checkout-intro">No account or password needed — tell us where to send your little treasures.</p>
            <div className="checkout-summary">
              {cart.map((line) => {
                const product = products.find((item) => item.id === line.productId);
                return product ? <div key={line.productId}><span>{product.name} × {line.quantity}</span><strong>{money.format(product.price * line.quantity)}</strong></div> : null;
              })}
              <div className="checkout-total"><span>Subtotal</span><strong>{money.format(subtotal)}</strong></div>
            </div>
            <form className="checkout-form" onSubmit={sendOrder}>
              <fieldset className="delivery-options">
                <legend>Delivery method</legend>
                <label className={shippingCost === 0 ? "delivery-option selected" : "delivery-option"}>
                  <input type="radio" name="delivery" checked={shippingCost === 0} onChange={() => setShippingCost(0)} />
                  <span><strong>Standard delivery</strong><small>5–7 working days</small></span>
                  <b>Free</b>
                </label>
                <label className={shippingCost === 199 ? "delivery-option selected" : "delivery-option"}>
                  <input type="radio" name="delivery" checked={shippingCost === 199} onChange={() => setShippingCost(199)} />
                  <span><strong>Priority delivery</strong><small>2–4 working days</small></span>
                  <b>{money.format(199)}</b>
                </label>
              </fieldset>
              <div className="checkout-grand-total"><span>Estimated total <small>delivery included</small></span><strong>{money.format(subtotal + shippingCost)}</strong></div>
              <label>Full name<input name="name" autoComplete="name" placeholder="Your name" required /></label>
              <label>WhatsApp or mobile number<input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" required /></label>
              <label>House / flat, street and area<textarea name="address" autoComplete="street-address" rows={2} placeholder="Flat or house number, street, locality" required /></label>
              <div className="address-fields">
                <label>City / town<input name="city" autoComplete="address-level2" placeholder="Your city" required /></label>
                <label>State<input name="state" autoComplete="address-level1" placeholder="Your state" required /></label>
              </div>
              <label>PIN code<input name="pinCode" type="text" inputMode="numeric" autoComplete="postal-code" placeholder="6-digit PIN code" pattern="[1-9][0-9]{5}" maxLength={6} title="Enter a valid 6-digit Indian PIN code" required /></label>
              <p className="whatsapp-note">Your order opens as a WhatsApp message. We&apos;ll confirm availability, delivery and payment options with you.</p>
              <button className="button button-dark checkout-button" type="submit">Send order on WhatsApp <Icon name="arrow" size={18} /></button>
              <button className="text-button back-to-bag" type="button" onClick={() => { setCheckoutOpen(false); setCartOpen(true); }}>Back to your bag</button>
            </form>
          </section>
        </div>
      )}

      {selectedProduct && (
        <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedProduct(null); }}>
          <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
            <button className="icon-button modal-close" onClick={() => setSelectedProduct(null)} aria-label="Close product details"><Icon name="close" /></button>
            <div className={`modal-image ${selectedProduct.color}`}><img src={selectedProduct.image} alt={selectedProduct.name} /></div>
            <div className="modal-copy">
              <span className="eyebrow">{selectedProduct.category} · {selectedProduct.age}</span>
              <h2 id="product-modal-title">{selectedProduct.name}</h2>
              <strong className="modal-price">{money.format(selectedProduct.price)}</strong>
              <p>{selectedProduct.description}</p>
              <p className="modal-note"><Icon name="leaf" size={17} /> Thoughtfully chosen for little wonderers.</p>
              <button className="button button-dark checkout-button" onClick={() => addToCart(selectedProduct)}><Icon name="plus" size={17} /> Add to bag</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
