"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/SvgIcons";

interface PitchDeckSlide {
  title: string;
  subtitle: string;
  bullets: string[];
  statHighlight?: string;
  badge?: string;
}

interface Battlecard {
  objection: string;
  rebuttal: string;
  keyAngle: string;
}

interface ProductItem {
  _id?: string;
  name: string;
  tagline: string;
  category: string;
  description: string;
  keyFeatures: string[];
  valuePropositions: string[];
  targetIcp: string[];
  pricingTiers: {
    starter: string;
    growth: string;
    enterprise: string;
  };
  pitchDeckSlides: PitchDeckSlide[];
  battlecards: Battlecard[];
  active?: boolean;
}

interface CurrentUser {
  id: string;
  username: string;
  email: string;
  role: "ADMIN" | "VIEWER";
}

export default function ProductsPage() {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [tab, setTab] = useState<"catalog" | "battle">("catalog");
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modals for sales enablement
  const [activeTemplatesProduct, setActiveTemplatesProduct] = useState<ProductItem | null>(null);
  const [activeDeckProduct, setActiveDeckProduct] = useState<ProductItem | null>(null);
  const [deckSlideIndex, setDeckSlideIndex] = useState(0);

  // Modals for Admin
  const [addProductModalOpen, setAddProductModalOpen] = useState(false);
  const [addBattlecardModalOpen, setAddBattlecardModalOpen] = useState(false);

  // Add Product Form State
  const [pName, setPName] = useState("");
  const [pTagline, setPTagline] = useState("");
  const [pCategory, setPCategory] = useState("Enterprise AI & Automation");
  const [pDesc, setPDesc] = useState("");
  const [pFeatures, setPFeatures] = useState("");
  const [pRoi, setPRoi] = useState("");
  const [pIcp, setPIcp] = useState("");
  const [pStarter, setPStarter] = useState("$499 / mo");
  const [pGrowth, setPGrowth] = useState("$1,299 / mo");
  const [pEnterprise, setPEnterprise] = useState("Custom Quote");
  const [submittingProduct, setSubmittingProduct] = useState(false);

  // Add Battlecard Form State
  const [bcProductId, setBcProductId] = useState("");
  const [bcObjection, setBcObjection] = useState("");
  const [bcRebuttal, setBcRebuttal] = useState("");
  const [bcAngle, setBcAngle] = useState("");
  const [submittingBattlecard, setSubmittingBattlecard] = useState(false);

  const loadProducts = () => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setProducts(res.data);
          if (res.data.length > 0 && !bcProductId) {
            setBcProductId(res.data[0]._id || res.data[0].name);
          }
        }
      })
      .catch(() => null)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // Fetch auth session
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setUser(d.user);
      })
      .catch(() => null);

    loadProducts();
  }, []);

  const isAdmin = user?.role === "ADMIN";

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const copyToClipboard = (txt: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(txt).then(
        () => showToast("Template copied to clipboard"),
        () => showToast("Select text to copy")
      );
    } else {
      showToast("Clipboard not supported in this browser");
    }
  };

  const openDeckModal = (p: ProductItem) => {
    setActiveDeckProduct(p);
    setDeckSlideIndex(0);
  };

  // Combine battlecards across all products
  const allBattlecards = products.flatMap((p) =>
    (p.battlecards || []).map((b) => ({
      ...b,
      productId: p._id,
      productName: p.name,
    }))
  );

  // Lowest starter price across loaded products
  const lowestStarterPrice = React.useMemo(() => {
    if (products.length === 0) return 0;
    const prices = products
      .map((p) => {
        const match = p.pricingTiers?.starter?.match(/\$(\d+[\d,]*)/);
        return match ? parseInt(match[1].replace(/,/g, ""), 10) : null;
      })
      .filter((n): n is number => n !== null);
    return prices.length > 0 ? Math.min(...prices) : 0;
  }, [products]);

  // Handle Admin Add Product
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pTagline.trim()) {
      showToast("Please provide product name and tagline");
      return;
    }

    setSubmittingProduct(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: pName.trim(),
          tagline: pTagline.trim(),
          category: pCategory.trim(),
          description: pDesc.trim() || pTagline.trim(),
          keyFeatures: pFeatures.split("\n").map((s) => s.trim()).filter(Boolean),
          valuePropositions: pRoi.split("\n").map((s) => s.trim()).filter(Boolean),
          targetIcp: pIcp.split("\n").map((s) => s.trim()).filter(Boolean),
          pricingTiers: {
            starter: pStarter.trim(),
            growth: pGrowth.trim(),
            enterprise: pEnterprise.trim(),
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast("Product created successfully!");
        setAddProductModalOpen(false);
        setPName("");
        setPTagline("");
        setPDesc("");
        setPFeatures("");
        setPRoi("");
        setPIcp("");
        loadProducts();
      } else {
        showToast(data.error || "Failed to create product");
      }
    } catch {
      showToast("Network error creating product");
    } finally {
      setSubmittingProduct(false);
    }
  };

  // Handle Admin Add Battlecard
  const handleAddBattlecard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bcObjection.trim() || !bcRebuttal.trim()) {
      showToast("Please provide objection and rebuttal script");
      return;
    }

    setSubmittingBattlecard(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ADD_BATTLECARD",
          productId: bcProductId,
          objection: bcObjection.trim(),
          rebuttal: bcRebuttal.trim(),
          keyAngle: bcAngle.trim() || "Competitive Differentiation",
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast("Objection battlecard added!");
        setAddBattlecardModalOpen(false);
        setBcObjection("");
        setBcRebuttal("");
        setBcAngle("");
        loadProducts();
      } else {
        showToast(data.error || "Failed to add battlecard");
      }
    } catch {
      showToast("Network error adding battlecard");
    } finally {
      setSubmittingBattlecard(false);
    }
  };

  // Handle Admin Delete Product
  const handleDeleteProduct = async (id?: string) => {
    if (!id) return;
    if (!confirm("Are you sure you want to remove this product from the active catalog?")) return;

    try {
      const res = await fetch(`/api/products?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        showToast("Product removed");
        loadProducts();
      } else {
        showToast(data.error || "Failed to remove product");
      }
    } catch {
      showToast("Network error");
    }
  };

  return (
    <section className="page" id="p-products">
      {/* Toast */}
      {toastMsg && (
        <div
          style={{
            position: "fixed",
            bottom: "30px",
            right: "30px",
            background: "#111827",
            color: "#ffffff",
            padding: "10px 18px",
            borderRadius: "10px",
            fontSize: "13px",
            fontWeight: 500,
            zIndex: 9999,
            boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Page Header */}
      <div className="phead">
        <div className="reveal" style={{ "--d": 80 } as React.CSSProperties}>
          <h1 className="ptitle">Product Catalog &amp; Presentation Suite</h1>
          <p className="psub">
            {isAdmin
              ? "Manage company AI agents, configure pricing tiers, define objection battlecards, and empower intern pitch decks."
              : "Empower interns with product value propositions, pricing tiers, objection battlecards, and interactive pitch decks for live prospect calls."}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          {isAdmin && (
            <>
              {tab === "catalog" ? (
                <button
                  type="button"
                  className="btn btn-ink"
                  onClick={() => setAddProductModalOpen(true)}
                >
                  <Icon name="plus" />
                  + Add New Product
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-ink"
                  onClick={() => setAddBattlecardModalOpen(true)}
                >
                  <Icon name="plus" />
                  + Add Battlecard
                </button>
              )}
            </>
          )}

          <div className="seg glass dark reveal" style={{ "--d": 160 } as React.CSSProperties} id="prodSeg">
            <button
              type="button"
              className={tab === "catalog" ? "active" : ""}
              onClick={() => setTab("catalog")}
            >
              <Icon name="layers" />
              Product Catalog
            </button>
            <button
              type="button"
              className={tab === "battle" ? "active" : ""}
              onClick={() => setTab("battle")}
            >
              <Icon name="shield" />
              Objection Battlecards
            </button>
          </div>
        </div>
      </div>

      {/* 4 KPIs */}
      <div className="kpis" id="prodKpis">
        <div className="kpi reveal" style={{ "--d": 120 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="layers" />
          </div>
          <small>AI agents</small>
          <b>{products.length}</b>
          <em>Ready to pitch</em>
        </div>

        <div className="kpi b reveal" style={{ "--d": 210 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="file" />
          </div>
          <small>Pricing tiers</small>
          <b>{products.length * 3}</b>
          <em>Starter to Enterprise</em>
        </div>

        <div className="kpi g reveal" style={{ "--d": 300 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="shield" />
          </div>
          <small>Battlecards</small>
          <b>{allBattlecards.length}</b>
          <em>Objection handlers</em>
        </div>

        <div className="kpi k reveal" style={{ "--d": 390 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="bolt" />
          </div>
          <small>Plans from $</small>
          <b>{lowestStarterPrice || 0}</b>
          <em>{lowestStarterPrice ? "Per month, Starter" : "No plans active"}</em>
        </div>
      </div>

      {/* Tab: Catalog */}
      {tab === "catalog" && (
        <div id="catalog">
          {products.length > 0 ? (
            products.map((p, i) => (
              <article
                key={p._id || p.name}
                className="prod reveal"
                style={{ "--d": 200 + i * 160 } as React.CSSProperties}
              >
                <div className="prod-top">
                  <div style={{ flex: 1, minWidth: "260px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <h2>{p.name}</h2>
                      {isAdmin && (
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: 600,
                            padding: "2px 8px",
                            borderRadius: "6px",
                            background: "rgba(138, 92, 246, 0.15)",
                            color: "#8a5cf6",
                          }}
                        >
                          Admin Managed
                        </span>
                      )}
                    </div>
                    <div className="tag-line">{p.tagline}</div>
                  </div>

                  <div className="prod-actions">
                    <button
                      className="btn btn-outline"
                      type="button"
                      onClick={() => setActiveTemplatesProduct(p)}
                    >
                      <Icon name="mail" />
                      Message Templates
                    </button>
                    <button
                      className="btn btn-outline"
                      type="button"
                      onClick={() => openDeckModal(p)}
                    >
                      <Icon name="monitor" />
                      Pitch Deck
                    </button>
                    <button
                      className="btn btn-ink"
                      type="button"
                      onClick={() => router.push(`/meetings?product=${encodeURIComponent(p.name)}`)}
                    >
                      <Icon name="cal" />
                      Book Demo
                    </button>

                    {isAdmin && p._id && (
                      <button
                        className="btn btn-outline"
                        type="button"
                        style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.3)" }}
                        onClick={() => handleDeleteProduct(p._id)}
                        title="Delete product"
                      >
                        <Icon name="trash" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="desc">{p.description}</p>

                <div className="tri">
                  <div className="box">
                    <h6>
                      <Icon name="bolt" />
                      Key Capabilities
                    </h6>
                    <ul>
                      {(p.keyFeatures || []).map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="box g">
                    <h6>
                      <Icon name="trend" />
                      Business ROI &amp; Value
                    </h6>
                    <ul>
                      {(p.valuePropositions || []).map((r, idx) => (
                        <li key={idx}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="box p">
                    <h6>
                      <Icon name="building" />
                      Target ICP (Best Fit)
                    </h6>
                    <ul>
                      {(p.targetIcp || []).map((ic, idx) => (
                        <li key={idx}>{ic}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Playbook Banner */}
                <div className="playbook">
                  <div className="pb-l">
                    <Icon name="chat" />
                    <div>
                      <b>Sales Outreach Playbook &amp; Conversation Masterclass Available</b>
                      <span>
                        Includes tailored LinkedIn Connection Notes (&lt;300 chars), InMail scripts,
                        cold email sequences, and 4-step conversation flow.
                      </span>
                    </div>
                  </div>
                  <button
                    className="btn btn-outline"
                    type="button"
                    onClick={() => setActiveTemplatesProduct(p)}
                  >
                    View playbook
                  </button>
                </div>

                {/* Investment & Pricing Card */}
                <div className="pricing">
                  <div className="ph">
                    <h6>Investment &amp; pricing</h6>
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() => openDeckModal(p)}
                    >
                      Preview 3 slides
                    </button>
                  </div>

                  <div className="tgrid">
                    <div className="tier">
                      <small>Starter</small>
                      <b>
                        {p.pricingTiers?.starter || "$499 / mo"}
                      </b>
                      <span>Ideal for pilot rollout &amp; single site</span>
                    </div>

                    <div className="tier pop">
                      <em>Most chosen</em>
                      <small>Growth</small>
                      <b>
                        {p.pricingTiers?.growth || "$1,299 / mo"}
                      </b>
                      <span>Unlimited workflows + priority SLA</span>
                    </div>

                    <div className="tier">
                      <small>Enterprise</small>
                      <b>
                        {p.pricingTiers?.enterprise || "Custom Quote"}
                      </b>
                      <span>Dedicated deployment + custom API integration</span>
                    </div>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="card empty" style={{ padding: "40px", textAlign: "center" }}>
              {loading ? "Loading product catalog from database…" : "No active products found in database."}
            </div>
          )}
        </div>
      )}

      {/* Tab: Battlecards */}
      {tab === "battle" && (
        <div id="battle" className="bc-grid">
          {allBattlecards.length > 0 ? (
            allBattlecards.map((b, i) => (
              <div
                key={i}
                className="bcard reveal"
                style={{ "--d": 120 + i * 90 } as React.CSSProperties}
              >
                <span className="obj">
                  <Icon name="shield" />
                  {b.productName} &bull; {b.objection}
                </span>
                <h4>&ldquo;{b.objection}&rdquo;</h4>
                <div>
                  <div className="lbl">Say this</div>
                  <p>{b.rebuttal}</p>
                </div>
                <div className="proof"><b>Key angle:</b> {b.keyAngle}</div>
                <div className="avoid">
                  <b>Rule:</b> Always validate their current situation before pivoting to value.
                </div>
              </div>
            ))
          ) : (
            <div className="empty-col" style={{ gridColumn: "1 / -1", padding: "40px" }}>
              {loading ? "Loading objection battlecards…" : "No battlecards found."}
            </div>
          )}
        </div>
      )}

      {/* ADMIN MODAL: Add New Product */}
      {addProductModalOpen && (
        <div className="modal-wrap open" onClick={() => setAddProductModalOpen(false)}>
          <div className="modal" style={{ maxWidth: "680px" }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-h">
              <div>
                <h3>Create New Offering</h3>
                <p>Add a product to the company catalog for interns to pitch and demo.</p>
              </div>
              <button
                className="round"
                type="button"
                aria-label="Close"
                onClick={() => setAddProductModalOpen(false)}
              >
                <Icon name="x" />
              </button>
            </div>

            <form onSubmit={handleAddProduct}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", padding: "20px 24px" }}>
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Autonomous Fleet Dispatcher AI"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Tagline *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cuts logistics route dispatch and mileage overhead by 30%"
                    value={pTagline}
                    onChange={(e) => setPTagline(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Category
                  </label>
                  <input
                    type="text"
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Starter Plan ($/mo)
                  </label>
                  <input
                    type="text"
                    value={pStarter}
                    onChange={(e) => setPStarter(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Growth Plan ($/mo)
                  </label>
                  <input
                    type="text"
                    value={pGrowth}
                    onChange={(e) => setPGrowth(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Enterprise Plan Quote
                  </label>
                  <input
                    type="text"
                    value={pEnterprise}
                    onChange={(e) => setPEnterprise(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Key Capabilities (one per line)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Real-time multi-depot dynamic dispatching&#10;Instant driver WhatsApp schedule sync&#10;ERP integration with SAP & Odoo"
                    value={pFeatures}
                    onChange={(e) => setPFeatures(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Target ICP (one per line)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Fleet operations with 50+ vehicles&#10;Regional 3PL logistics directors"
                    value={pIcp}
                    onChange={(e) => setPIcp(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>
              </div>

              <div className="modal-f" style={{ padding: "16px 24px", borderTop: "1px solid var(--border-color, #eee)", display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setAddProductModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-ink"
                  disabled={submittingProduct}
                >
                  {submittingProduct ? "Creating..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADMIN MODAL: Add Battlecard */}
      {addBattlecardModalOpen && (
        <div className="modal-wrap open" onClick={() => setAddBattlecardModalOpen(false)}>
          <div className="modal" style={{ maxWidth: "600px" }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-h">
              <div>
                <h3>Add Objection Battlecard</h3>
                <p>Equip sales interns with proven talk-tracks to overcome buyer resistance.</p>
              </div>
              <button
                className="round"
                type="button"
                aria-label="Close"
                onClick={() => setAddBattlecardModalOpen(false)}
              >
                <Icon name="x" />
              </button>
            </div>

            <form onSubmit={handleAddBattlecard}>
              <div style={{ display: "grid", gap: "14px", padding: "20px 24px" }}>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Target Product *
                  </label>
                  <select
                    value={bcProductId}
                    onChange={(e) => setBcProductId(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  >
                    {products.map((p) => (
                      <option key={p._id || p.name} value={p._id || p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Prospect Objection / Resistance *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. We already use an internal manual checklist and don't need SaaS"
                    value={bcObjection}
                    onChange={(e) => setBcObjection(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Key Strategic Angle
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Augmenting current tools, zero migration risk"
                    value={bcAngle}
                    onChange={(e) => setBcAngle(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Word-for-Word Rebuttal Script *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="That makes complete sense — most high-performing teams have an established workflow. We actually don't ask you to replace that; our AI works quietly alongside it to highlight hidden variances..."
                    value={bcRebuttal}
                    onChange={(e) => setBcRebuttal(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>
              </div>

              <div className="modal-f" style={{ padding: "16px 24px", borderTop: "1px solid var(--border-color, #eee)", display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setAddBattlecardModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-ink"
                  disabled={submittingBattlecard}
                >
                  {submittingBattlecard ? "Saving..." : "Add Battlecard"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Message Templates & Guide Modal */}
      {activeTemplatesProduct && (
        <div
          className="modal-wrap open"
          onClick={() => setActiveTemplatesProduct(null)}
        >
          <div className="modal" style={{ maxWidth: "640px" }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-h">
              <div>
                <h3>{activeTemplatesProduct.name} &bull; Message Templates</h3>
                <p>Edit the placeholders before sending to prospects.</p>
              </div>
              <button
                className="round"
                type="button"
                aria-label="Close"
                onClick={() => setActiveTemplatesProduct(null)}
              >
                <Icon name="x" />
              </button>
            </div>

            <div className="modal-b">
              {/* Template 1 */}
              <div className="tbox">
                <div className="th">
                  <b>LinkedIn Connection Note (&lt;300 chars)</b>
                  <button
                    className="btn btn-ghost btn-sm"
                    type="button"
                    onClick={() =>
                      copyToClipboard(
                        `Hi {{FirstName}}, noticed you lead {{Department}} at {{Company}}. We recently helped a peer company automate candidate screening and cut time-to-hire by 60% with our ${activeTemplatesProduct.name}. Would love to connect and share notes!`
                      )
                    }
                  >
                    <Icon name="copy" />
                    Copy
                  </button>
                </div>
                <pre>
{`Hi {{FirstName}}, noticed you lead {{Department}} at {{Company}}. We recently helped a peer company automate candidate screening and cut time-to-hire by 60% with our ${activeTemplatesProduct.name}. Would love to connect and share notes!`}
                </pre>
              </div>

              {/* Template 2 */}
              <div className="tbox">
                <div className="th">
                  <b>InMail / Cold Email: Value Proposition</b>
                  <button
                    className="btn btn-ghost btn-sm"
                    type="button"
                    onClick={() =>
                      copyToClipboard(
                        `Subject: Quick question regarding {{Company}}'s outbound operations\n\nHi {{FirstName}},\n\nReaching out because several sales leaders in {{Industry}} told us manual prospect research is bottlenecking their team's pipeline.\n\nOur ${activeTemplatesProduct.name} does ${activeTemplatesProduct.tagline.toLowerCase()}.\n\nWould you be open to a 15-minute intro call this Thursday to see a live demo?\n\nBest,\n{{MyName}}\nSales Development`
                      )
                    }
                  >
                    <Icon name="copy" />
                    Copy
                  </button>
                </div>
                <pre>
{`Subject: Quick question regarding {{Company}}'s outbound operations

Hi {{FirstName}},

Reaching out because several sales leaders in {{Industry}} told us manual prospect research is bottlenecking their team's pipeline.

Our ${activeTemplatesProduct.name} does ${activeTemplatesProduct.tagline.toLowerCase()}.

Would you be open to a 15-minute intro call this Thursday to see a live demo?

Best,
{{MyName}}
Sales Development`}
                </pre>
              </div>
            </div>

            <div className="modal-f">
              <button
                className="btn btn-outline"
                type="button"
                onClick={() => setActiveTemplatesProduct(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Pitch Deck Modal */}
      {activeDeckProduct && (
        <div className="modal-wrap open" onClick={() => setActiveDeckProduct(null)}>
          <div
            className="modal"
            style={{ maxWidth: "780px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-h">
              <div>
                <h3>{activeDeckProduct.name} &bull; Live Pitch Deck</h3>
                <p>
                  Slide {deckSlideIndex + 1} of{" "}
                  {(activeDeckProduct.pitchDeckSlides || []).length || 1}
                </p>
              </div>
              <button
                className="round"
                type="button"
                aria-label="Close"
                onClick={() => setActiveDeckProduct(null)}
              >
                <Icon name="x" />
              </button>
            </div>

            <div className="modal-b">
              {activeDeckProduct.pitchDeckSlides && activeDeckProduct.pitchDeckSlides[deckSlideIndex] ? (
                <div
                  style={{
                    background: "rgba(0,0,0,0.03)",
                    border: "1px solid var(--border-color, rgba(0,0,0,0.08))",
                    borderRadius: "14px",
                    padding: "36px 32px",
                    minHeight: "260px",
                  }}
                >
                  {activeDeckProduct.pitchDeckSlides[deckSlideIndex].badge && (
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        color: "var(--c1, #8a7bff)",
                        marginBottom: "10px",
                        display: "inline-block",
                      }}
                    >
                      {activeDeckProduct.pitchDeckSlides[deckSlideIndex].badge}
                    </span>
                  )}
                  <h2 style={{ fontSize: "22px", margin: "0 0 8px 0" }}>
                    {activeDeckProduct.pitchDeckSlides[deckSlideIndex].title}
                  </h2>
                  <p style={{ color: "var(--text-muted, #666)", margin: "0 0 20px 0" }}>
                    {activeDeckProduct.pitchDeckSlides[deckSlideIndex].subtitle}
                  </p>
                  <ul style={{ paddingLeft: "20px", lineHeight: "1.8" }}>
                    {(activeDeckProduct.pitchDeckSlides[deckSlideIndex].bullets || []).map(
                      (b, bi) => (
                        <li key={bi}>{b}</li>
                      )
                    )}
                  </ul>
                </div>
              ) : (
                <div style={{ padding: "30px", textAlign: "center" }}>No slides available.</div>
              )}
            </div>

            <div
              className="modal-f"
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
            >
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  className="btn btn-outline btn-sm"
                  type="button"
                  disabled={deckSlideIndex === 0}
                  onClick={() => setDeckSlideIndex((prev) => Math.max(0, prev - 1))}
                >
                  Previous
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  type="button"
                  disabled={
                    deckSlideIndex >= (activeDeckProduct.pitchDeckSlides || []).length - 1
                  }
                  onClick={() =>
                    setDeckSlideIndex((prev) =>
                      Math.min((activeDeckProduct.pitchDeckSlides || []).length - 1, prev + 1)
                    )
                  }
                >
                  Next
                </button>
              </div>

              <button
                className="btn btn-ink"
                type="button"
                onClick={() => {
                  const pName = activeDeckProduct.name;
                  setActiveDeckProduct(null);
                  router.push(`/meetings?product=${encodeURIComponent(pName)}`);
                }}
              >
                <Icon name="cal" />
                Book Client Demo
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
