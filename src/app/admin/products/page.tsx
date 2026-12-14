"use client";

import React, { useState, useEffect } from "react";
import { Icon } from "@/components/SvgIcons";

interface Battlecard {
  objection: string;
  rebuttal: string;
  keyAngle: string;
  productName?: string;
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
  battlecards: Battlecard[];
}

export default function AdminProductsPage() {
  const [tab, setTab] = useState<"catalog" | "battle">("catalog");
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Add Product Modal
  const [addProductModalOpen, setAddProductModalOpen] = useState(false);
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

  // Add Battlecard Modal
  const [addBattlecardModalOpen, setAddBattlecardModalOpen] = useState(false);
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
    loadProducts();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  // Combine battlecards
  const allBattlecards = products.flatMap((p) =>
    (p.battlecards || []).map((b) => ({
      ...b,
      productId: p._id,
      productName: p.name,
    }))
  );

  // Handle Add Product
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

  // Handle Add Battlecard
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
        showToast("Battlecard added successfully!");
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

  // Handle Delete Product
  const handleDeleteProduct = async (id?: string) => {
    if (!id) return;
    if (!confirm("Are you sure you want to deactivate and remove this product?")) return;

    try {
      const res = await fetch(`/api/products?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        showToast("Product removed from catalog");
        loadProducts();
      } else {
        showToast(data.error || "Failed to remove product");
      }
    } catch {
      showToast("Network error");
    }
  };

  return (
    <section className="page" id="p-admin-products">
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
          <h1 className="ptitle">Products, Pricing &amp; Battlecards Manager</h1>
          <p className="psub">
            Configure product catalog offerings, manage subscription tiers, and author counter-objection battlecards.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          {tab === "catalog" ? (
            <button
              type="button"
              className="btn btn-ink"
              onClick={() => setAddProductModalOpen(true)}
            >
              <Icon name="plus" />
              Add Product
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-ink"
              onClick={() => setAddBattlecardModalOpen(true)}
            >
              <Icon name="plus" />
              Add Battlecard
            </button>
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
      <div className="kpis">
        <div className="kpi reveal" style={{ "--d": 100 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="layers" />
          </div>
          <small>Active Offerings</small>
          <b>{products.length}</b>
          <em>In catalog</em>
        </div>

        <div className="kpi b reveal" style={{ "--d": 180 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="file" />
          </div>
          <small>Pricing Tiers</small>
          <b>{products.length * 3}</b>
          <em>Configured tiers</em>
        </div>

        <div className="kpi g reveal" style={{ "--d": 260 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="shield" />
          </div>
          <small>Battlecards</small>
          <b>{allBattlecards.length}</b>
          <em>Objection handlers</em>
        </div>

        <div className="kpi k reveal" style={{ "--d": 340 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="bolt" />
          </div>
          <small>Starter Tier From</small>
          <b>{products.length > 0 ? products[0].pricingTiers?.starter || "$499 / mo" : "$0"}</b>
          <em>Base entry price</em>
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
                    <h2>{p.name}</h2>
                    <div className="tag-line">{p.tagline}</div>
                  </div>

                  <div className="prod-actions">
                    {p._id && (
                      <button
                        className="btn btn-outline"
                        type="button"
                        style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.3)" }}
                        onClick={() => handleDeleteProduct(p._id)}
                        title="Delete product"
                      >
                        <Icon name="trash" />
                        Deactivate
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

                {/* Investment & Pricing Card */}
                <div className="pricing">
                  <div className="ph">
                    <h6>Investment &amp; Pricing Tiers</h6>
                  </div>

                  <div className="tgrid">
                    <div className="tier">
                      <small>Starter</small>
                      <b>{p.pricingTiers?.starter || "$499 / mo"}</b>
                      <span>Ideal for pilot rollout &amp; single site</span>
                    </div>

                    <div className="tier pop">
                      <em>Most chosen</em>
                      <small>Growth</small>
                      <b>{p.pricingTiers?.growth || "$1,299 / mo"}</b>
                      <span>Unlimited workflows + priority SLA</span>
                    </div>

                    <div className="tier">
                      <small>Enterprise</small>
                      <b>{p.pricingTiers?.enterprise || "Custom Quote"}</b>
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
                  <div className="lbl">Recommended Rebuttal</div>
                  <p>{b.rebuttal}</p>
                </div>
                <div className="proof"><b>Key angle:</b> {b.keyAngle}</div>
              </div>
            ))
          ) : (
            <div className="empty-col" style={{ gridColumn: "1 / -1", padding: "40px" }}>
              {loading ? "Loading objection battlecards…" : "No battlecards registered yet."}
            </div>
          )}
        </div>
      )}

      {/* Add New Product Modal */}
      {addProductModalOpen && (
        <div className="modal-wrap open" onClick={() => setAddProductModalOpen(false)}>
          <div className="modal" style={{ maxWidth: "680px" }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-h">
              <div>
                <h3>Add New Offering</h3>
                <p>Register product in company catalog with capabilities and pricing tiers.</p>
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
                    placeholder="e.g. Autonomous Fleet Dispatcher"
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
                  {submittingProduct ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Battlecard Modal */}
      {addBattlecardModalOpen && (
        <div className="modal-wrap open" onClick={() => setAddBattlecardModalOpen(false)}>
          <div className="modal" style={{ maxWidth: "600px" }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-h">
              <div>
                <h3>Add Objection Battlecard</h3>
                <p>Equip sales team with talk-tracks to overcome prospect resistance.</p>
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
                    Target Offering *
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
                    placeholder="e.g. We already use an internal manual checklist"
                    value={bcObjection}
                    onChange={(e) => setBcObjection(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Strategic Positioning Angle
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
                    placeholder="That makes complete sense — most high-performing teams have an established workflow. We actually don't ask you to replace that; our solution works quietly alongside it to highlight hidden variances..."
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
    </section>
  );
}
