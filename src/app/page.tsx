import { DiaryPage } from "@/views/diary/diary-page";

export default function Page({ searchParams }: PageProps<"/">) {
  return <DiaryPage searchParams={searchParams} />;
}
