import Site from "../../components/Site";
import { read } from "../../lib/read";
export const metadata = { title: "About Me" };
export default async function About() {
  return <Site about profile={await read()} />;
}
