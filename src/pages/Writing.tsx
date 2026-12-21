import { Arrow, PageTitle } from "@components/page/Portfolio";
import mediumPosts from "@data/medium-posts.json";

const lead = ["Can AI Fix the Education System?", "What Interviews Don’t Test"];
const featured = lead.flatMap(prefix =>
  mediumPosts.filter(post => post.title.startsWith(prefix))
);
const posts = [
  ...new Map(
    [...featured, ...mediumPosts].map(post => [post.link, post])
  ).values(),
];
const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

export default function Writing() {
  return (
    <>
      <PageTitle intro="I write about learning, education, and the lessons I keep running into while building software.">
        Writing
      </PageTitle>
      <ul className="writing-list">
        {posts.map(post => (
          <li key={post.link}>
            <h2>
              <a href={post.link}>
                {post.title} <Arrow external />
              </a>
            </h2>
            <time
              className="meta"
              dateTime={new Date(post.pubDate).toISOString()}
            >
              {dateFormat.format(new Date(post.pubDate))}
            </time>
            {post.subtitle && <p>{post.subtitle}</p>}
          </li>
        ))}
      </ul>
      <a className="action" href="https://medium.com/@imlocle">
        All posts on Medium <Arrow external />
      </a>
    </>
  );
}
