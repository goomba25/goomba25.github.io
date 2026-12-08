import {
  closeSync, constants, lstatSync, mkdirSync, openSync, readFileSync, readdirSync, fstatSync,
} from "node:fs";

const directoryFlags = constants.O_RDONLY | constants.O_DIRECTORY | constants.O_NOFOLLOW;
const postIdPattern = /^[a-f0-9]{64}$/;
const imagePattern = /^[a-f0-9]{64}\.(png|jpe?g|gif|webp)$/;
const contentTypes = {
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp",
};

function withDirectory(path, operation, ifAbsent) {
  let fd;
  try {
    fd = openSync(path, directoryFlags);
  } catch (error) {
    if (ifAbsent && error?.code === "ENOENT") return ifAbsent();
    throw error;
  }
  try {
    // Keep the directory pinned while its children are opened without following links.
    return operation(`/proc/self/fd/${fd}`);
  } finally {
    closeSync(fd);
  }
}

export function isMissing(error) {
  return error?.code === "ENOENT" || error?.code === "ENOTDIR" || error?.code === "ELOOP";
}

export function assetRequest(pathname) {
  const [root, assets, postId, file, ...rest] = pathname.split("/");
  const extension = file && imagePattern.exec(file)?.[1];
  if (root !== "" || assets !== "assets" || rest.length || !postIdPattern.test(postId) || !extension) return;
  return { postId, file, type: contentTypes[extension] };
}

function withPostAssets(operation, ifAbsent) {
  return withDirectory("_posts", (posts) => withDirectory(`${posts}/assets`, operation, ifAbsent));
}

function validateKey(postId, file) {
  if (!postIdPattern.test(postId) || !imagePattern.test(file)) throw new Error("Invalid post asset key.");
}

export function readPostAsset(postId, file) {
  validateKey(postId, file);
  return withPostAssets((assets) => withDirectory(`${assets}/${postId}`, (directory) => {
    const fd = openSync(`${directory}/${file}`, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    try {
      if (!fstatSync(fd).isFile()) return;
      return readFileSync(fd);
    } finally {
      closeSync(fd);
    }
  }));
}

export function listPostAssets() {
  return withPostAssets((assets) => readdirSync(assets, { withFileTypes: true }).flatMap((entry) => {
    const postId = entry.name;
    if (!postIdPattern.test(postId)) return [];
    if (!entry.isDirectory()) throw new Error(`Unsafe post asset directory: ${postId}`);
    return withDirectory(`${assets}/${postId}`, (directory) =>
      readdirSync(directory, { withFileTypes: true }).flatMap((image) => {
        if (!imagePattern.test(image.name)) return [];
        if (!image.isFile()) throw new Error(`Unsafe post asset: ${postId}/${image.name}`);
        return [{ postId, file: image.name }];
      }));
  }), () => []);
}

export function withAssetDestination(root, postId, file, operation, create = false) {
  validateKey(postId, file);
  function subdirectory(parent, name, callback) {
    const path = `${parent}/${name}`;
    if (create && !lstatSync(path, { throwIfNoEntry: false })) mkdirSync(path);
    return withDirectory(path, callback);
  }
  return withDirectory(root, (directory) => subdirectory(directory, "assets", (assets) =>
    subdirectory(assets, postId, (post) => operation(`${post}/${file}`))));
}

export function hasAssetDestination(root, postId, file) {
  try {
    return withAssetDestination(root, postId, file, (target) => Boolean(lstatSync(target, { throwIfNoEntry: false })));
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
}
