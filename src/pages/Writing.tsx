import ExternalLink from "@components/page/ExternalLink";
import { PageTitle } from "@components/page/Portfolio";
import mediumPosts from "@data/medium-posts.json";

const lead = ["Can AI Fix the Education System?", "What Interviews Don't Test"];
const featured = lead.flatMap(prefix =>
  mediumPosts.filter(post => post.title.replaceAll("’", "'").startsWith(prefix))
);
const remaining = mediumPosts.filter(post => !featured.includes(post));
const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

// These are locally optimized copies of the corresponding original Medium images.
const thumbnails = new Set([
  "E1rMJiHosSksLzzetmPzSA",
  "OmkxJRN3dtbS2SPyh9excg",
  "ZA-u0KUYHoEp5FVU-IMs1Q",
  "f-BMcu34Mo_EJJLaa9awEw",
  "nD-2W0OYwh7I8XC98tDZgA",
]);

function ExternalIcon() {
  return (
    <svg
      className="external-icon"
      aria-hidden="true"
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 2.5h4.5V7M13.5 2.5 7 9M6.5 3.5h-3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3" />
    </svg>
  );
}

function ArticleGrid({
  posts,
  label,
  eager = false,
}: {
  posts: typeof mediumPosts;
  label: string;
  eager?: boolean;
}) {
  return (
    <section className="writing-section" aria-label={label}>
      <h2>{label}</h2>
      <ul className="article-grid">
        {posts.map((post, index) => {
          const date = new Date(post.pubDate);
          const imageId =
            /^https:\/\/cdn-images-1\.medium\.com\/max\/1024\/1\*([\w-]+)\.png$/.exec(
              post.image ?? ""
            )?.[1];
          return (
            <li key={post.link} data-reveal={Math.min(index, 3)}>
              <ExternalLink
                className="article-card"
                href={post.link}
                attribution="writing_articles"
              >
                {imageId && thumbnails.has(imageId) && (
                  <div className="article-cover">
                    <img
                      src={`/writing/${imageId}.webp`}
                      alt=""
                      width={960}
                      height={540}
                      loading={eager && index === 0 ? "eager" : "lazy"}
                      decoding="async"
                      ref={image => {
                        if (image?.complete && !image.naturalWidth)
                          image.hidden = true;
                      }}
                      onError={event => {
                        event.currentTarget.hidden = true;
                      }}
                    />
                  </div>
                )}
                <div className="article-body">
                  <time className="meta" dateTime={date.toISOString()}>
                    {dateFormat.format(date)}
                  </time>
                  <h3>{post.title}</h3>
                  {(post.subtitle || post.description) && (
                    <p>{post.subtitle || post.description}</p>
                  )}
                  <span className="article-action">
                    Read on Medium <ExternalIcon />
                  </span>
                </div>
              </ExternalLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function Writing() {
  return (
    <>
      <PageTitle
        label="Essays on Medium"
        intro="I write about learning, education, and the lessons I keep running into while building software."
      >
        Writing
      </PageTitle>
      <ArticleGrid posts={featured} label="Featured articles" eager />
      <ArticleGrid posts={remaining} label="More articles" />
      <ExternalLink
        className="action"
        href="https://medium.com/@imlocle"
        attribution="writing_medium"
      >
        All posts on Medium <ExternalIcon />
      </ExternalLink>
    </>
  );
}
