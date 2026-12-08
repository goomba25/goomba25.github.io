import { writeFileSync } from "node:fs";
import { hasAssetDestination, listPostAssets, readPostAsset, withAssetDestination } from "./post-assets.mjs";

const images = listPostAssets();
for (const { postId, file } of images) {
  if (hasAssetDestination("out", postId, file)) {
    throw new Error(`Post asset conflicts with existing export: /assets/${postId}/${file}`);
  }
}

for (const { postId, file } of images) {
  const bytes = readPostAsset(postId, file);
  if (!bytes) throw new Error(`Post image is not a file: /assets/${postId}/${file}`);
  withAssetDestination("out", postId, file, (target) => writeFileSync(target, bytes, { flag: "wx" }), true);
}
console.log(`Exported ${images.length} post image(s).`);
