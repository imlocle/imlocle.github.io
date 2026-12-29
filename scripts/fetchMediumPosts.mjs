import fs from "node:fs";
import path from "node:path";
import { XMLParser } from "fast-xml-parser";

const MEDIUM_RSS = "https://medium.com/feed/@imlocle";
const strict = process.argv.includes("--strict");
const OUT_PATH = path.resolve("src/data/medium-posts.json");
const FEATURED_PATH = path.resolve("src/data/medium-featured.json");
const COVER_DIR = path.resolve("public/writing");
const MAX_COVER_BYTES = 512 * 1024;

function extractSubtitle(content) {
  // Medium puts subtitle in <h4> tags at the beginning
  const h4Match = content.match(/<h4>(.*?)<\/h4>/);
  if (h4Match) {
    return h4Match[1].replace(/<[^>]*>/g, "").trim();
  }
  return null;
}

function extractFirstImage(content) {
  // Extract first image URL from content
  const imgMatch = content.match(/<img[^>]+src="([^">]+)"/);
  if (imgMatch) {
    return imgMatch[1];
  }
  return null;
}

function extractDescription(content, subtitle) {
  // Remove HTML tags
  let text = content.replace(/<[^>]*>/g, " ");

  // Remove extra whitespace
  text = text.replace(/\s+/g, " ").trim();

  // If we have a subtitle, use it as the description
  if (subtitle) {
    return subtitle;
  }

  // Otherwise, get first paragraph (skip subtitle if it exists)
  const paragraphs = text.split(/\.\s+/);
  for (const para of paragraphs) {
    const cleaned = para.trim();
    // Skip very short paragraphs and the subtitle
    if (cleaned.length > 50 && cleaned.length < 300) {
      return cleaned + ".";
    }
  }

  // Fallback: first 200 characters
  return text.slice(0, 200).trim() + "...";
}

function extractCategories(item) {
  // Medium includes categories in the RSS feed
  if (Array.isArray(item.category)) {
    return item.category.slice(0, 3); // Get first 3 categories
  } else if (item.category) {
    return [item.category];
  }
  return [];
}

function articleId(link) {
  const url = new URL(link);
  const id = /-([a-f0-9]{12})\/?$/.exec(url.pathname)?.[1];
  if (url.protocol !== "https:" || !id) {
    throw new Error("Unexpected Medium article URL");
  }
  return id;
}

async function cacheCover(image) {
  const asset =
    /^https:\/\/(?:cdn-images-1\.medium\.com|miro\.medium\.com)\/[^?#]*\/1\*([\w-]+\.(?:png|jpe?g|webp))(?:\?[^#]*)?$/i.exec(
      image ?? ""
    )?.[1];
  if (!asset) return null;

  const id = asset.slice(0, asset.lastIndexOf("."));
  const filename = `${id}.webp`;
  const output = path.join(COVER_DIR, filename);
  if (fs.existsSync(output)) return filename;

  try {
    const response = await fetch(
      `https://miro.medium.com/v2/resize:fill:960:540/format:webp/1*${asset}`,
      { redirect: "error", signal: AbortSignal.timeout(10_000) }
    );
    if (
      !response.ok ||
      response.headers.get("content-type") !== "image/webp" ||
      !response.body
    ) {
      throw new Error(`Cover unavailable (HTTP ${response.status})`);
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of response.body) {
      size += chunk.length;
      if (size > MAX_COVER_BYTES) throw new Error("Cover exceeds size limit");
      chunks.push(chunk);
    }
    const cover = Buffer.concat(chunks);
    if (
      cover.toString("ascii", 0, 4) !== "RIFF" ||
      cover.toString("ascii", 8, 12) !== "WEBP"
    ) {
      throw new Error("Cover response is not WebP");
    }
    fs.writeFileSync(output, cover);
    return filename;
  } catch (error) {
    console.warn(`⚠ Could not cache Medium cover ${id}: ${error.message}`);
    return null;
  }
}

async function run() {
  const res = await fetch(MEDIUM_RSS, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`Failed RSS fetch: ${res.status}`);

  const xml = await res.text();
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
  });
  const data = parser.parse(xml);

  const item = data?.rss?.channel?.item;
  const items = Array.isArray(item) ? item : item ? [item] : [];
  if (!items.length) throw new Error("Medium RSS contains no posts");
  const posts = items.slice(0, 12).map(item => {
    const content = item["content:encoded"] || item.description || "";
    const subtitle = extractSubtitle(content);
    const image = extractFirstImage(content);
    const description = extractDescription(content, subtitle);
    const categories = extractCategories(item);

    return {
      id: articleId(item.link),
      title: item.title,
      link: item.link,
      pubDate: item.pubDate,
      subtitle: subtitle,
      description: description,
      image: image,
      categories: categories,
    };
  });

  // Keep manually featured stories available after they age out of the feed.
  const featured = new Set(JSON.parse(fs.readFileSync(FEATURED_PATH, "utf8")));
  if (fs.existsSync(OUT_PATH)) {
    const saved = JSON.parse(fs.readFileSync(OUT_PATH, "utf8"));
    const incoming = new Set(posts.map(post => post.id));
    for (const post of saved) {
      const id = post.id ?? articleId(post.link);
      if (featured.has(id) && !incoming.has(id)) posts.push({ ...post, id });
    }
  }

  fs.mkdirSync(COVER_DIR, { recursive: true });
  const refreshed = [];
  for (const post of posts) {
    refreshed.push({ ...post, cover: await cacheCover(post.image) });
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify(refreshed, null, 2) + "\n");
  console.log(`✓ Wrote ${refreshed.length} posts → ${OUT_PATH}`);
  console.log(`✓ Local covers: ${refreshed.filter(post => post.cover).length}`);
}

run().catch(e => {
  // Scheduled refreshes can keep the existing snapshot after a feed failure.
  if (!strict && fs.existsSync(OUT_PATH)) {
    console.warn(`⚠ Failed to fetch Medium posts: ${e.message}`);
    console.warn(`⚠ Using last committed posts from ${OUT_PATH}`);
    process.exit(0);
  }

  console.error(`✗ Failed to fetch Medium posts: ${e.message}`);
  if (!strict) console.error(`✗ No fallback ${OUT_PATH} available`);
  process.exit(1);
});
