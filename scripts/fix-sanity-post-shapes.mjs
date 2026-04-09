/* eslint-disable no-console */
import dotenv from "dotenv";

dotenv.config({ path: ".env.local", quiet: true });
dotenv.config({ quiet: true });

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01";
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID");
  process.exit(1);
}

if (!token) {
  console.error("Missing SANITY_API_WRITE_TOKEN (write token required)");
  process.exit(1);
}

const base = `https://${projectId}.api.sanity.io/v${apiVersion}/data`;

const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const hasImageAssetRef = (imageValue) =>
  Boolean(imageValue?.asset?._ref || imageValue?.asset?._id);

async function sanityQuery(query) {
  const url = new URL(`${base}/query/${dataset}`);
  url.searchParams.set("query", query);
  url.searchParams.set("perspective", "raw");

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Query failed (${res.status}): ${txt}`);
  }

  const json = await res.json();
  return json.result || [];
}

async function sanityMutate(mutations) {
  const res = await fetch(`${base}/mutate/${dataset}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      mutations,
      returnIds: true,
      returnDocuments: false,
    }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Mutate failed (${res.status}): ${txt}`);
  }

  return res.json();
}

function buildUnsetPaths(doc) {
  const unset = [];

  if (doc.slug !== undefined && doc.slug !== null && !isPlainObject(doc.slug)) {
    unset.push("slug");
  }

  if (doc.category !== undefined && doc.category !== null) {
    if (!isPlainObject(doc.category) || doc.category._type !== "reference" || !doc.category._ref) {
      unset.push("category");
    }
  }

  if (doc.author !== undefined && doc.author !== null) {
    if (!isPlainObject(doc.author) || doc.author._type !== "reference" || !doc.author._ref) {
      unset.push("author");
    }
  }

  if (doc.toolPromo !== undefined && doc.toolPromo !== null && !isPlainObject(doc.toolPromo)) {
    unset.push("toolPromo");
  }

  if (doc.adSlot !== undefined && doc.adSlot !== null && !isPlainObject(doc.adSlot)) {
    unset.push("adSlot");
  }

  if (doc.featuredImage !== undefined && doc.featuredImage !== null) {
    if (!isPlainObject(doc.featuredImage) || doc.featuredImage._type !== "image") {
      unset.push("featuredImage");
    } else {
      if (doc.featuredImage._upload) unset.push("featuredImage._upload");
      if (!hasImageAssetRef(doc.featuredImage)) unset.push("featuredImage");
    }
  }

  if (isPlainObject(doc.toolPromo?.image)) {
    if (doc.toolPromo.image._upload) unset.push("toolPromo.image._upload");
    if (!hasImageAssetRef(doc.toolPromo.image)) unset.push("toolPromo.image");
  }

  if (isPlainObject(doc.adSlot?.image)) {
    if (doc.adSlot.image._upload) unset.push("adSlot.image._upload");
    if (!hasImageAssetRef(doc.adSlot.image)) unset.push("adSlot.image");
  }

  return [...new Set(unset)];
}

async function run() {
  const posts = await sanityQuery(
    '*[_type=="post"]{_id,_rev,title,slug,category,author,featuredImage,toolPromo,adSlot}'
  );

  if (!posts.length) {
    console.log("No post documents found.");
    return;
  }

  let changed = 0;

  for (const doc of posts) {
    const unset = buildUnsetPaths(doc);
    if (!unset.length) continue;

    await sanityMutate([
      {
        patch: {
          id: doc._id,
          ifRevisionID: doc._rev,
          unset,
        },
      },
    ]);

    changed += 1;
    console.log(`Patched ${doc._id} (${doc.title || "Untitled"}) -> unset: ${unset.join(", ")}`);
  }

  if (!changed) {
    console.log("No malformed post fields found. Nothing changed.");
    return;
  }

  console.log(`Done. Updated ${changed} post document(s).`);
}

run().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
