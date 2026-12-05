import ArchivePage from "@/components/archive/ArchivePage";
import { getArchivePage } from "@/lib/archive";

export default function Archive() {
  return <ArchivePage {...getArchivePage(1)} page={1} />;
}
