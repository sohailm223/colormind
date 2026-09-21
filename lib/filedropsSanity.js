import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "@/sanity/env";

const writeToken = process.env.SANITY_API_WRITE_TOKEN || "";

export const isFileDropsSanityReady = Boolean(projectId && dataset && writeToken);

const writeClient = createClient({
  projectId: projectId || "your-project-id",
  dataset: dataset || "production",
  apiVersion,
  useCdn: false,
  token: writeToken || undefined,
});

export function fileDropDocumentId(token) {
  return `fileDrop.${token}`;
}

export async function createFileDropDocument(drop) {
  if (!isFileDropsSanityReady) return null;

  const doc = {
    _id: fileDropDocumentId(drop.token),
    _type: "fileDrop",
    token: drop.token,
    ownerToken: drop.ownerToken,
    status: "active",
    files: drop.files,
    storageBytes: drop.storageBytes || 0,
    totalDownloads: drop.totalDownloads || 0,
    createdAt: new Date(drop.createdAt || Date.now()).toISOString(),
    expiresAt: new Date(drop.expiresAt).toISOString(),
  };

  return writeClient.createOrReplace(doc);
}

export async function getFileDropDocument(token) {
  if (!projectId || !dataset) return null;

  return writeClient.fetch(
    `*[_type == "fileDrop" && token == $token][0]{
      _id,
      token,
      ownerToken,
      status,
      files,
      storageBytes,
      totalDownloads,
      createdAt,
      expiresAt,
      deletedAt
    }`,
    { token },
    { cache: "no-store" },
  );
}

export async function incrementFileDropDownloads(token) {
  if (!isFileDropsSanityReady) return null;

  return writeClient
    .patch(fileDropDocumentId(token))
    .inc({ totalDownloads: 1 })
    .commit();
}

export async function markFileDropDeleted(token) {
  if (!isFileDropsSanityReady) return null;

  return writeClient
    .patch(fileDropDocumentId(token))
    .set({
      status: "deleted",
      deletedAt: new Date().toISOString(),
    })
    .commit();
}

export async function markFileDropExpired(token) {
  if (!isFileDropsSanityReady) return null;

  return writeClient
    .patch(fileDropDocumentId(token))
    .set({ status: "expired" })
    .commit();
}
