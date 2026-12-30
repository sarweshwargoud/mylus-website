import { read } from "../../lib/read";
import Editor from "../../components/Editor";
export const metadata = {
  title: "Profile dashboard",
  robots: { index: false, follow: false },
};
export default async function Admin() {
  return <Editor profile={await read()} />;
}
