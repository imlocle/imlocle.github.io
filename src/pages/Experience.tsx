import { ExperienceRows, PageTitle } from "@components/page/Portfolio";

export default function Experience() {
  return (
    <>
      <PageTitle
        label="Professional timeline"
        intro="My first software job involved collecting retail prices. Since then, I’ve worked on everything from billing systems to the backend of a social app."
      >
        Experience
      </PageTitle>
      <h2 className="sr-only">Roles</h2>
      <ExperienceRows />
    </>
  );
}
