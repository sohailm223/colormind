export const vaultItemProjection = `{
  _id,
  websiteName,
  websiteUrl,
  username,
  notes,
  category,
  favorite,
  lastRevealedAt,
  lastCopiedAt,
  createdAt,
  updatedAt
}`;

export const vaultItemByIdQuery = `*[_type == "passwordVaultItem" && _id == $id && userId == $userId][0]{
  _id,
  userId,
  websiteName,
  websiteUrl,
  username,
  encryptedPassword,
  iv,
  authTag,
  notes,
  category,
  favorite,
  lastRevealedAt,
  lastCopiedAt,
  createdAt,
  updatedAt
}`;
