import PurchaseOrder from "@/models/PurchaseOrder";
import MergeLog from "@/models/MergeLog";
import ItemBenchmark from "@/models/ItemBenchmark";

// Remaps every PO using `titleB` onto `titleA`'s canonical name + itemKey,
// saving each row's previous title/key first so the merge can be reverted
// exactly. After this, both variants show up everywhere (PO register,
// search, benchmarks) under the single name `titleA`.
export async function mergeDuplicate(
  suggestionId: string,
  titleA: string,
  titleB: string
): Promise<{ merged: number; canonicalKey: string }> {
  const canonRow = await PurchaseOrder.findOne({ itemTitle: titleA }, { itemKey: 1 }).lean();
  const canonicalKey = (canonRow?.itemKey || titleA).toString();

  const variantRows = await PurchaseOrder.find({ itemTitle: titleB }, { itemKey: 1, itemTitle: 1 }).lean();
  const affected = variantRows.map((r) => ({ id: r._id.toString(), prevKey: r.itemKey || "", prevTitle: r.itemTitle || "" }));

  await MergeLog.create({
    suggestionId,
    fromTitle: titleB,
    toTitle: titleA,
    canonicalKey,
    affected,
    reverted: false,
  });

  await PurchaseOrder.updateMany(
    { itemTitle: titleB },
    { $set: { itemKey: canonicalKey, itemTitle: titleA } }
  );

  // titleB is no longer used by any PO — drop its now-orphaned benchmark
  // entry so it doesn't linger as a duplicate "product" elsewhere.
  await ItemBenchmark.deleteMany({ itemTitle: titleB });

  return { merged: affected.length, canonicalKey };
}
