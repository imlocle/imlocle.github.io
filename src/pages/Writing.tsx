import ExternalLink from "@components/page/ExternalLink";
import { PageTitle } from "@components/page/Portfolio";
import featuredIds from "@data/medium-featured.json";
import mediumPosts from "@data/medium-posts.json";

const featured = featuredIds.flatMap(id =>
  mediumPosts.filter(post => post.id === id)
);
const remaining = mediumPosts.filter(post => !featured.includes(post));
const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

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
          return (
            <li key={post.link} data-reveal={Math.min(index, 3)}>
              <ExternalLink
                className="article-card"
                href={post.link}
                attribution="writing_articles"
              >
                {post.cover && (
                  <div className="article-cover">
                    <img
                      src={`/writing/${post.cover}`}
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
      {featured.length > 0 && (
        <ArticleGrid posts={featured} label="Featured articles" eager />
      )}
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
