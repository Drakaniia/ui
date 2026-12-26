import { getProjects } from "@/features/projects/data/projectSource";
import Projects from "./Projects";

export default function Web() {
  const projects = getProjects();

  return <Projects data={projects} />;
}
