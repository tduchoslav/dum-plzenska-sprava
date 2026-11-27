import { getBuildingName } from "../lib/building";

export const dynamic = "force-dynamic";

export default async function Home() {
  const name = await getBuildingName();

  return (
    <main>
      <h1>{name}</h1>
    </main>
  );
}
