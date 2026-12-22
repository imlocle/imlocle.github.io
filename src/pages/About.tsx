import ExternalLink from "@components/page/ExternalLink";
import { Arrow, PageTitle, Portrait } from "@components/page/Portfolio";
import { experiencePath } from "@data/experience";

const credits = "https://vimeo.com/24475736";
const publisher =
  "https://nuspress.nus.edu.sg/collections/ridge-books/products/its-a-living";

export default function About() {
  return (
    <div className="about-layout">
      <article>
        <PageTitle label="About me">Before software</PageTitle>
        <p data-reveal="0">
          I studied history at UC Santa Cruz, where Alan Christy was my
          professor and mentor. I was part of the student research team on the
          Nagamine Project, a documentary about Akira Nagamine of Watsonville. I
          earned my BA in History in 2012 and studied abroad at Hanoi
          University.
        </p>
        <p data-reveal="0">
          In Vietnam, I spent time talking with people about what they did for a
          living. One conversation I still remember was with a hotel
          receptionist. I contributed to{" "}
          <cite>It’s a Living: Work and Life in Vietnam Today</cite>, edited by
          my professor and mentor Gerard Sasges.
        </p>
        <p data-reveal="0">
          I taught English with Interac in Tatsuno, Hyogo, Japan, from March
          2014 to April 2015. I also helped students learn data visualization at
          UC Irvine Extension and trained in Python, JavaScript, and Ruby at
          Coding Dojo. I’m fluent in Vietnamese and speak conversational
          Japanese. I still like the moment when a complicated idea finally
          makes sense to someone else.
        </p>
        <img
          className="signature"
          src="/brand/loc-le-08a.svg"
          alt=""
          width="440"
          height="233"
        />
        <a className="action" href={experiencePath}>
          See my experience <Arrow />
        </a>
      </article>
      <aside>
        <Portrait about />
        <div className="related-reading" data-reveal="0">
          <h2 className="eyebrow">Related reading</h2>
          <ul>
            <li>
              <ExternalLink
                className="action"
                href={credits}
                attribution="about_related_reading"
              >
                Documentary credits <Arrow external />
              </ExternalLink>
            </li>
            <li>
              <ExternalLink
                className="action"
                href={publisher}
                attribution="about_related_reading"
              >
                It’s a Living at NUS Press <Arrow external />
              </ExternalLink>
            </li>
            <li>
              <ExternalLink
                className="action"
                attribution={false}
                href="https://thi.ucsc.edu/wp-content/uploads/2018/01/2011-12-IHR-Annual-Report-pages.pdf#page=15"
              >
                UC Santa Cruz’s ROUTES report <Arrow external />
              </ExternalLink>
            </li>
            <li>
              <ExternalLink
                className="action"
                attribution="about_related_reading"
                href="https://www.nguoi-viet.com/little-saigon/nguoi-viet-tre/Sinh-vien-My-tim-hieu-canh-kiem-song-tai-Viet-Nam-2955/"
              >
                Book launch coverage in Vietnamese <Arrow external />
              </ExternalLink>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
